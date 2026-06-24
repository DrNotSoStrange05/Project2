import express from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  getProjectMessages,
  updateProject,
  deleteProject,
} from '../controllers/projectController';
import { protect, requireRoles } from '../middleware/authMiddleware';
import { validateRequest, projectSchema } from '../middleware/validationMiddleware';

const router = express.Router();

router.post('/', protect, requireRoles('Client'), validateRequest(projectSchema), createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.get('/:id/messages', protect, getProjectMessages);
router.put('/:id', protect, requireRoles('Client'), updateProject);
router.delete('/:id', protect, requireRoles('Client'), deleteProject);

export default router;