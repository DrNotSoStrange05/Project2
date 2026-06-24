import express from 'express';
import { getAnalytics, banUser, getUsers, verifyUser } from '../controllers/adminController';
import { protect, requireRoles } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/analytics', protect, requireRoles('Admin'), getAnalytics);
router.put('/users/:id/ban', protect, requireRoles('Admin'), banUser);
router.get('/users', protect, requireRoles('Admin'), getUsers);
router.put('/users/:id/verify', protect, requireRoles('Admin'), verifyUser);

export default router;
