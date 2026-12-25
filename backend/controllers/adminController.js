// controllers/adminController.js
// Admin dashboard figures and order management for the cashier.
// Every route that uses these functions is protected by requireAuth + requireAdmin
// (see routes/adminRoutes.js), so a normal student can never reach them.

import { pool } from '../config/db.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../config/orderRules.js';
import { HttpError } from '../utils/httpError.js';
import { cleanText, escapeLike, parsePositiveInt } from '../utils/validators.js';

// GET /api/admin/stats
export async function getStats(req, res) {
  const [rows] = await pool.execute(
    `SELECT
        (SELECT COUNT(*) FROM orders) AS totalOrders,
        (SELECT COUNT(*) FROM orders WHERE order_status = 'pending') AS pendingOrders,
        (SELECT COUNT(*) FROM food_items) AS totalFoods,
        (SELECT COUNT(*) FROM food_items WHERE availability = 1) AS availableFoods,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE order_status NOT IN ('rejected', 'canceled')) AS totalOrderValue,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid' AND order_status NOT IN ('rejected', 'canceled')) AS collectedAmount`
  );
  res.json({ stats: rows[0] });
}

// GET /api/admin/sale-insights
// Numbers for the Sale Insights page: summary cards, the daily sales graph,
// sales by category and the top selling items. Rejected / canceled orders
// never count as sales. Food items can be deleted later (order_items.food_id
// becomes NULL), so the category falls back to 'Other' for those old orders.
export async function getSaleInsights(req, res) {
  const [[summary]] = await pool.execute(
    `SELECT
        COUNT(*) AS totalOrders,
        COALESCE(SUM(CASE WHEN order_status NOT IN ('rejected', 'canceled') THEN 1 ELSE 0 END), 0) AS countedOrders,
        COALESCE(SUM(CASE WHEN order_status NOT IN ('rejected', 'canceled') THEN total_amount ELSE 0 END), 0) AS totalSales,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' AND order_status NOT IN ('rejected', 'canceled') THEN total_amount ELSE 0 END), 0) AS paidAmount,
        COALESCE(SUM(CASE WHEN payment_status <> 'paid' AND order_status NOT IN ('rejected', 'canceled') THEN total_amount ELSE 0 END), 0) AS unpaidAmount
       FROM orders`
  );

  // One row per day for the last 14 days (days without orders are filled in
  // with zeros below, so the graph always shows a full two weeks).
  const [dailyRows] = await pool.execute(
    `SELECT DATE(created_at) AS date, COUNT(*) AS orders,
            COALESCE(SUM(total_amount), 0) AS sales
       FROM orders
      WHERE order_status NOT IN ('rejected', 'canceled')
        AND created_at >= CURDATE() - INTERVAL 13 DAY
      GROUP BY DATE(created_at)
      ORDER BY date ASC`
  );
  const byDate = new Map(
    dailyRows.map((row) => [
      new Date(row.date).toISOString().slice(0, 10),
      { orders: Number(row.orders), sales: Number(row.sales) },
    ])
  );
  const dailySales = [];
  for (let i = 13; i >= 0; i -= 1) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    const found = byDate.get(key);
    dailySales.push({ date: key, orders: found?.orders ?? 0, sales: found?.sales ?? 0 });
  }

  const [categoryRows] = await pool.execute(
    `SELECT COALESCE(c.category_name, 'Other') AS category,
            COALESCE(SUM(oi.quantity), 0) AS quantity,
            COALESCE(SUM(oi.subtotal), 0) AS sales
       FROM order_items oi
       JOIN orders o ON o.order_id = oi.order_id
       LEFT JOIN food_items f ON f.food_id = oi.food_id
       LEFT JOIN categories c ON c.category_id = f.category_id
      WHERE o.order_status NOT IN ('rejected', 'canceled')
      GROUP BY COALESCE(c.category_name, 'Other')
      ORDER BY sales DESC`
  );

  const [topRows] = await pool.execute(
    `SELECT oi.food_name AS foodName,
            COALESCE(SUM(oi.quantity), 0) AS quantity,
            COALESCE(SUM(oi.subtotal), 0) AS sales
       FROM order_items oi
       JOIN orders o ON o.order_id = oi.order_id
      WHERE o.order_status NOT IN ('rejected', 'canceled')
      GROUP BY oi.food_name
      ORDER BY quantity DESC, sales DESC
      LIMIT 5`
  );

  const totalSales = Number(summary.totalSales);
  const countedOrders = Number(summary.countedOrders);
  res.json({
    insights: {
      summary: {
        totalOrders: Number(summary.totalOrders),
        totalSales,
        paidAmount: Number(summary.paidAmount),
        unpaidAmount: Number(summary.unpaidAmount),
        averageOrderValue: countedOrders > 0 ? totalSales / countedOrders : 0,
      },
      dailySales,
      categorySales: categoryRows.map((row) => ({
        category: row.category,
        quantity: Number(row.quantity),
        sales: Number(row.sales),
      })),
      topItems: topRows.map((row) => ({
        foodName: row.foodName,
        quantity: Number(row.quantity),
        sales: Number(row.sales),
      })),
    },
  });
}

