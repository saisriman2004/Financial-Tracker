import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { DEMO_EMAIL, seedDemoData, upsertDemoUser } from '../src/services/demo/demoAccount';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');
  const userId = await upsertDemoUser(prisma);
  await seedDemoData(prisma, userId);
  console.log(`Seeded ${DEMO_EMAIL} with four months of sample data.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
