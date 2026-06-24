import { Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';
import { ContractStatus, ProjectStatus } from '@prisma/client';

// 1. Get all contracts for the logged-in user (Client or Freelancer)
export const getContracts = async (req: AuthRequest, res: Response): Promise<void> => {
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
    } else if (role !== 'Admin') {
      whereClause = {};
    }

    const contracts = await prisma.contract.findMany({
      where: whereClause,
      include: {
        project: true,
        client: {
          select: { id: true, name: true, email: true },
        },
        freelancer: {
          select: { id: true, name: true, email: true },
        },
        deliverables: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(contracts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching contracts', error });
  }
};

// 2. Get details of a single contract
export const getContractById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const contract = await prisma.contract.findUnique({
      where: { id },
      include: {
        project: true,
        client: {
          select: { id: true, name: true, email: true },
        },
        freelancer: {
          select: { id: true, name: true, email: true },
        },
        deliverables: true,
      },
    });

    if (!contract) {
      res.status(404).json({ message: 'Contract not found' });
      return;
    }

    if (
      contract.clientId !== req.user.id &&
      contract.freelancerId !== req.user.id &&
      req.user.role !== 'Admin'
    ) {
      res.status(403).json({ message: 'Not authorized to view this contract' });
      return;
    }

    res.status(200).json(contract);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching contract details', error });
  }
};

// 3. Create Contract (Award Project)
export const createContract = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { projectId, freelancerId } = req.body;

    if (!req.user || req.user.role !== 'Client') {
      res.status(403).json({ message: 'Only Clients can award contracts' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    if (project.clientId !== req.user.id) {
      res.status(403).json({ message: 'Not authorized to award this project' });
      return;
    }

    if (project.status !== ProjectStatus.OPEN) {
      res.status(400).json({ message: 'This project is already awarded or in progress' });
      return;
    }

    // Award contract
    const contract = await prisma.contract.create({
      data: {
        projectId,
        clientId: req.user.id,
        freelancerId,
        status: ContractStatus.ACTIVE,
        escrowBalance: 0.0,
      },
    });

    // Update project status to IN_PROGRESS
    await prisma.project.update({
      where: { id: projectId },
      data: { status: ProjectStatus.IN_PROGRESS },
    });

    res.status(201).json(contract);
  } catch (error) {
    res.status(500).json({ message: 'Error awarding contract', error });
  }
};

// 4. Update milestone status (disputes, etc.)
export const updateMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status } = req.body; // ACTIVE, MILESTONE_PENDING, COMPLETED, DISPUTED

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const contract = await prisma.contract.findUnique({
      where: { id },
    });

    if (!contract) {
      res.status(404).json({ message: 'Contract not found' });
      return;
    }

    if (
      contract.clientId !== req.user.id &&
      contract.freelancerId !== req.user.id &&
      req.user.role !== 'Admin'
    ) {
      res.status(403).json({ message: 'Not authorized to update this contract status' });
      return;
    }

    // Client, Freelancer or Admin updating status
    let validStatus: ContractStatus;
    switch (status) {
      case 'MILESTONE_PENDING':
        validStatus = ContractStatus.MILESTONE_PENDING;
        break;
      case 'COMPLETED':
        validStatus = ContractStatus.COMPLETED;
        break;
      case 'DISPUTED':
        validStatus = ContractStatus.DISPUTED;
        break;
      default:
        validStatus = ContractStatus.ACTIVE;
    }

    const updated = await prisma.contract.update({
      where: { id },
      data: { status: validStatus },
    });

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating milestone', error });
  }
};

// 5. Submit Work Deliverable (Freelancer only)
export const submitDeliverable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { message } = req.body;

    if (!req.user || req.user.role !== 'Freelancer') {
      res.status(403).json({ message: 'Only Freelancers can submit deliverables' });
      return;
    }

    const contract = await prisma.contract.findUnique({
      where: { id },
    });

    if (!contract) {
      res.status(404).json({ message: 'Contract not found' });
      return;
    }

    if (contract.freelancerId !== req.user.id) {
      res.status(403).json({ message: 'Not authorized to submit work for this contract' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ message: 'Deliverable file attachment is required' });
      return;
    }

    const deliverable = await prisma.deliverable.create({
      data: {
        fileName: req.file.originalname,
        filePath: `/uploads/${req.file.filename}`,
        message: message || '',
        contractId: id,
      },
    });

    // Optionally set contract to pending client review
    const updatedContract = await prisma.contract.update({
      where: { id },
      data: { status: ContractStatus.MILESTONE_PENDING },
    });

    res.status(201).json({
      message: 'Deliverable work submitted successfully',
      deliverable,
      contract: updatedContract,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting deliverable', error });
  }
};

// 6. Approve Work Deliverable (Client only)
export const approveDeliverable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { approve, message } = req.body; // approve is boolean

    if (!req.user || req.user.role !== 'Client') {
      res.status(403).json({ message: 'Only Clients can review/approve deliverables' });
      return;
    }

    const contract = await prisma.contract.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!contract) {
      res.status(404).json({ message: 'Contract not found' });
      return;
    }

    if (contract.clientId !== req.user.id) {
      res.status(403).json({ message: 'Not authorized to approve deliverables for this contract' });
      return;
    }

    if (approve) {
      // 1. Release escrow balance and mark contract COMPLETED
      const updatedContract = await prisma.contract.update({
        where: { id },
        data: {
          status: ContractStatus.COMPLETED,
          escrowBalance: 0.0,
        },
      });

      // 2. Mark project as COMPLETED
      await prisma.project.update({
        where: { id: contract.projectId },
        data: { status: ProjectStatus.COMPLETED },
      });

      res.status(200).json({
        message: 'Deliverable approved, project contract completed, and escrow funds released',
        contract: updatedContract,
      });
    } else {
      // Reject and request changes, set status back to ACTIVE
      const updatedContract = await prisma.contract.update({
        where: { id },
        data: { status: ContractStatus.ACTIVE },
      });

      res.status(200).json({
        message: 'Changes requested. Contract set back to Active.',
        feedback: message || 'Please revise work and resubmit.',
        contract: updatedContract,
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error reviewing deliverable', error });
  }
};
