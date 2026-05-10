import express from 'express';
import { getPortfolio, addHolding, deleteHolding } from '../controllers/portfolioController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/holdings').get(protect, getPortfolio).post(protect, addHolding);
router.route('/holdings/:id').delete(protect, deleteHolding);

export default router;
