import mongoose, { Schema, Document } from 'mongoose';

export interface IReport extends Document {
  userId: mongoose.Types.ObjectId;
  contentType: 'ai_response' | 'lesson' | 'question';
  targetId?: mongoose.Types.ObjectId;
  title: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: mongoose.Types.ObjectId;
}

const ReportSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  contentType: { type: String, enum: ['ai_response', 'lesson', 'question'], required: true },
  targetId: { type: Schema.Types.ObjectId },
  title: { type: String, required: true, trim: true },
  reason: { type: String, required: true, trim: true },
  status: { type: String, enum: ['pending', 'resolved', 'dismissed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  resolvedAt: { type: Date },
  resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' }
});

export default mongoose.model<IReport>('Report', ReportSchema);

