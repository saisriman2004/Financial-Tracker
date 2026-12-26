// Transaction dates are calendar days stored as UTC midnight ("2026-12-01" →
// 2026-12-01T00:00Z). All month math therefore happens in UTC, so results do
// not depend on the server's time zone.

/** First instant of the UTC month containing `date`, shifted by `offset` months. */
export const monthStartUTC = (date: Date, offset = 0) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));

/** "YYYY-MM" for the UTC month of `date`. */
export const monthKeyUTC = (date: Date) => date.toISOString().slice(0, 7);

/** Calendar month (1-12) and year of `date` in UTC. */
export const monthYearUTC = (date: Date) => ({ month: date.getUTCMonth() + 1, year: date.getUTCFullYear() });

export const daysInMonthUTC = (date: Date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();

/** Whole months from `from` to `to` (calendar months, UTC). */
export const monthsBetweenUTC = (from: Date, to: Date) =>
  (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth();
