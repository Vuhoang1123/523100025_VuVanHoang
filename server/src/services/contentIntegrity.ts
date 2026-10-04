import mongoose from 'mongoose';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Lesson from '../models/Lesson.js';
import Question from '../models/Question.js';
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import User from '../models/User.js';
import LearningProgress from '../models/LearningProgress.js';
import LessonProgress from '../models/LessonProgress.js';
import Report from '../models/Report.js';
import AIConversation from '../models/AIConversation.js';

export const validateContentLinks = async (subjectId: string, chapterId?: string, lessonId?: string) => {
  if (![subjectId, chapterId, lessonId].filter(Boolean).every(id => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id))) return false;
  if (!await Subject.exists({ _id: subjectId })) return false;
  if (chapterId && !await Chapter.exists({ _id: chapterId, subjectId })) return false;
  if (lessonId && !await Lesson.exists({ _id: lessonId, subjectId, ...(chapterId ? { chapterId } : {}) })) return false;
  return true;
};

export const questionsAreInUse = async (ids: mongoose.Types.ObjectId[]) => {
  return Boolean(await Test.exists({ questions: { $in: ids } }) || await TestAttempt.exists({ 'answers.questionId': { $in: ids } }));
};

export const removeUnusedQuestions = async (ids: mongoose.Types.ObjectId[]) => {
  await Report.deleteMany({ contentType: 'question', targetId: { $in: ids } });
  await Question.deleteMany({ _id: { $in: ids } });
};

export const removeLessonLinks = async (ids: mongoose.Types.ObjectId[]) => {
  await User.updateMany({}, { $pull: { bookmarks: { $in: ids } } });
  await LearningProgress.updateMany({}, { $pull: { completedLessons: { $in: ids } } });
  await LessonProgress.deleteMany({ lessonId: { $in: ids } });
  await Report.deleteMany({ contentType: 'lesson', targetId: { $in: ids } });
  await AIConversation.updateMany({ lessonId: { $in: ids } }, { $unset: { lessonId: 1 } });
  await Lesson.deleteMany({ _id: { $in: ids } });
};
