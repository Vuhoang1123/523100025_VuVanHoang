import { Response } from 'express';
import mongoose from 'mongoose';
import Test from '../models/Test.js';
import Question from '../models/Question.js';
import TestAttempt from '../models/TestAttempt.js';
import User from '../models/User.js';
import { generateTestFeedback } from '../services/aiService.js';
import { AuthRequest } from '../middleware/auth.js';

export const getTests = async (req: AuthRequest, res: Response) => {
  try {
    const { subjectId, grade } = req.query;
    const filter: any = { isPublished: true };

    if (subjectId && mongoose.Types.ObjectId.isValid(subjectId as string)) {
      filter.subjectId = subjectId;
    }
    if (grade && !isNaN(Number(grade))) {
      filter.grade = Number(grade);
    }

    const tests = await Test.find(filter).populate('subjectId', 'name code grade icon').sort({ createdAt: -1 });
    return res.json({ tests });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi tải danh sách bài kiểm tra' });
  }
};

export const getTestById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID bài kiểm tra không hợp lệ' });
    }

    const test = await Test.findById(id).populate('subjectId', 'name code grade').populate({
      path: 'questions',
      select: '-correctOption -explanation' // Hide answer keys until after submission
    });

    if (!test) {
      return res.status(404).json({ error: 'Không tìm thấy bài kiểm tra' });
    }

    return res.json({ test });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi lấy đề kiểm tra' });
  }
};

export const submitTestAttempt = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { testId, userAnswers, timeSpentSeconds = 0 } = req.body;

    if (!testId || !mongoose.Types.ObjectId.isValid(testId) || !userAnswers || !Array.isArray(userAnswers)) {
      return res.status(400).json({ error: 'Dữ liệu nộp bài không hợp lệ' });
    }

    const test = await Test.findById(testId);
    if (!test) {
      return res.status(404).json({ error: 'Bài kiểm tra không tồn tại' });
    }

    const validQuestionIds = test.questions.filter(qId => mongoose.Types.ObjectId.isValid(qId));
    const questions = await Question.find({ _id: { $in: validQuestionIds } });
    const questionMap = new Map(questions.map(q => [q._id.toString(), q]));

    const seenQuestions = new Set<string>();
    for (const answer of userAnswers) {
      if (!answer || typeof answer.questionId !== 'string' || !mongoose.Types.ObjectId.isValid(answer.questionId)) {
        return res.status(400).json({ error: 'ID câu hỏi không hợp lệ' });
      }
      const questionId = new mongoose.Types.ObjectId(answer.questionId).toHexString();
      const question = questionMap.get(questionId);
      if (!question || seenQuestions.has(questionId) || !Number.isInteger(answer.selectedOption) || answer.selectedOption < -1 || answer.selectedOption >= question.options.length) {
        return res.status(400).json({ error: 'Câu trả lời trùng, không thuộc đề thi hoặc lựa chọn không hợp lệ' });
      }
      answer.questionId = questionId;
      seenQuestions.add(questionId);
    }

    let correctCount = 0;
    const evaluatedAnswers: any[] = [];
    const incorrectQuestions: Array<{ content: string; explanation: string }> = [];

    userAnswers.forEach((ans: { questionId: string; selectedOption: number }) => {
      if (ans.questionId && mongoose.Types.ObjectId.isValid(ans.questionId)) {
        const q = questionMap.get(ans.questionId);
        if (q) {
          const isCorrect = q.correctOption === Number(ans.selectedOption);
          if (isCorrect) correctCount++;
          else {
            incorrectQuestions.push({
              content: q.content,
              explanation: q.explanation
            });
          }
          evaluatedAnswers.push({
            questionId: q._id,
            selectedOption: Number(ans.selectedOption),
            isCorrect
          });
        }
      }
    });

    const totalQuestions = questions.length;
    const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    // Generate AI Feedback
    const aiFeedback = await generateTestFeedback(scorePercentage, test.title, incorrectQuestions);

    const attempt = await TestAttempt.create({
      userId,
      testId,
      answers: evaluatedAnswers,
      score: scorePercentage,
      totalQuestions,
      correctCount,
      timeSpentSeconds: Number(timeSpentSeconds) || 0,
      aiFeedback,
      submittedAt: new Date()
    });

    // Update streak tracking for student
    if (userId) {
      const user = await User.findById(userId);
      if (user) {
        const now = new Date();
        const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
        if (!lastActive || (now.getTime() - lastActive.getTime()) > 24 * 60 * 60 * 1000) {
          user.streakDays = (user.streakDays || 1) + 1;
        }
        user.lastActiveDate = now;
        await user.save();
      }
    }

    return res.status(201).json({
      message: 'Nộp bài thành công',
      attemptId: attempt._id,
      score: scorePercentage,
      correctCount,
      totalQuestions,
      aiFeedback
    });
  } catch (error: any) {
    console.error('Submit Test Error:', error);
    return res.status(500).json({ error: 'Lỗi khi chấm điểm bài làm' });
  }
};

export const getAttemptResult = async (req: AuthRequest, res: Response) => {
  try {
    const { attemptId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({ error: 'ID kết quả không hợp lệ' });
    }

    const attempt = await TestAttempt.findById(attemptId)
      .populate({
        path: 'testId',
        populate: { path: 'subjectId' }
      })
      .populate('answers.questionId');

    if (!attempt) {
      return res.status(404).json({ error: 'Không tìm thấy kết quả làm bài' });
    }

    // IDOR Security Protection
    if (attempt.userId.toString() !== req.user?.userId && req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Quyền truy cập bị từ chối: Bạn không sở hữu kết quả làm bài này' });
    }

    return res.json({ attempt });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi lấy chi tiết kết quả' });
  }
};
