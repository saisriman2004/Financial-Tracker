import { describe, expect, it } from 'vitest';
import { cleanDescription, detectDateOrder, merchantKey, parseAmount, parseDate } from '../normalize';

describe('parseDate', () => {
  it('parses ISO, US, day-first and month-name dates', () => {
    expect(parseDate('2026-03-07')).toBe('2026-03-07');
    expect(parseDate('03/07/2026')).toBe('2026-03-07');
    expect(parseDate('07/03/2026', 'DMY')).toBe('2026-03-07');
    expect(parseDate('7-Mar-26')).toBe('2026-03-07');
    expect(parseDate('07 Sept 2026')).toBe('2026-09-07');
    expect(parseDate('Mar 7, 2026')).toBe('2026-03-07');
  });

  it('handles Excel serials and Date objects', () => {
    expect(parseDate(46088)).toBe('2026-03-07');
    expect(parseDate(new Date(Date.UTC(2026, 2, 7)))).toBe('2026-03-07');
  });

  it('rejects invalid dates', () => {
    expect(parseDate('31/02/2026', 'DMY')).toBeNull();
    expect(parseDate('Opening balance')).toBeNull();
    expect(parseDate('')).toBeNull();
  });
});

describe('detectDateOrder', () => {
  it('detects day-first when the first part exceeds 12', () => {
    expect(detectDateOrder(['01/02/2026', '25/02/2026'])).toBe('DMY');
    expect(detectDateOrder(['02/25/2026'])).toBe('MDY');
    expect(detectDateOrder(['01/02/2026'])).toBe('MDY');
  });
});

describe('parseAmount', () => {
  it.each([
    ['$1,234.56', 1234.56],
    ['-45.10', -45.1],
    ['(45.10)', -45.1],
    ['45.10-', -45.1],
    ['-$45.10', -45.1],
    ['120.00 DR', -120],
    ['120.00 CR', 120],
    ['₹2,500', 2500],
    ['1.234,56', 1234.56],
    ['USD 10.00', 10],
  ])('parses %s', (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });

  it('returns null for non-money text', () => {
    expect(parseAmount('Balance')).toBeNull();
    expect(parseAmount('')).toBeNull();
  });
});

describe('merchantKey', () => {
  it('produces stable keys that ignore reference numbers', () => {
    expect(merchantKey('UBER *TRIP 8XK2 SAN FRANCISCO')).toBe('uber trip');
    expect(merchantKey('POS PURCHASE NETFLIX.COM 866-579')).toBe('netflix');
    expect(merchantKey('SQ *BLUE BOTTLE COFFEE')).toBe('blue bottle');
  });

  it('cleans descriptions', () => {
    expect(cleanDescription('  ** STARBUCKS   #123  ')).toBe('STARBUCKS #123');
  });
});
