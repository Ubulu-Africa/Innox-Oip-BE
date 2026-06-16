import { Schema, model, Document } from 'mongoose';

export interface IMentorMessage extends Document<string> {
  _id: string; // Postgres UUID string
  matchId: string; // References MentorMatch
  senderId: string; // References UserProfile
  body: string;
  readAt?: Date;
  createdAt: Date;
}

const MentorMessageSchema = new Schema<IMentorMessage>({
  _id: { type: String, required: true },
  matchId: { type: String, required: true, ref: 'MentorMatch', index: true },
  senderId: { type: String, required: true, ref: 'UserProfile' },
  body: { type: String, required: true },
  readAt: { type: Date }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const MentorMessage = model<IMentorMessage>('MentorMessage', MentorMessageSchema);
