import { Schema, model, Document } from 'mongoose';

export interface IUserTablePreference extends Document<string> {
  _id: string; // Postgres UUID string
  userId: string; // References UserProfile
  programmeId: string; // References Programme
  tab: string;
  visibleFieldIds: Record<string, any> | any[];
  createdAt: Date;
  updatedAt: Date;
}

const UserTablePreferenceSchema = new Schema<IUserTablePreference>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, ref: 'UserProfile', index: true },
  programmeId: { type: String, required: true, ref: 'Programme', index: true },
  tab: { type: String, required: true },
  visibleFieldIds: { type: Schema.Types.Mixed, default: [] }
}, {
  timestamps: true,
  _id: false
});

UserTablePreferenceSchema.index({ userId: 1, programmeId: 1, tab: 1 }, { unique: true });

export const UserTablePreference = model<IUserTablePreference>('UserTablePreference', UserTablePreferenceSchema);
