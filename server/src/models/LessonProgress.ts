import mongoose, { Schema, Document } from 'mongoose';

export interface ILessonProgress extends Document {
  userId: mongoose.Types.ObjectId;
  lessonId: mongoose.Types.ObjectId;
  subjectId: mongoose.Types.ObjectId;
  chapterId: mongoose.Types.ObjectId;
  grade: number;
  status: 'not_started' | 'in_progress' | 'completed';
  timeSpentSeconds: number;
  quizScore?: number;
  lastStudiedAt: Date;
}

const LessonProgressSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter', required: true },
  grade: { type: Number, required: true, enum: [10, 11, 12] },
  status: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
  timeSpentSeconds: { type: Number, default: 0 },
  quizScore: { type: Number },
  lastStudiedAt: { type: Date, default: Date.now }
});

LessonProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export default mongoose.model<ILessonProgress>('LessonProgress', LessonProgressSchema);

