import { Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

// 1. Get all conversations for the logged-in user
export const getConversations = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const conversations = await prisma.conversation.findMany({
      where: whereClause,
      include: {
        project: {
          select: { title: true, status: true },
        },
        client: {
          select: { id: true, name: true, email: true },
        },
        freelancer: {
          select: { id: true, name: true, email: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1, // Get the last message
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(conversations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching conversations', error });
  }
};

// 2. Get historical messages in a conversation
export const getMessagesByConversationId = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const conversationId = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      res.status(404).json({ message: 'Conversation not found' });
      return;
    }

    if (
      conversation.clientId !== req.user.id &&
      conversation.freelancerId !== req.user.id &&
      req.user.role !== 'Admin'
    ) {
      res.status(403).json({ message: 'Not authorized to view these messages' });
      return;
    }

    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: {
          select: { id: true, name: true, role: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving messages', error });
  }
};

// 3. Send message explicitly via REST API
export const sendMessageRest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const conversationId = req.params.id as string;
    const { content } = req.body;

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      res.status(404).json({ message: 'Conversation not found' });
      return;
    }

    if (
      conversation.clientId !== req.user.id &&
      conversation.freelancerId !== req.user.id &&
      req.user.role !== 'Admin'
    ) {
      res.status(403).json({ message: 'Not authorized to send messages in this thread' });
      return;
    }

    const message = await prisma.message.create({
      data: {
        content,
        conversationId,
        senderId: req.user.id,
      },
      include: {
        sender: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Error sending message', error });
  }
};
