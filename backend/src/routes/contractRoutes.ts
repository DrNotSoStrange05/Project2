import express from 'express';
import {
  getContracts,
  getContractById,
  createContract,
  updateMilestone,
  submitDeliverable,
  approveDeliverable,
} from '../controllers/contractController';
import { protect, requireRoles } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';

const router = express.Router();

router.get('/', protect, getContracts);
router.get('/:id', protect, getContractById);
router.post('/', protect, requireRoles('Client'), createContract);
router.put('/:id/milestones', protect, updateMilestone);
router.post('/:id/submit', protect, requireRoles('Freelancer'), upload.single('file'), submitDeliverable);
router.post('/:id/approve', protect, requireRoles('Client'), approveDeliverable);

export default router;
