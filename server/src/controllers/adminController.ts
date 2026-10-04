import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Lesson from '../models/Lesson.js';
import Question from '../models/Question.js';
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import LearningProgress from '../models/LearningProgress.js';
import LessonProgress from '../models/LessonProgress.js';
import AIConversation from '../models/AIConversation.js';
import Report from '../models/Report.js';
import { validateContentLinks, questionsAreInUse, removeUnusedQuestions, removeLessonLinks } from '../services/contentIntegrity.js';
import { generateAIFullTestQuestions } from '../services/aiService.js';
import { InsufficientUniqueQuestionsError } from '../services/questionUniqueness.js';

// Stats & Overview
export const getAdminStats = async (req: AuthRequest, res: Response) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalSubjects = await Subject.countDocuments();
    const totalChapters = await Chapter.countDocuments();
    const totalLessons = await Lesson.countDocuments();
    const totalQuestions = await Question.countDocuments();
    const totalTests = await Test.countDocuments();
    const totalAttempts = await TestAttempt.countDocuments();

    const recentUsers = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 }).limit(10);
    const recentAttempts = await TestAttempt.find().sort({ submittedAt: -1 }).limit(10).populate('userId', 'name email').populate('testId', 'title');

    return res.json({
      stats: {
        totalStudents,
        totalSubjects,
        totalChapters,
        totalLessons,
        totalQuestions,
        totalTests,
        totalAttempts
      },
      recentUsers,
      recentAttempts
    });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tải thống kê quản trị' });
  }
};

// User Management (With Search & Grade Filtering)
export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { q, grade } = req.query;
    const filter: any = {};

    if (grade && !isNaN(Number(grade))) {
      filter.grade = Number(grade);
    }

    if (q && typeof q === 'string' && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi lấy danh sách người dùng' });
  }
};

export const updateUserRole = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { role, grade } = req.body;

    const user = await User.findById(id).select('-password');
    if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });

    if (role !== undefined && !['student', 'teacher', 'admin'].includes(role)) return res.status(400).json({ error: 'Vai trò không hợp lệ' });
    if (role) user.role = role;
    if (grade && [10, 11, 12].includes(Number(grade))) {
      user.grade = Number(grade) as 10 | 11 | 12;
    }
    await user.save();

    return res.json({ message: 'Cập nhật tài khoản thành công', user });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi cập nhật tài khoản' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (id === req.user?.userId) {
      return res.status(400).json({ error: 'Không thể tự xóa tài khoản của chính mình' });
    }
    if (await TestAttempt.exists({ userId: id })) return res.status(409).json({ error: 'Tài khoản đã có kết quả làm bài, không thể xóa' });
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    await LearningProgress.deleteMany({ userId: id });
    await LessonProgress.deleteMany({ userId: id });
    await AIConversation.deleteMany({ userId: id });
    await Report.deleteMany({ userId: id });
    await Report.updateMany({ resolvedBy: id }, { $unset: { resolvedBy: 1 } });
    await Lesson.updateMany({ authorId: id }, { $unset: { authorId: 1 } });
    return res.json({ message: 'Đã xóa tài khoản thành công' });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi xóa tài khoản' });
  }
};

// Subject CRUD
export const createSubject = async (req: AuthRequest, res: Response) => {
  try {
    const { name, code, grade, description, icon } = req.body;
    if (!name || !code || !grade) {
      return res.status(400).json({ error: 'Vui lòng điền Tên môn, Mã môn và Khối lớp' });
    }

    const subject = await Subject.create({
      name,
      code: code.toLowerCase(),
      grade: Number(grade),
      description: description || '',
      icon: icon || 'BookOpen'
    });

    return res.status(201).json({ message: 'Tạo môn học thành công', subject });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tạo môn học mới' });
  }
};

export const updateSubject = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, icon } = req.body;

    const subject = await Subject.findByIdAndUpdate(id, { name, description, icon }, { new: true, runValidators: true });
    if (!subject) return res.status(404).json({ error: 'Không tìm thấy môn học' });

    return res.json({ message: 'Cập nhật môn học thành công', subject });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi cập nhật môn học' });
  }
};

export const deleteSubject = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!await Subject.exists({ _id: id })) return res.status(404).json({ error: 'Không tìm thấy môn học' });
    const questionIds = (await Question.find({ subjectId: id }).select('_id')).map(q => q._id);
    if (await Test.exists({ subjectId: id }) || await questionsAreInUse(questionIds)) return res.status(409).json({ error: 'Môn học đang được dùng trong đề thi hoặc kết quả làm bài' });
    const lessonIds = (await Lesson.find({ subjectId: id }).select('_id')).map(l => l._id);
    await removeUnusedQuestions(questionIds);
    await removeLessonLinks(lessonIds);
    await LearningProgress.deleteMany({ subjectId: id });
    await LessonProgress.deleteMany({ subjectId: id });
    await AIConversation.updateMany({ subjectId: id }, { $unset: { subjectId: 1 } });
    await Subject.findByIdAndDelete(id);
    await Chapter.deleteMany({ subjectId: id });
    await Lesson.deleteMany({ subjectId: id });
    return res.json({ message: 'Đã xóa môn học và nội dung liên quan thành công' });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi xóa môn học' });
  }
};

