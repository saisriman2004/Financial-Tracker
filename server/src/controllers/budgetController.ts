import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

export const getBudgets = async (req: AuthRequest, res: Response) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.user!.id },
    });
    res.status(200).json(budgets);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createBudget = async (req: AuthRequest, res: Response) => {
  try {
    const { category, limitAmount, month, year } = req.body;

    if (!category || !limitAmount || !month || !year) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const budget = await prisma.budget.create({
      data: {
        userId: req.user!.id,
        category,
        limitAmount: parseFloat(limitAmount),
        month: parseInt(month),
        year: parseInt(year),
      },
    });

    res.status(201).json(budget);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBudget = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { category, limitAmount, month, year } = req.body;

    const budget = await prisma.budget.findUnique({ where: { id } });

    if (!budget || budget.userId !== req.user!.id) {
      return res.status(404).json({ message: 'Budget not found or not authorized' });
    }

    const updatedBudget = await prisma.budget.update({
      where: { id },
      data: {
        category: category || budget.category,
        limitAmount: limitAmount ? parseFloat(limitAmount) : budget.limitAmount,
        month: month ? parseInt(month) : budget.month,
        year: year ? parseInt(year) : budget.year,
      },
    });

    res.status(200).json(updatedBudget);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
  }
};

export const getBudgetProgress = async (req: AuthRequest, res: Response) => {
  try {
    const date = new Date();
    const currentMonth = date.getMonth() + 1;
    const currentYear = date.getFullYear();

    const budgets = await prisma.budget.findMany({
      where: { userId: req.user!.id, month: currentMonth, year: currentYear },
    });

    // Get expenses for the current month
    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0);

    const expenses = await prisma.transaction.findMany({
      where: {
        userId: req.user!.id,
        type: 'EXPENSE',
        date: { gte: startOfMonth, lte: endOfMonth },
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
    res.status(500).json({ message: error.message });
  }
};
