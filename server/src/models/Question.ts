import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  subjectId: mongoose.Types.ObjectId;
  chapterId?: mongoose.Types.ObjectId;
  lessonId?: mongoose.Types.ObjectId;
  content: string;
  options: string[];
  correctOption: number; // 0, 1, 2, 3
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  isApproved?: boolean;
  generatedByAI?: boolean;
}

const QuestionSchema: Schema = new Schema({
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter' },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson' },
  content: { type: String, required: true },
  options: {
    type: [String],
    validate: (values: string[]) => values.length === 4 && values.every(value => typeof value === 'string' && value.trim().length > 0)
  },
  correctOption: { type: Number, required: true, min: 0, max: 3, validate: Number.isInteger },
  explanation: { type: String, default: '' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  isApproved: { type: Boolean, default: true },
  generatedByAI: { type: Boolean, default: false }
});

export default mongoose.model<IQuestion>('Question', QuestionSchema);