// Chapter CRUD
export const createChapter = async (req: AuthRequest, res: Response) => {
  try {
    const { subjectId, title, order, description } = req.body;
    if (!subjectId || !title) {
      return res.status(400).json({ error: 'Vui lòng cung cấp Môn học và Tên chương' });
    }

    if (!await validateContentLinks(subjectId)) return res.status(400).json({ error: 'Môn học không hợp lệ' });
    const chapter = await Chapter.create({
      subjectId,
      title,
      order: Number(order) || 1,
      description: description || ''
    });

    return res.status(201).json({ message: 'Tạo chương mới thành công', chapter });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tạo chương mới' });
  }
};

export const updateChapter = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, order, description } = req.body;

    const chapter = await Chapter.findByIdAndUpdate(id, { title, order, description }, { new: true, runValidators: true });
    if (!chapter) return res.status(404).json({ error: 'Không tìm thấy chương' });

    return res.json({ message: 'Cập nhật chương thành công', chapter });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi cập nhật chương' });
  }
};

export const deleteChapter = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!await Chapter.exists({ _id: id })) return res.status(404).json({ error: 'Không tìm thấy chương' });
    const lessonIds = (await Lesson.find({ chapterId: id }).select('_id')).map(l => l._id);
    const questionIds = (await Question.find({ $or: [{ chapterId: id }, { lessonId: { $in: lessonIds } }] }).select('_id')).map(q => q._id);
    if (await questionsAreInUse(questionIds)) return res.status(409).json({ error: 'Chương có câu hỏi đang được dùng trong đề thi hoặc kết quả làm bài' });
    await removeUnusedQuestions(questionIds);
    await removeLessonLinks(lessonIds);
    await Chapter.findByIdAndDelete(id);
    await Lesson.deleteMany({ chapterId: id });
    return res.json({ message: 'Đã xóa chương thành công' });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi xóa chương' });
  }
};

// Lesson CRUD
export const createLessonByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { subjectId, chapterId, title, order, summary, keyConcepts, contentMarkdown, videoUrl, videoDuration } = req.body;

    if (!subjectId || !chapterId || !title || !contentMarkdown) {
      return res.status(400).json({ error: 'Thiếu thông tin tạo bài học' });
    }

    if (!await validateContentLinks(subjectId, chapterId)) return res.status(400).json({ error: 'Chương không thuộc môn học đã chọn' });
    const lastLesson = await Lesson.findOne({ chapterId }).sort({ order: -1 });
    const lesson = await Lesson.create({
      subjectId,
      chapterId,
      title,
      order: order === undefined ? (lastLesson?.order || 0) + 1 : Number(order),
      summary: summary || title,
      keyConcepts: Array.isArray(keyConcepts) ? keyConcepts : [],
      contentMarkdown,
      videoUrl: videoUrl || '',
      videoDuration: videoDuration || ''
    });

    return res.status(201).json({ message: 'Tạo bài học thành công', lesson });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tạo bài học mới' });
  }
};

export const updateLessonByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, order, summary, keyConcepts, contentMarkdown, videoUrl, videoDuration } = req.body;

    const lesson = await Lesson.findByIdAndUpdate(
      id,
      { title, order, summary, keyConcepts, contentMarkdown, videoUrl, videoDuration },
      { new: true, runValidators: true }
    );

    if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học' });
    return res.json({ message: 'Cập nhật bài học thành công', lesson });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi cập nhật bài học' });
  }
};

export const deleteLessonByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const lesson = await Lesson.findById(id);
    if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học' });
    const questionIds = (await Question.find({ lessonId: id }).select('_id')).map(q => q._id);
    if (await questionsAreInUse(questionIds)) return res.status(409).json({ error: 'Bài học có câu hỏi đang được dùng trong đề thi hoặc kết quả làm bài' });
    await removeUnusedQuestions(questionIds);
    await removeLessonLinks([lesson._id]);
    return res.json({ message: 'Đã xóa bài học thành công' });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi xóa bài học' });
  }
};

