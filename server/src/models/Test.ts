import mongoose, { Schema, Document } from 'mongoose';

export interface ITest extends Document {
  title: string;
  subjectId: mongoose.Types.ObjectId;
  grade: number;
  durationMinutes: number;
  totalQuestions: number;
  questions: mongoose.Types.ObjectId[];
  isPublished: boolean;
  createdAt: Date;
}

const TestSchema: Schema = new Schema({
  title: { type: String, required: true },
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  grade: { type: Number, required: true, enum: [10, 11, 12] },
  durationMinutes: { type: Number, required: true, default: 15 },
  totalQuestions: { type: Number, required: true, default: 5 },
  questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
  isPublished: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<ITest>('Test', TestSchema);

