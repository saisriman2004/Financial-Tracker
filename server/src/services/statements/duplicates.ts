import { merchantKey } from './normalize';

interface Comparable {
  date: string | Date;
  amount: number;
  type: string;
  description: string | null;
}

const dayKey = (date: string | Date) => (typeof date === 'string' ? date.slice(0, 10) : date.toISOString().slice(0, 10));
const baseKey = (txn: Comparable) => `${dayKey(txn.date)}|${txn.type}|${txn.amount.toFixed(2)}`;

/**
 * Flag incoming rows that already exist (same day, type, amount and merchant).
 * Each existing transaction can only "absorb" one incoming row, so two
 * genuine identical purchases on the same day are not both hidden.
 */
export const findDuplicates = (incoming: Comparable[], existing: Comparable[]): boolean[] => {
  const pool = new Map<string, string[]>();
  for (const txn of existing) {
    const key = baseKey(txn);
    pool.set(key, [...(pool.get(key) ?? []), merchantKey(txn.description ?? '')]);
  }
  return incoming.map((txn) => {
    const candidates = pool.get(baseKey(txn));
    if (!candidates?.length) return false;
    const merchant = merchantKey(txn.description ?? '');
    const index = candidates.findIndex((candidate) => candidate === merchant || !candidate);
    if (index < 0) return false;
    candidates.splice(index, 1);
    return true;
  });
};
