import express from 'express';
import {
  getConversations,
  getMessagesByConversationId,
  sendMessageRest,
} from '../controllers/conversationController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', protect, getConversations);
router.get('/:id/messages', protect, getMessagesByConversationId);
router.post('/:id/messages', protect, sendMessageRest);

export default router;
