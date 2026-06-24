import { Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';
import { BidStatus, ProjectStatus, ContractStatus } from '@prisma/client';

// 1. Create a Bid on a Project (Freelancer only)
export const createBid = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const projectId = req.params.id as string;
    const { amount, deliveryDays, coverLetter } = req.body;

    if (!req.user || req.user.role !== 'Freelancer') {
      res.status(403).json({ message: 'Only Freelancers can place bids' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    if (project.status !== ProjectStatus.OPEN) {
      res.status(400).json({ message: 'This project is no longer accepting bids' });
      return;
    }

    // Check for existing bid
    const existingBid = await prisma.bid.findUnique({
      where: {
        projectId_freelancerId: {
          projectId,
          freelancerId: req.user.id,
        },
      },
    });

    if (existingBid) {
      res.status(400).json({ message: 'You have already placed a bid on this project' });
      return;
    }

    const bid = await prisma.bid.create({
      data: {
        amount: parseFloat(amount),
        deliveryDays: parseInt(deliveryDays, 10),
        coverLetter,
        projectId,
        freelancerId: req.user.id,
      },
    });

    res.status(201).json(bid);
  } catch (error) {
    res.status(500).json({ message: 'Error placing bid', error });
  }
};

// 2. View Bids on a Project (Client owner only)
export const getProjectBids = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const projectId = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    // Ensure user owns this project or is Admin
    if (project.clientId !== req.user.id && req.user.role !== 'Admin') {
      res.status(403).json({ message: 'Not authorized to view bids for this project' });
      return;
    }

    const bids = await prisma.bid.findMany({
      where: { projectId },
      include: {
        freelancer: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(bids);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bids', error });
  }
};

// 3. Accept or Reject a Bid (Client owner only)
export const updateBidStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bidId = req.params.id as string;
    const { status } = req.body; // ACCEPTED or REJECTED

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const bid = await prisma.bid.findUnique({
      where: { id: bidId },
      include: { project: true },
    });

    if (!bid) {
      res.status(404).json({ message: 'Bid not found' });
      return;
    }

    // Ensure the current user is the owner client of the project
    if (bid.project.clientId !== req.user.id) {
      res.status(403).json({ message: 'Not authorized to modify this bid status' });
      return;
    }

    if (bid.project.status !== ProjectStatus.OPEN) {
      res.status(400).json({ message: 'This project is already in progress or completed' });
      return;
    }

    if (status === 'ACCEPTED') {
      // 1. Update this bid status to ACCEPTED
      const acceptedBid = await prisma.bid.update({
        where: { id: bidId },
        data: { status: BidStatus.ACCEPTED },
      });

      // 2. Reject all other bids for this project
      await prisma.bid.updateMany({
        where: {
          projectId: bid.projectId,
          id: { not: bidId },
        },
        data: { status: BidStatus.REJECTED },
      });

      // 3. Update project status to IN_PROGRESS
      await prisma.project.update({
        where: { id: bid.projectId },
        data: { status: ProjectStatus.IN_PROGRESS },
      });

      // 4. Create an escrow/contract for this milestone
      const contract = await prisma.contract.create({
        data: {
          projectId: bid.projectId,
          clientId: bid.project.clientId,
          freelancerId: bid.freelancerId,
          status: ContractStatus.ACTIVE,
          escrowBalance: 0.0, // Escrow begins unfunded, client funds it next
        },
      });

      res.status(200).json({
        message: 'Bid accepted and contract created successfully',
        bid: acceptedBid,
        contract,
      });
    } else {
      // Reject the single bid
      const rejectedBid = await prisma.bid.update({
        where: { id: bidId },
        data: { status: BidStatus.REJECTED },
      });

      res.status(200).json({
        message: 'Bid rejected successfully',
        bid: rejectedBid,
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error updating bid status', error });
  }
};
