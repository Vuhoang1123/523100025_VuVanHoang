import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  updateProfile,
  changePassword,
  toggleBookmark,
  getBookmarks,
  getUserStats
} from '../controllers/userController.js';

const router = Router();

router.use(authenticateToken);

router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.post('/bookmarks/:lessonId', toggleBookmark);
router.get('/bookmarks', getBookmarks);
router.get('/stats', getUserStats);

export default router;

