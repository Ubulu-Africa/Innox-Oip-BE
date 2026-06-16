import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document<string> {
  _id: string; // Postgres UUID string
  email: string;
  passwordHash: string;
  role: 'super_admin' | 'admin' | 'user';
  userMetadata?: Record<string, any>;
  emailConfirmedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  _id: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['super_admin', 'admin', 'user'], default: 'user' },
  userMetadata: { type: Schema.Types.Mixed, default: {} },
  emailConfirmedAt: { type: Date, default: null }
}, {
  timestamps: true,
  _id: false
});

export const User = model<IUser>('User', UserSchema);
