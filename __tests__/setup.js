require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});

beforeAll(async () => {
  await prisma.$connect();
});

afterEach(async () => {
  try {
    await prisma.booking.deleteMany();
    await prisma.flight.deleteMany();
    await prisma.user.deleteMany();
  } catch (e) {
    console.error('Error cleaning up:', e);
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});

module.exports = prisma;