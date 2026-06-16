import { Schema, model, Document } from 'mongoose';

export interface IUserProfile extends Document<string> {
  _id: string; // Postgres UUID string
  email: string;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  city?: string;
  country?: string;
  phone?: string;
  expertiseAreas?: string[];
  linkedinUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserProfileSchema = new Schema<IUserProfile>({
  _id: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  fullName: { type: String, required: true },
  avatarUrl: { type: String },
  bio: { type: String },
  city: { type: String },
  country: { type: String },
  phone: { type: String },
  expertiseAreas: [{ type: String }],
  linkedinUrl: { type: String }
}, {
  timestamps: true,
  _id: false
});

export const UserProfile = model<IUserProfile>('UserProfile', UserProfileSchema);
