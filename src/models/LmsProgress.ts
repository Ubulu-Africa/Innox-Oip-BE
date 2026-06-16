import { Schema, model, Document } from 'mongoose';

export interface ILmsProgress extends Document<string> {
  _id: string; // Postgres UUID string
  userId: string; // References UserProfile
  moduleId: string; // References LmsModule
  status: 'not_started' | 'in_progress' | 'completed';
  score?: number;
  completedAt?: Date;
  createdAt: Date;
}

const LmsProgressSchema = new Schema<ILmsProgress>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  moduleId: { type: String, required: true, ref: 'LmsModule', index: true },
  status: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
  score: { type: Number },
  completedAt: { type: Date }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

LmsProgressSchema.index({ userId: 1, moduleId: 1 }, { unique: true });

export const LmsProgress = model<ILmsProgress>('LmsProgress', LmsProgressSchema);
