// Alerts for the notification bell, computed from the user's own data on
// request (nothing is stored). Each alert has a stable id so the client can
// remember which ones were already seen.
import { countsTowardTotals } from '../constants/categories';
import type { NotificationPrefs } from '../controllers/accountController';

export type NotificationSeverity = 'critical' | 'warning' | 'info' | 'success';

export interface AppNotification {
  id: string;
  kind: 'budget' | 'anomaly' | 'bills' | 'goals';
  severity: NotificationSeverity;
  title: string;
  message: string;
  href: string;
  date: string;
}

type Txn = { id: string; type: string; amount: number; category: string; date: Date; merchant: string | null; description: string | null };
type Budget = { id: string; category: string; limitAmount: number; month: number; year: number };
type Goal = { id: string; title: string; targetAmount: number; currentAmount: number; deadline: Date | null };
type RecurringBill = { merchant: string; amount: number; lastDate: string };

const DAY = 24 * 60 * 60 * 1000;
const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const dayLabel = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Same calendar day next month (clamped to the month's length), in UTC. */
export const nextMonthlyDate = (last: Date) => {
  const y = last.getUTCFullYear();
  const m = last.getUTCMonth() + 1;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(last.getUTCDate(), lastDay)));
};

export const buildNotifications = (input: {
  now: Date;
  prefs: NotificationPrefs;
  budgets: Budget[];
  transactions: Txn[];
  goals: Goal[];
  recurring: RecurringBill[];
}): AppNotification[] => {
  const { now, prefs, budgets, transactions, goals, recurring } = input;
  const out: AppNotification[] = [];
  const month = now.getUTCMonth() + 1;
  const year = now.getUTCFullYear();
  const monthKey = `${year}-${String(month).padStart(2, '0')}`;

  if (prefs.budget) {
    for (const budget of budgets.filter((b) => b.month === month && b.year === year)) {
      const spent = transactions
        .filter((t) => t.type === 'EXPENSE' && t.category === budget.category && t.date.toISOString().startsWith(monthKey))
        .reduce((sum, t) => sum + t.amount, 0);
      const used = budget.limitAmount > 0 ? spent / budget.limitAmount : 0;
      if (used < 0.8) continue;
      const over = used >= 1;
      out.push({
        id: `budget:${budget.id}:${monthKey}:${over ? 'over' : 'near'}`,
        kind: 'budget',
        severity: over ? 'critical' : 'warning',
        title: over ? `${budget.category} budget exceeded` : `${budget.category} budget at ${Math.round(used * 100)}%`,
        message: over
          ? `You've spent ${money(spent)} of your ${money(budget.limitAmount)} limit this month.`
          : `${money(budget.limitAmount - spent)} left of ${money(budget.limitAmount)} this month.`,
        href: '/budgets',
        date: now.toISOString(),
      });
    }
  }

  if (prefs.bills) {
    for (const bill of recurring) {
      const due = nextMonthlyDate(new Date(bill.lastDate));
      const daysAway = Math.ceil((due.getTime() - now.getTime()) / DAY);
      if (daysAway < 0 || daysAway > 7) continue;
      out.push({
        id: `bill:${bill.merchant}:${due.toISOString().slice(0, 10)}`,
        kind: 'bills',
        severity: 'info',
        title: `${bill.merchant} due ${daysAway <= 1 ? 'soon' : `in ${daysAway} days`}`,
        message: `About ${money(bill.amount)} expected around ${dayLabel(due)}.`,
        href: '/insights',
        date: due.toISOString(),
      });
    }
  }

  if (prefs.anomaly) {
    const recentStart = now.getTime() - 7 * DAY;
    const historyStart = now.getTime() - 97 * DAY;
    const expenses = transactions.filter((t) => t.type === 'EXPENSE' && countsTowardTotals(t));
    for (const t of expenses.filter((e) => e.date.getTime() >= recentStart && e.date.getTime() <= now.getTime())) {
      const history = expenses
        .filter((e) => e.category === t.category && e.id !== t.id && e.date.getTime() >= historyStart && e.date.getTime() < recentStart)
        .map((e) => e.amount);
      if (history.length < 3) continue;
      const typical = median(history);
      if (t.amount < 50 || t.amount < typical * 2.5) continue;
      out.push({
        id: `anomaly:${t.id}`,
        kind: 'anomaly',
        severity: 'warning',
        title: `Unusual ${t.category} charge`,
        message: `${t.merchant || t.description || 'A charge'} for ${money(t.amount)} is ${(t.amount / typical).toFixed(1)}× your typical ${money(typical)}.`,
        href: '/transactions',
        date: t.date.toISOString(),
      });
    }
  }

  if (prefs.goals) {
    for (const goal of goals) {
      if (goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount) {
        out.push({
          id: `goal:${goal.id}:reached`,
          kind: 'goals',
          severity: 'success',
          title: `Goal reached: ${goal.title}`,
          message: `You saved ${money(goal.currentAmount)}. Time to set the next one.`,
          href: '/goals',
          date: now.toISOString(),
        });
        continue;
      }
      if (!goal.deadline) continue;
      const daysLeft = Math.ceil((goal.deadline.getTime() - now.getTime()) / DAY);
      if (daysLeft < 0 || daysLeft > 30) continue;
      out.push({
        id: `goal:${goal.id}:deadline:${goal.deadline.toISOString().slice(0, 10)}`,
        kind: 'goals',
        severity: 'info',
        title: `${goal.title} is due in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
        message: `${money(goal.targetAmount - goal.currentAmount)} still to go.`,
        href: '/goals',
        date: goal.deadline.toISOString(),
      });
    }
  }

  const rank: Record<NotificationSeverity, number> = { critical: 0, warning: 1, info: 2, success: 3 };
  return out.sort((a, b) => rank[a.severity] - rank[b.severity] || b.date.localeCompare(a.date));
};
