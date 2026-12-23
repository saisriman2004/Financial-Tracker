import { describe, expect, it } from 'vitest';
import { buildMonthlyAnalytics, AnalyticsTxn } from '../../analytics/monthly';
import { ruleBasedInsights } from '../insights';

const t = (date: string, amount: number, category: string, type = 'EXPENSE'): AnalyticsTxn => ({
  id: `${date}-${category}-${amount}`, type, amount, category, description: category, merchant: null,
  date: new Date(`${date}T00:00:00Z`), isRecurring: false,
});

describe('ruleBasedInsights', () => {
  it('surfaces spending change, categories above average, budgets and savings rate', () => {
    const data = buildMonthlyAnalytics(
      [
        t('2026-12-01', 3000, 'Salary', 'INCOME'),
        t('2026-12-05', 600, 'Food'),
        t('2026-11-05', 200, 'Food'),
        t('2026-10-05', 220, 'Food'),
      ],
      '2026-12',
    );
    const result = ruleBasedInsights(data, [{ category: 'Food', limit: 500, spent: 600 }]);
    const titles = result.insights.map((i) => i.title);
    expect(result.generatedBy).toBe('RULES');
    expect(result.headline).toBe('You spent $600.00 and earned $3,000.00 in December 2026.');
    expect(titles).toContain('Spending up 200% vs last month');
    expect(titles).toContain('Food is above your usual');
    expect(titles).toContain('Food budget exceeded');
    expect(titles).toContain('Savings rate 80%');
  });

  it('handles an empty month', () => {
    const result = ruleBasedInsights(buildMonthlyAnalytics([], '2026-12'), []);
    expect(result.headline).toMatch(/No transactions/);
    expect(result.insights).toEqual([]);
  });
});
