import express from 'express';
import multer from 'multer';
import { commitImport, deleteImport, listImports, previewImport } from '../controllers/importController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

// Statements stay in memory only long enough to parse; nothing is written to disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});

router.get('/', protect, listImports);
router.post('/preview', protect, upload.single('file'), previewImport);
router.post('/commit', protect, express.json({ limit: '5mb' }), commitImport);
router.delete('/:id', protect, deleteImport);

export default router;
