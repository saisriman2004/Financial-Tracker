import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { getOpenAIConfig, isAIEnabled } from '../utils/env';
import { buildMonthlyAnalytics, monthRange } from '../services/analytics/monthly';
import { loadAnalyticsWindow, resolveMonth } from './analyticsController';
import { aiInsights, BudgetStatus, getCachedInsights, ruleBasedInsights, setCachedInsights } from '../services/ai/insights';
import { runMoneyAgent } from '../services/ai/agent';
import { sendServerError } from '../utils/httpError';

/** GET /api/ai/status — lets the UI know whether AI features are on. */
export const getAIStatus = (_req: AuthRequest, res: Response) => {
  res.status(200).json({ enabled: isAIEnabled(), model: isAIEnabled() ? getOpenAIConfig().model : null });
};

/** GET /api/ai/insights?month=YYYY-MM[&refresh=1] */
export const getMonthlyInsights = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const month = resolveMonth(req.query.month);
    const [year, monthNumber] = month.split('-').map(Number);
    const { start, end } = monthRange(month);

    const [txns, budgets, spent] = await Promise.all([
      loadAnalyticsWindow(userId, month),
      prisma.budget.findMany({ where: { userId, month: monthNumber, year } }),
      prisma.transaction.groupBy({
        by: ['category'],
        where: { userId, type: 'EXPENSE', date: { gte: start, lt: end } },
        _sum: { amount: true },
      }),
    ]);
    const analytics = buildMonthlyAnalytics(txns, month);
    const spentBy = new Map(spent.map((s) => [s.category, s._sum.amount ?? 0]));
    const budgetStatus: BudgetStatus[] = budgets.map((b) => ({
      category: b.category,
      limit: b.limitAmount,
      spent: Math.round((spentBy.get(b.category) ?? 0) * 100) / 100,
    }));

    if (!isAIEnabled() || analytics.totals.transactionCount === 0) {
      return res.status(200).json(ruleBasedInsights(analytics, budgetStatus));
    }

    // Cache key changes whenever the month's data changes.
    const signature = `${analytics.totals.transactionCount}:${analytics.totals.expenses}:${analytics.totals.income}:${budgetStatus.length}`;
    const cacheKey = `${userId}:${month}:${signature}`;
    const cached = req.query.refresh ? null : getCachedInsights(cacheKey);
    if (cached) return res.status(200).json(cached);

    try {
      const insights = await aiInsights(analytics, budgetStatus);
      setCachedInsights(cacheKey, insights);
      return res.status(200).json(insights);
    } catch (error) {
      console.error('AI insights failed, using rule-based insights:', error);
      return res.status(200).json(ruleBasedInsights(analytics, budgetStatus));
    }
  } catch (error) {
    sendServerError(res, error, 'Failed to generate insights');
  }
};

const chatSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(40),
});

/** POST /api/ai/chat — ask Money Copilot a question about your finances. */
export const chatWithCopilot = async (req: AuthRequest, res: Response) => {
  if (!isAIEnabled()) {
    return res.status(503).json({ message: 'Money Copilot needs an OpenAI API key. Set OPENAI_API_KEY on the server to enable it.' });
  }
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== 'user') {
    return res.status(400).json({ message: 'Send a conversation ending with a user message.' });
  }

  try {
    const result = await runMoneyAgent({
      userId: req.user!.id,
      userName: req.user!.name,
      history: parsed.data.messages,
    });
    res.status(200).json(result);
  } catch (error) {
    console.error('Money Copilot failed:', error);
    const status = (error as { status?: number })?.status === 429 ? 429 : 502;
    res.status(status).json({ message: status === 429 ? 'The AI service is busy. Please try again shortly.' : 'Money Copilot could not answer right now. Please try again.' });
  }
};
