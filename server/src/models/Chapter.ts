import mongoose, { Schema, Document } from 'mongoose';

export interface IChapter extends Document {
  subjectId: mongoose.Types.ObjectId;
  title: string;
  order: number;
  description?: string;
}

const ChapterSchema: Schema = new Schema({
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  title: { type: String, required: true },
  order: { type: Number, required: true },
  description: { type: String, default: '' }
});

export default mongoose.model<IChapter>('Chapter', ChapterSchema);

