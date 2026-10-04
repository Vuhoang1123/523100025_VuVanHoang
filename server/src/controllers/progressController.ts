import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import LearningProgress from '../models/LearningProgress.js';
import TestAttempt from '../models/TestAttempt.js';
import Subject from '../models/Subject.js';
import Lesson from '../models/Lesson.js';

export const getProgress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const targetGrade = req.query.grade ? Number(req.query.grade) : (req.user?.grade || 10);

    const subjects = await Subject.find({ grade: targetGrade });
    const progresses = await LearningProgress.find({ userId });
    const attempts = await TestAttempt.find({ userId }).sort({ submittedAt: -1 }).populate({
      path: 'testId',
      populate: { path: 'subjectId' }
    });

    const progressBySubject = await Promise.all(subjects.map(async (subj) => {
      const totalLessons = await Lesson.countDocuments({ subjectId: subj._id });
      const prog = progresses.find(p => p.subjectId.toString() === subj._id.toString());
      const completedCount = prog ? prog.completedLessons.length : 0;
      const percentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

      return {
        subject: subj,
        totalLessons,
        completedLessons: completedCount,
        percentage
      };
    }));

    const completedLessonIds = progresses.flatMap(p => (p.completedLessons || []).map(id => id.toString()));

    return res.json({
      progressBySubject,
      completedLessonIds,
      recentAttempts: attempts.slice(0, 5)
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi tải tiến độ học tập' });
  }
};

export const markLessonComplete = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { lessonId, subjectId } = req.body;

    if (!lessonId || !subjectId) {
      return res.status(400).json({ error: 'Thiếu lessonId hoặc subjectId' });
    }

    let prog = await LearningProgress.findOne({ userId, subjectId });
    if (!prog) {
      prog = new LearningProgress({
        userId,
        subjectId,
        completedLessons: [lessonId],
        lastStudiedAt: new Date()
      });
    } else {
      if (!prog.completedLessons.includes(lessonId)) {
        prog.completedLessons.push(lessonId);
      }
      prog.lastStudiedAt = new Date();
    }

    await prog.save();
    return res.json({ message: 'Đã đánh dấu hoàn thành bài học', completedLessons: prog.completedLessons });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi lưu tiến độ bài học' });
  }
};

