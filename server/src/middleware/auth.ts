import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getJwtSecret } from '../config/jwt.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: 'student' | 'teacher' | 'admin';
    grade: number;
    email: string;
  };
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Yêu cầu đăng nhập để truy cập' });
  }

  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as { userId: string; role: 'student' | 'teacher' | 'admin'; grade: number; email: string };
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ error: 'Tài khoản không còn tồn tại' });
    req.user = { userId: user._id.toString(), role: user.role, grade: user.grade, email: user.email };
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
  }
};

export const optionalAuthenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as { userId: string; role: 'student' | 'teacher' | 'admin'; grade: number; email: string };
    const user = await User.findById(decoded.userId);
    if (user) req.user = { userId: user._id.toString(), role: user.role, grade: user.grade, email: user.email };
  } catch (err) {
    // Ignore invalid/expired token for optional authentication
  }
  next();
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Quyền truy cập bị từ chối: Chỉ dành cho Admin' });
  }
  next();
};

export const requireTeacherOrAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || !['teacher', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Quyền truy cập bị từ chối: Chỉ dành cho Giảng viên hoặc Admin' });
  }
  next();
};
