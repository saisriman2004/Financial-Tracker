// Detect recurring charges (subscriptions, bills) from transaction history.

export interface RecurringCandidate {
  merchantKey: string;
  date: string | Date;
  amount: number;
  type: string;
}

const monthOf = (date: string | Date) => {
  const iso = typeof date === 'string' ? date : date.toISOString();
  return iso.slice(0, 7);
};

/**
 * A merchant is recurring when it charges a similar amount (within 15% of
 * the median) in at least `minMonths` different months.
 * Returns the set of recurring merchant keys.
 */
export const detectRecurringMerchants = (txns: RecurringCandidate[], minMonths = 2): Set<string> => {
  const byMerchant = new Map<string, RecurringCandidate[]>();
  for (const txn of txns) {
    if (txn.type !== 'EXPENSE' || !txn.merchantKey) continue;
    const list = byMerchant.get(txn.merchantKey) ?? [];
    list.push(txn);
    byMerchant.set(txn.merchantKey, list);
  }

  const recurring = new Set<string>();
  for (const [key, list] of byMerchant) {
    const amounts = list.map((t) => t.amount).sort((a, b) => a - b);
    const median = amounts[Math.floor(amounts.length / 2)];
    const similar = list.filter((t) => Math.abs(t.amount - median) <= median * 0.15);
    const months = new Set(similar.map((t) => monthOf(t.date)));
    if (months.size >= minMonths) recurring.add(key);
  }
  return recurring;
};
