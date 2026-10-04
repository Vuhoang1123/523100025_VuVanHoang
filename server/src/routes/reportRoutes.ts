import { Router } from 'express';
import { authenticateToken, requireTeacherOrAdmin } from '../middleware/auth.js';
import { createReport, getReports, updateReportStatus } from '../controllers/reportController.js';

const router = Router();

router.use(authenticateToken as any);

router.post('/', createReport as any);
router.get('/', requireTeacherOrAdmin as any, getReports as any);
router.put('/:id/status', requireTeacherOrAdmin as any, updateReportStatus as any);

export default router;

