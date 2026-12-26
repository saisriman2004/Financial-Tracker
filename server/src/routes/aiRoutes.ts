import express from 'express';
import { chatWithCopilot, getAIStatus, getMonthlyInsights } from '../controllers/aiController';
import { protect } from '../middleware/authMiddleware';
import { perUserRateLimit } from '../middleware/rateLimit';

const router = express.Router();

const chatLimit = perUserRateLimit({ windowMs: 10 * 60 * 1000, max: 30, demoMax: 8, name: 'Copilot' });
const insightLimit = perUserRateLimit({ windowMs: 10 * 60 * 1000, max: 40, demoMax: 15, name: 'insight' });

router.get('/status', protect, getAIStatus);
router.get('/insights', protect, insightLimit, getMonthlyInsights);
router.post('/chat', protect, chatLimit, chatWithCopilot);

export default router;