// GET /api/admin/orders?status=pending&search=FG-2026
export async function listOrders(req, res) {
  const conditions = ['1 = 1'];
  const params = [];
  const status = cleanText(req.query.status);
  if (status) {
    if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Invalid status filter.');
    conditions.push('o.order_status = ?');
    params.push(status);
  }
  const search = cleanText(req.query.search).slice(0, 50);
  if (search) {
    conditions.push('(o.order_number LIKE ? OR u.student_id LIKE ?)');
    const pattern = `%${escapeLike(search)}%`;
    params.push(pattern, pattern);
  }
  const [orders] = await pool.execute(
    `SELECT o.order_id AS id, o.order_number AS orderNumber, o.total_amount AS totalAmount,
            o.order_status AS status, o.payment_status AS paymentStatus, o.created_at AS createdAt,
            u.full_name AS studentName, u.student_id AS studentId
       FROM orders o JOIN users u ON u.user_id = o.user_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY o.created_at DESC, o.order_id DESC LIMIT 200`,
    params
  );

  // Attach the foods inside each order, so "View items" can show them.
  // One extra query for all orders on screen, then grouped in JS by order id.
  if (orders.length > 0) {
    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => '?').join(', ');
    const [itemRows] = await pool.query(
      `SELECT order_id AS orderId, food_name AS foodName, quantity,
              unit_price AS unitPrice, subtotal
         FROM order_items
        WHERE order_id IN (${placeholders})
        ORDER BY order_item_id ASC`,
      orderIds
    );
    const itemsByOrder = new Map(orderIds.map((id) => [id, []]));
    for (const row of itemRows) {
      itemsByOrder.get(row.orderId)?.push({
        foodName: row.foodName,
        quantity: Number(row.quantity),
        unitPrice: Number(row.unitPrice),
        subtotal: Number(row.subtotal),
      });
    }
    for (const order of orders) {
      order.items = itemsByOrder.get(order.id) ?? [];
      order.totalAmount = Number(order.totalAmount);
    }
  }

  res.json({ orders });
}

// PATCH /api/admin/orders/:id
export async function updateOrder(req, res) {
  const orderId = parsePositiveInt(req.params.id);
  if (!orderId) throw new HttpError(404, 'Order not found.');
  const { status, paymentStatus } = req.body;
  const changes = [];
  const params = [];
  if (status !== undefined) {
    if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Invalid order status.');
    changes.push('order_status = ?'); params.push(status);
  }
  if (paymentStatus !== undefined) {
    if (!PAYMENT_STATUSES.includes(paymentStatus)) throw new HttpError(400, 'Invalid payment status.');
    changes.push('payment_status = ?'); params.push(paymentStatus);
  }
  if (changes.length === 0) throw new HttpError(400, 'Nothing to update.');
  const [result] = await pool.execute(`UPDATE orders SET ${changes.join(', ')} WHERE order_id = ?`, [...params, orderId]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Order not found.');
  res.json({ message: 'Order updated.' });
}

// DELETE /api/admin/orders/:id
// Removes the order completely (also after paid & completed).
// Its order_items rows are removed automatically by the ON DELETE CASCADE
// foreign key, so nothing is left behind.
export async function deleteOrder(req, res) {
  const orderId = parsePositiveInt(req.params.id);
  if (!orderId) throw new HttpError(404, 'Order not found.');
  const [result] = await pool.execute('DELETE FROM orders WHERE order_id = ?', [orderId]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Order not found.');
  res.json({ message: 'Order deleted.' });
}
