import { Schema, model, Document } from 'mongoose';

export interface IMentorMatch extends Document<string> {
  _id: string; // Postgres UUID string
  programmeId: string; // References Programme
  mentorId: string; // References UserProfile (Mentor role)
  menteeId: string; // References UserProfile (Mentee role)
  status: 'pending' | 'active' | 'declined' | 'completed';
  isAiMatched?: boolean;
  matchReason?: string;
  mentorAcceptedAt?: Date;
  menteeAcceptedAt?: Date;
  declinedAt?: Date;
  declinedBy?: string; // References UserProfile
  declineReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MentorMatchSchema = new Schema<IMentorMatch>({
  _id: { type: String, required: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  mentorId: { type: String, required: true, ref: 'UserProfile', index: true },
  menteeId: { type: String, required: true, ref: 'UserProfile', index: true },
  status: {
    type: String,
    enum: ['pending', 'active', 'declined', 'completed'],
    default: 'pending'
  },
  isAiMatched: { type: Boolean, default: false },
  matchReason: { type: String },
  mentorAcceptedAt: { type: Date },
  menteeAcceptedAt: { type: Date },
  declinedAt: { type: Date },
  declinedBy: { type: String, ref: 'UserProfile' },
  declineReason: { type: String }
}, {
  timestamps: true,
  _id: false
});

MentorMatchSchema.index({ mentorId: 1, menteeId: 1, programmeId: 1 }, { unique: true });

export const MentorMatch = model<IMentorMatch>('MentorMatch', MentorMatchSchema);
