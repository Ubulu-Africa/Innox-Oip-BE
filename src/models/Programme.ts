import { Schema, model, Document } from 'mongoose';

export interface IProgramme extends Document<string> {
  _id: string; // Postgres UUID string
  orgId: string; // References Organization._id
  title: string;
  slug: string;
  product: 'Quest' | 'Propel' | 'quest' | 'propel';
  status: 'draft' | 'active' | 'archived';
  description?: string;
  applicationFormSchema: Record<string, any>;
  evaluationCriteria: Record<string, any>;
  accessConfig: Record<string, any>;
  visibility: 'public' | 'private' | 'restricted';
  isPublished: boolean;
  maxApplications?: number;
  applicationOpenDate?: Date;
  applicationCloseDate?: Date;
  programmeStartDate?: Date;
  programmeEndDate?: Date;
  coverImageUrl?: string;
  themeColor?: string;
  createdBy?: string;
  settings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const ProgrammeSchema = new Schema<IProgramme>({
  _id: { type: String, required: true },
  orgId: { type: String, required: true, ref: 'Organization', index: true },
  title: { type: String, required: true },
  slug: { type: String, required: true, index: true },
  product: { type: String, enum: ['Quest', 'Propel', 'quest', 'propel'], required: true },
  status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft' },
  description: { type: String },
  applicationFormSchema: { type: Schema.Types.Mixed, default: {} },
  evaluationCriteria: { type: Schema.Types.Mixed, default: {} },
  accessConfig: { type: Schema.Types.Mixed, default: {} },
  visibility: { type: String, enum: ['public', 'private', 'restricted'], default: 'public' },
  isPublished: { type: Boolean, default: false },
  maxApplications: { type: Number },
  applicationOpenDate: { type: Date },
  applicationCloseDate: { type: Date },
  programmeStartDate: { type: Date },
  programmeEndDate: { type: Date },
  coverImageUrl: { type: String },
  themeColor: { type: String },
  createdBy: { type: String },
  settings: { type: Schema.Types.Mixed, default: {} }
}, {
  timestamps: true,
  _id: false
});

ProgrammeSchema.index({ orgId: 1, slug: 1 }, { unique: true });

export const Programme = model<IProgramme>('Programme', ProgrammeSchema);
