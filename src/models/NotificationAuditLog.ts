import { Schema, model, Document } from 'mongoose';

export interface INotificationAuditLog extends Document<string> {
  _id: string; // Postgres UUID string
  senderId: string; // References UserProfile
  senderEmail?: string;
  recipientUserId?: string; // References UserProfile
  recipientEmail?: string;
  channel: 'email' | 'in_app' | 'sms';
  notificationType?: string;
  templateName?: string;
  status: 'pending' | 'sent' | 'failed' | 'suppressed';
  errorMessage?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

const NotificationAuditLogSchema = new Schema<INotificationAuditLog>({
  _id: { type: String, required: true },
  senderId: { type: String, required: true, ref: 'UserProfile' },
  senderEmail: { type: String },
  recipientUserId: { type: String, ref: 'UserProfile' },
  recipientEmail: { type: String, index: true },
  channel: { type: String, enum: ['email', 'in_app', 'sms'], required: true },
  notificationType: { type: String },
  templateName: { type: String },
  status: { type: String, enum: ['pending', 'sent', 'failed', 'suppressed'], required: true },
  errorMessage: { type: String },
  metadata: { type: Schema.Types.Mixed, default: {} }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const NotificationAuditLog = model<INotificationAuditLog>('NotificationAuditLog', NotificationAuditLogSchema);
