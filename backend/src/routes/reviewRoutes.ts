import express from 'express';
import { createReview, getUserReviews } from '../controllers/reviewController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/', protect, createReview);
router.get('/user/:id', getUserReviews);

export default router;
