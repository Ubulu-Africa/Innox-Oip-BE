import { Schema, model, Document } from 'mongoose';

export interface IApplicationDocument {
  _id: string; // Postgres UUID string for document
  documentType?: string;
  fileName: string;
  fileSize?: number;
  fileType: string;
  storagePath: string; // AWS S3 folder location
  uploadedAt?: Date;
}

export interface IApplication extends Document<string> {
  _id: string; // Postgres UUID string for application
  programmeId: string; // References Programme._id
  applicantId: string; // References UserProfile._id
  status: 'draft' | 'submitted' | 'screening' | 'evaluating' | 'accepted' | 'selected' | 'rejected';
  formResponses: Record<string, any>;
  aiSummary?: string;
  aiCompletenessScore?: number;
  aiCategory?: string[];
  city?: string;
  country?: string;
  state?: string;
  sector?: string;
  source?: string;
  teamName?: string;
  teamSize?: number;
  submittedAt?: Date;
  importMetadata?: Record<string, any>;
  documents: IApplicationDocument[];
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationDocumentSchema = new Schema<IApplicationDocument>({
  _id: { type: String, required: true },
  documentType: { type: String },
  fileName: { type: String, required: true },
  fileSize: { type: Number },
  fileType: { type: String, required: true },
  storagePath: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
}, { _id: false });

const ApplicationSchema = new Schema<IApplication>({
  _id: { type: String, required: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  applicantId: { type: String, required: true, ref: 'UserProfile', index: true },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'screening', 'evaluating', 'accepted', 'selected', 'rejected'],
    default: 'draft'
  },
  formResponses: { type: Schema.Types.Mixed, default: {} },
  aiSummary: { type: String },
  aiCompletenessScore: { type: Number },
  aiCategory: [{ type: String }],
  city: { type: String },
  country: { type: String },
  state: { type: String },
  sector: { type: String },
  source: { type: String },
  teamName: { type: String },
  teamSize: { type: Number },
  submittedAt: { type: Date },
  importMetadata: { type: Schema.Types.Mixed, default: {} },
  documents: [ApplicationDocumentSchema]
}, {
  timestamps: true,
  _id: false
});

export const Application = model<IApplication>('Application', ApplicationSchema);
