import { Schema, model, Document } from 'mongoose';
import crypto from 'crypto';

export interface IInvitation extends Document<string> {
  _id: string; // Postgres UUID string
  orgId?: string; // References Organization
  programmeId?: string; // References Programme
  email: string;
  role: string;
  token?: string;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  invitedBy?: string; // References UserProfile
  firstName?: string;
  lastName?: string;
  expiresAt?: Date;
  createdAt: Date;
}

const InvitationSchema = new Schema<IInvitation>({
  _id: { type: String, required: true },
  orgId: { type: String, ref: 'Organization', index: true },
  programmeId: { type: String, ref: 'Programme', index: true },
  email: { type: String, required: true, index: true },
  role: { type: String, required: true },
  token: { type: String, index: true, default: () => crypto.randomUUID() },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'expired', 'revoked'],
    default: 'pending'
  },
  invitedBy: { type: String, ref: 'UserProfile' },
  firstName: { type: String },
  lastName: { type: String },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const Invitation = model<IInvitation>('Invitation', InvitationSchema);
