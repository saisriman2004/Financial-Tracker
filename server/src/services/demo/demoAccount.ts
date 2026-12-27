// The public demo account advertised on the login page. Its data is generated
// relative to today so the dashboard, insights and recurring-bill views always
// have a few months of realistic history to show.
import bcrypt from 'bcrypt';
import type { PrismaClient } from '@prisma/client';

export const DEMO_EMAIL = 'demo@fintrack.com';
export const DEMO_PASSWORD = 'password123';

type DemoTx = {
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  merchant: string;
  description: string;
  date: Date;
  isRecurring: boolean;
};

// Small deterministic jitter so months look different but every run is identical.
const jitter = (seed: number, spread: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return (x - Math.floor(x) - 0.5) * 2 * spread;
};
const money = (n: number) => Math.round(n * 100) / 100;

type RecurringItem = { day: number; amount: number; category: string; merchant: string; type?: 'INCOME' | 'EXPENSE' };

const RECURRING: RecurringItem[] = [
  { day: 1, amount: 4200, category: 'Salary', merchant: 'Acme Corp Payroll', type: 'INCOME' },
  { day: 15, amount: 4200, category: 'Salary', merchant: 'Acme Corp Payroll', type: 'INCOME' },
  { day: 2, amount: 1650, category: 'Rent', merchant: 'Maple Court Apartments' },
  { day: 6, amount: 15.49, category: 'Subscriptions', merchant: 'Netflix' },
  { day: 8, amount: 11.99, category: 'Subscriptions', merchant: 'Spotify' },
  { day: 11, amount: 65, category: 'Utilities', merchant: 'Comcast Internet' },
  { day: 14, amount: 45, category: 'Health', merchant: 'Planet Fitness' },
  { day: 20, amount: 138, category: 'Insurance', merchant: 'Geico Auto Insurance' },
  { day: 24, amount: 55, category: 'Utilities', merchant: 'T-Mobile' },
];

const VARIABLE = [
  { days: [3, 10, 17, 25], base: 92, spread: 25, category: 'Groceries', merchants: ['Trader Joe\'s', 'Whole Foods', 'Costco'] },
  { days: [4, 9, 13, 19, 23, 27], base: 18, spread: 9, category: 'Food', merchants: ['Chipotle', 'Starbucks', 'DoorDash', 'Sweetgreen'] },
  { days: [5, 16, 26], base: 46, spread: 10, category: 'Transport', merchants: ['Shell', 'Uber', 'Chevron'] },
  { days: [12, 22], base: 70, spread: 45, category: 'Shopping', merchants: ['Amazon', 'Target', 'Uniqlo'] },
  { days: [18], base: 120, spread: 20, category: 'Utilities', merchants: ['PG&E Electric'] },
  { days: [21], base: 60, spread: 35, category: 'Entertainment', merchants: ['AMC Theatres', 'Ticketmaster', 'Steam'] },
];

export const buildDemoTransactions = (today = new Date()): DemoTx[] => {
  const rows: DemoTx[] = [];
  for (let back = 3; back >= 0; back--) {
    const year = today.getUTCFullYear();
    const month = today.getUTCMonth() - back;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    // Calendar days are stored as UTC midnight, like every other transaction.
    const at = (day: number) => new Date(Date.UTC(year, month, Math.min(day, lastDay)));
    const keep = (d: Date) => d <= today;

    for (const r of RECURRING) {
      const date = at(r.day);
      if (!keep(date)) continue;
      rows.push({
        type: r.type ?? 'EXPENSE',
        amount: r.amount,
        category: r.category,
        merchant: r.merchant,
        description: r.merchant,
        date,
        isRecurring: true,
      });
    }

    VARIABLE.forEach((v, vi) => {
      v.days.forEach((day, di) => {
        const date = at(day);
        if (!keep(date)) return;
        const seed = back * 100 + vi * 10 + di;
        const merchant = v.merchants[(seed + di) % v.merchants.length];
        rows.push({
          type: 'EXPENSE',
          amount: money(Math.max(4, v.base + jitter(seed, v.spread))),
          category: v.category,
          merchant,
          description: merchant,
          date,
          isRecurring: false,
        });
      });
    });

    // A side gig most months, and one bigger trip to make month-over-month changes visible.
    if (back !== 2 && keep(at(20))) {
      rows.push({ type: 'INCOME', amount: money(650 + jitter(back, 150)), category: 'Freelance', merchant: 'Upwork', description: 'Upwork payout', date: at(20), isRecurring: false });
    }
    if (back === 1 && keep(at(9))) {
      rows.push({ type: 'EXPENSE', amount: 486.4, category: 'Travel', merchant: 'Delta Air Lines', description: 'Delta Air Lines', date: at(9), isRecurring: false });
    }
  }
  return rows;
};

