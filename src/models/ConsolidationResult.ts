import { Schema, model, Document } from 'mongoose';

export interface IConsolidationResult extends Document<string> {
  _id: string; // Postgres UUID string
  applicationId: string; // References Application
  programmeId: string; // References Programme
  screeningAvg?: number;
  evaluationAvg?: number;
  compositeScore?: number;
  finalDecision?: string; // e.g. select, reject, waitlist
  decisionReason?: string;
  isManualOverride?: boolean;
  overrideReason?: string;
  decidedAt?: Date;
  decidedBy?: string; // References UserProfile
  diversityTags?: Record<string, any> | string[];
  createdAt: Date;
  updatedAt: Date;
}

const ConsolidationResultSchema = new Schema<IConsolidationResult>({
  _id: { type: String, required: true },
  applicationId: { type: String, required: true, ref: 'Application', unique: true, index: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  screeningAvg: { type: Number },
  evaluationAvg: { type: Number },
  compositeScore: { type: Number },
  finalDecision: { type: String },
  decisionReason: { type: String },
  isManualOverride: { type: Boolean, default: false },
  overrideReason: { type: String },
  decidedAt: { type: Date },
  decidedBy: { type: String, ref: 'UserProfile' },
  diversityTags: { type: Schema.Types.Mixed, default: [] }
}, {
  timestamps: true,
  _id: false
});

export const ConsolidationResult = model<IConsolidationResult>('ConsolidationResult', ConsolidationResultSchema);
