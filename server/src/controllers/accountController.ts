// Account settings: profile, alert preferences, password, data export and
// account deletion.
import { Response } from 'express';
import bcrypt from 'bcrypt';
import { createClerkClient } from '@clerk/backend';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendServerError } from '../utils/httpError';
import { getClerkSecretKey, isClerkEnabled } from '../utils/env';
import { DEMO_EMAIL } from '../services/demo/demoAccount';

export type NotificationPrefs = { budget: boolean; anomaly: boolean; bills: boolean; goals: boolean };
export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = { budget: true, anomaly: true, bills: true, goals: true };

export const readPrefs = (raw: unknown): NotificationPrefs => {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof NotificationPrefs, unknown>>;
  return {
    budget: value.budget !== false,
    anomaly: value.anomaly !== false,
    bills: value.bills !== false,
    goals: value.goals !== false,
  };
};

const isDemo = (email: string) => email === DEMO_EMAIL;

/** GET /api/auth/me */
export const getAccount = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, name: true, email: true, clerkId: true, passwordHash: true, notificationPrefs: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ message: 'Account not found' });
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      authProvider: user.clerkId ? 'clerk' : 'password',
      isDemo: isDemo(user.email),
      canChangePassword: !user.clerkId && Boolean(user.passwordHash) && !isDemo(user.email),
      notificationPrefs: readPrefs(user.notificationPrefs),
    });
  } catch (error) {
    sendServerError(res, error);
  }
};

const profileSchema = z.object({ name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80) });

/** PATCH /api/auth/me */
export const updateProfile = async (req: AuthRequest, res: Response) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  if (isDemo(req.user!.email)) return res.status(403).json({ message: 'The demo account is shared, so its profile cannot be changed.' });
  try {
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name: parsed.data.name },
      select: { id: true, name: true, email: true },
    });
    res.json(user);
  } catch (error) {
    sendServerError(res, error);
  }
};

const prefsSchema = z.object({ budget: z.boolean(), anomaly: z.boolean(), bills: z.boolean(), goals: z.boolean() });

/** PUT /api/auth/me/preferences */
export const updatePreferences = async (req: AuthRequest, res: Response) => {
  const parsed = prefsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid notification preferences' });
  try {
    await prisma.user.update({ where: { id: req.user!.id }, data: { notificationPrefs: parsed.data } });
    res.json(parsed.data);
  } catch (error) {
    sendServerError(res, error);
  }
};

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

/** POST /api/auth/password — only for built-in (non-Clerk) accounts. */
export const changePassword = async (req: AuthRequest, res: Response) => {
  const parsed = passwordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ message: 'Account not found' });
    if (isDemo(user.email)) return res.status(403).json({ message: 'The demo account password cannot be changed.' });
    if (user.clerkId || !user.passwordHash) {
      return res.status(400).json({ message: 'Your password is managed by your sign-in provider.' });
    }
    if (!(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ message: 'Password updated' });
  } catch (error) {
    sendServerError(res, error);
  }
};

/** GET /api/auth/export — everything we store about the user, as JSON. */
export const exportData = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const [profile, transactions, budgets, goals, holdings, portfolioTransactions, watchlist, imports, categoryRules] =
      await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, createdAt: true } }),
        prisma.transaction.findMany({ where: { userId }, orderBy: { date: 'desc' } }),
        prisma.budget.findMany({ where: { userId } }),
        prisma.savingsGoal.findMany({ where: { userId } }),
        prisma.portfolioHolding.findMany({ where: { userId } }),
        prisma.portfolioTransaction.findMany({ where: { userId } }),
        prisma.watchlistItem.findMany({ where: { userId } }),
        prisma.importBatch.findMany({ where: { userId } }),
        prisma.categoryRule.findMany({ where: { userId } }),
      ]);
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Disposition', `attachment; filename="fintrack-export-${stamp}.json"`);
    res.json({
      exportedAt: new Date().toISOString(),
      profile,
      transactions,
      budgets,
      goals,
      holdings,
      portfolioTransactions,
      watchlist,
      imports,
      categoryRules,
    });
  } catch (error) {
    sendServerError(res, error);
  }
};

/** DELETE /api/auth/me — permanently deletes the account and all its data. */
export const deleteAccount = async (req: AuthRequest, res: Response) => {
  if (req.body?.confirm !== 'DELETE') {
    return res.status(400).json({ message: 'Type DELETE to confirm.' });
  }
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ message: 'Account not found' });
    if (isDemo(user.email)) return res.status(403).json({ message: 'The demo account cannot be deleted.' });

    // Related rows are removed by ON DELETE CASCADE.
    await prisma.user.delete({ where: { id: user.id } });

    if (user.clerkId && isClerkEnabled()) {
      try {
        await createClerkClient({ secretKey: getClerkSecretKey() }).users.deleteUser(user.clerkId);
      } catch (error) {
        console.error('[account] Deleted app data but could not delete the Clerk user', error);
      }
    }
    res.json({ message: 'Account deleted' });
  } catch (error) {
    sendServerError(res, error);
  }
};
