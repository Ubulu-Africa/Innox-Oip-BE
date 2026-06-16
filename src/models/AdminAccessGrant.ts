import { Schema, model, Document } from 'mongoose';

export interface IAdminAccessGrant extends Document<string> {
  _id: string; // Postgres UUID string
  programmeId: string; // References Programme
  requestedBy: string; // References UserProfile
  reason: string;
  requestedDurationHours: number;
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'revoked';
  approvedBy?: string; // References UserProfile
  approvedAt?: Date;
  expiresAt?: Date;
  revokedBy?: string; // References UserProfile
  revokedAt?: Date;
  decisionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AdminAccessGrantSchema = new Schema<IAdminAccessGrant>({
  _id: { type: String, required: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  requestedBy: { type: String, required: true, ref: 'UserProfile', index: true },
  reason: { type: String, required: true },
  requestedDurationHours: { type: Number, default: 24 },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'expired', 'revoked'],
    default: 'pending'
  },
  approvedBy: { type: String, ref: 'UserProfile' },
  approvedAt: { type: Date },
  expiresAt: { type: Date },
  revokedBy: { type: String, ref: 'UserProfile' },
  revokedAt: { type: Date },
  decisionNotes: { type: String }
}, {
  timestamps: true,
  _id: false
});

export const AdminAccessGrant = model<IAdminAccessGrant>('AdminAccessGrant', AdminAccessGrantSchema);
