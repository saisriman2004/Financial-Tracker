import { describe, expect, it } from 'vitest';
import { AnalyticsTxn, buildMonthlyAnalytics, shiftMonth } from '../monthly';

let id = 0;
const t = (date: string, amount: number, category: string, type = 'EXPENSE', extra: Partial<AnalyticsTxn> = {}): AnalyticsTxn => ({
  id: String(++id), type, amount, category, description: category.toUpperCase(), merchant: null,
  date: new Date(`${date}T00:00:00Z`), isRecurring: false, ...extra,
});

describe('shiftMonth', () => {
  it('crosses year boundaries', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });
});

describe('buildMonthlyAnalytics', () => {
  const txns = [
    t('2026-12-01', 4000, 'Salary', 'INCOME'),
    t('2026-12-02', 300, 'Groceries'),
    t('2026-12-10', 100, 'Food'),
    t('2026-12-15', 15.49, 'Subscriptions', 'EXPENSE', { merchant: 'Netflix', description: 'NETFLIX.COM' }),
    t('2026-12-20', 1000, 'Transfers'), // credit card payment, excluded from totals
    t('2026-11-20', 1000, 'Transfers'), // monthly, but transfers are never "recurring charges"
    t('2026-12-04', 6, 'Food', 'EXPENSE', { description: 'BLUE BOTTLE', isRecurring: true }), // stale flag from an old import
    t('2026-11-04', 6, 'Food', 'EXPENSE', { description: 'BLUE BOTTLE' }),
    t('2026-11-08', 6, 'Food', 'EXPENSE', { description: 'BLUE BOTTLE' }),
    t('2026-11-12', 6, 'Food', 'EXPENSE', { description: 'BLUE BOTTLE' }),
    t('2026-09-10', 9.99, 'Subscriptions', 'EXPENSE', { description: 'OLD APP' }), // cancelled
    t('2026-08-10', 9.99, 'Subscriptions', 'EXPENSE', { description: 'OLD APP' }),
    t('2026-11-01', 4000, 'Salary', 'INCOME'),
    t('2026-11-03', 200, 'Groceries'),
    t('2026-11-15', 15.49, 'Subscriptions', 'EXPENSE', { merchant: 'Netflix', description: 'NETFLIX.COM' }),
  ];
  const result = buildMonthlyAnalytics(txns, '2026-12');

  it('computes totals excluding transfers', () => {
    expect(result.totals).toMatchObject({ income: 4000, expenses: 421.49, net: 3578.51 });
    expect(result.previous.expenses).toBe(233.49);
    expect(result.changeVsPrevious.expenses).toBeCloseTo(80.51, 1);
  });

  it('compares categories with last month', () => {
    const groceries = result.categories.find((c) => c.category === 'Groceries')!;
    expect(groceries).toMatchObject({ amount: 300, previousAmount: 200, changeVsPrevious: 50 });
    expect(result.categories[0].category).toBe('Groceries');
    expect(result.categories.some((c) => c.category === 'Transfers')).toBe(false);
  });

  it('builds cumulative daily pacing and recurring summary', () => {
    expect(result.daily).toHaveLength(31);
    expect(result.daily[1].cumulative).toBe(300);
    expect(result.daily[30].cumulative).toBe(421.49);
    // Only Netflix: not the transfer, not the frequent coffee habit, not the cancelled app.
    expect(result.recurring.items.map((r) => r.merchant)).toEqual(['Netflix']);
    expect(result.recurring.items[0].lastDate.startsWith('2026-12-15')).toBe(true);
    expect(result.trend.map((m) => m.month)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
  });
});
