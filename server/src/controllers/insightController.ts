import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendServerError } from '../utils/httpError';
import { monthStartUTC, monthYearUTC } from '../utils/dates';
import { countedTransactionsWhere } from '../constants/categories';

type Insight = {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'success';
  value?: number | null;
};

const startOfMonth = monthStartUTC;

const percentChange = (current: number, previous: number) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

export const getInsights = async (req: AuthRequest, res: Response) => {
  try {
    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const nextMonthStart = startOfMonth(now, 1);
    const previousMonthStart = startOfMonth(now, -1);

    const [transactions, budgets, goals] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: req.user!.id, ...countedTransactionsWhere },
        orderBy: { date: 'desc' },
      }),
      prisma.budget.findMany({
        where: { userId: req.user!.id, ...monthYearUTC(now) },
      }),
      prisma.savingsGoal.findMany({
        where: { userId: req.user!.id },
      }),
    ]);

    const insights: Insight[] = [];
    const thisMonthExpenses = transactions.filter(
      (txn) => txn.type === 'EXPENSE' && txn.date >= thisMonthStart && txn.date < nextMonthStart,
    );
    const previousMonthExpenses = transactions.filter(
      (txn) => txn.type === 'EXPENSE' && txn.date >= previousMonthStart && txn.date < thisMonthStart,
    );

    const categoryTotals = thisMonthExpenses.reduce<Record<string, number>>((acc, txn) => {
      acc[txn.category] = (acc[txn.category] ?? 0) + txn.amount;
      return acc;
    }, {});

    const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
    if (topCategory) {
      insights.push({
        id: 'highest-spending-category',
        type: 'spending',
        title: 'Highest spending category this month',
        message: `${topCategory[0]} is your largest spending category this month.`,
        severity: 'info',
        value: topCategory[1],
      });
    }

    budgets.forEach((budget) => {
      const spent = categoryTotals[budget.category] ?? 0;
      const ratio = budget.limitAmount > 0 ? spent / budget.limitAmount : 0;
      if (ratio >= 0.8) {
        insights.push({
          id: `budget-${budget.id}`,
          type: 'budget',
          title: ratio >= 1 ? `${budget.category} budget is over limit` : `${budget.category} budget is close to limit`,
          message: `You have spent $${spent.toFixed(2)} of your $${budget.limitAmount.toFixed(2)} ${budget.category} budget.`,
          severity: ratio >= 1 ? 'warning' : 'info',
          value: spent,
        });
      }
    });

    const thisMonthExpenseTotal = thisMonthExpenses.reduce((sum, txn) => sum + txn.amount, 0);
    const previousMonthExpenseTotal = previousMonthExpenses.reduce((sum, txn) => sum + txn.amount, 0);
    if (thisMonthExpenseTotal > 0 || previousMonthExpenseTotal > 0) {
      const change = percentChange(thisMonthExpenseTotal, previousMonthExpenseTotal);
      insights.push({
        id: 'month-over-month-spending',
        type: 'trend',
        title: 'Month-over-month spending change',
        message: `Spending is ${Math.abs(change).toFixed(0)}% ${change >= 0 ? 'higher' : 'lower'} than last month.`,
        severity: change > 20 ? 'warning' : 'info',
        value: change,
      });
    }

    const thisMonthIncome = transactions
      .filter((txn) => txn.type === 'INCOME' && txn.date >= thisMonthStart && txn.date < nextMonthStart)
      .reduce((sum, txn) => sum + txn.amount, 0);
    const previousMonthIncome = transactions
      .filter((txn) => txn.type === 'INCOME' && txn.date >= previousMonthStart && txn.date < thisMonthStart)
      .reduce((sum, txn) => sum + txn.amount, 0);
    const netThisMonth = thisMonthIncome - thisMonthExpenseTotal;
    const netPreviousMonth = previousMonthIncome - previousMonthExpenseTotal;
    if (thisMonthIncome > 0 || previousMonthIncome > 0 || thisMonthExpenseTotal > 0 || previousMonthExpenseTotal > 0) {
      insights.push({
        id: 'net-income-trend',
        type: 'trend',
        title: 'Net income trend',
        message: `This month net is $${netThisMonth.toFixed(2)}, compared with $${netPreviousMonth.toFixed(2)} last month.`,
        severity: netThisMonth >= netPreviousMonth ? 'success' : 'warning',
        value: netThisMonth,
      });
    }

    const averageExpense =
      thisMonthExpenses.length > 0
        ? thisMonthExpenses.reduce((sum, txn) => sum + txn.amount, 0) / thisMonthExpenses.length
        : 0;
    const largeExpense = thisMonthExpenses.find((txn) => averageExpense > 0 && txn.amount >= averageExpense * 2 && txn.amount >= 100);
    if (largeExpense) {
      insights.push({
        id: `large-expense-${largeExpense.id}`,
        type: 'anomaly',
        title: 'Recent large expense detected',
        message: `${largeExpense.description ?? largeExpense.category} was notably larger than your usual expense this month.`,
        severity: 'warning',
        value: largeExpense.amount,
      });
    }

    const activeGoals = goals.filter((goal) => goal.targetAmount > 0);
    if (activeGoals.length > 0) {
      const totalTarget = activeGoals.reduce((sum, goal) => sum + goal.targetAmount, 0);
      const totalSaved = activeGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
      const progress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
      insights.push({
        id: 'savings-progress',
        type: 'savings',
        title: 'Savings progress summary',
        message: `You are ${progress.toFixed(0)}% of the way across active savings goals.`,
        severity: progress >= 50 ? 'success' : 'info',
        value: progress,
      });
    }

    res.status(200).json(insights.slice(0, 8));
  } catch (error: any) {
    sendServerError(res, error);
  }
};
