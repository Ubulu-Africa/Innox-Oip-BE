import { Schema, model, Document } from 'mongoose';

export interface IProgrammeTeam extends Document<string> {
  _id: string; // Postgres UUID string
  programmeId: string; // References Programme
  userId: string; // References UserProfile
  role: 'screener' | 'evaluator' | 'programme_manager' | 'viewer' | 'mentor' | 'client_admin' | 'programme_viewer';
  status: 'active' | 'accepted' | 'pending' | 'suspended';
  assignedAt?: Date;
  briefingAcknowledged?: boolean;
  invitedBy?: string;
}

const ProgrammeTeamSchema = new Schema<IProgrammeTeam>({
  _id: { type: String, required: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  role: { type: String, enum: ['screener', 'evaluator', 'programme_manager', 'viewer', 'mentor', 'client_admin', 'programme_viewer'], required: true },
  status: { type: String, enum: ['active', 'accepted', 'pending', 'suspended'], default: 'pending' },
  assignedAt: { type: Date, default: Date.now },
  briefingAcknowledged: { type: Boolean, default: false },
  invitedBy: { type: String }
}, {
  timestamps: true,
  _id: false
});

ProgrammeTeamSchema.index({ programmeId: 1, userId: 1 }, { unique: true });

export const ProgrammeTeam = model<IProgrammeTeam>('ProgrammeTeam', ProgrammeTeamSchema);
