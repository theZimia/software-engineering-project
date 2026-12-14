// scripts/seedAdmin.js     Run with:  npm run seed:admin
// ------------------------------------------------------------------
// Creates (or resets the password of) the ADMIN account.
// There is deliberately NO public admin registration page: the only way to get
// an admin is to run this script on the server with the password in backend/.env.
//
//   .env:  ADMIN_STUDENT_ID=admin   ADMIN_NAME=FoodieGo Admin   ADMIN_PASSWORD=<your password>
//
// The password never appears in Git or in the SQL files. Running the script again
// simply sets a new password for the same admin.
// ------------------------------------------------------------------

import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';

const adminId = (process.env.ADMIN_STUDENT_ID || 'admin').trim();
const adminName = (process.env.ADMIN_NAME || 'FoodieGo Admin').trim();
const adminPassword = process.env.ADMIN_PASSWORD || '';

async function main() {
  if (adminPassword.length < 8) {
    console.error('Set ADMIN_PASSWORD (at least 8 characters) in backend/.env and run this command again.');
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  // This e-mail is only a label for the admin row; it does not need to be real.
  const adminEmail = `${adminId}@foodiego.local`;

  const [existing] = await pool.execute('SELECT user_id FROM users WHERE student_id = ?', [adminId]);

  if (existing.length > 0) {
    // The admin ID already exists -> promote it to admin and set the new password.
    await pool.execute("UPDATE users SET password_hash = ?, role = 'admin', full_name = ? WHERE user_id = ?", [
      passwordHash,
      adminName,
      existing[0].user_id,
    ]);
    console.log(`Admin "${adminId}" already existed: password updated and role set to admin.`);
  } else {
    await pool.execute(
      "INSERT INTO users (full_name, email, student_id, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
      [adminName, adminEmail, adminId, passwordHash]
    );
    console.log(`Admin "${adminId}" created. Log in on the website with this ID and your ADMIN_PASSWORD.`);
  }
}

try {
  await main();
} catch (error) {
  console.error('Could not create the admin:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
