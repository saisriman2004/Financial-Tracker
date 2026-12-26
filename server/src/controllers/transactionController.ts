import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { learnCategory } from '../services/categorization';
import { sendServerError } from '../utils/httpError';
import { countedTransactionsWhere } from '../constants/categories';

export const getTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: 'desc' },
    });
    res.status(200).json(transactions);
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
