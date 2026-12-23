// Monthly AI insights. Only aggregated numbers are sent to the model, never raw rows.
import type { MonthlyAnalytics } from '../analytics/monthly';
import { completeJSON } from './openaiClient';

export interface InsightCard {
  title: string;
  detail: string;
  severity: 'positive' | 'neutral' | 'warning';
  category: string | null;
}

export interface MonthlyInsights {
  headline: string;
  insights: InsightCard[];
  suggestions: string[];
  generatedBy: 'AI' | 'RULES';
}

export interface BudgetStatus {
  category: string;
  limit: number;
  spent: number;
}

const monthName = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
};

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['headline', 'insights', 'suggestions'],
  properties: {
    headline: { type: 'string', description: 'One sentence summary of the month' },
    insights: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'detail', 'severity', 'category'],
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
          severity: { type: 'string', enum: ['positive', 'neutral', 'warning'] },
          category: { type: ['string', 'null'] },
        },
      },
    },
    suggestions: { type: 'array', items: { type: 'string' } },
  },
};

/** Deterministic insights used when AI is off or fails. */
export const ruleBasedInsights = (data: MonthlyAnalytics, budgets: BudgetStatus[]): MonthlyInsights => {
  const insights: InsightCard[] = [];
  const { totals, changeVsPrevious } = data;

  if (changeVsPrevious.expenses !== null) {
    const up = changeVsPrevious.expenses > 0;
    insights.push({
      title: `Spending ${up ? 'up' : 'down'} ${Math.abs(changeVsPrevious.expenses).toFixed(0)}% vs last month`,
      detail: `You spent ${money(totals.expenses)} this month compared with ${money(data.previous.expenses)} last month.`,
      severity: up && changeVsPrevious.expenses > 10 ? 'warning' : up ? 'neutral' : 'positive',
      category: null,
    });
  }

  const riser = data.categories
    .filter((c) => c.changeVsAverage !== null && c.amount - c.average3 > 25)
    .sort((a, b) => b.amount - b.average3 - (a.amount - a.average3))[0];
  if (riser) {
    insights.push({
      title: `${riser.category} is above your usual`,
      detail: `${money(riser.amount)} this month vs a 3-month average of ${money(riser.average3)} (${riser.changeVsAverage! > 0 ? '+' : ''}${riser.changeVsAverage!.toFixed(0)}%).`,
      severity: 'warning',
      category: riser.category,
    });
  }

  const top = data.categories[0];
  if (top) {
    insights.push({
      title: `${top.category} is your biggest category`,
      detail: `${money(top.amount)} across ${top.count} transactions, ${top.share.toFixed(0)}% of spending.`,
      severity: 'neutral',
      category: top.category,
    });
  }

  if (data.recurring.items.length) {
    insights.push({
      title: `${data.recurring.items.length} recurring charges`,
      detail: `Subscriptions and bills add up to about ${money(data.recurring.monthlyTotal)} per month.`,
      severity: 'neutral',
      category: 'Subscriptions',
    });
  }

  for (const budget of budgets) {
    if (budget.limit > 0 && budget.spent >= budget.limit * 0.9) {
      insights.push({
        title: `${budget.category} budget ${budget.spent > budget.limit ? 'exceeded' : 'almost used'}`,
        detail: `${money(budget.spent)} of ${money(budget.limit)} spent.`,
        severity: 'warning',
        category: budget.category,
      });
    }
  }

  if (totals.savingsRate !== null) {
    insights.push({
      title: `Savings rate ${totals.savingsRate.toFixed(0)}%`,
      detail: `You kept ${money(totals.net)} of ${money(totals.income)} income.`,
      severity: totals.savingsRate >= 20 ? 'positive' : totals.savingsRate < 0 ? 'warning' : 'neutral',
      category: null,
    });
  }

  return {
    headline: totals.transactionCount
      ? `You spent ${money(totals.expenses)} and earned ${money(totals.income)} in ${monthName(data.month)}.`
      : `No transactions recorded for ${monthName(data.month)} yet.`,
    insights: insights.slice(0, 6),
    suggestions: data.recurring.items.length ? ['Review your recurring charges for anything you no longer use.'] : [],
    generatedBy: 'RULES',
  };
};

export const aiInsights = async (data: MonthlyAnalytics, budgets: BudgetStatus[]): Promise<MonthlyInsights> => {
  const { daily, ...compact } = data;
  const result = await completeJSON<Omit<MonthlyInsights, 'generatedBy'>>({
    system: `You are a sharp, friendly personal finance analyst. Given one user's aggregated monthly data, produce:
- headline: one plain-English sentence on how the month went.
- insights: 3-6 cards. Each must cite specific numbers from the data (amounts, % changes, months). Look for: categories trending up vs the 3-month average, unusual large expenses, recurring charges, savings rate, budget overruns, and good news worth celebrating. severity is warning for risks, positive for wins, neutral otherwise. category is the related category name or null.
- suggestions: 2-4 concrete, personalized actions for next month (e.g. "Set a $300 Food budget, you averaged $340").
Never invent numbers. "Transfers" are excluded from totals already. Use $ amounts with two decimals. This is general budgeting guidance, not financial advice.`,
    user: JSON.stringify({ analytics: compact, budgets }),
    schemaName: 'monthly_insights',
    schema: SCHEMA,
  });
  return { ...result, insights: result.insights.slice(0, 6), suggestions: result.suggestions.slice(0, 4), generatedBy: 'AI' };
};

// Small in-memory cache so revisiting a month does not re-bill the model.
const CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;
const cache = new Map<string, { at: number; value: MonthlyInsights }>();

export const getCachedInsights = (key: string) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  return null;
};

export const setCachedInsights = (key: string, value: MonthlyInsights) => {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { at: Date.now(), value });
};
