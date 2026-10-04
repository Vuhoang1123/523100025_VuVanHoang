import { Router } from 'express';
import { chatWithAI, getConversations, generateAIQuestionsController, getAIRoadmapController } from '../controllers/aiController.js';
import { authenticateToken, requireTeacherOrAdmin } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken as any);

router.post('/chat', chatWithAI as any);
router.get('/conversations', getConversations as any);
router.post('/generate-questions', requireTeacherOrAdmin as any, generateAIQuestionsController as any);
router.get('/roadmap', getAIRoadmapController as any);

export default router;
