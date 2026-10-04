import dotenv from 'dotenv';
import { getJwtSecret } from './config/jwt.js';
dotenv.config();
getJwtSecret();

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import subjectRoutes from './routes/subjectRoutes.js';
import testRoutes from './routes/testRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { seedDatabase } from './seed.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Helmet HTTP Security Headers
app.use(helmet({
  contentSecurityPolicy: false
}));

// CORS Setup
const allowedOrigins = process.env.CLIENT_URL 
  ? [process.env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000']
  : ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow during dev
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// Rate Limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Quá nhiều yêu cầu đăng nhập/đăng ký. Vui lòng thử lại sau 15 phút.' }
});

const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 15,
  message: { error: 'Tốc độ gửi câu hỏi cho AI quá nhanh. Vui lòng chờ một chút!' }
});

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);

// Root Endpoint - Redirect Browser to Frontend UI at localhost:3000
app.get('/', (req: Request, res: Response) => {
  if (req.headers.accept && req.headers.accept.includes('text/html')) {
    return res.redirect('http://localhost:3000');
  }
  res.json({
    name: 'StudyAI Backend API Server',
    status: 'online',
    version: '1.0.0',
    database: 'mongodb://127.0.0.1:27017/studyai',
    clientUrl: 'http://localhost:3000',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      subjects: '/api/subjects',
      tests: '/api/tests',
      progress: '/api/progress',
      ai: '/api/ai',
      admin: '/api/admin'
    }
  });
});

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'StudyAI API Server is running on MongoDB localhost:27017' });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Đã có lỗi nội bộ trên Server. Vui lòng thử lại sau.'
  });
});

export default app;

if (process.env.NODE_ENV !== 'test') {
  const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`[StudyAI Server] Express API connected to MongoDB localhost:27017 & running on http://localhost:${PORT}`);
    });
  };

  startServer().catch(err => {
    console.error('Failed to start server:', err);
  });
}
