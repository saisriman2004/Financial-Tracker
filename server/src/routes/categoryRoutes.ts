import express from 'express';
import { deleteRule, getCategories, updateRule } from '../controllers/categoryController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', protect, getCategories);
router.route('/rules/:id').put(protect, updateRule).delete(protect, deleteRule);

export default router;
