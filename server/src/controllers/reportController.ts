import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendServerError } from '../utils/httpError';
import { daysInMonthUTC, monthKeyUTC, monthStartUTC, monthYearUTC, monthsBetweenUTC } from '../utils/dates';
import { countedTransactionsWhere } from '../constants/categories';

const discretionaryCategories = new Set([
  'Entertainment',
  'Shopping',
  'Travel',
  'Subscriptions',
  'Food',
]);

const startOfMonth = (date: Date) => monthStartUTC(date);

const monthKey = monthKeyUTC;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const normalizeMerchant = (description?: string | null) =>
  (description || 'Unlabeled')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const getExpenseByCategory = async (req: AuthRequest, res: Response) => {
  try {
    const expenses = await prisma.transaction.findMany({
      where: {
        userId: req.user!.id,
        type: 'EXPENSE',
        ...countedTransactionsWhere,
      },
    });

    const categoryData = expenses.reduce((acc: any, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});

    const formattedData = Object.keys(categoryData).map(key => ({
      name: key,
      value: categoryData[key],
    }));

    res.status(200).json(formattedData);
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const getMonthlyTrends = async (req: AuthRequest, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id, ...countedTransactionsWhere },
      orderBy: { date: 'asc' },
    });

    const monthlyData = transactions.reduce((acc: any, curr) => {
      const monthYear = new Date(curr.date).toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
      if (!acc[monthYear]) {
        acc[monthYear] = { name: monthYear, income: 0, expense: 0 };
      }
      if (curr.type === 'INCOME') acc[monthYear].income += curr.amount;
      else acc[monthYear].expense += curr.amount;
      return acc;
    }, {});

    res.status(200).json(Object.values(monthlyData));
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const getFinancialIntelligence = async (req: AuthRequest, res: Response) => {
  try {
    const [transactions, budgets, goals, holdings] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: req.user!.id, ...countedTransactionsWhere },
        orderBy: { date: 'asc' },
      }),
      prisma.budget.findMany({
        where: { userId: req.user!.id },
      }),
      prisma.savingsGoal.findMany({
        where: { userId: req.user!.id },
      }),
      prisma.portfolioHolding.findMany({
        where: { userId: req.user!.id },
      }),
    ]);

    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const ninetyDaysAgo = new Date(now);
    ninetyDaysAgo.setUTCDate(now.getUTCDate() - 90);

    const monthly = transactions.reduce<Record<string, { income: number; expenses: number; net: number }>>((acc, txn) => {
      const key = monthKey(txn.date);
      if (!acc[key]) acc[key] = { income: 0, expenses: 0, net: 0 };
      if (txn.type === 'INCOME') acc[key].income += txn.amount;
      if (txn.type === 'EXPENSE') acc[key].expenses += txn.amount;
      acc[key].net = acc[key].income - acc[key].expenses;
      return acc;
    }, {});

    const recentTransactions = transactions.filter((txn) => txn.date >= ninetyDaysAgo);
    const recentIncome = recentTransactions
      .filter((txn) => txn.type === 'INCOME')
      .reduce((sum, txn) => sum + txn.amount, 0);
    const recentExpenses = recentTransactions
      .filter((txn) => txn.type === 'EXPENSE')
      .reduce((sum, txn) => sum + txn.amount, 0);

    const totalIncome = transactions
      .filter((txn) => txn.type === 'INCOME')
      .reduce((sum, txn) => sum + txn.amount, 0);
    const totalExpenses = transactions
      .filter((txn) => txn.type === 'EXPENSE')
      .reduce((sum, txn) => sum + txn.amount, 0);
    const cashBalance = totalIncome - totalExpenses;
    const dailyBurnRate = recentExpenses / 90;
    const runwayDays = dailyBurnRate > 0 ? Math.floor(cashBalance / dailyBurnRate) : null;
    const monthlyNetValues = Object.values(monthly).map((m) => m.net);
    const averageMonthlyNet = monthlyNetValues.length
      ? monthlyNetValues.reduce((sum, net) => sum + net, 0) / monthlyNetValues.length
      : 0;
    const forecast30 = cashBalance + averageMonthlyNet;
    const forecast90 = cashBalance + averageMonthlyNet * 3;
    const savingsRate = recentIncome > 0 ? ((recentIncome - recentExpenses) / recentIncome) * 100 : 0;

    const portfolioValue = holdings.reduce((sum, holding) => sum + holding.quantity * holding.currentPrice, 0);
    const goalGap = goals.reduce((sum, goal) => sum + Math.max(goal.targetAmount - goal.currentAmount, 0), 0);
    const healthScore = clamp(
      Math.round(
        55 +
          clamp(savingsRate, -30, 50) * 0.6 +
          (forecast90 >= cashBalance ? 10 : -12) +
          (runwayDays === null ? 8 : clamp(runwayDays / 12, -15, 20)) +
          (portfolioValue > 0 ? 5 : 0) -
          (goalGap > cashBalance && cashBalance > 0 ? 6 : 0),
      ),
      0,
      100,
    );

    const weather =
      healthScore >= 80
        ? 'Clear'
        : healthScore >= 65
          ? 'Breezy'
          : healthScore >= 45
            ? 'Cloudy'
            : 'Stormy';

    const expenseGroups = transactions
      .filter((txn) => txn.type === 'EXPENSE')
      .reduce<Record<string, typeof transactions>>((acc, txn) => {
        const merchant = normalizeMerchant(txn.description);
        const key = `${merchant}-${txn.category}`;
        if (!acc[key]) acc[key] = [];
        acc[key].push(txn);
        return acc;
      }, {});

    const recurringLeaks = Object.values(expenseGroups)
      .map((items) => {
        const sorted = [...items].sort((a, b) => a.date.getTime() - b.date.getTime());
        const averageAmount = sorted.reduce((sum, item) => sum + item.amount, 0) / sorted.length;
        const averageGap =
          sorted.length > 1
            ? sorted.slice(1).reduce((sum, item, index) => {
                const previous = sorted[index];
                return sum + (item.date.getTime() - previous.date.getTime()) / (1000 * 60 * 60 * 24);
              }, 0) /
              (sorted.length - 1)
            : 0;

        return {
          merchant: sorted[0].description || sorted[0].category,
          category: sorted[0].category,
          cadenceDays: Math.round(averageGap),
          averageAmount,
          yearlyCost: averageAmount * (averageGap > 0 ? 365 / averageGap : 12),
          confidence: sorted.length >= 3 && averageGap >= 20 && averageGap <= 40 ? 'High' : 'Medium',
          occurrences: sorted.length,
        };
      })
      .filter((item) => item.occurrences >= 2 && item.yearlyCost >= 50)
      .sort((a, b) => b.yearlyCost - a.yearlyCost)
      .slice(0, 5);

    const categoryStats = transactions
      .filter((txn) => txn.type === 'EXPENSE')
      .reduce<Record<string, { total: number; count: number }>>((acc, txn) => {
        if (!acc[txn.category]) acc[txn.category] = { total: 0, count: 0 };
        acc[txn.category].total += txn.amount;
        acc[txn.category].count += 1;
        return acc;
      }, {});

    const anomalies = transactions
      .filter((txn) => txn.type === 'EXPENSE')
      .map((txn) => {
        const stat = categoryStats[txn.category];
        const average = stat.total / stat.count;
        return {
          id: txn.id,
          description: txn.description || txn.category,
          category: txn.category,
          amount: txn.amount,
          date: txn.date,
          multiplier: average > 0 ? txn.amount / average : 1,
        };
      })
      .filter((txn) => txn.multiplier >= 1.8 && txn.amount >= 50)
      .sort((a, b) => b.multiplier - a.multiplier)
      .slice(0, 6);

    const currentBudgets = budgets.filter(
      (budget) => budget.month === monthYearUTC(now).month && budget.year === monthYearUTC(now).year,
    );
    const currentMonthExpenses = transactions.filter(
      (txn) => txn.type === 'EXPENSE' && txn.date >= currentMonthStart,
    );
    const budgetPulse = currentBudgets.map((budget) => {
      const spent = currentMonthExpenses
        .filter((txn) => txn.category === budget.category)
        .reduce((sum, txn) => sum + txn.amount, 0);
      const daysElapsed = Math.max(now.getUTCDate(), 1);
      const projected = (spent / daysElapsed) * daysInMonthUTC(now);
      return {
        id: budget.id,
        category: budget.category,
        limitAmount: budget.limitAmount,
        spent,
        projected,
        projectedOverage: Math.max(projected - budget.limitAmount, 0),
        status: projected > budget.limitAmount ? 'At risk' : 'On track',
      };
    });

    const categoryTotals = recentTransactions
      .filter((txn) => txn.type === 'EXPENSE')
      .reduce<Record<string, number>>((acc, txn) => {
        acc[txn.category] = (acc[txn.category] || 0) + txn.amount;
        return acc;
      }, {});
    const opportunityMoves = Object.entries(categoryTotals)
      .filter(([category]) => discretionaryCategories.has(category))
      .map(([category, total]) => {
        const monthlyAmount = total / 3;
        const suggestedCut = monthlyAmount * 0.15;
        return {
          category,
          monthlyAmount,
          suggestedCut,
          annualImpact: suggestedCut * 12,
        };
      })
      .sort((a, b) => b.annualImpact - a.annualImpact)
      .slice(0, 4);

    const goalAutopilot = goals
      .map((goal) => {
        const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
        const deadline = goal.deadline ? new Date(goal.deadline) : null;
        const monthsLeft = deadline
          ? Math.max(1, monthsBetweenUTC(now, deadline))
          : null;
        const monthlyRequired = monthsLeft ? remaining / monthsLeft : Math.max(remaining / 12, 0);
        return {
          id: goal.id,
          title: goal.title,
          remaining,
          monthlyRequired,
          monthsLeft,
          canFundFromTopMove:
            opportunityMoves.length > 0 ? opportunityMoves[0].suggestedCut >= monthlyRequired * 0.25 : false,
        };
      })
      .filter((goal) => goal.remaining > 0)
      .sort((a, b) => a.monthlyRequired - b.monthlyRequired)
      .slice(0, 4);

    const signals = [
      forecast90 < cashBalance
        ? 'Your 90-day trajectory is drifting down. Tighten one flexible category before it becomes stressful.'
        : 'Your 90-day trajectory is stable or improving. This is a good window to automate progress.',
      recurringLeaks.length > 0
        ? `${recurringLeaks.length} recurring money leaks may be worth reviewing this week.`
        : 'No obvious recurring leaks detected yet. Add more history for sharper pattern recognition.',
      budgetPulse.some((budget) => budget.status === 'At risk')
        ? 'At least one budget is projected to cross its limit if the current pace continues.'
        : 'Current-month budgets are pacing calmly based on spending so far.',
    ];

    res.status(200).json({
      healthScore,
      weather,
      runwayDays,
      dailyBurnRate,
      savingsRate,
      forecast: {
        currentBalance: cashBalance,
        thirtyDayBalance: forecast30,
        ninetyDayBalance: forecast90,
        averageMonthlyNet,
      },
      recurringLeaks,
      anomalies,
      budgetPulse,
      opportunityMoves,
      goalAutopilot,
      signals,
    });
  } catch (error: any) {
    sendServerError(res, error);
  }
};
