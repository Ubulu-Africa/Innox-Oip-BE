import { Schema, model, Document } from 'mongoose';

export interface INotification extends Document<string> {
  _id: string; // Postgres UUID string
  userId: string; // References UserProfile
  title: string;
  message: string;
  link?: string;
  type?: string; // e.g. lms, mentorship, application
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: { type: String },
  type: { type: String, default: 'general' },
  isRead: { type: Boolean, default: false }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const Notification = model<INotification>('Notification', NotificationSchema);
