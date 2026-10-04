import mongoose, { Schema, Document } from 'mongoose';

export interface IAIMessage {
  role: 'user' | 'assistant';
  text: string;
  image?: string;
  createdAt: Date;
}

export interface IAIConversation extends Document {
  userId: mongoose.Types.ObjectId;
  subjectId?: mongoose.Types.ObjectId;
  lessonId?: mongoose.Types.ObjectId;
  title: string;
  messages: IAIMessage[];
  updatedAt: Date;
}

const AIConversationSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson' },
  title: { type: String, default: 'Cuộc trò chuyện mới' },
  messages: [{
    role: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true },
    image: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IAIConversation>('AIConversation', AIConversationSchema);

