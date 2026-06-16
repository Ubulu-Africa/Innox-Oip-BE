import { Schema, model, Document } from 'mongoose';

export interface IEvaluationScore extends Document<string> {
  _id: string; // Postgres UUID string
  evaluatorId: string; // References UserProfile
  applicationId: string; // References Application
  programmeId: string; // References Programme
  totalScore?: number;
  criteriaScores?: Record<string, any>;
  recommendation?: string; // e.g. recommend, look_again, reject
  strengths?: string;
  weaknesses?: string;
  notes?: string;
  scoredAt?: Date;
}

const EvaluationScoreSchema = new Schema<IEvaluationScore>({
  _id: { type: String, required: true },
  evaluatorId: { type: String, required: true, ref: 'UserProfile', index: true },
  applicationId: { type: String, required: true, ref: 'Application', index: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  totalScore: { type: Number },
  criteriaScores: { type: Schema.Types.Mixed, default: {} },
  recommendation: { type: String },
  strengths: { type: String },
  weaknesses: { type: String },
  notes: { type: String },
  scoredAt: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'scoredAt', updatedAt: false },
  _id: false
});

EvaluationScoreSchema.index({ evaluatorId: 1, applicationId: 1 }, { unique: true });

export const EvaluationScore = model<IEvaluationScore>('EvaluationScore', EvaluationScoreSchema);
