import mongoose, { Schema, Document } from 'mongoose';

export interface ILessonRating {
  userId: mongoose.Types.ObjectId;
  userName: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: Date;
}

export interface ILesson extends Document {
  chapterId: mongoose.Types.ObjectId;
  subjectId: mongoose.Types.ObjectId;
  authorId?: mongoose.Types.ObjectId;
  title: string;
  order: number;
  contentMarkdown: string;
  summary: string;
  keyConcepts: string[];
  videoUrl?: string;
  videoDuration?: string;
  ratings?: ILessonRating[];
  averageRating?: number;
  ratingCount?: number;
}

const LessonSchema: Schema = new Schema({
  chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter', required: true },
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  authorId: { type: Schema.Types.ObjectId, ref: 'User' },
  title: { type: String, required: true },
  order: { type: Number, required: true },
  contentMarkdown: { type: String, required: true },
  summary: { type: String, required: true },
  keyConcepts: [{ type: String }],
  videoUrl: { type: String, default: '' },
  videoDuration: { type: String, default: '15:00' },
  ratings: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, default: 'Học sinh' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
  }],
  averageRating: { type: Number, default: 5.0 },
  ratingCount: { type: Number, default: 0 }
});

export default mongoose.model<ILesson>('Lesson', LessonSchema);
