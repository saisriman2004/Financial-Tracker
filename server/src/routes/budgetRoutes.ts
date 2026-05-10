import express from 'express';
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  getBudgetProgress,
} from '../controllers/budgetController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').get(protect, getBudgets).post(protect, createBudget);
router.route('/progress').get(protect, getBudgetProgress);
router.route('/:id').put(protect, updateBudget).delete(protect, deleteBudget);

export default router;
