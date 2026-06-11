import express from 'express';
import { getQuote } from '../controllers/stockController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/quote/:symbol').get(protect, getQuote);

export default router;
