// controllers/orderController.js
// Checkout and receipts.
//
// This is NOT an online payment system. The flow is:
//   student checks out -> order is saved -> receipt (with a receipt number) is shown
//   -> student prints it / shows it on the phone -> cashier checks it and collects the money.

import { pool } from '../config/db.js';
import { MAX_DIFFERENT_ITEMS, MAX_QUANTITY_PER_ITEM } from '../config/orderRules.js';
import { HttpError } from '../utils/httpError.js';
import { fromCents, toCents } from '../utils/money.js';
import { parsePositiveInt } from '../utils/validators.js';

// ---------------------------------------------------------------------------
// Reads one order (+ its lines + the student) and shapes it as a receipt.
// Used right after checkout and when a receipt page is opened later.
// ---------------------------------------------------------------------------
async function loadReceipt(connectionOrPool, whereSql, whereValue) {
  const [orders] = await connectionOrPool.execute(
    `SELECT o.order_id, o.user_id, o.order_number, o.total_amount, o.order_status,
            o.payment_status, o.created_at, u.full_name, u.student_id
       FROM orders o
       JOIN users u ON u.user_id = o.user_id
      WHERE ${whereSql}`,
    [whereValue]
  );
  if (orders.length === 0) return null;
  const order = orders[0];

  const [items] = await connectionOrPool.execute(
    `SELECT food_name AS foodName, quantity, unit_price AS unitPrice, subtotal
       FROM order_items
      WHERE order_id = ?
      ORDER BY order_item_id`,
    [order.order_id]
  );

  return {
    orderNumber: order.order_number,
    status: order.order_status,
    paymentStatus: order.payment_status,
    createdAt: order.created_at,
    student: { fullName: order.full_name, studentId: order.student_id },
    items,
    totalAmount: order.total_amount,
    ownerId: order.user_id, // used only for the permission check below, removed before sending
  };
}

// Receipt numbers look like FG-20261214-0042 (date + the order's database id).
// The id makes it unique; the date helps the cashier.
function buildOrderNumber(orderId, date = new Date()) {
  const day = date.toISOString().slice(0, 10).replaceAll('-', '');
  return `FG-${day}-${String(orderId).padStart(4, '0')}`;
}

// ---------------------------------------------------------------------------
// Checks the cart sent by the browser. Returns clean { foodId, quantity } lines.
// The browser may only send WHICH foods and HOW MANY - never prices.
// ---------------------------------------------------------------------------
function validateCartItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, 'Your cart is empty.');
  }

  // If the same food appears twice, add the quantities together.
  const quantityByFood = new Map();
  for (const rawItem of rawItems) {
    const foodId = parsePositiveInt(rawItem?.foodId);
    const quantity = parsePositiveInt(rawItem?.quantity);
    if (!foodId) throw new HttpError(400, 'One of the cart items is invalid.');
    if (!quantity || quantity > MAX_QUANTITY_PER_ITEM) {
      throw new HttpError(400, `Quantity must be a whole number from 1 to ${MAX_QUANTITY_PER_ITEM}.`);
    }
    quantityByFood.set(foodId, (quantityByFood.get(foodId) || 0) + quantity);
  }

  if (quantityByFood.size > MAX_DIFFERENT_ITEMS) {
    throw new HttpError(400, `You can order at most ${MAX_DIFFERENT_ITEMS} different items at once.`);
  }
  for (const quantity of quantityByFood.values()) {
    if (quantity > MAX_QUANTITY_PER_ITEM) {
      throw new HttpError(400, `Quantity must be a whole number from 1 to ${MAX_QUANTITY_PER_ITEM}.`);
    }
  }
  return [...quantityByFood].map(([foodId, quantity]) => ({ foodId, quantity }));
}

