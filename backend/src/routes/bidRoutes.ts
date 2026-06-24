import express from 'express';
import { createBid, getProjectBids, updateBidStatus } from '../controllers/bidController';
import { protect, requireRoles } from '../middleware/authMiddleware';
import { validateRequest, bidSchema, bidStatusSchema } from '../middleware/validationMiddleware';

const router = express.Router();

// Freelancer places a bid
router.post('/projects/:id/bids', protect, requireRoles('Freelancer'), validateRequest(bidSchema), createBid);

// Client views bids for a project
router.get('/projects/:id/bids', protect, requireRoles('Client', 'Admin'), getProjectBids);

// Client accepts/rejects a bid
router.put('/bids/:id/status', protect, requireRoles('Client'), validateRequest(bidStatusSchema), updateBidStatus);

export default router;
