import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

// 1. Post a Review (Client or Freelancer on a completed project contract)
export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { rating, comment, projectId, revieweeId } = req.body;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const ratingVal = parseInt(rating, 10);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
      return;
    }

    // Verify contract exists and is COMPLETED
    const contract = await prisma.contract.findFirst({
      where: {
        projectId,
        status: 'COMPLETED',
      },
    });

    if (!contract) {
      res.status(400).json({ message: 'You can only review participants of completed project contracts' });
      return;
    }

    // Verify the user is either Client or Freelancer on this contract
    if (contract.clientId !== req.user.id && contract.freelancerId !== req.user.id) {
      res.status(403).json({ message: 'You were not a participant in this project contract' });
      return;
    }

    // Check if review has already been submitted by this reviewer for this project
    const existingReview = await prisma.review.findFirst({
      where: {
        projectId,
        reviewerId: req.user.id,
      },
    });

    if (existingReview) {
      res.status(400).json({ message: 'You have already submitted a review for this project' });
      return;
    }

    const review = await prisma.review.create({
      data: {
        rating: ratingVal,
        comment: comment || '',
        projectId,
        reviewerId: req.user.id,
        revieweeId,
      },
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: 'Error creating review', error });
  }
};

// 2. Get reviews received by a specific user
export const getUserReviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id as string;

    const reviews = await prisma.review.findMany({
      where: { revieweeId: userId },
      include: {
        reviewer: {
          select: { name: true, role: true },
        },
        project: {
          select: { title: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving user reviews', error });
  }
};
