import { Request, Response } from 'express';
import prisma from '../config/db';

export const createProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, budget, category, skills, deadline, clientId } = req.body;

    const project = await prisma.project.create({
      data: {
        title,
        description,
        budget: parseFloat(budget),
        category,
        skills,
        deadline: deadline ? new Date(deadline) : null,
        clientId, // We should pull this from JWT token normally! Using body for now.
      },
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error creating project', error });
  }
};

export const getProjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        client: {
          select: { name: true, email: true }
        },
        _count: {
          select: { bids: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching projects', error });
  }
};

export const getProjectById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        client: {
          select: { name: true, email: true }
        },
        bids: {
          include: {
            freelancer: {
              select: { name: true, skills: true }
            }
          }
        }
      }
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