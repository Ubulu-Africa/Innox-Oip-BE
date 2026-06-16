import { Schema, model, Document } from 'mongoose';

export interface IProgrammeApproval extends Document<string> {
  _id: string; // Postgres UUID string
  programmeId: string; // References Programme
  requestedBy: string; // References UserProfile (requestor)
  decision: 'pending' | 'approved' | 'rejected' | 'changes_requested' | 'revoked';
  approverId?: string; // References UserProfile (approver)
  approverName?: string;
  approverEmail?: string;
  comments?: string;
  decidedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProgrammeApprovalSchema = new Schema<IProgrammeApproval>({
  _id: { type: String, required: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  requestedBy: { type: String, required: true, ref: 'UserProfile' },
  decision: { type: String, enum: ['pending', 'approved', 'rejected', 'changes_requested', 'revoked'], default: 'pending' },
  approverId: { type: String, ref: 'UserProfile' },
  approverName: { type: String },
  approverEmail: { type: String },
  comments: { type: String },
  decidedAt: { type: Date }
}, {
  timestamps: true,
  _id: false
});

export const ProgrammeApproval = model<IProgrammeApproval>('ProgrammeApproval', ProgrammeApprovalSchema);
