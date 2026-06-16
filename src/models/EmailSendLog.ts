import { Schema, model, Document } from 'mongoose';

export interface IEmailSendLog extends Document<string> {
  _id: string; // Postgres UUID string
  messageId?: string;
  recipientEmail?: string;
  templateName?: string;
  status?: 'pending' | 'sent' | 'failed' | 'suppressed';
  errorMessage?: string;
  createdAt: Date;
}

const EmailSendLogSchema = new Schema<IEmailSendLog>({
  _id: { type: String, required: true },
  messageId: { type: String, index: true },
  recipientEmail: { type: String, index: true },
  templateName: { type: String },
  status: { type: String, enum: ['pending', 'sent', 'failed', 'suppressed'] },
  errorMessage: { type: String }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const EmailSendLog = model<IEmailSendLog>('EmailSendLog', EmailSendLogSchema);
