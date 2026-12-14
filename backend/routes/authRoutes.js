// routes/authRoutes.js - URLs that start with /api/auth
import { Router } from 'express';
import { getMe, getStudentRules, login, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/student-rules', getStudentRules); // public
router.post('/register', register); //            public (always creates a student, never an admin)
router.post('/login', login); //                  public
router.get('/me', requireAuth, getMe); //         needs a valid token

export default router;
