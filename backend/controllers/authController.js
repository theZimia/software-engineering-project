// controllers/authController.js
// Student registration, login and "who am I?".
//
// Flow:  register/login -> bcrypt checks the password -> we create a JWT token
//        -> the browser stores it and sends it back in the Authorization header
//        (see middleware/auth.js, which verifies it on protected routes).

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import * as rules from '../config/studentRules.js';
import { HttpError } from '../utils/httpError.js';
import { cleanText } from '../utils/validators.js';

// How much work bcrypt does. Higher = safer but slower. 10 is a common default.
const BCRYPT_ROUNDS = 10;

// The token only contains the user's id. The role is read fresh from the database.
function createToken(userId) {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

// What we are allowed to send to the browser. NOTE: password_hash is never included.
function toPublicUser(row) {
  return {
    id: row.user_id,
    fullName: row.full_name,
    studentId: row.student_id,
    email: row.email,
    role: row.role,
  };
}

// GET /api/auth/student-rules  (public)
// Lets the React registration form use the SAME rules as the server, so the
// student-ID format only has to be changed in config/studentRules.js.
export function getStudentRules(req, res) {
  res.json({
    studentIdPattern: rules.STUDENT_ID_PATTERN.source,
    studentIdMessage: rules.STUDENT_ID_MESSAGE,
    emailDomain: rules.UNIVERSITY_EMAIL_DOMAIN,
    passwordMinLength: rules.PASSWORD_MIN_LENGTH,
    passwordMaxLength: rules.PASSWORD_MAX_LENGTH,
    fullNameMinLength: rules.FULL_NAME_MIN_LENGTH,
    fullNameMaxLength: rules.FULL_NAME_MAX_LENGTH,
  });
}

// POST /api/auth/register  (public)  body: { fullName, studentId, password, confirmPassword }
export async function register(req, res) {
  const fullName = cleanText(req.body.fullName);
  const studentId = cleanText(req.body.studentId);
  const { password, confirmPassword } = req.body;

  // ---- 1. Validate on the server (the browser's checks can be bypassed) ----
  const errors = {};

  if (fullName.length < rules.FULL_NAME_MIN_LENGTH || fullName.length > rules.FULL_NAME_MAX_LENGTH) {
    errors.fullName = `Full name must be ${rules.FULL_NAME_MIN_LENGTH}-${rules.FULL_NAME_MAX_LENGTH} characters.`;
  }
  if (!rules.STUDENT_ID_PATTERN.test(studentId)) {
    errors.studentId = rules.STUDENT_ID_MESSAGE;
  }
  if (typeof password !== 'string' || password.length < rules.PASSWORD_MIN_LENGTH) {
    errors.password = `Password must be at least ${rules.PASSWORD_MIN_LENGTH} characters.`;
  } else if (password.length > rules.PASSWORD_MAX_LENGTH) {
    errors.password = `Password must be at most ${rules.PASSWORD_MAX_LENGTH} characters.`;
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must contain at least one letter and one number.';
  }
  if (!errors.password && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  }

  // ---- 2. The e-mail is generated, never typed by the student ----
  const email = rules.buildUniversityEmail(studentId);

  // ---- 3. Reject duplicates with a friendly message ----
  const [existing] = await pool.execute(
    'SELECT user_id FROM users WHERE student_id = ? OR email = ? LIMIT 1',
    [studentId, email]
  );
  if (existing.length > 0) {
    throw new HttpError(409, 'This student ID is already registered.', {
      studentId: 'This student ID is already registered. Try logging in instead.',
    });
  }

  // ---- 4. Hash the password and save the user ----
  // The role is ALWAYS 'customer' here. We never read a role from the request,
  // so nobody can register themselves as an admin.
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  let result;
  try {
    [result] = await pool.execute(
      `INSERT INTO users (full_name, email, student_id, password_hash, role)
       VALUES (?, ?, ?, ?, 'customer')`,
      [fullName, email, studentId, passwordHash]
    );
  } catch (error) {
    // Two people registering the same ID at the exact same moment: MySQL's
    // UNIQUE key is the final safety net.
    if (error.code === 'ER_DUP_ENTRY') {
      throw new HttpError(409, 'This student ID is already registered.', {
        studentId: 'This student ID is already registered. Try logging in instead.',
      });
    }
    throw error;
  }

  const user = { user_id: result.insertId, full_name: fullName, email, student_id: studentId, role: 'customer' };
  res.status(201).json({ token: createToken(user.user_id), user: toPublicUser(user) });
}

// POST /api/auth/login  (public)  body: { studentId, password }
// Admins use this same endpoint with the admin ID created by `npm run seed:admin`.
export async function login(req, res) {
  const studentId = cleanText(req.body.studentId);
  const { password } = req.body;

  if (!studentId || typeof password !== 'string' || password === '') {
    throw new HttpError(400, 'Please enter your student ID and password.');
  }

  const [rows] = await pool.execute('SELECT * FROM users WHERE student_id = ?', [studentId]);
  const user = rows[0];

  // bcrypt.compare hashes the typed password again and compares it with the stored hash.
  // Unknown ID and wrong password give the SAME message, so attackers cannot
  // find out which student IDs exist.
  const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!passwordMatches) {
    throw new HttpError(401, 'Invalid student ID or password.');
  }

  res.json({ token: createToken(user.user_id), user: toPublicUser(user) });
}

// GET /api/auth/me  (needs login) - the React app calls this when the page reloads
// to check that the saved token is still valid.
export function getMe(req, res) {
  res.json({ user: req.user });
}
