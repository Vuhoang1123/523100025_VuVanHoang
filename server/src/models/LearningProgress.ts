import mongoose, { Schema, Document } from 'mongoose';

export interface ILearningProgress extends Document {
  userId: mongoose.Types.ObjectId;
  subjectId: mongoose.Types.ObjectId;
  completedLessons: mongoose.Types.ObjectId[];
  totalTimeSpentMinutes: number;
  lastStudiedAt: Date;
}

const LearningProgressSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  completedLessons: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],
  totalTimeSpentMinutes: { type: Number, default: 0 },
  lastStudiedAt: { type: Date, default: Date.now }
});

LearningProgressSchema.index({ userId: 1, subjectId: 1 }, { unique: true });

export default mongoose.model<ILearningProgress>('LearningProgress', LearningProgressSchema);

