import { Schema, model, Document } from 'mongoose';

export interface IEmailUnsubscribeToken extends Document<string> {
  _id: string; // Postgres UUID string
  email: string;
  token: string;
  usedAt?: Date;
  createdAt: Date;
}

const EmailUnsubscribeTokenSchema = new Schema<IEmailUnsubscribeToken>({
  _id: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  token: { type: String, required: true, unique: true, index: true },
  usedAt: { type: Date }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const EmailUnsubscribeToken = model<IEmailUnsubscribeToken>('EmailUnsubscribeToken', EmailUnsubscribeTokenSchema);
