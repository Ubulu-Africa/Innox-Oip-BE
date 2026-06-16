import { Schema, model, Document } from 'mongoose';

export interface IScreeningScore extends Document<string> {
  _id: string; // Postgres UUID string
  screenerId: string; // References UserProfile
  applicationId: string; // References Application
  programmeId: string; // References Programme
  score?: number;
  decision?: string; // e.g. pass, fail, evaluate
  criteriaScores?: Record<string, any>;
  notes?: string;
  isAiGenerated?: boolean;
  aiConfidence?: number;
  aiExplanation?: string;
  authorRole: string; // e.g. screener, system
  scoredAt?: Date;
}

const ScreeningScoreSchema = new Schema<IScreeningScore>({
  _id: { type: String, required: true },
  screenerId: { type: String, required: true, ref: 'UserProfile', index: true },
  applicationId: { type: String, required: true, ref: 'Application', index: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  score: { type: Number },
  decision: { type: String },
  criteriaScores: { type: Schema.Types.Mixed, default: {} },
  notes: { type: String },
  isAiGenerated: { type: Boolean, default: false },
  aiConfidence: { type: Number },
  aiExplanation: { type: String },
  authorRole: { type: String, required: true },
  scoredAt: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'scoredAt', updatedAt: false },
  _id: false
});

ScreeningScoreSchema.index({ screenerId: 1, applicationId: 1 }, { unique: true });

export const ScreeningScore = model<IScreeningScore>('ScreeningScore', ScreeningScoreSchema);
