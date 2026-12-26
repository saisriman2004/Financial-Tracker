import { describe, expect, it } from 'vitest';
import { daysInMonthUTC, monthKeyUTC, monthStartUTC, monthYearUTC, monthsBetweenUTC } from '../dates';

// Run with any TZ (e.g. TZ=America/Vancouver): results must not change.
describe('UTC month helpers', () => {
  const dec1 = new Date('2026-12-01'); // how a transaction dated Dec 1 is stored

  it('keeps a Dec 1 transaction in December whatever the server time zone', () => {
    expect(monthKeyUTC(dec1)).toBe('2026-12');
    expect(monthYearUTC(dec1)).toEqual({ month: 12, year: 2026 });
    expect(dec1 >= monthStartUTC(dec1)).toBe(true);
    expect(dec1 < monthStartUTC(dec1, 1)).toBe(true);
  });

  it('includes the last day of the month', () => {
    const dec31 = new Date('2026-12-31');
    expect(dec31 < monthStartUTC(dec1, 1)).toBe(true);
    expect(daysInMonthUTC(dec1)).toBe(31);
    expect(daysInMonthUTC(new Date('2028-02-10'))).toBe(29);
  });

  it('crosses year boundaries', () => {
    expect(monthStartUTC(dec1, 1).toISOString()).toBe('2027-01-01T00:00:00.000Z');
    expect(monthStartUTC(new Date('2027-01-15'), -1).toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(monthsBetweenUTC(dec1, new Date('2027-06-01'))).toBe(6);
  });
});
