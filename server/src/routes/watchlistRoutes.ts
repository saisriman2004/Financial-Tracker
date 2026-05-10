import express from 'express';
import { getWatchlist, addWatchlistItem, deleteWatchlistItem } from '../controllers/watchlistController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').get(protect, getWatchlist).post(protect, addWatchlistItem);
router.route('/:id').delete(protect, deleteWatchlistItem);

export default router;
