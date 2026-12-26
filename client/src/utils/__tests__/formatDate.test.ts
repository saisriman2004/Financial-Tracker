import { describe, expect, it } from 'vitest';
import { currentMonthKey, formatDate, monthKeyOf, toDateInput, todayISO } from '../formatDate';

// Stored transaction dates are UTC midnight. These must hold in every time zone
// (CI runs this file under TZ=America/Vancouver too).
describe('calendar dates', () => {
  const stored = '2026-12-01T00:00:00.000Z';

  it('shows Dec 1 as Dec 1, not Nov 30', () => {
    expect(formatDate(stored)).toBe('Dec 1, 2026');
    expect(monthKeyOf(stored)).toBe('2026-12');
    expect(toDateInput(stored)).toBe('2026-12-01');
  });

  it("uses the user's own clock for today", () => {
    const lateEvening = new Date(2026, 11, 31, 23, 30); // local time
    expect(todayISO(lateEvening)).toBe('2026-12-31');
    expect(currentMonthKey(lateEvening)).toBe('2026-12');
  });
});
