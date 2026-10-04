import mongoose, { Schema, Document } from 'mongoose';

export interface ITestAnswer {
  questionId: mongoose.Types.ObjectId;
  selectedOption: number;
  isCorrect: boolean;
}

export interface ITestAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  testId: mongoose.Types.ObjectId;
  answers: ITestAnswer[];
  score: number;
  totalQuestions: number;
  correctCount: number;
  timeSpentSeconds: number;
  aiFeedback?: {
    summary: string;
    strengths: string[];
    weaknesses: string[];
    recommendation: string;
  };
  submittedAt: Date;
}

const TestAttemptSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  testId: { type: Schema.Types.ObjectId, ref: 'Test', required: true },
  answers: [{
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    selectedOption: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true }
  }],
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  correctCount: { type: Number, required: true },
  timeSpentSeconds: { type: Number, default: 0 },
  aiFeedback: {
    summary: { type: String },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    recommendation: { type: String }
  },
  submittedAt: { type: Date, default: Date.now }
});

export default mongoose.model<ITestAttempt>('TestAttempt', TestAttemptSchema);

