import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../index.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Lesson from '../models/Lesson.js';
import Question from '../models/Question.js';
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import LearningProgress from '../models/LearningProgress.js';

jest.mock('../services/aiService.js', () => ({
  generateTestFeedback: jest.fn().mockResolvedValue({ summary: 'Test feedback', strengths: [], weaknesses: [], recommendation: 'Review' }),
  generateAIFullTestQuestions: jest.fn()
}));

let mongo: MongoMemoryServer;
let token: string;
let userId: string;
let subject: any;
let chapter: any;
let lesson: any;
let question: any;
let test: any;
jest.setTimeout(30000);

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => { await mongoose.disconnect(); await mongo?.stop(); });
beforeEach(async () => {
  await mongoose.connection.db!.dropDatabase();
  const registration = await request(app).post('/api/auth/register').send({ name: 'Reviewer', email: 'review@example.com', password: 'password123', role: 'teacher', grade: 10 });
  token = registration.body.token;
  userId = registration.body.user.id;
  await User.findByIdAndUpdate(userId, { role: 'admin' });
  const login = await request(app).post('/api/auth/login').send({ email: 'review@example.com', password: 'password123' });
  token = login.body.token;
  subject = await Subject.create({ name: 'Math', code: 'math', grade: 10, description: 'Math course' });
  chapter = await Chapter.create({ subjectId: subject._id, title: 'Chapter', order: 1 });
  lesson = await Lesson.create({ subjectId: subject._id, chapterId: chapter._id, title: 'Lesson', order: 1, summary: 'Summary', contentMarkdown: 'Content' });
  question = await Question.create({ subjectId: subject._id, chapterId: chapter._id, lessonId: lesson._id, content: 'Question', options: ['A', 'B', 'C', 'D'], correctOption: 0 });
  test = await Test.create({ subjectId: subject._id, title: 'Exam', grade: 10, questions: [question._id], totalQuestions: 1 });
});

const adminRequest = (method: 'post' | 'put' | 'delete', path: string) => request(app)[method](path).set('Authorization', `Bearer ${token}`);

it('does not grant teacher permissions during registration', async () => {
  const result = await request(app).post('/api/auth/register').send({ name: 'Student', email: 'student@example.com', password: 'password123', role: 'teacher' });
  expect(result.status).toBe(201);
  expect(result.body.user.role).toBe('student');
  expect((await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${result.body.token}`)).status).toBe(403);
});

it('honors current permissions and rejects a deleted account token', async () => {
  await User.findByIdAndUpdate(userId, { role: 'student' });
  expect((await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${token}`)).status).toBe(403);
  await User.findByIdAndDelete(userId);
  expect((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`)).status).toBe(401);
});

it('rejects duplicate answers without saving an inflated score', async () => {
  const answer = { questionId: question.id, selectedOption: 0 };
  const result = await adminRequest('post', '/api/tests/submit').send({ testId: test.id, userAnswers: [answer, answer] });
  expect(result.status).toBe(400);
  expect(await TestAttempt.countDocuments()).toBe(0);
});

it('scores correct and unanswered submissions within 0 to 100', async () => {
  for (const [selectedOption, expectedScore] of [[0, 100], [-1, 0]]) {
    const result = await adminRequest('post', '/api/tests/submit').send({ testId: test.id, userAnswers: [{ questionId: question.id, selectedOption }] });
    expect(result.status).toBe(201);
    expect(result.body.score).toBe(expectedScore);
  }
});

it('rejects answers outside the test or outside the option range', async () => {
  for (const answer of [{ questionId: new mongoose.Types.ObjectId().toString(), selectedOption: 0 }, { questionId: question.id, selectedOption: 4 }]) {
    expect((await adminRequest('post', '/api/tests/submit').send({ testId: test.id, userAnswers: [answer] })).status).toBe(400);
  }
});

it('rejects content links to a different subject', async () => {
  const other = await Subject.create({ name: 'Physics', code: 'physics', grade: 10, description: 'Physics course' });
  expect((await adminRequest('post', '/api/admin/lessons').send({ subjectId: other.id, chapterId: chapter.id, title: 'Invalid', contentMarkdown: 'Content' })).status).toBe(400);
  expect((await adminRequest('post', '/api/admin/questions').send({ subjectId: other.id, lessonId: lesson.id, content: 'Invalid', options: ['A', 'B', 'C', 'D'], correctOption: 0 })).status).toBe(400);
});

it('allows an empty explanation and validates question updates', async () => {
  const result = await adminRequest('post', '/api/admin/questions').send({ subjectId: subject.id, lessonId: lesson.id, content: 'New', options: ['A', 'B', 'C', 'D'], correctOption: 1 });
  expect(result.status).toBe(201);
  expect(result.body.question.chapterId).toBe(chapter.id);
  expect((await adminRequest('put', `/api/admin/questions/${question.id}`).send({ correctOption: 9 })).status).toBe(400);
  expect((await adminRequest('put', `/api/admin/questions/${question.id}`).send({ options: ['Only one'] })).status).toBe(400);
});

it('blocks deletion of content referenced by tests', async () => {
  for (const path of [`questions/${question.id}`, `lessons/${lesson.id}`, `chapters/${chapter.id}`, `subjects/${subject.id}`]) {
    expect((await adminRequest('delete', `/api/admin/${path}`)).status).toBe(409);
  }
  expect((await adminRequest('delete', `/api/admin/questions/pending/${question.id}`)).status).toBe(404);
  expect(await Question.exists({ _id: question._id })).toBeTruthy();
});

it('removes unused lesson questions, bookmarks and progress together', async () => {
  await Test.deleteMany({});
  await User.findByIdAndUpdate(userId, { bookmarks: [lesson._id] });
  await LearningProgress.create({ userId, subjectId: subject._id, completedLessons: [lesson._id] });
  expect((await adminRequest('delete', `/api/admin/lessons/${lesson.id}`)).status).toBe(200);
  expect(await Question.countDocuments({ lessonId: lesson._id })).toBe(0);
  expect((await User.findById(userId))?.bookmarks).toHaveLength(0);
  expect((await LearningProgress.findOne({ userId }))?.completedLessons).toHaveLength(0);
});

it('returns only approved quiz questions for this lesson or the whole subject', async () => {
  await Question.create({ subjectId: subject._id, lessonId: lesson._id, content: 'Pending', options: ['A', 'B', 'C', 'D'], correctOption: 0, isApproved: false });
  await Question.create({ subjectId: subject._id, lessonId: new mongoose.Types.ObjectId(), content: 'Other lesson', options: ['A', 'B', 'C', 'D'], correctOption: 0 });
  const result = await request(app).get(`/api/subjects/lessons/${lesson.id}`);
  expect(result.status).toBe(200);
  expect(result.body.quizQuestions.map((q: any) => q._id)).toEqual([question.id]);
});
