import { Schema, model, Document } from 'mongoose';

export interface IMentorProfile extends Document<string> {
  _id: string; // Postgres UUID string
  userId: string; // References UserProfile
  expertise?: string[];
  industries?: string[];
  languages?: string[];
  maxMentees?: number;
  availability?: Record<string, any>;
  bioExtended?: string;
  createdAt: Date;
}

const MentorProfileSchema = new Schema<IMentorProfile>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, ref: 'UserProfile', unique: true, index: true },
  expertise: [{ type: String }],
  industries: [{ type: String }],
  languages: [{ type: String }],
  maxMentees: { type: Number, default: 2 },
  availability: { type: Schema.Types.Mixed, default: {} },
  bioExtended: { type: String }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const MentorProfile = model<IMentorProfile>('MentorProfile', MentorProfileSchema);
