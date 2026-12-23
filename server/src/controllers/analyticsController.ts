import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { buildMonthlyAnalytics, monthKeyOf, monthRange, shiftMonth } from '../services/analytics/monthly';

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const resolveMonth = (value: unknown) =>
  typeof value === 'string' && MONTH_PATTERN.test(value) ? value : monthKeyOf(new Date());

const analyticsSelect = {
  id: true, type: true, amount: true, category: true, description: true, merchant: true, date: true, isRecurring: true,
} as const;

/** Load the ~7 months of transactions needed to analyze `month`. */
export const loadAnalyticsWindow = (userId: string, month: string) =>
  prisma.transaction.findMany({
    where: {
      userId,
      date: { gte: monthRange(shiftMonth(month, -6)).start, lt: monthRange(month).end },
    },
    select: analyticsSelect,
  });

/** GET /api/analytics/months — months that have data, newest first. */
export const getAvailableMonths = async (req: AuthRequest, res: Response) => {
  try {
    const dates = await prisma.transaction.findMany({
      where: { userId: req.user!.id },
      select: { date: true },
      orderBy: { date: 'desc' },
    });
    res.status(200).json(Array.from(new Set(dates.map((d) => monthKeyOf(d.date)))));
  } catch (error) {
    res.status(500).json({ message: error instanceof Error ? error.message : 'Failed to load months' });
  }
};

/** GET /api/analytics/monthly?month=YYYY-MM */
export const getMonthlyAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const month = resolveMonth(req.query.month);
    const txns = await loadAnalyticsWindow(req.user!.id, month);
    res.status(200).json(buildMonthlyAnalytics(txns, month));
  } catch (error) {
    res.status(500).json({ message: error instanceof Error ? error.message : 'Failed to build analytics' });
  }
};

/** GET /api/analytics/transactions?month=YYYY-MM&category=Food — drill-down list. */
export const getDrilldown = async (req: AuthRequest, res: Response) => {
  try {
    const month = resolveMonth(req.query.month);
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const { start, end } = monthRange(month);
    const txns = await prisma.transaction.findMany({
      where: { userId: req.user!.id, date: { gte: start, lt: end }, ...(category ? { category } : {}) },
      orderBy: [{ amount: 'desc' }],
      take: 200,
    });
    res.status(200).json(txns);
  } catch (error) {
    res.status(500).json({ message: error instanceof Error ? error.message : 'Failed to load transactions' });
  }
};
