import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'teacher' | 'admin';
  grade: 10 | 11 | 12;
  avatar?: string;
  bookmarks?: mongoose.Types.ObjectId[];
  streakDays?: number;
  lastActiveDate?: Date;
  school?: string;
  city?: string;
  targetExam?: string;
  targetScore?: number;
  targetUniversity?: string;
  bio?: string;
  phone?: string;
  xp?: number;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
  grade: { type: Number, enum: [10, 11, 12], default: 10 },
  avatar: { type: String, default: '' },
  bookmarks: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],
  streakDays: { type: Number, default: 1 },
  lastActiveDate: { type: Date, default: Date.now },
  school: { type: String, default: '' },
  city: { type: String, default: '' },
  targetExam: { type: String, default: 'A00 (Toán - Lý - Hóa)' },
  targetScore: { type: Number, default: 27 },
  targetUniversity: { type: String, default: '' },
  bio: { type: String, default: 'Học tập không ngừng, chinh phục ước mơ!' },
  phone: { type: String, default: '' },
  xp: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);