// ---------------------------------------------------------------------------
// POST /api/orders   (student must be logged in)
// body: { items: [{ foodId: 3, quantity: 2 }, ...] }
// ---------------------------------------------------------------------------
export async function createOrder(req, res) {
  const cartLines = validateCartItems(req.body.items);

  // A dedicated connection is needed for a TRANSACTION: all the SQL statements
  // below either ALL succeed (commit) or NONE of them is saved (rollback).
  // So we can never end up with an order that has no items.
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1) Read the REAL prices and availability from MySQL.
    //    (`query` is used because it can expand an array into  IN (1, 2, 3).)
    const foodIds = cartLines.map((line) => line.foodId);
    const [foods] = await connection.query(
      'SELECT food_id, food_name, price, availability FROM food_items WHERE food_id IN (?)',
      [foodIds]
    );
    const foodById = new Map(foods.map((food) => [food.food_id, food]));

    // 2) Every item must still exist and be available.
    const missing = foodIds.filter((id) => !foodById.has(id));
    if (missing.length > 0) {
      throw new HttpError(400, 'Some items in your cart no longer exist. Please review your cart.');
    }
    const unavailable = foods.filter((food) => !food.availability).map((food) => food.food_name);
    if (unavailable.length > 0) {
      throw new HttpError(409, `Sorry, these items are not available right now: ${unavailable.join(', ')}.`);
    }

    // 3) Work out the order lines and the total using DATABASE prices only.
    let totalCents = 0;
    const lineRows = cartLines.map((line) => {
      const food = foodById.get(line.foodId);
      const unitPriceCents = toCents(food.price);
      const subtotalCents = unitPriceCents * line.quantity;
      totalCents += subtotalCents;
      return [food.food_id, food.food_name, line.quantity, fromCents(unitPriceCents), fromCents(subtotalCents)];
    });

    // 4) Save the order. The real receipt number needs the new order_id, so we
    //    first store a temporary unique number and replace it a moment later.
    const temporaryNumber = `TMP${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (user_id, order_number, total_amount, order_status, payment_status)
       VALUES (?, ?, ?, 'pending', 'unpaid')`,
      [req.user.id, temporaryNumber, fromCents(totalCents)]
    );
    const orderId = orderResult.insertId;
    const orderNumber = buildOrderNumber(orderId);
    await connection.execute('UPDATE orders SET order_number = ? WHERE order_id = ?', [orderNumber, orderId]);

    // 5) Save every line. The food name and price are COPIED into the line, so the
    //    receipt stays correct even if the admin later changes or deletes the food.
    await connection.query(
      'INSERT INTO order_items (order_id, food_id, food_name, quantity, unit_price, subtotal) VALUES ?',
      [lineRows.map((row) => [orderId, ...row])]
    );

    // 6) Everything worked: make it permanent.
    await connection.commit();

    // The receipt is generated ONLY now, after the order is safely saved.
    const receipt = await loadReceipt(pool, 'o.order_id = ?', orderId);
    delete receipt.ownerId;
    res.status(201).json({ order: receipt });
  } catch (error) {
    await connection.rollback(); // undo everything saved in this transaction
    throw error;
  } finally {
    connection.release(); // give the connection back to the pool (success OR failure)
  }
}

// ---------------------------------------------------------------------------
// GET /api/orders/mine  - the logged-in student's own orders (newest first)
// ---------------------------------------------------------------------------
export async function listMyOrders(req, res) {
  const [orders] = await pool.execute(
    `SELECT o.order_number  AS orderNumber,
            o.order_status  AS status,
            o.payment_status AS paymentStatus,
            o.total_amount  AS totalAmount,
            o.created_at    AS createdAt,
            (SELECT COALESCE(SUM(i.quantity), 0) FROM order_items i WHERE i.order_id = o.order_id) AS itemCount
       FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC, o.order_id DESC`,
    [req.user.id]
  );
  res.json({ orders });
}

// ---------------------------------------------------------------------------
// GET /api/orders/:orderNumber  - one receipt.
// Students can open ONLY their own receipts; admins (cashiers) can open any.
// ---------------------------------------------------------------------------
export async function getReceipt(req, res) {
  const receipt = await loadReceipt(pool, 'o.order_number = ?', req.params.orderNumber);

  // Someone else's receipt gets the same 404 as a non-existing one,
  // so strangers cannot even discover which receipt numbers exist.
  const isOwner = receipt && receipt.ownerId === req.user.id;
  if (!receipt || (!isOwner && req.user.role !== 'admin')) {
    throw new HttpError(404, 'Receipt not found.');
  }

  delete receipt.ownerId;
  res.json({ order: receipt });
}
