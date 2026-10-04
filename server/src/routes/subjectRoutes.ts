import { Router } from 'express';
import { getSubjects, getSubjectByCode, getLessonById, searchLessons, rateLesson, getQuickQuizQuestions } from '../controllers/subjectController.js';
import { authenticateToken, optionalAuthenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/quick-quiz', getQuickQuizQuestions);
router.get('/search', searchLessons);
router.get('/', getSubjects);
router.get('/code/:code', getSubjectByCode);
router.get('/lessons/:id', getLessonById);
router.post('/lessons/:id/rate', optionalAuthenticateToken, rateLesson);

export default router;

