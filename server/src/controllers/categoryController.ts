import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { DEFAULT_CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';

/** GET /api/categories — default + the user's custom categories and learned rules. */
export const getCategories = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const [used, rules] = await Promise.all([
      prisma.transaction.findMany({ where: { userId }, distinct: ['category'], select: { category: true } }),
      prisma.categoryRule.findMany({ where: { userId }, orderBy: [{ hits: 'desc' }, { updatedAt: 'desc' }] }),
    ]);
    const defaults = new Set(DEFAULT_CATEGORIES);
    const custom = Array.from(
      new Set([...used.map((u) => u.category), ...rules.map((r) => r.category)].filter((c) => !defaults.has(c))),
    ).sort();

    res.status(200).json({
      expense: Object.keys(EXPENSE_CATEGORIES),
      income: Object.keys(INCOME_CATEGORIES),
      custom,
      rules,
    });
  } catch (error) {
    res.status(500).json({ message: error instanceof Error ? error.message : 'Failed to load categories' });
  }
};

/** PUT /api/categories/rules/:id — change which category a learned merchant maps to. */
export const updateRule = async (req: AuthRequest, res: Response) => {
  try {
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    if (!category || category.length > 60) return res.status(400).json({ message: 'Category is required' });
    const rule = await prisma.categoryRule.findFirst({ where: { id: String(req.params.id), userId: req.user!.id } });
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    const updated = await prisma.categoryRule.update({ where: { id: rule.id }, data: { category } });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error instanceof Error ? error.message : 'Failed to update rule' });
  }
};

/** DELETE /api/categories/rules/:id — forget a learned merchant rule. */
export const deleteRule = async (req: AuthRequest, res: Response) => {
  try {
    const result = await prisma.categoryRule.deleteMany({ where: { id: String(req.params.id), userId: req.user!.id } });
    if (result.count === 0) return res.status(404).json({ message: 'Rule not found' });
    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error instanceof Error ? error.message : 'Failed to delete rule' });
  }
};
