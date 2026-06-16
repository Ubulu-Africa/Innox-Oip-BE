import { Schema, model, Document } from 'mongoose';

export interface IAccessRequest extends Document<string> {
  _id: string; // Postgres UUID string
  orgName: string;
  orgDescription?: string;
  website?: string;
  contactName: string;
  contactEmail: string;
  requestedBy: string; // References UserProfile
  selectedTier: string;
  city?: string;
  country?: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  reviewedBy?: string; // References UserProfile
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AccessRequestSchema = new Schema<IAccessRequest>({
  _id: { type: String, required: true },
  orgName: { type: String, required: true },
  orgDescription: { type: String },
  website: { type: String },
  contactName: { type: String, required: true },
  contactEmail: { type: String, required: true, index: true },
  requestedBy: { type: String, required: true, ref: 'UserProfile', index: true },
  selectedTier: { type: String, required: true },
  city: { type: String },
  country: { type: String },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  adminNotes: { type: String },
  reviewedBy: { type: String, ref: 'UserProfile' },
  reviewedAt: { type: Date }
}, {
  timestamps: true,
  _id: false
});

export const AccessRequest = model<IAccessRequest>('AccessRequest', AccessRequestSchema);
