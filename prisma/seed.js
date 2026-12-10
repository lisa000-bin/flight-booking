const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123!', 10);
  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@flights.com' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@flights.com',
      password: hashed,
      role: 'ADMIN'
    }
  });
  console.log(' Admin created');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());