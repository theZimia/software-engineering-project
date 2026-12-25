// server.js
// Starts the FoodieGo API:   npm start   (or  npm run dev  to restart on file changes)

import app from './app.js';
import { pool } from './config/db.js';
import { assertEnv, env } from './config/env.js';

app.get("/", (req, res) => {
  res.json({
    message: "FoodieGo API is running!",
    status: "success",
  });
});

try {
  assertEnv(); // refuse to start without a proper JWT_SECRET

  // Fail early with a helpful message if MySQL (XAMPP) is not running.
  await pool.query('SELECT 1');
  console.log(`MySQL connected (database: ${env.db.database})`);

  app.listen(env.port, () => {
    console.log(`FoodieGo API running on http://localhost:${env.port}`);
  });
} catch (error) {
  console.error('\nCould not start the server:', error.message);
  if (error.code === 'ECONNREFUSED') console.error('-> Is MySQL started in the XAMPP control panel?');
  if (error.code === 'ER_BAD_DB_ERROR') console.error('-> The database does not exist yet. Import database/schema.sql first.');
  if (error.code === 'ER_ACCESS_DENIED_ERROR') console.error('-> Check DB_USER / DB_PASSWORD in backend/.env');
  process.exit(1);
}
