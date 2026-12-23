// Read-only tools the Money Copilot agent can call. Every query is scoped
// to the authenticated user; the agent can never write or see other users' data.
import type { ChatCompletionFunctionTool } from 'openai/resources/chat/completions';
import { prisma } from '../../prisma/client';
import { buildMonthlyAnalytics, displayMerchant, EXCLUDED_FROM_TOTALS, monthKeyOf, monthRange, shiftMonth } from '../analytics/monthly';

const MONTH = { type: 'string', description: 'Month as YYYY-MM' };

export const AGENT_TOOLS: ChatCompletionFunctionTool[] = [
  {
    type: 'function',
    function: {
      name: 'get_monthly_summary',
      description: 'Income, spending, savings rate, category breakdown (with change vs last month and 3-month average), top merchants, recurring charges and largest expenses for one month.',
      parameters: { type: 'object', properties: { month: MONTH }, required: ['month'], additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_transactions',
      description: 'Find individual transactions. All filters optional. Use to answer questions about specific merchants, purchases, or to cite records.',
      parameters: {
        type: 'object',
        properties: {
          start_date: { type: 'string', description: 'YYYY-MM-DD inclusive' },
          end_date: { type: 'string', description: 'YYYY-MM-DD inclusive' },
          category: { type: 'string' },
          merchant_query: { type: 'string', description: 'Case-insensitive text to match in merchant or description' },
          type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
          min_amount: { type: 'number' },
          sort: { type: 'string', enum: ['date_desc', 'amount_desc'] },
          limit: { type: 'integer', description: 'Max rows, default 25, max 100' },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_spending_by_category',
      description: 'Expense totals per category for each month in a range (inclusive). Good for trends and comparisons.',
      parameters: {
        type: 'object',
        properties: { start_month: MONTH, end_month: MONTH },
        required: ['start_month', 'end_month'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_budgets_and_goals',
      description: "The user's budgets for a month (with amount spent so far) and their savings goals.",
      parameters: { type: 'object', properties: { month: MONTH }, required: ['month'], additionalProperties: false },
    },
  },
];

const validMonth = (value: unknown) =>
  typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : monthKeyOf(new Date());
const validDate = (value: unknown) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : undefined;

const compactTxn = (t: { id: string; date: Date; type: string; amount: number; category: string; merchant: string | null; description: string | null }) => ({
  id: t.id,
  date: t.date.toISOString().slice(0, 10),
  type: t.type,
  amount: t.amount,
  category: t.category,
  merchant: displayMerchant(t),
});

type Args = Record<string, unknown>;

export const runAgentTool = async (userId: string, name: string, args: Args): Promise<unknown> => {
  switch (name) {
    case 'get_monthly_summary': {
      const month = validMonth(args.month);
      const txns = await prisma.transaction.findMany({
        where: { userId, date: { gte: monthRange(shiftMonth(month, -6)).start, lt: monthRange(month).end } },
        select: { id: true, type: true, amount: true, category: true, description: true, merchant: true, date: true, isRecurring: true },
      });
      const { daily, ...summary } = buildMonthlyAnalytics(txns, month); // daily series is too verbose for the model
      return summary;
    }

    case 'search_transactions': {
      const start = validDate(args.start_date);
      const endDay = validDate(args.end_date);
      const end = endDay ? new Date(endDay.getTime() + 86_400_000) : undefined;
      const query = typeof args.merchant_query === 'string' ? args.merchant_query.trim() : '';
      const limit = Math.min(Math.max(Number(args.limit) || 25, 1), 100);
      const txns = await prisma.transaction.findMany({
        where: {
          userId,
          ...(start || end ? { date: { ...(start ? { gte: start } : {}), ...(end ? { lt: end } : {}) } } : {}),
          ...(typeof args.category === 'string' ? { category: { equals: args.category, mode: 'insensitive' as const } } : {}),
          ...(args.type === 'INCOME' || args.type === 'EXPENSE' ? { type: args.type } : {}),
          ...(typeof args.min_amount === 'number' ? { amount: { gte: args.min_amount } } : {}),
          ...(query
            ? { OR: [{ merchant: { contains: query, mode: 'insensitive' as const } }, { description: { contains: query, mode: 'insensitive' as const } }] }
            : {}),
        },
        orderBy: args.sort === 'amount_desc' ? { amount: 'desc' } : { date: 'desc' },
        take: limit,
      });
      return {
        count: txns.length,
        total: Math.round(txns.reduce((acc, t) => acc + t.amount, 0) * 100) / 100,
        transactions: txns.map(compactTxn),
      };
    }

    case 'get_spending_by_category': {
      let start = validMonth(args.start_month);
      let end = validMonth(args.end_month);
      if (start > end) [start, end] = [end, start];
      if (shiftMonth(end, -24) > start) start = shiftMonth(end, -24); // cap the range at two years
      const txns = await prisma.transaction.findMany({
        where: { userId, type: 'EXPENSE', date: { gte: monthRange(start).start, lt: monthRange(end).end } },
        select: { amount: true, category: true, date: true },
      });
      const table: Record<string, Record<string, number>> = {};
      for (const t of txns) {
        if (EXCLUDED_FROM_TOTALS.has(t.category)) continue;
        const month = monthKeyOf(t.date);
        table[month] ??= {};
        table[month][t.category] = Math.round(((table[month][t.category] ?? 0) + t.amount) * 100) / 100;
      }
      return table;
    }

    case 'get_budgets_and_goals': {
      const month = validMonth(args.month);
      const [year, monthNumber] = month.split('-').map(Number);
      const { start, end } = monthRange(month);
      const [budgets, goals, spent] = await Promise.all([
        prisma.budget.findMany({ where: { userId, month: monthNumber, year } }),
        prisma.savingsGoal.findMany({ where: { userId } }),
        prisma.transaction.groupBy({
          by: ['category'],
          where: { userId, type: 'EXPENSE', date: { gte: start, lt: end } },
          _sum: { amount: true },
        }),
      ]);
      const spentBy = new Map(spent.map((s) => [s.category, s._sum.amount ?? 0]));
      return {
        budgets: budgets.map((b) => ({ category: b.category, limit: b.limitAmount, spent: Math.round((spentBy.get(b.category) ?? 0) * 100) / 100 })),
        goals: goals.map((g) => ({ title: g.title, target: g.targetAmount, saved: g.currentAmount, deadline: g.deadline?.toISOString().slice(0, 10) ?? null })),
      };
    }

    default:
      return { error: `Unknown tool ${name}` };
  }
};
