import { Schema, model, Document } from 'mongoose';

export interface IMentorSession extends Document<string> {
  _id: string; // Postgres UUID string
  matchId: string; // References MentorMatch
  scheduledAt?: Date;
  durationMinutes?: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  meetingLink?: string;
  agenda?: string;
  notes?: string;
  mentorFeedback?: string;
  menteeFeedback?: string;
  menteeRating?: number;
  sessionType?: string; // e.g. 1-on-1, check-in, orientation
  location?: string;
  createdAt: Date;
}

const MentorSessionSchema = new Schema<IMentorSession>({
  _id: { type: String, required: true },
  matchId: { type: String, required: true, ref: 'MentorMatch', index: true },
  scheduledAt: { type: Date },
  durationMinutes: { type: Number },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled', 'no_show'],
    default: 'scheduled'
  },
  meetingLink: { type: String },
  agenda: { type: String },
  notes: { type: String },
  mentorFeedback: { type: String },
  menteeFeedback: { type: String },
  menteeRating: { type: Number },
  sessionType: { type: String },
  location: { type: String }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const MentorSession = model<IMentorSession>('MentorSession', MentorSessionSchema);
