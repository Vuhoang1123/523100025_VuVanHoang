import { Router } from 'express';
import {
  getAdminStats,
  getUsers,
  updateUserRole,
  deleteUser,
  createSubject,
  updateSubject,
  deleteSubject,
  createChapter,
  updateChapter,
  deleteChapter,
  createLessonByAdmin,
  updateLessonByAdmin,
  deleteLessonByAdmin,
  getQuestionsByAdmin,
  createQuestionByAdmin,
  updateQuestionByAdmin,
  deleteQuestionByAdmin,
  getTestsAdmin,
  createTestByAdmin,
  deleteTestByAdmin,
  autoGenerateTest,
  getPendingAIQuestions,
  approveAIQuestion,
  rejectAIQuestion,
  getTeacherAnalytics
} from '../controllers/adminController.js';
import { authenticateToken, requireAdmin, requireTeacherOrAdmin } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken as any);

// Dashboard & Stats (Teachers & Admins)
router.get('/stats', requireTeacherOrAdmin as any, getAdminStats as any);
router.get('/analytics', requireTeacherOrAdmin as any, getTeacherAnalytics as any);

// User Management (Admin Only)
router.get('/users', requireAdmin as any, getUsers as any);
router.put('/users/:id', requireAdmin as any, updateUserRole as any);
router.delete('/users/:id', requireAdmin as any, deleteUser as any);

// Subjects (Teachers & Admins)
router.post('/subjects', requireTeacherOrAdmin as any, createSubject as any);
router.put('/subjects/:id', requireTeacherOrAdmin as any, updateSubject as any);
router.delete('/subjects/:id', requireTeacherOrAdmin as any, deleteSubject as any);

// Chapters (Teachers & Admins)
router.post('/chapters', requireTeacherOrAdmin as any, createChapter as any);
router.put('/chapters/:id', requireTeacherOrAdmin as any, updateChapter as any);
router.delete('/chapters/:id', requireTeacherOrAdmin as any, deleteChapter as any);

// Lessons (Teachers & Admins)
router.post('/lessons', requireTeacherOrAdmin as any, createLessonByAdmin as any);
router.put('/lessons/:id', requireTeacherOrAdmin as any, updateLessonByAdmin as any);
router.delete('/lessons/:id', requireTeacherOrAdmin as any, deleteLessonByAdmin as any);

// Questions (Teachers & Admins)
router.get('/questions', requireTeacherOrAdmin as any, getQuestionsByAdmin as any);
router.post('/questions', requireTeacherOrAdmin as any, createQuestionByAdmin as any);
router.put('/questions/:id', requireTeacherOrAdmin as any, updateQuestionByAdmin as any);
router.delete('/questions/:id', requireTeacherOrAdmin as any, deleteQuestionByAdmin as any);

// AI Pending Questions Audit Queue
router.get('/questions/pending', requireTeacherOrAdmin as any, getPendingAIQuestions as any);
router.put('/questions/pending/:id/approve', requireTeacherOrAdmin as any, approveAIQuestion as any);
router.delete('/questions/pending/:id', requireTeacherOrAdmin as any, rejectAIQuestion as any);

// Tests (Teachers & Admins)
router.get('/tests', requireTeacherOrAdmin as any, getTestsAdmin as any);
router.post('/tests', requireTeacherOrAdmin as any, createTestByAdmin as any);
router.post('/tests/auto', requireTeacherOrAdmin as any, autoGenerateTest as any);
router.delete('/tests/:id', requireTeacherOrAdmin as any, deleteTestByAdmin as any);

export default router;

