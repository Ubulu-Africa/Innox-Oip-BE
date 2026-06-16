import { Schema, model, Document } from 'mongoose';

export interface IPremiumWaitlist extends Document<string> {
  _id: string; // Postgres UUID string
  userId: string; // References UserProfile
  contactName: string;
  contactEmail: string;
  orgName: string;
  interestNotes?: string;
  status: string; // e.g. pending, contacted, closed
  createdAt: Date;
  updatedAt: Date;
}

const PremiumWaitlistSchema = new Schema<IPremiumWaitlist>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  contactName: { type: String, required: true },
  contactEmail: { type: String, required: true, index: true },
  orgName: { type: String, required: true },
  interestNotes: { type: String },
  status: { type: String, default: 'pending' }
}, {
  timestamps: true,
  _id: false
});

export const PremiumWaitlist = model<IPremiumWaitlist>('PremiumWaitlist', PremiumWaitlistSchema);
