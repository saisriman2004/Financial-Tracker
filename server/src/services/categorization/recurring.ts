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
 * A merchant is recurring when it bills roughly once a month, for a similar
 * amount, across at least `minMonths` different months:
 *  - at most ~1.5 charges per active month (groceries, rideshare and coffee
 *    happen many times a month and are habits, not bills), and
 *  - at least 80% of charges within 10% of the median amount.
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
    const months = new Set(list.map((t) => monthOf(t.date)));
    if (months.size < minMonths) continue;
    if (list.length / months.size > 1.5) continue;

    const amounts = list.map((t) => t.amount).sort((a, b) => a - b);
    const median = amounts[Math.floor(amounts.length / 2)];
    const similar = list.filter((t) => Math.abs(t.amount - median) <= median * 0.1);
    if (similar.length / list.length >= 0.8) recurring.add(key);
  }
  return recurring;
};
