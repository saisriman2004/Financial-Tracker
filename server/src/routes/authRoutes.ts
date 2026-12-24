import express from 'express';
import { isClerkEnabled } from '../utils/env';
import { registerUser, loginUser, getMe } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';
import { perUserRateLimit } from '../middleware/rateLimit';

// Keyed by IP (no user yet): slows down password guessing.
const loginLimit = perUserRateLimit({ windowMs: 15 * 60 * 1000, max: 10, name: 'login' });
const registerLimit = perUserRateLimit({ windowMs: 60 * 60 * 1000, max: 5, name: 'sign-up' });

const router = express.Router();

router.post('/register', registerLimit, registerUser);
router.post('/login', loginLimit, loginUser);
router.get('/me', protect, getMe);
router.get('/config', (_req, res) => res.json({ clerk: isClerkEnabled() }));

export default router;
