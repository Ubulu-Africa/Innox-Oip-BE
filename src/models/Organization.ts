import { Schema, model, Document } from 'mongoose';

export interface IOrganization extends Document<string> {
  _id: string; // Postgres UUID string
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  officialEmailDomain?: string;
  registrationNumber?: string;
  settings: Record<string, any>;
  tier: 'free' | 'growth' | 'enterprise';
  verificationDocumentUrl?: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verifiedAt?: Date;
  verifiedBy?: string;
  website?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String },
  logoUrl: { type: String },
  officialEmailDomain: { type: String },
  registrationNumber: { type: String },
  settings: { type: Schema.Types.Mixed, default: {} },
  tier: { type: String, enum: ['free', 'growth', 'enterprise'], default: 'free' },
  verificationDocumentUrl: { type: String },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  verifiedAt: { type: Date },
  verifiedBy: { type: String },
  website: { type: String }
}, {
  timestamps: true,
  _id: false
});

export const Organization = model<IOrganization>('Organization', OrganizationSchema);