/** Replace all of the demo user's data with fresh sample data. */
export const seedDemoData = async (prisma: PrismaClient, userId: string, today = new Date()) => {
  const month = today.getUTCMonth() + 1;
  const year = today.getUTCFullYear();

  await prisma.$transaction([
    prisma.transaction.deleteMany({ where: { userId } }),
    prisma.budget.deleteMany({ where: { userId } }),
    prisma.savingsGoal.deleteMany({ where: { userId } }),
    prisma.portfolioHolding.deleteMany({ where: { userId } }),
    prisma.portfolioTransaction.deleteMany({ where: { userId } }),
    prisma.watchlistItem.deleteMany({ where: { userId } }),
    prisma.transaction.createMany({
      data: buildDemoTransactions(today).map((t) => ({ ...t, userId, source: 'MANUAL', categorySource: 'USER' })),
    }),
    prisma.budget.createMany({
      data: [
        { userId, category: 'Food', limitAmount: 150, month, year },
        { userId, category: 'Groceries', limitAmount: 400, month, year },
        { userId, category: 'Shopping', limitAmount: 150, month, year },
        { userId, category: 'Entertainment', limitAmount: 80, month, year },
      ],
    }),
    prisma.savingsGoal.createMany({
      data: [
        { userId, title: 'Emergency Fund', targetAmount: 10000, currentAmount: 4500 },
        { userId, title: 'Vacation to Japan', targetAmount: 5000, currentAmount: 1200, deadline: new Date(Date.UTC(year + 1, 5, 1)) },
      ],
    }),
    prisma.portfolioHolding.createMany({
      data: [
        { userId, symbol: 'AAPL', assetName: 'Apple Inc.', assetType: 'STOCK', quantity: 10, averageBuyPrice: 150, currentPrice: 175.5 },
        { userId, symbol: 'BTC', assetName: 'Bitcoin', assetType: 'CRYPTO', quantity: 0.05, averageBuyPrice: 40000, currentPrice: 68500 },
      ],
    }),
    prisma.watchlistItem.createMany({
      data: [
        { userId, symbol: 'MSFT', assetName: 'Microsoft Corp.', assetType: 'STOCK', targetBuyPrice: 390, currentPrice: 420.2, notes: 'Watch for AI infrastructure pullbacks.' },
        { userId, symbol: 'VOO', assetName: 'Vanguard S&P 500 ETF', assetType: 'ETF', targetBuyPrice: 450, currentPrice: 470.5, notes: 'Long-term core ETF candidate.' },
      ],
    }),
  ]);
};

/** Create (or reset the password of) the demo user. Returns the user id. */
export const upsertDemoUser = async (prisma: PrismaClient) => {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { passwordHash },
    create: { email: DEMO_EMAIL, name: 'Demo User', passwordHash },
  });
  return user.id;
};

export const shouldEnsureDemoAccount = () => process.env.DEMO_ACCOUNT !== 'false';

/**
 * Make sure the advertised demo login works: creates the account with sample
 * data if it is missing, and refreshes the data when it has gone stale (no
 * transactions in the last 45 days). Never touches any other user.
 */
export const ensureDemoAccount = async (prisma: PrismaClient) => {
  try {
    const existing = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
    const passwordOk = existing?.passwordHash ? await bcrypt.compare(DEMO_PASSWORD, existing.passwordHash) : false;
    const userId = existing && passwordOk ? existing.id : await upsertDemoUser(prisma);

    const recentCutoff = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000);
    const recent = await prisma.transaction.count({ where: { userId, date: { gte: recentCutoff } } });
    if (!existing || recent === 0) {
      await seedDemoData(prisma, userId);
      console.log('[demo] Demo account ready with fresh sample data.');
    }
  } catch (error) {
    console.error('[demo] Could not prepare the demo account:', error);
  }
};
