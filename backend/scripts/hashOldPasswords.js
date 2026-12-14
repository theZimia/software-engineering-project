// scripts/hashOldPasswords.js     Run with:  npm run hash-passwords
// ------------------------------------------------------------------
// The OLD team database stored passwords as PLAIN TEXT (a serious security problem).
// This script finds every password that is not yet a bcrypt hash and replaces it
// with a proper bcrypt hash. It is safe to run many times: values that are already
// hashes are skipped. It never prints any password.
//
// After running it, the old accounts can log in with the same password as before.
// (Admins: change the password anytime by running  npm run seed:admin.)
// ------------------------------------------------------------------

import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';

try {
  // bcrypt hashes always begin with $2a$, $2b$ or $2y$.
  const [rows] = await pool.execute("SELECT user_id, password_hash FROM users WHERE password_hash NOT LIKE '$2%'");

  for (const row of rows) {
    const hash = await bcrypt.hash(row.password_hash, 10);
    await pool.execute('UPDATE users SET password_hash = ? WHERE user_id = ?', [hash, row.user_id]);
  }
  console.log(`Done. ${rows.length} plain-text password(s) were converted to bcrypt hashes.`);
} catch (error) {
  console.error('Could not hash the passwords:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
