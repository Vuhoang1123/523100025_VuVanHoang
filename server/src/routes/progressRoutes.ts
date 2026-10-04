import { Router } from 'express';
import { getProgress, markLessonComplete } from '../controllers/progressController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, getProgress);
router.post('/complete-lesson', authenticateToken, markLessonComplete);

export default router;

