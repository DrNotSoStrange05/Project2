import express from 'express';
import { fundMilestone, releaseMilestone, createEscrowPayment, getPaymentHistory } from '../controllers/paymentController';
import { protect, requireRoles } from '../middleware/authMiddleware';

const router = express.Router();

// Clients authorize/escrow fund milestones
router.post('/fund', protect, requireRoles('Client'), fundMilestone);

// Clients release escrow funds to Freelancers
router.post('/release', protect, requireRoles('Client'), releaseMilestone);

// Create escrow payment explicitly
router.post('/escrow', protect, requireRoles('Client'), createEscrowPayment);

// Retrieve payment history logs
router.get('/history', protect, getPaymentHistory);

export default router;
