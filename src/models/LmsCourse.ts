import { Schema, model, Document } from 'mongoose';

export interface ILmsCourse extends Document<string> {
  _id: string; // Postgres UUID string
  programmeId: string; // References Programme
  title: string;
  description?: string;
  assignmentMode: 'all' | 'assigned';
  isPublished: boolean;
  sortOrder?: number;
  createdAt: Date;
}

const LmsCourseSchema = new Schema<ILmsCourse>({
  _id: { type: String, required: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  title: { type: String, required: true },
  description: { type: String },
  assignmentMode: { type: String, enum: ['all', 'assigned'], default: 'all' },
  isPublished: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const LmsCourse = model<ILmsCourse>('LmsCourse', LmsCourseSchema);
