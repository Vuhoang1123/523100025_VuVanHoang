import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Lesson from '../models/Lesson.js';
import Question from '../models/Question.js';
import User from '../models/User.js';

export const getSubjects = async (req: Request, res: Response) => {
  try {
    const { grade } = req.query;
    const filter: any = {};
    if (grade && !isNaN(Number(grade))) {
      filter.grade = Number(grade);
    }
    const subjects = await Subject.find(filter).sort({ grade: 1, name: 1 });
    return res.json({ subjects });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi tải danh sách môn học' });
  }
};

export const getSubjectByCode = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;
    const { grade } = req.query;
    const filter: any = { code };
    if (grade && !isNaN(Number(grade))) {
      filter.grade = Number(grade);
    }

    const subject = await Subject.findOne(filter);
    if (!subject) {
      // Fallback: search by code only
      const fallbackSubject = await Subject.findOne({ code });
      if (!fallbackSubject) {
        return res.status(404).json({ error: 'Không tìm thấy môn học' });
      }
      const chapters = await Chapter.find({ subjectId: fallbackSubject._id }).sort({ order: 1 });
      const lessons = await Lesson.find({ subjectId: fallbackSubject._id }).sort({ order: 1 });
      const chaptersWithLessons = chapters.map(ch => ({
        ...ch.toObject(),
        lessons: lessons.filter(l => l.chapterId.toString() === ch._id.toString())
      }));
      return res.json({ subject: fallbackSubject, chapters: chaptersWithLessons });
    }

    const chapters = await Chapter.find({ subjectId: subject._id }).sort({ order: 1 });
    const lessons = await Lesson.find({ subjectId: subject._id }).sort({ order: 1 });

    const chaptersWithLessons = chapters.map(ch => ({
      ...ch.toObject(),
      lessons: lessons.filter(l => l.chapterId.toString() === ch._id.toString())
    }));

    return res.json({
      subject,
      chapters: chaptersWithLessons
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi lấy chi tiết môn học' });
  }
};

export const getLessonById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID bài học không hợp lệ' });
    }

    const lesson = await Lesson.findById(id).populate('subjectId').populate('chapterId');
    if (!lesson) {
      return res.status(404).json({ error: 'Không tìm thấy bài học' });
    }

    // Fetch Quiz questions for this specific lesson
    const quizQuestions = await Question.find({
      isApproved: true,
      $or: [
        { lessonId: lesson._id },
        { subjectId: lesson.subjectId, lessonId: null }
      ]
    }).limit(5);

    return res.json({ lesson, quizQuestions });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi tải nội dung bài học' });
  }
};

export const searchLessons = async (req: Request, res: Response) => {
  try {
    const { q, grade } = req.query;
    if (!q || typeof q !== 'string' || q.trim() === '') {
      return res.json({ lessons: [] });
    }

    const queryRegex = new RegExp(q.trim(), 'i');
    const filter: any = {
      $or: [
        { title: queryRegex },
        { summary: queryRegex },
        { keyConcepts: queryRegex }
      ]
    };

    let lessons = await Lesson.find(filter)
      .populate('subjectId', 'name code grade icon')
      .populate('chapterId', 'title')
      .limit(20);

    if (grade && !isNaN(Number(grade))) {
      lessons = lessons.filter((l: any) => l.subjectId && l.subjectId.grade === Number(grade));
    }

    return res.json({ lessons });
  } catch (error: any) {
    console.error('Search Lessons Error:', error);
    return res.status(500).json({ error: 'Lỗi khi tìm kiếm bài học' });
  }
};

export const rateLesson = async (req: any, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID bài học không hợp lệ' });
    }

    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: 'Đánh giá phải từ 1 đến 5 sao' });
    }

    const lesson = await Lesson.findById(id);
    if (!lesson) {
      return res.status(404).json({ error: 'Không tìm thấy bài học' });
    }

    let userName = 'Học sinh';
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      try {
        const userObj = await User.findById(userId);
        if (userObj?.name) {
          userName = userObj.name;
        }
      } catch (e) {
        console.warn('Cannot fetch user for rating:', e);
      }
    }

    if (!lesson.ratings) {
      lesson.ratings = [];
    }

    const userRatingIndex = userId
      ? lesson.ratings.findIndex(r => r.userId && r.userId.toString() === userId.toString())
      : -1;

    if (userRatingIndex > -1) {
      lesson.ratings[userRatingIndex].rating = numRating;
      lesson.ratings[userRatingIndex].comment = (comment || '').trim();
      lesson.ratings[userRatingIndex].createdAt = new Date();
      lesson.ratings[userRatingIndex].userName = userName;
    } else {
      const newRating: any = {
        userName,
        rating: numRating,
        comment: (comment || '').trim(),
        createdAt: new Date()
      };
      if (userId && mongoose.Types.ObjectId.isValid(userId)) {
        newRating.userId = new mongoose.Types.ObjectId(userId);
      }
      lesson.ratings.push(newRating);
    }

    // Recalculate average rating
    const totalScore = lesson.ratings.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
    lesson.ratingCount = lesson.ratings.length;
    lesson.averageRating = Number((totalScore / lesson.ratingCount).toFixed(1));

    await lesson.save();

    return res.json({
      message: 'Cảm ơn bạn đã gửi đánh giá cho bài học!',
      averageRating: lesson.averageRating,
      ratingCount: lesson.ratingCount,
      ratings: lesson.ratings
    });
  } catch (error: any) {
    console.error('Rate Lesson Error:', error);
    return res.status(500).json({ error: 'Lỗi khi gửi đánh giá bài học: ' + (error?.message || '') });
  }
};

export const getQuickQuizQuestions = async (req: Request, res: Response) => {
  try {
    const subjects = await Subject.find({});
    const quizzes: Record<string, any> = {};

    for (const sub of subjects) {
      const q = await Question.findOne({ subjectId: sub._id, isApproved: { $ne: false } }).sort({ _id: -1 });
      if (q && Array.isArray(q.options) && q.options.length > 0) {
        quizzes[sub.code] = {
          subject: `${sub.name} - Lớp ${sub.grade}`,
          badge: q.difficulty === 'easy' ? 'Mức độ Dễ' : q.difficulty === 'hard' ? 'Vận dụng cao' : 'Thông hiểu',
          question: q.content || '',
          options: q.options,
          correct: typeof q.correctOption === 'number' ? q.correctOption : 0,
          explanation: q.explanation || ''
        };
      }
    }

    return res.json({ quizzes });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi tải câu hỏi trắc nghiệm' });
  }
};
