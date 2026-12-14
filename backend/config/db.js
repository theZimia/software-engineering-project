// config/db.js
// Creates ONE shared connection pool to MySQL (XAMPP / MariaDB).
//
// A "pool" keeps several connections open and hands one out for each query,
// which is much faster than opening a new connection for every request.
// Controllers do:   const [rows] = await pool.execute('SELECT ...', [values]);

import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  // DECIMAL columns (prices) come back as real JavaScript numbers instead of strings.
  decimalNumbers: true,
  // Dates are exchanged with MySQL in UTC; the browser then shows them in the
  // viewer's own time zone (Bangladesh time for our students).
  timezone: 'Z',
});

// Every new connection must also use UTC inside MySQL, otherwise the
// "order date and time" on receipts could be shifted by a few hours.
pool.pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+00:00'");
});
