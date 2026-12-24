// scripts/seedAdmin.js     Run with:  npm run seed:admin
// Creates the 3 admin accounts (IDs ending 33, 46, 55).
// Admin password is "admin". Username is university email.
// No public admin registration: only this script creates admins.
// Running again resets their password to "admin".
import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';
import { ADMIN_STUDENT_IDS, buildUniversityEmail } from '../config/studentRules.js';

const adminPassword = 'admin';

async function main() {
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  for (const adminId of ADMIN_STUDENT_IDS) {
    const adminName = `Admin ${adminId.slice(-2)}`;
    const adminEmail = buildUniversityEmail(adminId);
    const [existing] = await pool.execute('SELECT user_id FROM users WHERE student_id = ?', [adminId]);
    if (existing.length > 0) {
      await pool.execute("UPDATE users SET password_hash = ?, role = 'admin', full_name = ?, email = ? WHERE user_id = ?", [passwordHash, adminName, adminEmail, existing[0].user_id]);
      console.log(`Admin ${adminId} updated.`);
    } else {
      await pool.execute("INSERT INTO users (full_name, email, student_id, password_hash, role) VALUES (?, ?, ?, ?, 'admin')", [adminName, adminEmail, adminId, passwordHash]);
      console.log(`Admin ${adminId} created.`);
    }
  }
}
try { await main(); } catch (error) { console.error('Could not create admins:', error.message); process.exitCode = 1; } finally { await pool.end(); }
