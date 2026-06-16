import { Schema, model, Document } from 'mongoose';

export interface ILmsModule extends Document<string> {
  _id: string; // Postgres UUID string
  courseId: string; // References LmsCourse
  title: string;
  description?: string;
  contentType: 'rich_text' | 'quiz' | 'assignment' | 'video' | 'file_upload';
  content?: Record<string, any>;
  durationMinutes?: number;
  isPublished: boolean;
  sortOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}

const LmsModuleSchema = new Schema<ILmsModule>({
  _id: { type: String, required: true },
  courseId: { type: String, required: true, ref: 'LmsCourse', index: true },
  title: { type: String, required: true },
  description: { type: String },
  contentType: {
    type: String,
    enum: ['rich_text', 'quiz', 'assignment', 'video', 'file_upload'],
    required: true
  },
  content: { type: Schema.Types.Mixed, default: {} },
  durationMinutes: { type: Number },
  isPublished: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 }
}, {
  timestamps: true,
  _id: false
});

export const LmsModule = model<ILmsModule>('LmsModule', LmsModuleSchema);
