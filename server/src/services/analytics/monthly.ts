// Pure monthly analytics used by the interactive dashboard, AI insights and the agent.
import { merchantKey } from '../statements/normalize';
import { detectRecurringMerchants } from '../categorization/recurring';

export interface AnalyticsTxn {
  id: string;
  type: string;
  amount: number;
  category: string;
  description: string | null;
  merchant: string | null;
  date: Date;
  isRecurring: boolean;
}

/** Moving money between your own accounts is neither income nor spending. */
export const EXCLUDED_FROM_TOTALS = new Set(['Transfers']);

export const monthKeyOf = (date: Date) => date.toISOString().slice(0, 7);

export const shiftMonth = (month: string, offset: number) => {
  const [y, m] = month.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1 + offset, 1));
  return monthKeyOf(date);
};

export const monthRange = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return { start: new Date(Date.UTC(y, m - 1, 1)), end: new Date(Date.UTC(y, m, 1)) };
};

const round = (n: number) => Math.round(n * 100) / 100;
const sum = (txns: AnalyticsTxn[]) => round(txns.reduce((acc, t) => acc + t.amount, 0));
const countsToward = (t: AnalyticsTxn) => !EXCLUDED_FROM_TOTALS.has(t.category);
export const displayMerchant = (t: Pick<AnalyticsTxn, 'merchant' | 'description'>) =>
  t.merchant || t.description || 'Unknown';

export const summarizeMonth = (txns: AnalyticsTxn[], month: string) => {
  const inMonth = txns.filter((t) => monthKeyOf(t.date) === month && countsToward(t));
  const income = sum(inMonth.filter((t) => t.type === 'INCOME'));
  const expenses = sum(inMonth.filter((t) => t.type === 'EXPENSE'));
  return {
    month,
    income,
    expenses,
    net: round(income - expenses),
    savingsRate: income > 0 ? round(((income - expenses) / income) * 100) : null,
    transactionCount: inMonth.length,
  };
};

const categoryTotals = (txns: AnalyticsTxn[], month: string) => {
  const totals = new Map<string, { amount: number; count: number }>();
  for (const t of txns) {
    if (t.type !== 'EXPENSE' || monthKeyOf(t.date) !== month || !countsToward(t)) continue;
    const entry = totals.get(t.category) ?? { amount: 0, count: 0 };
    entry.amount += t.amount;
    entry.count += 1;
    totals.set(t.category, entry);
  }
  return totals;
};

/** Everything the monthly dashboard needs for one month, computed from ~7 months of transactions. */
export const buildMonthlyAnalytics = (txns: AnalyticsTxn[], month: string) => {
  const previousMonth = shiftMonth(month, -1);
  const trailing = [1, 2, 3].map((i) => shiftMonth(month, -i));

  const totals = summarizeMonth(txns, month);
  const previous = summarizeMonth(txns, previousMonth);

  const current = categoryTotals(txns, month);
  const prev = categoryTotals(txns, previousMonth);
  const trailingTotals = trailing.map((m) => categoryTotals(txns, m));
  const monthsWithData = trailing.filter((m) => txns.some((t) => monthKeyOf(t.date) === m)).length || 1;

  const allCategories = new Set([...current.keys(), ...prev.keys()]);
  const categories = [...allCategories]
    .map((category) => {
      const amount = round(current.get(category)?.amount ?? 0);
      const previousAmount = round(prev.get(category)?.amount ?? 0);
      const average3 = round(trailingTotals.reduce((acc, t) => acc + (t.get(category)?.amount ?? 0), 0) / monthsWithData);
      return {
        category,
        amount,
        count: current.get(category)?.count ?? 0,
        share: totals.expenses > 0 ? round((amount / totals.expenses) * 100) : 0,
        previousAmount,
        average3,
        changeVsPrevious: previousAmount > 0 ? round(((amount - previousAmount) / previousAmount) * 100) : null,
        changeVsAverage: average3 > 0 ? round(((amount - average3) / average3) * 100) : null,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Cumulative daily spending, this month vs last month, for a pacing chart.
  const dailyFor = (m: string) => {
    const { start, end } = monthRange(m);
    const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
    const perDay = new Array(days).fill(0);
    for (const t of txns) {
      if (t.type === 'EXPENSE' && monthKeyOf(t.date) === m && countsToward(t)) perDay[t.date.getUTCDate() - 1] += t.amount;
    }
    let running = 0;
    return perDay.map((amount) => (running = round(running + amount)));
  };
  const thisDaily = dailyFor(month);
  const prevDaily = dailyFor(previousMonth);
  const daily = Array.from({ length: Math.max(thisDaily.length, prevDaily.length) }, (_, i) => ({
    day: i + 1,
    cumulative: thisDaily[i] ?? null,
    previousCumulative: prevDaily[i] ?? null,
  }));

  const monthExpenses = txns.filter((t) => t.type === 'EXPENSE' && monthKeyOf(t.date) === month && countsToward(t));

  const merchants = new Map<string, { merchant: string; amount: number; count: number; category: string }>();
  for (const t of monthExpenses) {
    const key = merchantKey(displayMerchant(t));
    const entry = merchants.get(key) ?? { merchant: displayMerchant(t), amount: 0, count: 0, category: t.category };
    entry.amount = round(entry.amount + t.amount);
    entry.count += 1;
    merchants.set(key, entry);
  }
  const topMerchants = [...merchants.values()].sort((a, b) => b.amount - a.amount).slice(0, 8);

  // Recompute recurring charges from the whole window (self-correcting for old
  // imports). Only bills still active, last charged this month or last month, are listed.
  const billKey = (t: AnalyticsTxn) => merchantKey(t.description || t.merchant || '');
  const windowExpenses = txns.filter((t) => t.type === 'EXPENSE' && countsToward(t) && monthKeyOf(t.date) <= month);
  const recurringKeys = detectRecurringMerchants(
    windowExpenses.map((t) => ({ merchantKey: billKey(t), date: t.date, amount: t.amount, type: t.type })),
  );
  const recurringMap = new Map<string, { merchant: string; amount: number; category: string; lastDate: string }>();
  for (const t of windowExpenses) {
    const key = billKey(t);
    if (!recurringKeys.has(key)) continue;
    const existing = recurringMap.get(key);
    if (!existing || existing.lastDate < t.date.toISOString()) {
      recurringMap.set(key, { merchant: displayMerchant(t), amount: t.amount, category: t.category, lastDate: t.date.toISOString() });
    }
  }
  const recurring = [...recurringMap.values()]
    .filter((r) => r.lastDate.slice(0, 7) >= previousMonth)
    .sort((a, b) => b.amount - a.amount);

  const largestExpenses = [...monthExpenses]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
    .map((t) => ({ id: t.id, merchant: displayMerchant(t), amount: t.amount, category: t.category, date: t.date.toISOString() }));

  const trend = [5, 4, 3, 2, 1, 0].map((i) => summarizeMonth(txns, shiftMonth(month, -i)));

  return {
    month,
    totals,
    previous,
    changeVsPrevious: {
      expenses: previous.expenses > 0 ? round(((totals.expenses - previous.expenses) / previous.expenses) * 100) : null,
      income: previous.income > 0 ? round(((totals.income - previous.income) / previous.income) * 100) : null,
    },
    categories,
    daily,
    topMerchants,
    recurring: {
      items: recurring,
      monthlyTotal: round(recurring.reduce((acc, r) => acc + r.amount, 0)),
    },
    largestExpenses,
    trend,
  };
};

export type MonthlyAnalytics = ReturnType<typeof buildMonthlyAnalytics>;
