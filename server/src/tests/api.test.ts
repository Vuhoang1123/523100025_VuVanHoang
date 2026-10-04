import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../index.js';
import Subject from '../models/Subject.js';

let mongoServer: MongoMemoryServer;

jest.setTimeout(30000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('StudyAI API Automated Test Suite', () => {
  let authToken: string;

  it('GET /api/health - should return status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('POST /api/auth/register - should create a new student account', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Student',
        email: 'teststudent@studyai.edu.vn',
        password: 'password123',
        grade: 10
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('teststudent@studyai.edu.vn');
    authToken = res.body.token;
  });

  it('POST /api/auth/login - should authenticate existing user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'teststudent@studyai.edu.vn',
        password: 'password123'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('GET /api/subjects - should return subjects list', async () => {
    await Subject.create({
      name: 'Toán Học Test',
      code: 'math',
      description: 'Môn toán test',
      grade: 10
    });

    const res = await request(app).get('/api/subjects?grade=10');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.subjects)).toBeTruthy();
    expect(res.body.subjects.length).toBeGreaterThan(0);
  });
});

