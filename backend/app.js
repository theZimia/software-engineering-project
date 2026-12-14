// app.js
// Builds the Express application: middleware, static picture folders and routes.
// It does NOT start listening (server.js does that), so the automated tests can
// import this file and start their own temporary server.

import cors from 'cors';
import express from 'express';
import { pool } from './config/db.js';
import { env } from './config/env.js';
import { FOOD_IMAGES_DIR, UPLOADS_DIR } from './config/paths.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { categoryRouter, foodRouter } from './routes/foodRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

const app = express();

app.disable('x-powered-by'); // don't advertise "Express" to strangers

// CORS: the browser only lets our own React site (CLIENT_URL) call this API.
app.use(cors({ origin: env.clientUrl }));

// Turns JSON request bodies into req.body. The size limit blocks huge payloads.
app.use(express.json({ limit: '100kb' }));

// Pictures: demo photos and admin uploads are plain files served by URL.
app.use('/food-images', express.static(FOOD_IMAGES_DIR, { maxAge: '7d' }));
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '1d' }));

// Quick check that the server AND the database are alive:  GET /api/health
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unreachable' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/foods', foodRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', notFound); // unknown /api/... URL -> JSON 404
app.use(errorHandler); //     MUST be last: catches every error thrown above

export default app;
