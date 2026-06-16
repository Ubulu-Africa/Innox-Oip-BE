import { Schema, model, Document } from 'mongoose';

export interface ILoginEvent extends Document<string> {
  _id: string; // Postgres UUID string
  userId?: string;
  email?: string;
  eventType: string; // e.g. login, failed_login, logout
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

const LoginEventSchema = new Schema<ILoginEvent>({
  _id: { type: String, required: true },
  userId: { type: String, ref: 'UserProfile', index: true },
  email: { type: String, index: true },
  eventType: { type: String, required: true },
  ipAddress: { type: String },
  userAgent: { type: String },
  metadata: { type: Schema.Types.Mixed, default: {} }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const LoginEvent = model<ILoginEvent>('LoginEvent', LoginEventSchema);
