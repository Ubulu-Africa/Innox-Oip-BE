import { Schema, model, Document } from 'mongoose';

export interface ILmsSubmission extends Document<string> {
  _id: string; // Postgres UUID string
  userId: string; // References UserProfile
  moduleId: string; // References LmsModule
  content?: Record<string, any>;
  fileUrl?: string;
  grade?: number;
  feedback?: string;
  gradedBy?: string; // References UserProfile
  gradedAt?: Date;
  submittedAt?: Date;
  version?: number;
  deletedAt?: Date;
}

const LmsSubmissionSchema = new Schema<ILmsSubmission>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  moduleId: { type: String, required: true, ref: 'LmsModule', index: true },
  content: { type: Schema.Types.Mixed },
  fileUrl: { type: String },
  grade: { type: Number },
  feedback: { type: String },
  gradedBy: { type: String, ref: 'UserProfile' },
  gradedAt: { type: Date },
  submittedAt: { type: Date, default: Date.now },
  version: { type: Number, default: 1 },
  deletedAt: { type: Date }
}, {
  timestamps: { createdAt: 'submittedAt', updatedAt: false },
  _id: false
});

export const LmsSubmission = model<ILmsSubmission>('LmsSubmission', LmsSubmissionSchema);
