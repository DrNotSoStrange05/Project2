import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

export const createProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, budget, category, skills, deadline } = req.body;

    if (!req.user || req.user.role !== 'Client') {
      res.status(403).json({ message: 'Only Clients can create projects' });
      return;
    }

    const project = await prisma.project.create({
      data: {
        title,
        description,
        budget: parseFloat(budget),
        category,
        skills,
        deadline: deadline ? new Date(deadline) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Fallback 30 days
        clientId: req.user.id,
      },
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error creating project', error });
  }
};

export const getProjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category, skills, minBudget, maxBudget } = req.query;

    const whereClause: any = {};

    if (search && typeof search === 'string') {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category && typeof category === 'string') {
      whereClause.category = category;
    }

    if (skills) {
      const skillsArray = typeof skills === 'string'
        ? skills.split(',')
        : Array.isArray(skills)
        ? skills.map((s) => String(s))
        : [];
      if (skillsArray.length > 0) {
        whereClause.skills = {
          hasSome: skillsArray,
        };
      }
    }

    if (minBudget || maxBudget) {
      whereClause.budget = {};
      if (minBudget) {
        whereClause.budget.gte = parseFloat(minBudget as string);
      }
      if (maxBudget) {
        whereClause.budget.lte = parseFloat(maxBudget as string);
      }
    }

    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        client: {
          select: { name: true, email: true },
        },
        _count: {
          select: { bids: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching projects', error });
  }
};

export const getProjectById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        client: {
          select: { name: true, email: true },
        },
        bids: {
          include: {
            freelancer: {
              select: { name: true, email: true },
            },
          },
        },
      },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project details', error });
  }
};

export const getProjectMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const projectId = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { contracts: true },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    const isClient = project.clientId === req.user.id;
    const isFreelancer = project.contracts.some((c) => c.freelancerId === req.user?.id);
    const isAdmin = req.user.role === 'Admin';

    if (!isClient && !isFreelancer && !isAdmin) {
      res.status(403).json({ message: 'Not authorized to view messages for this project' });
      return;
    }

    const messages = await prisma.message.findMany({
      where: { conversation: { projectId } },
      include: {
        sender: {
          select: { name: true, role: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project messages', error });
  }
};

export const updateProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { title, description, budget, category, skills, deadline } = req.body;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    if (project.clientId !== req.user.id && req.user.role !== 'Admin') {
      res.status(403).json({ message: 'Not authorized to update this project' });
      return;
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (budget !== undefined) updateData.budget = parseFloat(budget);
    if (category !== undefined) updateData.category = category;
    if (skills !== undefined) updateData.skills = skills;
    if (deadline !== undefined) updateData.deadline = new Date(deadline);

    const updated = await prisma.project.update({
      where: { id },
      data: updateData,
    });

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating project', error });
  }
};

export const deleteProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    if (project.clientId !== req.user.id && req.user.role !== 'Admin') {
      res.status(403).json({ message: 'Not authorized to delete this project' });
      return;
    }

    await prisma.project.delete({
      where: { id },
    });

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting project', error });
  }
};