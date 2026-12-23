import { describe, expect, it } from 'vitest';
import { categorizeByKeywords } from '../keywords';
import { detectRecurringMerchants } from '../recurring';

describe('categorizeByKeywords', () => {
  it.each([
    ['NETFLIX.COM 866-579', 'EXPENSE', 'Subscriptions'],
    ['WHOLE FOODS MARKET #1023', 'EXPENSE', 'Groceries'],
    ['UBER EATS ORDER', 'EXPENSE', 'Food'],
    ['UBER *TRIP 8XK2', 'EXPENSE', 'Transport'],
    ['AMAZON MKTP US', 'EXPENSE', 'Shopping'],
    ['PAYROLL ACME CORP', 'INCOME', 'Salary'],
    ['AMAZON REFUND', 'INCOME', 'Refund'],
    ['MYSTERY VENDOR 42', 'EXPENSE', 'Other'],
    ['MONTHLY RENT DEC', 'EXPENSE', 'Rent'],
    ['CURRENT ELECTRONICS', 'EXPENSE', 'Other'],
    ['COCA COLA VENDING', 'EXPENSE', 'Other'],
    ['BLUE BOTTLE COFFEE', 'EXPENSE', 'Food'],
    ['MONTHLY SERVICE FEE', 'EXPENSE', 'Fees'],
  ] as const)('%s → %s', (description, type, expected) => {
    expect(categorizeByKeywords(description, type)).toBe(expected);
  });
});

describe('detectRecurringMerchants', () => {
  it('flags similar charges across months but not one-offs or varying spend', () => {
    const recurring = detectRecurringMerchants([
      { merchantKey: 'netflix', date: '2026-10-03', amount: 15.49, type: 'EXPENSE' },
      { merchantKey: 'netflix', date: '2026-11-03', amount: 15.49, type: 'EXPENSE' },
      { merchantKey: 'whole foods', date: '2026-10-05', amount: 20, type: 'EXPENSE' },
      { merchantKey: 'whole foods', date: '2026-11-05', amount: 140, type: 'EXPENSE' },
      { merchantKey: 'airline', date: '2026-11-08', amount: 400, type: 'EXPENSE' },
      { merchantKey: 'payroll', date: '2026-10-01', amount: 3000, type: 'INCOME' },
      { merchantKey: 'payroll', date: '2026-11-01', amount: 3000, type: 'INCOME' },
    ]);
    expect([...recurring]).toEqual(['netflix']);
  });
});
