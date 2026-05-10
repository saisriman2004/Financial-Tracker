import express from 'express';
import { getExpenseByCategory, getMonthlyTrends } from '../controllers/reportController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/expenses-by-category').get(protect, getExpenseByCategory);
router.route('/monthly-trends').get(protect, getMonthlyTrends);

export default router;
