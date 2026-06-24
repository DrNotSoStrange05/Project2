import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import authRoutes from './routes/authRoutes';
import projectRoutes from './routes/projectRoutes';
import bidRoutes from './routes/bidRoutes';
import contractRoutes from './routes/contractRoutes';
import paymentRoutes from './routes/paymentRoutes';
import adminRoutes from './routes/adminRoutes';
import conversationRoutes from './routes/conversationRoutes';
import reviewRoutes from './routes/reviewRoutes';
import prisma from './config/db';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploads folder statically for deliverables download
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api', bidRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/reviews', reviewRoutes);

// Basic Route
app.get('/', (req, res) => {
  res.send('Freelance Project Marketplace API is running');
});

// Socket.io for Real-time messaging
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // User joins a project-specific room (backward compatibility)
  socket.on('join_project_room', ({ projectId }) => {
    socket.join(projectId);
    console.log(`User joined project room: ${projectId}`);
  });

  // User joins a conversation-specific room (standard)
  socket.on('join_conversation_room', ({ conversationId }) => {
    socket.join(conversationId);
    console.log(`User joined conversation room: ${conversationId}`);
  });

  // User sends a message inside a room
  socket.on('send_message', async (data) => {
    const { conversationId, projectId, senderId, content } = data;

    if (!content || !senderId) {
      console.log('Message transmission failed: missing payload parameters');
      return;
    }

    try {
      let message;

      if (conversationId) {
        // Save message linked to conversation
        message = await prisma.message.create({
          data: {
            content,
            conversationId,
            senderId,
          },
          include: {
            sender: {
              select: { id: true, name: true, role: true },
            },
          },
        });

        // Broadcast to conversation room
        io.to(conversationId).emit('receive_message', message);
      } else if (projectId) {
        // Fallback: find or create conversation for this project
        const project = await prisma.project.findUnique({
          where: { id: projectId },
        });

        if (project) {
          // Find first contract or default client as conversation participants
          const contract = await prisma.contract.findFirst({
            where: { projectId },
          });

          const clientId = project.clientId;
          const freelancerId = contract ? contract.freelancerId : senderId;

          let conversation = await prisma.conversation.findFirst({
            where: { projectId, clientId, freelancerId },
          });

          if (!conversation) {
            conversation = await prisma.conversation.create({
              data: { projectId, clientId, freelancerId },
            });
          }

          message = await prisma.message.create({
            data: {
              content,
              conversationId: conversation.id,
              senderId,
            },
            include: {
              sender: {
                select: { id: true, name: true, role: true },
              },
            },
          });

          // Broadcast to project room (for client fallback)
          io.to(projectId).emit('receive_message', message);
        }
      }
    } catch (error) {
      console.error('Error saving or emitting socket message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
