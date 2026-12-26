import { Response } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { learnCategory } from '../services/categorization';
import { sendServerError } from '../utils/httpError';
import { countedTransactionsWhere } from '../constants/categories';

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().trim().max(100).optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  category: z.string().trim().max(60).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  sort: z.enum(['date_desc', 'date_asc', 'amount_desc', 'amount_asc']).default('date_desc'),
});

/**
 * GET /api/transactions
 * Without `page`: every transaction, newest first (used by charts).
 * With `page`: one page plus the total, filtered by search/type/category/date range.
 */
export const getTransactions = async (req: AuthRequest, res: Response) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid filters' });
  const q = parsed.data;

  try {
    if (!q.page) {
      const transactions = await prisma.transaction.findMany({
        where: { userId: req.user!.id },
        orderBy: { date: 'desc' },
      });
      return res.status(200).json(transactions);
    }

    const where: Prisma.TransactionWhereInput = {
      userId: req.user!.id,
      ...(q.type && { type: q.type }),
      ...(q.category && { category: q.category }),
      ...((q.from || q.to) && {
        date: {
          ...(q.from && { gte: new Date(q.from) }),
          // `to` is inclusive: everything before the next day.
          ...(q.to && { lt: new Date(new Date(q.to).getTime() + 24 * 60 * 60 * 1000) }),
        },
      }),
      ...(q.search && {
        OR: [
          { description: { contains: q.search, mode: 'insensitive' } },
          { merchant: { contains: q.search, mode: 'insensitive' } },
          { category: { contains: q.search, mode: 'insensitive' } },
        ],
      }),
    };
    const [field, direction] = q.sort.split('_') as ['date' | 'amount', 'asc' | 'desc'];
    const orderBy: Prisma.TransactionOrderByWithRelationInput[] = [{ [field]: direction }, { id: 'asc' }];

    const [items, total, sums] = await Promise.all([
      prisma.transaction.findMany({ where, orderBy, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
      prisma.transaction.count({ where }),
      prisma.transaction.groupBy({ by: ['type'], where: { AND: [where, countedTransactionsWhere] }, _sum: { amount: true } }),
    ]);
    const sumOf = (type: string) => sums.find((s) => s.type === type)?._sum.amount ?? 0;

    res.status(200).json({
      items,
      total,
      page: q.page,
      pageSize: q.pageSize,
      totalPages: Math.max(1, Math.ceil(total / q.pageSize)),
      // Totals of everything matching the filters (transfers excluded), not just this page.
      totals: { income: sumOf('INCOME'), expenses: sumOf('EXPENSE') },
    });
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const createTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const { type, amount, category, description, date } = req.body;
    const parsedAmount = Number(amount);

    if (!type || amount === undefined || amount === null || !category || !date) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (!['INCOME', 'EXPENSE'].includes(type)) {
      return res.status(400).json({ message: 'Transaction type must be INCOME or EXPENSE' });
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: 'Amount must be a positive number' });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId: req.user!.id,
        type,
        amount: parsedAmount,
        category,
        description: description ?? null,
        date: new Date(date),
      },
    });

    res.status(201).json(transaction);
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const updateTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { type, amount, category, description, date, applyToSimilar } = req.body;
    const parsedAmount = amount !== undefined ? Number(amount) : undefined;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.userId !== req.user!.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    if (type !== undefined && !['INCOME', 'EXPENSE'].includes(type)) {
      return res.status(400).json({ message: 'Transaction type must be INCOME or EXPENSE' });
    }

    if (parsedAmount !== undefined && (!Number.isFinite(parsedAmount) || parsedAmount <= 0)) {
      return res.status(400).json({ message: 'Amount must be a positive number' });
    }

    const categoryChanged = Boolean(category) && category !== transaction.category;

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        type: type ?? transaction.type,
        amount: parsedAmount ?? transaction.amount,
        category: category ?? transaction.category,
        description: description !== undefined ? description : transaction.description,
        date: date ? new Date(date) : transaction.date,
        ...(categoryChanged ? { categorySource: 'USER' } : {}),
      },
    });

    // Personalization: remember this choice for future imports from the same merchant.
    let similarUpdated = 0;
    if (categoryChanged && updatedTransaction.description) {
      const result = await learnCategory(req.user!.id, updatedTransaction.description, category, {
        applyToExisting: applyToSimilar === true,
      });
      similarUpdated = result.updated;
    }

    res.status(200).json({ ...updatedTransaction, similarUpdated });
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const deleteTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.userId !== req.user!.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await prisma.transaction.delete({
      where: { id },
    });

    res.status(200).json({ id });
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const getTransactionSummary = async (req: AuthRequest, res: Response) => {
  try {
    // Transfers between your own accounts are not income or spending.
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id, ...countedTransactionsWhere },
    });

    const income = transactions
      .filter((t) => t.type === 'INCOME')
      .reduce((acc, t) => acc + t.amount, 0);

    const expenses = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((acc, t) => acc + t.amount, 0);

    res.status(200).json({
      income,
      expenses,
      balance: income - expenses,
    });
  } catch (error: any) {
    sendServerError(res, error);
  }
};
