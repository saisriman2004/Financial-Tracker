// Database-facing side of categorization: loads a user's profile and
// records what they teach us when they correct a category.
import { prisma } from '../../prisma/client';
import { isAIEnabled } from '../../utils/env';
import { categorizeWithAI } from '../ai/aiCategorizer';
import { merchantKey } from '../statements/normalize';
import { ParsedRow } from '../statements/types';
import { buildProfile, categorizeRows } from './engine';

export * from './engine';

const HISTORY_LIMIT = 3000;

export const loadUserProfile = async (userId: string) => {
  const [rules, history] = await Promise.all([
    prisma.categoryRule.findMany({ where: { userId }, orderBy: { hits: 'desc' } }),
    prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: HISTORY_LIMIT,
      select: { description: true, merchant: true, category: true, type: true, amount: true, date: true, categorySource: true },
    }),
  ]);
  return buildProfile(rules, history);
};

export const categorizeForUser = async (userId: string, rows: ParsedRow[], options: { allowAI?: boolean } = {}) => {
  const profile = await loadUserProfile(userId);
  const useAI = isAIEnabled() && options.allowAI !== false;
  return categorizeRows(rows, profile, useAI ? categorizeWithAI : null);
};

/**
 * Remember that this merchant belongs in this category for this user.
 * Optionally re-categorize their existing transactions from the same merchant.
 */
export const learnCategory = async (
  userId: string,
  description: string,
  category: string,
  options: { applyToExisting?: boolean } = {},
) => {
  const key = merchantKey(description);
  if (!key) return { merchantKey: key, updated: 0 };

  await prisma.categoryRule.upsert({
    where: { userId_merchantKey: { userId, merchantKey: key } },
    create: { userId, merchantKey: key, category },
    update: { category, hits: { increment: 1 } },
  });

  let updated = 0;
  if (options.applyToExisting) {
    const candidates = await prisma.transaction.findMany({
      where: { userId, category: { not: category }, description: { not: null } },
      select: { id: true, description: true },
    });
    const ids = candidates.filter((t) => merchantKey(t.description!) === key).map((t) => t.id);
    if (ids.length) {
      const result = await prisma.transaction.updateMany({
        where: { id: { in: ids }, userId },
        data: { category, categorySource: 'USER' },
      });
      updated = result.count;
    }
  }
  return { merchantKey: key, updated };
};
