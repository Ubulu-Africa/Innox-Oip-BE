import { Schema, model, Document } from 'mongoose';

export interface IPlatformRole extends Document<string> {
  _id: string; // Postgres UUID string
  userId: string; // References UserProfile
  role: 'super_admin' | 'admin' | 'user';
  grantedBy?: string;
  createdAt: Date;
}

const PlatformRoleSchema = new Schema<IPlatformRole>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, ref: 'UserProfile', unique: true, index: true },
  role: { type: String, enum: ['super_admin', 'admin', 'user'], required: true },
  grantedBy: { type: String }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const PlatformRole = model<IPlatformRole>('PlatformRole', PlatformRoleSchema);
