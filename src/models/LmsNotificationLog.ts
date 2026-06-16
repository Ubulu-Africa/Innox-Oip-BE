import { Schema, model, Document } from 'mongoose';

export interface ILmsNotificationLog extends Document<string> {
  _id: string; // Postgres UUID string
  moduleId?: string; // References LmsModule
  notificationType: string;
  recipientEmail?: string;
  sentAt?: Date;
}

const LmsNotificationLogSchema = new Schema<ILmsNotificationLog>({
  _id: { type: String, required: true },
  moduleId: { type: String, ref: 'LmsModule', index: true },
  notificationType: { type: String, required: true },
  recipientEmail: { type: String },
  sentAt: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'sentAt', updatedAt: false },
  _id: false
});

export const LmsNotificationLog = model<ILmsNotificationLog>('LmsNotificationLog', LmsNotificationLogSchema);
