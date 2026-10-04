import { Router } from 'express';
import { getTests, getTestById, submitTestAttempt, getAttemptResult } from '../controllers/testController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, getTests);
router.get('/:id', authenticateToken, getTestById);
router.post('/submit', authenticateToken, submitTestAttempt);
router.get('/result/:attemptId', authenticateToken, getAttemptResult);

export default router;

