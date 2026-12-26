import { describe, expect, it } from 'vitest';
import { buildNotifications, nextMonthlyDate } from '../notifications';

const now = new Date('2026-12-20T15:00:00Z');
const all = { budget: true, anomaly: true, bills: true, goals: true };
const tx = (id: string, amount: number, category: string, date: string, type = 'EXPENSE') => ({
  id, type, amount, category, date: new Date(date), merchant: id, description: id,
});
const base = { now, prefs: all, budgets: [], transactions: [], goals: [], recurring: [] };

describe('buildNotifications', () => {
  it('warns at 80% of a budget and flags going over', () => {
    const budgets = [
      { id: 'b1', category: 'Food', limitAmount: 100, month: 12, year: 2026 },
      { id: 'b2', category: 'Fun', limitAmount: 100, month: 12, year: 2026 },
      { id: 'b3', category: 'Rent', limitAmount: 1000, month: 12, year: 2026 },
    ];
    const transactions = [tx('a', 85, 'Food', '2026-12-05'), tx('b', 120, 'Fun', '2026-12-06'), tx('c', 100, 'Rent', '2026-12-01')];
    const out = buildNotifications({ ...base, budgets, transactions });
    expect(out.map((n) => [n.kind, n.severity, n.title])).toEqual([
      ['budget', 'critical', 'Fun budget exceeded'],
      ['budget', 'warning', 'Food budget at 85%'],
    ]);
  });

  it('reminds about bills due within a week', () => {
    const recurring = [
      { merchant: 'Netflix', amount: 15.49, lastDate: '2026-11-24T00:00:00.000Z' },
      { merchant: 'Gym', amount: 45, lastDate: '2026-11-02T00:00:00.000Z' },
    ];
    const out = buildNotifications({ ...base, recurring });
    expect(out).toHaveLength(1);
    expect(out[0].title).toBe('Netflix due in 4 days');
  });

  it('flags charges far above the usual for their category', () => {
    const transactions = [
      tx('h1', 40, 'Shopping', '2026-11-01'), tx('h2', 50, 'Shopping', '2026-11-10'), tx('h3', 45, 'Shopping', '2026-11-20'),
      tx('big', 400, 'Shopping', '2026-12-18'), tx('normal', 60, 'Shopping', '2026-12-19'),
    ];
    const out = buildNotifications({ ...base, transactions });
    expect(out.map((n) => n.id)).toEqual(['anomaly:big']);
  });

  it('celebrates reached goals and warns about close deadlines', () => {
    const goals = [
      { id: 'g1', title: 'Laptop', targetAmount: 1000, currentAmount: 1000, deadline: null },
      { id: 'g2', title: 'Trip', targetAmount: 2000, currentAmount: 500, deadline: new Date('2027-01-05') },
      { id: 'g3', title: 'House', targetAmount: 50000, currentAmount: 10, deadline: new Date('2030-01-01') },
    ];
    const out = buildNotifications({ ...base, goals });
    expect(out.map((n) => n.title)).toEqual(['Trip is due in 16 days', 'Goal reached: Laptop']);
  });

  it('respects the user preferences', () => {
    const budgets = [{ id: 'b1', category: 'Food', limitAmount: 10, month: 12, year: 2026 }];
    const transactions = [tx('a', 50, 'Food', '2026-12-05')];
    expect(buildNotifications({ ...base, prefs: { ...all, budget: false }, budgets, transactions })).toEqual([]);
  });

  it('clamps next month for long months', () => {
    expect(nextMonthlyDate(new Date('2027-01-31')).toISOString().slice(0, 10)).toBe('2027-02-28');
  });
});
