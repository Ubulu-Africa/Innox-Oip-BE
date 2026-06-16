import { Schema, model, Document } from 'mongoose';

export interface ILmsCourseAssignment extends Document<string> {
  _id: string; // Postgres UUID string
  courseId: string; // References LmsCourse
  userId: string; // References UserProfile
  assignedBy?: string; // References UserProfile
  createdAt: Date;
}

const LmsCourseAssignmentSchema = new Schema<ILmsCourseAssignment>({
  _id: { type: String, required: true },
  courseId: { type: String, required: true, ref: 'LmsCourse', index: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  assignedBy: { type: String, ref: 'UserProfile' }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

LmsCourseAssignmentSchema.index({ courseId: 1, userId: 1 }, { unique: true });

export const LmsCourseAssignment = model<ILmsCourseAssignment>('LmsCourseAssignment', LmsCourseAssignmentSchema);