// Question Bank Management
export const getQuestionsByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { subjectId, chapterId, lessonId, difficulty, q } = req.query;
    const filter: any = {};

    if (subjectId) filter.subjectId = subjectId;
    if (chapterId) filter.chapterId = chapterId;
    if (lessonId) filter.lessonId = lessonId;
    if (difficulty) filter.difficulty = difficulty;
    if (q && typeof q === 'string' && q.trim()) {
      filter.content = new RegExp(q.trim(), 'i');
    }

    const questions = await Question.find(filter)
      .populate('subjectId', 'name code grade')
      .populate('chapterId', 'title')
      .sort({ _id: -1 });

    return res.json({ questions });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi lấy ngân hàng câu hỏi' });
  }
};

export const createQuestionByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { subjectId, chapterId, lessonId, content, options, correctOption, explanation, difficulty } = req.body;

    if (!subjectId || !content || !Array.isArray(options) || options.length !== 4 || !Number.isInteger(correctOption) || correctOption < 0 || correctOption > 3) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ câu hỏi và 4 lựa chọn đáp án' });
    }

    if (!await validateContentLinks(subjectId, chapterId, lessonId)) return res.status(400).json({ error: 'Môn, chương hoặc bài học không khớp' });
    const linkedLesson = lessonId ? await Lesson.findById(lessonId) : null;
    const question = await Question.create({
      subjectId,
      chapterId: chapterId || linkedLesson?.chapterId || null,
      lessonId: lessonId || null,
      content,
      options,
      correctOption: Number(correctOption),
      explanation: explanation || '',
      difficulty: difficulty || 'medium'
    });

    return res.status(201).json({ message: 'Tạo câu hỏi mới thành công', question });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tạo câu hỏi' });
  }
};

export const updateQuestionByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content, options, correctOption, explanation, difficulty } = req.body;

    const question = await Question.findByIdAndUpdate(
      id,
      { content, options, ...(correctOption !== undefined ? { correctOption } : {}), explanation, difficulty },
      { new: true, runValidators: true }
    );

    if (!question) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
    return res.json({ message: 'Cập nhật câu hỏi thành công', question });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi cập nhật câu hỏi' });
  }
};

export const deleteQuestionByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const question = await Question.findById(id);
    if (!question) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
    if (await questionsAreInUse([question._id])) return res.status(409).json({ error: 'Câu hỏi đang được dùng trong đề thi hoặc kết quả làm bài' });
    await removeUnusedQuestions([question._id]);
    return res.json({ message: 'Đã xóa câu hỏi thành công' });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi xóa câu hỏi' });
  }
};

// Test Management & Auto Generation
export const getTestsAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const tests = await Test.find()
      .populate('subjectId', 'name code grade')
      .sort({ createdAt: -1 });
    return res.json({ tests });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tải danh sách đề thi' });
  }
};

export const createTestByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { title, subjectId, grade, durationMinutes, questionIds } = req.body;

    if (!title || !subjectId || !grade || !questionIds || !Array.isArray(questionIds)) {
      return res.status(400).json({ error: 'Vui lòng cung cấp đầy đủ thông tin đề thi' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject || subject.grade !== Number(grade)) return res.status(400).json({ error: 'Môn học và khối lớp không khớp' });
    const uniqueIds = new Set(questionIds);
    const validQuestions = await Question.countDocuments({ _id: { $in: questionIds }, subjectId, isApproved: true });
    if (questionIds.length === 0 || uniqueIds.size !== questionIds.length || validQuestions !== questionIds.length) return res.status(400).json({ error: 'Câu hỏi phải được duyệt, thuộc đúng môn và không trùng lặp' });

    const test = await Test.create({
      title,
      subjectId,
      grade: Number(grade),
      durationMinutes: Number(durationMinutes) || 15,
      totalQuestions: questionIds.length,
      questions: questionIds,
      isPublished: true
    });

    return res.status(201).json({ message: 'Tạo đề thi mới thành công', test });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tạo đề thi' });
  }
};

export const deleteTestByAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (await TestAttempt.exists({ testId: id })) return res.status(409).json({ error: 'Đề thi đã có kết quả làm bài, không thể xóa' });
    const test = await Test.findByIdAndDelete(id);
    if (!test) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
    return res.json({ message: 'Đã xóa đề thi thành công' });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi xóa đề thi' });
  }
};

