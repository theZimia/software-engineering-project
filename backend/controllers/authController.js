// controllers/authController.js
// Student registration, login and "who am I?".
// Rule: only IDs 241400001-241400060. Username is university email,
// password is the student ID. Admins (33, 46, 55) use password 'admin'.

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import * as rules from '../config/studentRules.js';
import { HttpError } from '../utils/httpError.js';
import { cleanText } from '../utils/validators.js';

const BCRYPT_ROUNDS = 10;
function createToken(userId) { return jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn }); }
function toPublicUser(row) { return { id: row.user_id, fullName: row.full_name, studentId: row.student_id, email: row.email, role: row.role }; }

export function getStudentRules(req, res) {
  res.json({ studentIdPattern: rules.STUDENT_ID_PATTERN.source, studentIdMessage: rules.STUDENT_ID_MESSAGE, emailDomain: rules.UNIVERSITY_EMAIL_DOMAIN, passwordMinLength: rules.PASSWORD_MIN_LENGTH, passwordMaxLength: rules.PASSWORD_MAX_LENGTH, fullNameMinLength: rules.FULL_NAME_MIN_LENGTH, fullNameMaxLength: rules.FULL_NAME_MAX_LENGTH });
}

// POST /api/auth/register body: { fullName, studentId, password }
export async function register(req, res) {
  const fullName = cleanText(req.body.fullName);
  const studentId = cleanText(req.body.studentId);
  const password = req.body.password || studentId;
  const errors = {};
  if (fullName.length < rules.FULL_NAME_MIN_LENGTH || fullName.length > rules.FULL_NAME_MAX_LENGTH) errors.fullName = 'Full name is required.';
  if (!rules.STUDENT_ID_PATTERN.test(studentId)) errors.studentId = rules.STUDENT_ID_MESSAGE;
  if (password !== studentId) errors.password = 'Password must be your student ID.';
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  const email = rules.buildUniversityEmail(studentId);
  const [existing] = await pool.execute('SELECT user_id FROM users WHERE student_id = ? OR email = ? LIMIT 1', [studentId, email]);
  if (existing.length) throw new HttpError(409, 'This student ID is already registered.', { studentId: 'This student ID is already registered. Try logging in instead.' });
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const [result] = await pool.execute(`INSERT INTO users (full_name, email, student_id, password_hash, role) VALUES (?, ?, ?, ?, 'customer')`, [fullName, email, studentId, passwordHash]);
  const user = { user_id: result.insertId, full_name: fullName, email, student_id: studentId, role: 'customer' };
  res.status(201).json({ token: createToken(user.user_id), user: toPublicUser(user) });
}

// POST /api/auth/login body: { email or studentId, password }
export async function login(req, res) {
  const loginId = cleanText(req.body.email || req.body.studentId || req.body.username);
  const { password } = req.body;
  if (!loginId || typeof password !== 'string' || password === '') throw new HttpError(400, 'Please enter your university email and password.');
  const studentId = loginId.includes('@') ? loginId.split('@')[0] : loginId;
  if (!rules.STUDENT_ID_PATTERN.test(studentId)) throw new HttpError(401, 'Invalid email or password.');
  const [rows] = await pool.execute('SELECT * FROM users WHERE student_id = ?', [studentId]);
  const user = rows[0];
  const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!passwordMatches) throw new HttpError(401, 'Invalid email or password.');
  res.json({ token: createToken(user.user_id), user: toPublicUser(user) });
}

export function getMe(req, res) { res.json({ user: req.user }); }
