import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../middleware/auth.js';
import AIConversation from '../models/AIConversation.js';
import Subject from '../models/Subject.js';
import Lesson from '../models/Lesson.js';
import Question from '../models/Question.js';
import LessonProgress from '../models/LessonProgress.js';
import TestAttempt from '../models/TestAttempt.js';
import { InsufficientUniqueQuestionsError } from '../services/questionUniqueness.js';
import { generateAITutorResponse, generateAIQuestionsForTeacher, generateAIStudyRoadmap } from '../services/aiService.js';

export const chatWithAI = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { message, subjectId, lessonId, conversationId, mode = 'explain', image } = req.body;

    const textToSend = (message && message.trim() !== '') ? message.trim() : (image ? 'Hãy đọc đề bài trong ảnh và giải chi tiết từng bước giúp em.' : '');

    if (!textToSend && !image) {
      return res.status(400).json({ error: 'Vui lòng nhập nội dung tin nhắn hoặc gửi hình ảnh bài tập' });
    }

    // Daily Quota & Rate Limiting Check (Max 50 requests/day per student)
    if (req.user?.role === 'student') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const todayConversations = await AIConversation.find({
        userId,
        updatedAt: { $gte: startOfDay }
      });

      let todayMessageCount = 0;
      todayConversations.forEach(c => {
        todayMessageCount += c.messages.filter(m => m.role === 'user' && m.createdAt >= startOfDay).length;
      });

      if (todayMessageCount >= 50) {
        return res.status(429).json({
          error: 'Bạn đã đạt giới hạn 50 lượt hỏi đáp AI hôm nay. Vui lòng quay lại vào ngày mai để bảo vệ tài nguyên hệ thống!'
        });
      }
    }

    let conversation;
    if (conversationId && mongoose.Types.ObjectId.isValid(conversationId)) {
      conversation = await AIConversation.findOne({ _id: conversationId, userId });
      if (!conversation) {
        return res.status(403).json({ error: 'Không tìm thấy cuộc trò chuyện thuộc sở hữu của bạn' });
      }
    }

    if (!conversation) {
      conversation = new AIConversation({
        userId,
        subjectId: subjectId && mongoose.Types.ObjectId.isValid(subjectId) ? subjectId : null,
        lessonId: lessonId && mongoose.Types.ObjectId.isValid(lessonId) ? lessonId : null,
        title: (textToSend || 'Hình ảnh bài tập').slice(0, 30) + '...',
        messages: []
      });
    }

    // Load Context
    let context: any = { grade: req.user?.grade || 10, mode };
    if (subjectId && mongoose.Types.ObjectId.isValid(subjectId)) {
      const subject = await Subject.findById(subjectId);
      if (subject) {
        context.subjectName = subject.name;
        context.subjectCode = subject.code;
      }
    }
    if (lessonId && mongoose.Types.ObjectId.isValid(lessonId)) {
      const lesson = await Lesson.findById(lessonId);
      if (lesson) {
        context.lessonTitle = lesson.title;
        context.lessonContent = lesson.contentMarkdown;
      }
    }

    // User message
    conversation.messages.push({
      role: 'user',
      text: textToSend,
      image: image || undefined,
      createdAt: new Date()
    });

    const history = conversation.messages.map(m => ({
      role: m.role as 'user' | 'assistant',
      text: m.text
    }));

    // Controlled RAG AI Response with Citations & Image Multimodal
    const aiResult = await generateAITutorResponse(textToSend, context, history, image);

    // Assistant message
    conversation.messages.push({
      role: 'assistant',
      text: aiResult.reply,
      createdAt: new Date()
    });

    conversation.updatedAt = new Date();
    await conversation.save();

    return res.json({
      conversationId: conversation._id,
      reply: aiResult.reply,
      citations: aiResult.citations,
      messages: conversation.messages
    });
  } catch (error: any) {
    console.error('AI Chat Error:', error);
    return res.status(500).json({ error: 'Lỗi khi trò chuyện với Trợ lý AI' });
  }
};

export const getConversations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const conversations = await AIConversation.find({ userId }).sort({ updatedAt: -1 });
    return res.json({ conversations });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi lấy lịch sử trò chuyện AI' });
  }
};

/**
 * Controller for Teachers/Admins to generate draft questions via AI
 */
export const generateAIQuestionsController = async (req: AuthRequest, res: Response) => {
  try {
    const { subjectId, lessonId, count = 5, difficulty = 'medium' } = req.body;

    if (!subjectId) {
      return res.status(400).json({ error: 'Vui lòng cung cấp Môn học' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học' });
    }

    let lessonTitle = 'Kiến thức tổng hợp';
    let chapterId = null;
    if (lessonId && mongoose.Types.ObjectId.isValid(lessonId)) {
      const lesson = await Lesson.findById(lessonId);
      if (lesson) {
        lessonTitle = lesson.title;
        chapterId = lesson.chapterId;
      }
    }

    if (!Number.isInteger(Number(count)) || Number(count) < 1 || Number(count) > 100 || !['easy', 'medium', 'hard'].includes(difficulty)) {
      return res.status(400).json({ error: 'Số lượng câu hỏi phải từ 1 đến 100 và độ khó phải hợp lệ' });
    }
    const existingQuestions = await Question.find({ subjectId }).select('content').lean();
    const generatedRaw = await generateAIQuestionsForTeacher(
      subject.name,
      subject.code,
      subject.grade || 10,
      lessonTitle,
      Number(count),
      difficulty,
      existingQuestions.map(q => q.content)
    );

    // Save generated questions to DB with isApproved = false
    const createdQuestions = [];
    for (const q of generatedRaw) {
      const questionDoc = await Question.create({
        subjectId,
        chapterId,
        lessonId: lessonId && mongoose.Types.ObjectId.isValid(lessonId) ? lessonId : null,
        content: q.content,
        options: q.options,
        correctOption: q.correctOption,
        explanation: q.explanation,
        difficulty: q.difficulty,
        generatedByAI: true,
        isApproved: false
      });
      createdQuestions.push(questionDoc);
    }

    return res.status(201).json({
      message: `Đã sinh thành công ${createdQuestions.length} câu hỏi AI. Hãy kiểm duyệt trong Hàng chờ Kiểm duyệt!`,
      questions: createdQuestions
    });
  } catch (error: any) {
    console.error('Generate AI Questions Error:', error);
    if (error instanceof InsufficientUniqueQuestionsError) return res.status(422).json({ error: error.message });
    return res.status(500).json({ error: 'Lỗi khi yêu cầu AI tạo câu hỏi' });
  }
};

/**
 * Controller for Student AI Personalised Study Roadmap
 */
export const getAIRoadmapController = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const grade = req.user?.grade || 10;

    const completedCount = await LessonProgress.countDocuments({ userId, isCompleted: true });
    const attempts = await TestAttempt.find({ userId }).populate({
      path: 'testId',
      populate: { path: 'subjectId', select: 'name' }
    });

    const averageScore = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
      : 0;

    const weakSubjects: string[] = [];
    attempts.forEach((a: any) => {
      if (a.score < 60 && a.testId?.subjectId?.name) {
        if (!weakSubjects.includes(a.testId.subjectId.name)) {
          weakSubjects.push(a.testId.subjectId.name);
        }
      }
    });

    const roadmap = await generateAIStudyRoadmap(grade, completedCount, averageScore, weakSubjects);
    return res.json({ roadmap });
  } catch (error: any) {
    console.error('Get AI Roadmap Error:', error);
    return res.status(500).json({ error: 'Lỗi khi tạo lộ trình học tập cá nhân hóa' });
  }
};
