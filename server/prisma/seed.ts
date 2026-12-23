import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create a Demo User
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@fintrack.com' },
    update: {},
    create: {
      email: 'demo@fintrack.com',
      name: 'Demo User',
      passwordHash,
    },
  });

  console.log(`Created user with id: ${user.id}`);

  // 2. Clear existing data for demo user
  await prisma.transaction.deleteMany({ where: { userId: user.id } });
  await prisma.budget.deleteMany({ where: { userId: user.id } });
  await prisma.savingsGoal.deleteMany({ where: { userId: user.id } });
  await prisma.portfolioHolding.deleteMany({ where: { userId: user.id } });
  await prisma.portfolioTransaction.deleteMany({ where: { userId: user.id } });
  await prisma.watchlistItem.deleteMany({ where: { userId: user.id } });

  // 3. Seed Transactions
  const date = new Date();
  const currentMonth = date.getMonth();
  const currentYear = date.getFullYear();

  const transactions = [
    { type: 'INCOME', amount: 5000, category: 'Salary', description: 'Monthly Salary', date: new Date(currentYear, currentMonth, 1) },
    { type: 'EXPENSE', amount: 1200, category: 'Rent', description: 'Apartment Rent', date: new Date(currentYear, currentMonth, 2) },
    { type: 'EXPENSE', amount: 400, category: 'Food', description: 'Groceries', date: new Date(currentYear, currentMonth, 5) },
    { type: 'EXPENSE', amount: 150, category: 'Transport', description: 'Gas', date: new Date(currentYear, currentMonth, 10) },
    { type: 'EXPENSE', amount: 100, category: 'Entertainment', description: 'Netflix & Spotify', date: new Date(currentYear, currentMonth, 12) },
    { type: 'EXPENSE', amount: 200, category: 'Food', description: 'Dining out', date: new Date(currentYear, currentMonth, 15) },
    { type: 'INCOME', amount: 500, category: 'Freelance', description: 'Web design gig', date: new Date(currentYear, currentMonth, 20) },
  ];

  for (const t of transactions) {
    await prisma.transaction.create({
      data: { ...t, userId: user.id },
    });
  }

  // 4. Seed Budgets
  await prisma.budget.createMany({
    data: [
      { userId: user.id, category: 'Food', limitAmount: 800, month: currentMonth + 1, year: currentYear },
      { userId: user.id, category: 'Rent', limitAmount: 1300, month: currentMonth + 1, year: currentYear },
      { userId: user.id, category: 'Entertainment', limitAmount: 200, month: currentMonth + 1, year: currentYear },
    ],
  });

  // 5. Seed Savings Goals
  await prisma.savingsGoal.createMany({
    data: [
      { userId: user.id, title: 'Emergency Fund', targetAmount: 10000, currentAmount: 4500 },
      { userId: user.id, title: 'Vacation to Japan', targetAmount: 5000, currentAmount: 1200, deadline: new Date(currentYear + 1, 5, 1) },
    ],
  });

  // 6. Seed Portfolio
  await prisma.portfolioHolding.createMany({
    data: [
      { userId: user.id, symbol: 'AAPL', assetName: 'Apple Inc.', assetType: 'STOCK', quantity: 10, averageBuyPrice: 150.00, currentPrice: 175.50 },
      { userId: user.id, symbol: 'BTC', assetName: 'Bitcoin', assetType: 'CRYPTO', quantity: 0.05, averageBuyPrice: 40000.00, currentPrice: 68500.00 },
    ],
  });

  // 7. Seed Watchlist
  await prisma.watchlistItem.createMany({
    data: [
      { userId: user.id, symbol: 'MSFT', assetName: 'Microsoft Corp.', assetType: 'STOCK', targetBuyPrice: 390.00, currentPrice: 420.20, notes: 'Watch for AI infrastructure pullbacks.' },
      { userId: user.id, symbol: 'VOO', assetName: 'Vanguard S&P 500 ETF', assetType: 'ETF', targetBuyPrice: 450.00, currentPrice: 470.50, notes: 'Long-term core ETF candidate.' },
    ],
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
