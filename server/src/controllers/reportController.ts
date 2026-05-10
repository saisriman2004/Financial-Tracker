import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

export const getExpenseByCategory = async (req: AuthRequest, res: Response) => {
  try {
    const expenses = await prisma.transaction.findMany({
      where: {
        userId: req.user!.id,
        type: 'EXPENSE',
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
    res.status(500).json({ message: error.message });
  }
};

export const getMonthlyTrends = async (req: AuthRequest, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: 'asc' },
    });

    const monthlyData = transactions.reduce((acc: any, curr) => {
      const monthYear = new Date(curr.date).toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!acc[monthYear]) {
        acc[monthYear] = { name: monthYear, income: 0, expense: 0 };
      }
      if (curr.type === 'INCOME') acc[monthYear].income += curr.amount;
      else acc[monthYear].expense += curr.amount;
      return acc;
    }, {});

    res.status(200).json(Object.values(monthlyData));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
