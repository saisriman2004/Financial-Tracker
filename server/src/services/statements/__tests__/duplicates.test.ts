import { describe, expect, it } from 'vitest';
import { findDuplicates } from '../duplicates';

describe('findDuplicates', () => {
  const existing = [
    { date: new Date('2026-12-02T00:00:00Z'), amount: 84.12, type: 'EXPENSE', description: 'WHOLE FOODS #1023' },
    { date: new Date('2026-12-03T00:00:00Z'), amount: 5, type: 'EXPENSE', description: 'STARBUCKS 88' },
  ];

  it('flags rows already imported, matching on day, type, amount and merchant', () => {
    expect(
      findDuplicates(
        [
          { date: '2026-12-02', amount: 84.12, type: 'EXPENSE', description: 'WHOLE FOODS #1023' },
          { date: '2026-12-02', amount: 84.12, type: 'EXPENSE', description: 'TARGET 22' },
          { date: '2026-12-02', amount: 84.12, type: 'INCOME', description: 'WHOLE FOODS #1023' },
        ],
        existing,
      ),
    ).toEqual([true, false, false]);
  });

  it('lets genuine repeated purchases through once the existing one is matched', () => {
    expect(
      findDuplicates(
        [
          { date: '2026-12-03', amount: 5, type: 'EXPENSE', description: 'STARBUCKS 88' },
          { date: '2026-12-03', amount: 5, type: 'EXPENSE', description: 'STARBUCKS 88' },
        ],
        existing,
      ),
    ).toEqual([true, false]);
  });
});
