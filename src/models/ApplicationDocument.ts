import { Schema, model, Document } from 'mongoose';

export interface IApplicationDocument extends Document<string> {
  _id: string; // Postgres UUID string
  applicationId: string; // References Application._id
  documentType?: string;
  fileName: string;
  fileSize?: number;
  fileType: string;
  storagePath: string; // AWS S3 bucket folder location
  uploadedAt: Date;
}

const ApplicationDocumentSchema = new Schema<IApplicationDocument>({
  _id: { type: String, required: true },
  applicationId: { type: String, required: true, ref: 'Application', index: true },
  documentType: { type: String },
  fileName: { type: String, required: true },
  fileSize: { type: Number },
  fileType: { type: String, required: true },
  storagePath: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'uploadedAt', updatedAt: false },
  _id: false
});

export const ApplicationDocument = model<IApplicationDocument>('ApplicationDocument', ApplicationDocumentSchema);
