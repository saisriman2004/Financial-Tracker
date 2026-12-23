import express from 'express';
import { getAvailableMonths, getDrilldown, getMonthlyAnalytics } from '../controllers/analyticsController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/months', protect, getAvailableMonths);
router.get('/monthly', protect, getMonthlyAnalytics);
router.get('/transactions', protect, getDrilldown);

export default router;
