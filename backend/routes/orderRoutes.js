// routes/orderRoutes.js - URLs that start with /api/orders
// Every route here needs a logged-in user (students and admins).
import { Router } from 'express';
import { createOrder, getReceipt, listMyOrders } from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth); // applies to every route below

router.post('/', createOrder); //                checkout
router.get('/mine', listMyOrders); //             my order history  (must stay ABOVE '/:orderNumber')
router.get('/:orderNumber', getReceipt); //       one receipt

export default router;
