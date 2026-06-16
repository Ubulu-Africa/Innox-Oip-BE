import { Schema, model, Document } from 'mongoose';

export interface ISuppressedEmail extends Document<string> {
  _id: string; // The email itself (unique key)
  createdAt: Date;
}

const SuppressedEmailSchema = new Schema<ISuppressedEmail>({
  _id: { type: String, required: true }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const SuppressedEmail = model<ISuppressedEmail>('SuppressedEmail', SuppressedEmailSchema);
