import express from 'express';
import { isClerkEnabled } from '../utils/env';
import { registerUser, loginUser } from '../controllers/authController';
import {
  changePassword,
  deleteAccount,
  exportData,
  getAccount,
  updatePreferences,
  updateProfile,
} from '../controllers/accountController';
import { protect } from '../middleware/authMiddleware';
import { perUserRateLimit } from '../middleware/rateLimit';

// Keyed by IP (no user yet): slows down password guessing.
const loginLimit = perUserRateLimit({ windowMs: 15 * 60 * 1000, max: 10, name: 'login' });
const registerLimit = perUserRateLimit({ windowMs: 60 * 60 * 1000, max: 5, name: 'sign-up' });

const router = express.Router();

router.post('/register', registerLimit, registerUser);
router.post('/login', loginLimit, loginUser);
router.get('/me', protect, getAccount);
router.patch('/me', protect, updateProfile);
router.delete('/me', protect, deleteAccount);
router.put('/me/preferences', protect, updatePreferences);
router.post('/password', protect, loginLimit, changePassword);
router.get('/export', protect, exportData);
router.get('/config', (_req, res) => res.json({ clerk: isClerkEnabled() }));

export default router;