export const autoGenerateTest = async (req: AuthRequest, res: Response) => {
  try {
    const { title, subjectId, grade, durationMinutes = 45, easyCount = 10, mediumCount = 12, hardCount = 8 } = req.body;

    if (!title || !subjectId || !grade) {
      return res.status(400).json({ error: 'Vui lòng nhập Tên đề thi, Môn học và Khối lớp' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học' });
    }

    const totalTarget = Number(easyCount) + Number(mediumCount) + Number(hardCount);
    if (subject.grade !== Number(grade)) return res.status(400).json({ error: 'Khối lớp không khớp với môn học' });
    if (![easyCount, mediumCount, hardCount].every(count => Number.isInteger(count) && count >= 0) || totalTarget < 1 || totalTarget > 100) return res.status(400).json({ error: 'Số lượng câu hỏi không hợp lệ (từ 1 đến 100 câu)' });
    console.log(`[Auto Generate Test] Requesting Gemini AI to generate ${totalTarget} exam questions for ${subject.name} Lớp ${grade}...`);

    // Call Gemini AI Generator to generate exact non-repeating questions according to difficulty structure
    const existingQuestions = await Question.find({ subjectId }).select('content').lean();
    const aiGeneratedQuestions = await generateAIFullTestQuestions(
      subject.name,
      subject.code,
      Number(grade),
      Number(easyCount),
      Number(mediumCount),
      Number(hardCount),
      existingQuestions.map(q => q.content)
    );

    const createdQuestionIds: any[] = [];
    for (const q of aiGeneratedQuestions) {
      const createdQ = await Question.create({
        subjectId,
        content: q.content,
        options: q.options,
        correctOption: q.correctOption,
        explanation: q.explanation,
        difficulty: q.difficulty,
        generatedByAI: true,
        isApproved: true
      });
      createdQuestionIds.push(createdQ._id);
    }

    const test = await Test.create({
      title,
      subjectId,
      grade: Number(grade),
      durationMinutes: Number(durationMinutes) || 45,
      totalQuestions: createdQuestionIds.length,
      questions: createdQuestionIds,
      isPublished: true
    });

    return res.status(201).json({
      message: `Đã dùng Gemini AI tự động sinh đề thi "${title}" gồm ${createdQuestionIds.length} câu hỏi độc lập (${easyCount} Dễ, ${mediumCount} Trung bình, ${hardCount} Khó)!`,
      test
    });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    console.error('Auto Generate Test Error:', error);
    if (error instanceof InsufficientUniqueQuestionsError) return res.status(422).json({ error: error.message });
    return res.status(500).json({ error: 'Lỗi khi tự động sinh đề thi bằng Gemini AI' });
  }
};

// Teacher AI Question Audit Queue
export const getPendingAIQuestions = async (req: AuthRequest, res: Response) => {
  try {
    const questions = await Question.find({ isApproved: false })
      .populate('subjectId', 'name code grade')
      .populate('chapterId', 'title')
      .populate('lessonId', 'title')
      .sort({ _id: -1 });

    return res.json({ questions });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi lấy hàng chờ kiểm duyệt câu hỏi AI' });
  }
};

export const approveAIQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content, options, correctOption, explanation, difficulty } = req.body;

    const question = await Question.findById(id);
    if (!question) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });

    if (content) question.content = content;
    if (options && Array.isArray(options)) question.options = options;
    if (correctOption !== undefined) question.correctOption = Number(correctOption);
    if (explanation) question.explanation = explanation;
    if (difficulty) question.difficulty = difficulty;
    
    question.isApproved = true;
    await question.save();

    return res.json({ message: 'Đã duyêt câu hỏi AI và chính thức đưa vào Ngân hàng câu hỏi!', question });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi duyệt câu hỏi AI' });
  }
};

export const rejectAIQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const question = await Question.findOne({ _id: id, isApproved: false });
    if (!question) return res.status(404).json({ error: 'Không tìm thấy câu hỏi trong hàng chờ' });
    if (await questionsAreInUse([question._id])) return res.status(409).json({ error: 'Câu hỏi đang được dùng trong đề thi hoặc kết quả làm bài' });
    await removeUnusedQuestions([question._id]);
    return res.json({ message: 'Đã loại bỏ câu hỏi AI khỏi hàng chờ kiểm duyệt' });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi loại bỏ câu hỏi AI' });
  }
};

// Teacher & Admin Student Performance Analytics
export const getTeacherAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const attempts = await TestAttempt.find().populate('userId', 'name email grade').populate('testId', 'title subjectId');

    const totalAttempts = attempts.length;
    const avgScore = totalAttempts > 0
      ? Math.round(attempts.reduce((acc, curr) => acc + curr.score, 0) / totalAttempts)
      : 0;

    const gradeDistribution = {
      grade10: await User.countDocuments({ role: 'student', grade: 10 }),
      grade11: await User.countDocuments({ role: 'student', grade: 11 }),
      grade12: await User.countDocuments({ role: 'student', grade: 12 })
    };

    return res.json({
      analytics: {
        totalStudents,
        totalAttempts,
        avgScore,
        gradeDistribution
      },
      recentAttempts: attempts.slice(0, 15)
    });
  } catch (error: any) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    return res.status(500).json({ error: 'Lỗi khi tải báo cáo học tập giảng viên' });
  }
};
