import express from 'express';
import { getProviderStatus, getQuote } from '../controllers/stockController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/status').get(protect, getProviderStatus);
router.route('/quote/:symbol').get(protect, getQuote);

export default router;
