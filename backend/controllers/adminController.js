// controllers/adminController.js
// Admin dashboard figures and order management for the cashier.
// Every route that uses these functions is protected by requireAuth + requireAdmin
// (see routes/adminRoutes.js), so a normal student can never reach them.

import { pool } from '../config/db.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../config/orderRules.js';
import { HttpError } from '../utils/httpError.js';
import { cleanText, escapeLike, parsePositiveInt } from '../utils/validators.js';

// GET /api/admin/stats
// Every number is calculated by MySQL from real rows - nothing is guessed or hardcoded.
export async function getStats(req, res) {
  const [rows] = await pool.execute(
    `SELECT
        (SELECT COUNT(*) FROM orders)                                          AS totalOrders,
        (SELECT COUNT(*) FROM orders WHERE order_status = 'pending')           AS pendingOrders,
        (SELECT COUNT(*) FROM food_items)                                      AS totalFoods,
        (SELECT COUNT(*) FROM food_items WHERE availability = 1)               AS availableFoods,
        -- "Order value" = total of all orders that were not rejected or canceled.
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders
          WHERE order_status NOT IN ('rejected', 'canceled'))                  AS totalOrderValue,
        -- "Collected" = only orders the cashier has marked as paid.
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders
          WHERE payment_status = 'paid' AND order_status NOT IN ('rejected', 'canceled')) AS collectedAmount`
  );
  res.json({ stats: rows[0] });
}

// GET /api/admin/orders?status=pending&search=FG-2026
// `search` matches the receipt number or the student ID.
export async function listOrders(req, res) {
  const conditions = ['1 = 1']; // "1 = 1" is always true; lets us append "AND ..." easily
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
    `SELECT o.order_id       AS id,
            o.order_number   AS orderNumber,
            o.total_amount   AS totalAmount,
            o.order_status   AS status,
            o.payment_status AS paymentStatus,
            o.created_at     AS createdAt,
            u.full_name      AS studentName,
            u.student_id     AS studentId
       FROM orders o
       JOIN users u ON u.user_id = o.user_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY o.created_at DESC, o.order_id DESC
      LIMIT 200`,
    params
  );
  res.json({ orders });
}

// PATCH /api/admin/orders/:id    body: { status?: 'completed', paymentStatus?: 'paid' }
// The cashier uses this after collecting the money.
export async function updateOrder(req, res) {
  const orderId = parsePositiveInt(req.params.id);
  if (!orderId) throw new HttpError(404, 'Order not found.');

  const { status, paymentStatus } = req.body;
  const changes = [];
  const params = [];

  if (status !== undefined) {
    if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Invalid order status.');
    changes.push('order_status = ?');
    params.push(status);
  }
  if (paymentStatus !== undefined) {
    if (!PAYMENT_STATUSES.includes(paymentStatus)) throw new HttpError(400, 'Invalid payment status.');
    changes.push('payment_status = ?');
    params.push(paymentStatus);
  }
  if (changes.length === 0) throw new HttpError(400, 'Nothing to update.');

  const [result] = await pool.execute(`UPDATE orders SET ${changes.join(', ')} WHERE order_id = ?`, [
    ...params,
    orderId,
  ]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Order not found.');

  res.json({ message: 'Order updated.' });
}
