import { describe, expect, it, vi } from 'vitest';
import { buildProfile, categorizeRows, HistoryTxn } from '../engine';
import { ParsedRow } from '../../statements/types';

const txn = (description: string, category: string, extra: Partial<HistoryTxn> = {}): HistoryTxn => ({
  description, category, type: 'EXPENSE', amount: 5, date: new Date('2026-10-01'), merchant: null, categorySource: null, ...extra,
});

const row = (description: string, amount = 5, type: ParsedRow['type'] = 'EXPENSE'): ParsedRow => ({
  date: '2026-12-01', description, amount, type,
});

describe('buildProfile', () => {
  it('learns from explicit user corrections, consistent history and rules', () => {
    const profile = buildProfile(
      [{ merchantKey: 'shell oil', category: 'Car' }],
      [
        txn('SQ *BLUE BOTTLE COFFEE', 'Coffee', { categorySource: 'USER' }),
        txn('TRADER JOES #12', 'Groceries'),
        txn('TRADER JOES #44', 'Groceries'),
        txn('RANDOM ONE-OFF', 'Shopping'),
      ],
    );
    expect(profile.learned.get('blue bottle|EXPENSE')?.category).toBe('Coffee');
    expect(profile.learned.get('trader joes|EXPENSE')?.category).toBe('Groceries');
    expect(profile.learned.has('random one|EXPENSE')).toBe(false); // seen once, not user-set
    expect(profile.learned.get('shell oil|EXPENSE')?.category).toBe('Car');
    expect(profile.customCategories.sort()).toEqual(['Car', 'Coffee']);
  });
});

describe('categorizeRows', () => {
  it('uses learned categories first, asks AI once per unknown merchant, then falls back to keywords', async () => {
    const profile = buildProfile([], [txn('SQ *BLUE BOTTLE COFFEE', 'Coffee', { categorySource: 'USER' })]);
    const ai = vi.fn(async (items: { id: string }[]) =>
      items.filter((i) => i.id.startsWith('netflix')).map((i) => ({ id: i.id, category: 'Subscriptions', merchant: 'Netflix', confidence: 0.95 })),
    );

    const { rows, aiUsed } = await categorizeRows(
      [row('SQ *BLUE BOTTLE COFFEE SF'), row('NETFLIX.COM 1'), row('NETFLIX.COM 2'), row('WHOLE FOODS #9', 80)],
      profile,
      ai,
    );

    expect(aiUsed).toBe(true);
    expect(ai).toHaveBeenCalledTimes(1);
    const sentIds = ai.mock.calls[0][0].map((i: { id: string }) => i.id);
    expect(sentIds).toEqual(['netflix|EXPENSE', 'whole foods|EXPENSE']); // deduped, learned merchant not sent
    // AI context carries the user's custom category and examples
    expect(ai.mock.calls[0][1]).toMatchObject({ customCategories: ['Coffee'] });

    expect(rows.map((r) => [r.category, r.categorySource])).toEqual([
      ['Coffee', 'RULE'],
      ['Subscriptions', 'AI'],
      ['Subscriptions', 'AI'],
      ['Groceries', 'KEYWORD'],
    ]);
    expect(rows[1].merchant).toBe('Netflix');
  });

  it('falls back to keywords and reports the error when AI fails', async () => {
    const profile = buildProfile([], []);
    const { rows, aiUsed, aiError } = await categorizeRows([row('UBER *TRIP')], profile, async () => {
      throw new Error('rate limited');
    });
    expect(aiUsed).toBe(false);
    expect(aiError).toBe('rate limited');
    expect(rows[0]).toMatchObject({ category: 'Transport', categorySource: 'KEYWORD' });
  });

  it('marks merchants recurring using history', async () => {
    const profile = buildProfile([], [txn('SPOTIFY USA', 'Subscriptions', { amount: 11.99, date: new Date('2026-11-02') })]);
    const { rows } = await categorizeRows([row('SPOTIFY USA', 11.99)], profile, null);
    expect(rows[0].isRecurring).toBe(true);
  });
});
