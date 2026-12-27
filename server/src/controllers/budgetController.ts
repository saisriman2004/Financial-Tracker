import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendServerError } from '../utils/httpError';
import { monthStartUTC, monthYearUTC } from '../utils/dates';

const duplicateMessage = (category: string) =>
  `You already have a ${category} budget for this month. Edit that one instead.`;

const isUniqueViolation = (error: unknown) => (error as { code?: string } | null)?.code === 'P2002';

export const getBudgets = async (req: AuthRequest, res: Response) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.user!.id },
    });
    res.status(200).json(budgets);
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const createBudget = async (req: AuthRequest, res: Response) => {
  try {
    const { category, limitAmount, month, year } = req.body;
    const parsedLimit = Number(limitAmount);
    const parsedMonth = Number(month);
    const parsedYear = Number(year);

    if (!category || limitAmount === undefined || month === undefined || year === undefined) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      return res.status(400).json({ message: 'Budget limit must be a positive number' });
    }

    if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12 || !Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2100) {
      return res.status(400).json({ message: 'Please choose a valid month and year' });
    }

    const duplicate = await prisma.budget.findUnique({
      where: { userId_category_month_year: { userId: req.user!.id, category, month: parsedMonth, year: parsedYear } },
    });
    if (duplicate) {
      return res.status(409).json({ message: duplicateMessage(category), budgetId: duplicate.id });
    }

    const budget = await prisma.budget.create({
      data: {
        userId: req.user!.id,
        category,
        limitAmount: parsedLimit,
        month: parsedMonth,
        year: parsedYear,
      },
    });

    res.status(201).json(budget);
  } catch (error: any) {
    if (isUniqueViolation(error)) {
      return res.status(409).json({ message: duplicateMessage(req.body.category) });
    }
    sendServerError(res, error);
  }
};

export const updateBudget = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { category, limitAmount, month, year } = req.body;
    const parsedLimit = limitAmount !== undefined ? Number(limitAmount) : undefined;

    const budget = await prisma.budget.findUnique({ where: { id } });

    if (!budget || budget.userId !== req.user!.id) {
      return res.status(404).json({ message: 'Budget not found or not authorized' });
    }

    if (parsedLimit !== undefined && (!Number.isFinite(parsedLimit) || parsedLimit <= 0)) {
      return res.status(400).json({ message: 'Budget limit must be a positive number' });
    }

    const updatedBudget = await prisma.budget.update({
      where: { id },
      data: {
        category: category ?? budget.category,
        limitAmount: parsedLimit ?? budget.limitAmount,
        month: month !== undefined ? Number(month) : budget.month,
        year: year !== undefined ? Number(year) : budget.year,
      },
    });

    res.status(200).json(updatedBudget);
  } catch (error: any) {
    if (isUniqueViolation(error)) {
      return res.status(409).json({ message: duplicateMessage(req.body.category ?? 'this category') });
    }
    sendServerError(res, error);
  }
};

export const deleteBudget = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const budget = await prisma.budget.findUnique({ where: { id } });

    if (!budget || budget.userId !== req.user!.id) {
      return res.status(404).json({ message: 'Budget not found or not authorized' });
    }

    await prisma.budget.delete({ where: { id } });
    res.status(200).json({ id });
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const getBudgetProgress = async (req: AuthRequest, res: Response) => {
  try {
    const now = new Date();
    const { month: currentMonth, year: currentYear } = monthYearUTC(now);

    const budgets = await prisma.budget.findMany({
      where: { userId: req.user!.id, month: currentMonth, year: currentYear },
    });

    // Get expenses for the current month
    const startOfMonth = monthStartUTC(now);
    const nextMonthStart = monthStartUTC(now, 1);

    const expenses = await prisma.transaction.findMany({
      where: {
        userId: req.user!.id,
        type: 'EXPENSE',
        date: { gte: startOfMonth, lt: nextMonthStart },
      },
    });

    const progress = budgets.map((budget) => {
      const spent = expenses
        .filter((e) => e.category === budget.category)
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        ...budget,
        spent,
        remaining: budget.limitAmount - spent,
        usagePercentage: (spent / budget.limitAmount) * 100,
      };
    });

    res.status(200).json(progress);
  } catch (error: any) {
    sendServerError(res, error);
  }
};
