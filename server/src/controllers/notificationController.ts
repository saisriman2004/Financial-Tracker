import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendServerError } from '../utils/httpError';
import { buildMonthlyAnalytics } from '../services/analytics/monthly';
import { buildNotifications } from '../services/notifications';
import { monthKeyUTC, monthYearUTC } from '../utils/dates';
import { loadAnalyticsWindow } from './analyticsController';
import { readPrefs } from './accountController';

/** GET /api/notifications — current alerts for the bell. */
export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const now = new Date();
    const month = monthKeyUTC(now);
    const [user, transactions, budgets, goals] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { notificationPrefs: true } }),
      loadAnalyticsWindow(userId, month),
      prisma.budget.findMany({ where: { userId, ...monthYearUTC(now) } }),
      prisma.savingsGoal.findMany({ where: { userId } }),
    ]);
    const recurring = buildMonthlyAnalytics(transactions, month).recurring.items;
    res.json(
      buildNotifications({ now, prefs: readPrefs(user?.notificationPrefs), budgets, transactions, goals, recurring }),
    );
  } catch (error) {
    sendServerError(res, error);
  }
};
