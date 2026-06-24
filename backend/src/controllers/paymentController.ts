import { Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';
import { ContractStatus, ProjectStatus } from '@prisma/client';
import Stripe from 'stripe';

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' as any })
  : null;

// 1. Fund a project milestone (Escrow Authorization)
export const fundMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { contractId, paymentMethodId } = req.body;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { project: true },
    });

    if (!contract) {
      res.status(404).json({ message: 'Contract not found' });
      return;
    }

    if (contract.clientId !== req.user.id) {
      res.status(403).json({ message: 'Only the project Client can fund this milestone' });
      return;
    }

    if (contract.status !== ContractStatus.ACTIVE) {
      res.status(400).json({ message: `Contract is in ${contract.status} status and cannot be funded.` });
      return;
    }

    // Determine the fund amount (from the accepted bid or project budget fallback)
    const acceptedBid = await prisma.bid.findFirst({
      where: {
        projectId: contract.projectId,
        status: 'ACCEPTED',
      },
    });

    const amount = acceptedBid ? acceptedBid.amount : contract.project.budget;

    let stripeIntentId = 'simulated_intent_id_' + Date.now();
    let statusMessage = 'Simulated Escrow funding successful (Mock Mode)';

    if (stripe) {
      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount * 100),
          currency: 'usd',
          payment_method: paymentMethodId || 'pm_card_visa',
          confirm: true,
          capture_method: 'manual',
          description: `Escrow funding for Project: ${contract.project.title}`,
          return_url: 'http://localhost:5173/dashboard',
        });

        stripeIntentId = paymentIntent.id;
        statusMessage = 'Stripe Escrow payment authorized successfully';
      } catch (stripeError: any) {
        res.status(400).json({ message: 'Stripe escrow authorization failed', error: stripeError.message });
        return;
      }
    }

    // Update contract status to MILESTONE_PENDING and assign the escrow balance
    const updatedContract = await prisma.contract.update({
      where: { id: contractId },
      data: {
        status: ContractStatus.MILESTONE_PENDING,
        escrowBalance: amount,
      },
    });

    res.status(200).json({
      message: statusMessage,
      contract: updatedContract,
      amount,
      paymentIntentId: stripeIntentId,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error funding milestone', error });
  }
};

// 2. Release Escrow Funds to Freelancer
export const releaseMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { contractId, paymentIntentId } = req.body;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { project: true },
    });

    if (!contract) {
      res.status(404).json({ message: 'Contract not found' });
      return;
    }

    if (contract.clientId !== req.user.id) {
      res.status(403).json({ message: 'Only the project Client can release funds' });
      return;
    }

    if (contract.status !== ContractStatus.MILESTONE_PENDING && contract.status !== ContractStatus.DISPUTED) {
      res.status(400).json({ message: 'No pending escrow funds found to release.' });
      return;
    }

    let statusMessage = 'Simulated Escrow release successful (Mock Mode)';

    if (stripe && paymentIntentId && !paymentIntentId.startsWith('simulated_')) {
      try {
        await stripe.paymentIntents.capture(paymentIntentId);
        statusMessage = 'Stripe Escrow payment captured successfully and released';
      } catch (stripeError: any) {
        res.status(400).json({ message: 'Stripe escrow release capture failed', error: stripeError.message });
        return;
      }
    }

    const releasedAmount = contract.escrowBalance;

    // 1. Set escrowBalance to 0 and contract status to COMPLETED
    const updatedContract = await prisma.contract.update({
      where: { id: contractId },
      data: {
        status: ContractStatus.COMPLETED,
        escrowBalance: 0.0,
      },
    });

    // 2. Mark project as COMPLETED
    await prisma.project.update({
      where: { id: contract.projectId },
      data: {
        status: ProjectStatus.COMPLETED,
      },
    });

    res.status(200).json({
      message: statusMessage,
      contract: updatedContract,
      releasedAmount,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error releasing escrow funds', error });
  }
};

// 3. Create Escrow explicitly (POST /api/payments/escrow)
export const createEscrowPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { contractId, amount } = req.body;

    if (!req.user || req.user.role !== 'Client') {
      res.status(403).json({ message: 'Only Clients can execute payments' });
      return;
    }

    const contract = await prisma.contract.update({
      where: { id: contractId },
      data: {
        escrowBalance: parseFloat(amount),
        status: ContractStatus.MILESTONE_PENDING,
      },
    });

    res.status(200).json({
      message: 'Escrow payment created successfully',
      contract,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating escrow payment', error });
  }
};

// 4. Get Payment History logs (GET /api/payments/history)
export const getPaymentHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const userId = req.user.id;
    const role = req.user.role;

    let whereClause = {};
    if (role === 'Client') {
      whereClause = { clientId: userId };
    } else if (role === 'Freelancer') {
      whereClause = { freelancerId: userId };
    }

    const contracts = await prisma.contract.findMany({
      where: whereClause,
      include: {
        project: { select: { title: true, budget: true } },
        client: { select: { name: true } },
        freelancer: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const history: any[] = [];

    contracts.forEach((c) => {
      // If contract is active, pending, or completed, add appropriate history rows
      if (c.status === ContractStatus.MILESTONE_PENDING || c.status === ContractStatus.COMPLETED || c.status === ContractStatus.DISPUTED) {
        history.push({
          id: `fund-${c.id}`,
          type: 'Escrow Funded',
          amount: c.escrowBalance || c.project?.budget || 0,
          date: c.createdAt,
          projectName: c.project?.title,
          client: c.client?.name,
          freelancer: c.freelancer?.name,
          status: 'Successful',
        });
      }

      if (c.status === ContractStatus.COMPLETED) {
        history.push({
          id: `release-${c.id}`,
          type: 'Escrow Released',
          amount: c.project?.budget || 0,
          date: c.createdAt,
          projectName: c.project?.title,
          client: c.client?.name,
          freelancer: c.freelancer?.name,
          status: 'Successful',
        });
      }
    });

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving payment history', error });
  }
};
