import { Schema, model, Document } from 'mongoose';

export interface IOrgMember extends Document<string> {
  _id: string; // Postgres UUID string
  orgId: string; // References Organization
  userId: string; // References UserProfile
  role: 'org_admin' | 'org_manager' | 'client_admin';
  joinedAt?: Date;
  invitedBy?: string;
}

const OrgMemberSchema = new Schema<IOrgMember>({
  _id: { type: String, required: true },
  orgId: { type: String, required: true, ref: 'Organization', index: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  role: { type: String, enum: ['org_admin', 'org_manager', 'client_admin'], required: true },
  joinedAt: { type: Date, default: Date.now },
  invitedBy: { type: String }
}, {
  timestamps: true,
  _id: false
});

OrgMemberSchema.index({ orgId: 1, userId: 1 }, { unique: true });

export const OrgMember = model<IOrgMember>('OrgMember', OrgMemberSchema);
