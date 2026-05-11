import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

export const getGoals = async (req: AuthRequest, res: Response) => {
  try {
    const goals = await prisma.savingsGoal.findMany({
      where: { userId: req.user!.id },
    });
    res.status(200).json(goals);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createGoal = async (req: AuthRequest, res: Response) => {
  try {
    const { title, targetAmount, currentAmount, deadline } = req.body;

    if (!title || !targetAmount) {
      return res.status(400).json({ message: 'Title and target amount are required' });
    }

    const goal = await prisma.savingsGoal.create({
      data: {
        userId: req.user!.id,
        title,
        targetAmount: parseFloat(targetAmount),
        currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
        deadline: deadline ? new Date(deadline) : null,
      },
    });

    res.status(201).json(goal);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateGoal = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { title, targetAmount, currentAmount, deadline } = req.body;

    const goal = await prisma.savingsGoal.findUnique({ where: { id } });

    if (!goal || goal.userId !== req.user!.id) {
      return res.status(404).json({ message: 'Goal not found or not authorized' });
    }

    const updatedGoal = await prisma.savingsGoal.update({
      where: { id },
      data: {
        title: title || goal.title,
        targetAmount: targetAmount ? parseFloat(targetAmount) : goal.targetAmount,
        currentAmount: currentAmount !== undefined ? parseFloat(currentAmount) : goal.currentAmount,
        deadline: deadline !== undefined ? (deadline ? new Date(deadline) : null) : goal.deadline,
      },
    });

    res.status(200).json(updatedGoal);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteGoal = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const goal = await prisma.savingsGoal.findUnique({ where: { id } });

    if (!goal || goal.userId !== req.user!.id) {
      return res.status(404).json({ message: 'Goal not found or not authorized' });
    }

    await prisma.savingsGoal.delete({ where: { id } });
    res.status(200).json({ id });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
