// Must match the server: moving money between your own accounts (category
// "Transfers") is neither income nor spending, so it never counts in totals.
export const EXCLUDED_FROM_TOTALS = new Set(['Transfers']);

export const countsTowardTotals = (t: { category: string }) => !EXCLUDED_FROM_TOTALS.has(t.category);
