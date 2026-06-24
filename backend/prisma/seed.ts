import prisma from '../src/config/db';
import bcrypt from 'bcrypt';

async function main() {
  console.log('Seeding database...');
  
  // Clean up existing records
  await prisma.deliverable.deleteMany();
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.bid.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  // 1. Create Users
  const client1 = await prisma.user.create({
    data: {
      name: 'Alex Client',
      email: 'client1@catalyst.com',
      passwordHash: hashedPassword,
      role: 'Client',
      isVerified: true,
    },
  });

  const client2 = await prisma.user.create({
    data: {
      name: 'Samantha Client',
      email: 'client2@catalyst.com',
      passwordHash: hashedPassword,
      role: 'Client',
      isVerified: true,
    },
  });

  const freelancer1 = await prisma.user.create({
    data: {
      name: 'John Dev',
      email: 'freelancer1@catalyst.com',
      passwordHash: hashedPassword,
      role: 'Freelancer',
      isVerified: true,
    },
  });

  const freelancer2 = await prisma.user.create({
    data: {
      name: 'Emily Designer',
      email: 'freelancer2@catalyst.com',
      passwordHash: hashedPassword,
      role: 'Freelancer',
      isVerified: true,
    },
  });

  const admin1 = await prisma.user.create({
    data: {
      name: 'Platform Admin',
      email: 'admin@catalyst.com',
      passwordHash: hashedPassword,
      role: 'Admin',
      isVerified: true,
    },
  });

  // 2. Create Project Postings
  const proj1 = await prisma.project.create({
    data: {
      title: 'React Dashboard Integration',
      description: 'We need a senior React developer to integrate Redux, custom charts, and responsive sidebars into our existing SaaS dashboard.',
      budget: 1500.0,
      category: 'Frontend',
      skills: ['React', 'Redux', 'TailwindCSS'],
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      clientId: client1.id,
    },
  });

  const proj2 = await prisma.project.create({
    data: {
      title: 'Express REST API Escrow Service',
      description: 'Build a secure Node.js Express backend with PostgreSQL, Prisma, JWT login, and role authorization flow.',
      budget: 2500.0,
      category: 'Backend',
      skills: ['Node.js', 'Express', 'Prisma', 'PostgreSQL'],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      clientId: client2.id,
    },
  });

  // 3. Create Bids
  await prisma.bid.create({
    data: {
      amount: 1400.0,
      deliveryDays: 7,
      coverLetter: 'I am a seasoned React engineer with 5 years experience building complex dashboards and charts. Ready to start immediately.',
      projectId: proj1.id,
      freelancerId: freelancer1.id,
    },
  });

  // 4. Create an ongoing Contract and Conversation
  const contract1 = await prisma.contract.create({
    data: {
      projectId: proj2.id,
      clientId: client2.id,
      freelancerId: freelancer1.id,
      status: 'ACTIVE',
      escrowBalance: 2400.0,
    },
  });

  const conv1 = await prisma.conversation.create({
    data: {
      projectId: proj2.id,
      clientId: client2.id,
      freelancerId: freelancer1.id,
    },
  });

  // Seed initial conversation messages
  await prisma.message.create({
    data: {
      content: 'Hello, thanks for awarding this contract! I will start the Express structure setup today.',
      conversationId: conv1.id,
      senderId: freelancer1.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Excellent, keep me updated on the branch setups. Make sure you use Zod validation middleware.',
      conversationId: conv1.id,
      senderId: client2.id,
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
