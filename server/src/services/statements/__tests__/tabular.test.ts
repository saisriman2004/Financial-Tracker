import { describe, expect, it } from 'vitest';
import { parseTable } from '../tabular';

describe('parseTable', () => {
  it('reads a signed single-amount bank export', () => {
    const { rows, skippedRows } = parseTable([
      ['Date', 'Description', 'Amount', 'Balance'],
      ['12/01/2026', 'PAYROLL ACME CORP', '3,200.00', '5000'],
      ['12/02/2026', 'WHOLE FOODS #123', '-84.12', '4915.88'],
      ['12/03/2026', 'NETFLIX.COM', '-15.49', '4900.39'],
      ['', 'Closing balance', '', '4900.39'],
    ]);
    expect(skippedRows).toBe(1);
    expect(rows).toEqual([
      { date: '2026-12-01', description: 'PAYROLL ACME CORP', amount: 3200, type: 'INCOME' },
      { date: '2026-12-02', description: 'WHOLE FOODS #123', amount: 84.12, type: 'EXPENSE' },
      { date: '2026-12-03', description: 'NETFLIX.COM', amount: 15.49, type: 'EXPENSE' },
    ]);
  });

  it('skips preamble lines and reads debit/credit columns', () => {
    const { rows, warnings } = parseTable([
      ['Account statement'],
      ['Account: ****1234'],
      ['Txn Date', 'Narration', 'Withdrawal Amt.', 'Deposit Amt.'],
      ['25/11/2026', 'SWIGGY ORDER', '450.00', ''],
      ['26/11/2026', 'SALARY NOV', '', '85000.00'],
    ]);
    expect(warnings).toContain('Dates were read as day/month/year.');
    expect(rows.map((r) => [r.date, r.type, r.amount])).toEqual([
      ['2026-11-25', 'EXPENSE', 450],
      ['2026-11-26', 'INCOME', 85000],
    ]);
  });

  it('treats positive amounts as spending on credit-card style exports', () => {
    const { rows, warnings } = parseTable([
      ['Transaction Date', 'Description', 'Amount'],
      ['2026-12-01', 'AMAZON MKTP', '42.10'],
      ['2026-12-02', 'SHELL OIL', '38.00'],
      ['2026-12-03', 'UBER TRIP', '12.50'],
      ['2026-12-05', 'PAYMENT THANK YOU', '-500.00'],
      ['2026-12-06', 'ACME PAYROLL DIRECT DEP', '3000.00'],
    ]);
    expect(warnings.some((w) => w.includes('credit-card'))).toBe(true);
    expect(rows.filter((r) => r.type === 'EXPENSE')).toHaveLength(3);
    expect(rows.find((r) => r.description.startsWith('PAYMENT'))?.type).toBe('INCOME');
    expect(rows.find((r) => r.description.includes('PAYROLL'))?.type).toBe('INCOME');
  });

  it('uses a type column when present', () => {
    const { rows } = parseTable([
      ['Date', 'Details', 'Type', 'Amount'],
      ['2026-12-01', 'REFUND STORE', 'Credit', '20'],
      ['2026-12-02', 'CAFE', 'Debit', '5'],
    ]);
    expect(rows.map((r) => r.type)).toEqual(['INCOME', 'EXPENSE']);
  });

  it('throws a helpful error when headers are missing', () => {
    expect(() => parseTable([['foo', 'bar'], ['1', '2']])).toThrow(/header row/);
  });
});
