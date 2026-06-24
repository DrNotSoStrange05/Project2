import { Request, Response } from 'express';
import prisma from '../config/db';

// 1. Get analytical aggregates for platform activity
export const getAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const userCounts = await prisma.user.groupBy({
      by: ['role'],
      _count: { _all: true },
    });

    const projectCounts = await prisma.project.groupBy({
      by: ['status'],
      _count: { _all: true },
    });

    const contractCounts = await prisma.contract.groupBy({
      by: ['status'],
      _count: { _all: true },
    });

    const escrowSum = await prisma.contract.aggregate({
      _sum: {
        escrowBalance: true,
      },
    });

    const completedContracts = await prisma.contract.findMany({
      where: { status: 'COMPLETED' },
      include: { project: true },
    });

    const totalReleased = completedContracts.reduce((sum, contract) => sum + contract.project.budget, 0);

    res.status(200).json({
      users: userCounts.reduce((acc: any, curr) => {
        acc[curr.role] = curr._count._all;
        return acc;
      }, { Client: 0, Freelancer: 0, Admin: 0 }),
      projects: projectCounts.reduce((acc: any, curr) => {
        acc[curr.status] = curr._count._all;
        return acc;
      }, { OPEN: 0, IN_PROGRESS: 0, COMPLETED: 0, CANCELLED: 0 }),
      contracts: contractCounts.reduce((acc: any, curr) => {
        acc[curr.status] = acc[curr.status] || 0;
        acc[curr.status] += curr._count._all;
        return acc;
      }, {}),
      totalEscrowBalance: escrowSum._sum.escrowBalance || 0,
      totalReleasedFunds: totalReleased,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics', error });
  }
};

// 2. Suspend (Ban) or Unsuspend a user by toggling isVerified to false/true
export const banUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { ban } = req.body; // boolean

    const user = await prisma.user.update({
      where: { id },
      data: { isVerified: !ban },
    });

    res.status(200).json({
      message: ban ? 'User suspended (unverified) successfully' : 'User reinstated (verified) successfully',
      user: { id: user.id, name: user.name, isVerified: user.isVerified, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error changing user verification status', error });
  }
};

// 3. Get all registered user profiles (Admin only)
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user list', error });
  }
};

// 4. Verify user verification status explicitly
export const verifyUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { isVerified } = req.body; // boolean

    const user = await prisma.user.update({
      where: { id },
      data: { isVerified: !!isVerified },
    });

    res.status(200).json({
      message: isVerified ? 'User verified successfully' : 'User unverified successfully',
      user: { id: user.id, name: user.name, isVerified: user.isVerified, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error changing user verification status', error });
  }
};
