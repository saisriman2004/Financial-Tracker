import { describe, expect, it } from 'vitest';
import { buildDemoTransactions } from '../demoAccount';

describe('buildDemoTransactions', () => {
  const today = new Date(Date.UTC(2026, 11, 24, 18));
  const rows = buildDemoTransactions(today);

  it('covers the current month and the three before it, never the future', () => {
    const months = new Set(rows.map((r) => `${r.date.getUTCFullYear()}-${r.date.getUTCMonth()}`));
    expect(months).toEqual(new Set(['2026-8', '2026-9', '2026-10', '2026-11']));
    expect(rows.every((r) => r.date <= today)).toBe(true);
  });

  it('includes monthly bills and both income and expenses', () => {
    const netflix = rows.filter((r) => r.merchant === 'Netflix');
    expect(netflix).toHaveLength(4);
    expect(new Set(netflix.map((r) => r.amount)).size).toBe(1);
    expect(rows.some((r) => r.type === 'INCOME')).toBe(true);
    expect(rows.every((r) => r.amount > 0)).toBe(true);
  });

  it('is deterministic', () => {
    expect(buildDemoTransactions(today)).toEqual(rows);
  });
});
