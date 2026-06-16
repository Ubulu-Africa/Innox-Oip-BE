import { Schema, model, Document } from 'mongoose';

export interface IActivityLog extends Document<string> {
  _id: string; // Postgres UUID string
  orgId?: string; // References Organization
  programmeId?: string; // References Programme
  userId?: string; // References UserProfile
  action: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>({
  _id: { type: String, required: true },
  orgId: { type: String, ref: 'Organization', index: true },
  programmeId: { type: String, ref: 'Programme', index: true },
  userId: { type: String, ref: 'UserProfile', index: true },
  action: { type: String, required: true, index: true },
  entityType: { type: String },
  entityId: { type: String },
  metadata: { type: Schema.Types.Mixed, default: {} }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  _id: false
});

export const ActivityLog = model<IActivityLog>('ActivityLog', ActivityLogSchema);
