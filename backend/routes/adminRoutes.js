// routes/adminRoutes.js - URLs that start with /api/admin
// ONE line below protects every route in this file: first the user must be logged in
// (requireAuth), then must be an admin (requireAdmin). Students get 403 Forbidden.
import { Router } from 'express';
import { deleteOrder, getSaleInsights, getStats, listOrders, updateOrder } from '../controllers/adminController.js';
import {
  createFood,
  deleteFood,
  listAllFoods,
  setAvailability,
  updateFood,
} from '../controllers/adminFoodController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { uploadFoodImage } from '../middleware/upload.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/stats', getStats);
router.get('/sale-insights', getSaleInsights);

router.get('/foods', listAllFoods);
router.post('/foods', uploadFoodImage, createFood); //          uploadFoodImage reads the picture first
router.put('/foods/:id', uploadFoodImage, updateFood);
router.patch('/foods/:id/availability', setAvailability);
router.delete('/foods/:id', deleteFood);

router.get('/orders', listOrders);
router.patch('/orders/:id', updateOrder);
router.delete('/orders/:id', deleteOrder);

export default router;
