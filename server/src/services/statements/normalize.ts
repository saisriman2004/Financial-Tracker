// Helpers that turn the many formats banks use for dates and amounts
// into clean values. All functions are pure so they are easy to test.

export type DateOrder = 'MDY' | 'DMY';

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

const monthFromName = (name: string): number | undefined => {
  const key = name.toLowerCase();
  return MONTHS[key.slice(0, 4)] ?? MONTHS[key.slice(0, 3)];
};

const pad = (n: number) => String(n).padStart(2, '0');

const toISO = (y: number, m: number, d: number): string | null => {
  if (y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  // Reject roll-overs such as 31 Feb.
  if (date.getUTCMonth() !== m - 1) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
};

/**
 * Look at every numeric date in a column and decide whether it is
 * month-first (US) or day-first. Defaults to MDY when ambiguous.
 */
export const detectDateOrder = (values: string[]): DateOrder => {
  for (const value of values) {
    const match = value.trim().match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/);
    if (!match) continue;
    const [first, second] = [Number(match[1]), Number(match[2])];
    if (first > 12 && second <= 12) return 'DMY';
    if (second > 12 && first <= 12) return 'MDY';
  }
  return 'MDY';
};

/** Parse a date in any common statement format into YYYY-MM-DD. */
export const parseDate = (input: unknown, order: DateOrder = 'MDY'): string | null => {
  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return toISO(input.getUTCFullYear(), input.getUTCMonth() + 1, input.getUTCDate());
  }
  if (typeof input === 'number' && input > 20000 && input < 80000) {
    // Excel serial date (days since 1899-12-30).
    const date = new Date(Date.UTC(1899, 11, 30) + input * 86_400_000);
    return toISO(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  }
  if (typeof input !== 'string') return null;
  const value = input.trim();
  if (!value) return null;

  let m = value.match(/^(\d{4})[/.\-](\d{1,2})[/.\-](\d{1,2})/);
  if (m) return toISO(Number(m[1]), Number(m[2]), Number(m[3]));

  m = value.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})\b/);
  if (m) {
    const [a, b, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return order === 'DMY' ? toISO(y, b, a) : toISO(y, a, b);
  }

  // 05 Jan 2026 / 5-Jan-26
  m = value.match(/^(\d{1,2})[\s\-]([A-Za-z]{3,9})[\s\-,]+(\d{2,4})/);
  if (m) {
    const month = monthFromName(m[2]);
    if (month) return toISO(Number(m[3]), month, Number(m[1]));
  }

  // Jan 5, 2026 / January 05 2026
  m = value.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{2,4})/);
  if (m) {
    const month = monthFromName(m[1]);
    if (month) return toISO(Number(m[3]), month, Number(m[2]));
  }

  return null;
};

/**
 * Parse a money string. Handles currency symbols, thousands separators,
 * parentheses for negatives, trailing minus, and CR/DR suffixes.
 * Returns a signed number or null when the value is not money.
 */
export const parseAmount = (input: unknown): number | null => {
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;
  if (typeof input !== 'string') return null;
  let value = input.trim();
  if (!value) return null;

  let sign = 1;
  if (/^\(.*\)$/.test(value)) { sign = -1; value = value.slice(1, -1); }
  if (/\bDR\.?$/i.test(value)) { sign = -1; value = value.replace(/\bDR\.?$/i, ''); }
  if (/\bCR\.?$/i.test(value)) { value = value.replace(/\bCR\.?$/i, ''); }
  value = value.replace(/[A-Z]{3}\s*$/i, '').trim(); // trailing currency code
  if (value.endsWith('-')) { sign *= -1; value = value.slice(0, -1); }
  if (value.startsWith('-')) { sign *= -1; value = value.slice(1); }
  if (value.startsWith('+')) value = value.slice(1);

  value = value.replace(/^[A-Z]{3}\s*/i, '').replace(/[$€£₹¥\s]/g, '');
  if (value.startsWith('-')) { sign *= -1; value = value.slice(1); }

  // European format 1.234,56 → 1234.56
  if (/^\d{1,3}(\.\d{3})+,\d{2}$/.test(value)) value = value.replace(/\./g, '').replace(',', '.');
  else value = value.replace(/,/g, '');

  if (!/^\d+(\.\d+)?$/.test(value)) return null;
  const amount = Number(value) * sign;
  return Number.isFinite(amount) ? Math.round(amount * 100) / 100 : null;
};

/** Squash whitespace and stray punctuation in a description. */
export const cleanDescription = (input: unknown): string =>
  String(input ?? '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s*#\-]+|[\s*#\-]+$/g, '')
    .trim();

/**
 * Turn a raw bank description into a stable key used to remember a
 * user's category choices, e.g. "UBER *TRIP 8XK2 SAN FRANCISCO" → "uber trip".
 */
const NOISE_WORDS = new Set([
  'pos', 'ach', 'debit', 'credit', 'card', 'purchase', 'payment', 'txn', 'ref',
  'visa', 'mastercard', 'recurring', 'online', 'www', 'com', 'inc', 'llc', 'ltd', 'sq', 'tst', 'the',
]);

export const merchantKey = (description: string): string => {
  const words = description
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !/\d/.test(word) && !NOISE_WORDS.has(word));
  return words.slice(0, 2).join(' ') || description.toLowerCase().trim();
};
