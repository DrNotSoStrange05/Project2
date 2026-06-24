import express from 'express';
import { registerUser, loginUser, refreshAccessToken, getMe } from '../controllers/authController';
import { validateRequest, registerSchema, loginSchema } from '../middleware/validationMiddleware';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/register', validateRequest(registerSchema), registerUser);
router.post('/login', validateRequest(loginSchema), loginUser);
router.post('/refresh', refreshAccessToken);
router.get('/me', protect, getMe);

export default router;