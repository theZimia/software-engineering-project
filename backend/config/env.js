// config/env.js
// Reads the settings from backend/.env (via dotenv) and exposes them as one
// tidy `env` object, so the rest of the code never touches process.env directly.

import dotenv from 'dotenv';

dotenv.config({ quiet: true }); // quiet: don't print the dotenv tip on every start // loads backend/.env into process.env

export const env = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', // XAMPP's default root password is empty
    database: process.env.DB_NAME || 'foodiego_db',
  },
};

// Called once when the server starts. Stops the server early with a clear
// message instead of failing later in a confusing way.
export function assertEnv() {
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    throw new Error(
      'JWT_SECRET is missing or too short. Copy .env.example to .env and set JWT_SECRET to a long random text (at least 16 characters).'
    );
  }
}
