import mongoose, { Schema, Document } from 'mongoose';

export interface ISubject extends Document {
  name: string;
  code: 'math' | 'physics' | 'chemistry' | 'english';
  description: string;
  icon: string;
  grade: number;
}

const SubjectSchema: Schema = new Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, enum: ['math', 'physics', 'chemistry', 'english'] },
  description: { type: String, required: true },
  icon: { type: String, default: 'book' },
  grade: { type: Number, required: true, enum: [10, 11, 12] }
});

export default mongoose.model<ISubject>('Subject', SubjectSchema);

