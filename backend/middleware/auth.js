// middleware/auth.js
// ------------------------------------------------------------------
// AUTHENTICATION  = "Who are you?"   -> requireAuth
// AUTHORIZATION   = "Are you allowed?" -> requireAdmin
//
// Express runs middleware functions in order BEFORE the controller:
//     router.get('/orders/mine', requireAuth, listMyOrders)
// If the middleware calls next() the request continues; if it throws, the
// request stops and an error response is sent.
// ------------------------------------------------------------------

import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export async function requireAuth(req, res, next) {
  // The browser sends:  Authorization: Bearer <token>
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Please log in to continue.');
  }

  let payload;
  try {
    // verify() checks the signature (was this token created with OUR secret?)
    // and the expiry time. Forged or expired tokens throw an error.
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }

  // We read the user from the database on every request instead of trusting
  // the role stored inside the token. So if an admin is removed or a role
  // changes, it takes effect immediately.
  const [rows] = await pool.execute(
    'SELECT user_id, full_name, student_id, email, role FROM users WHERE user_id = ?',
    [payload.userId]
  );
  if (rows.length === 0) {
    throw new HttpError(401, 'This account no longer exists. Please log in again.');
  }

  const user = rows[0];
  req.user = {
    id: user.user_id,
    fullName: user.full_name,
    studentId: user.student_id,
    email: user.email,
    role: user.role,
  };
  next();
}

// Must be placed AFTER requireAuth (it needs req.user).
// 403 = "I know who you are, but you may not do this."
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    throw new HttpError(403, 'Only administrators can do this.');
  }
  next();
}
