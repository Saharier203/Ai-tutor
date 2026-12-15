import { Schema, model, models } from 'mongoose';

export interface AuditLogDocument {
  _id: unknown;
  actor: string;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  previousValue?: unknown;
  newValue?: unknown;
  createdAt: Date;
  updatedAt: Date;
}

const auditLogSchema = new Schema<AuditLogDocument>(
  {
    actor: { type: String, required: true, index: true },
    actorEmail: { type: String, trim: true, lowercase: true },
    action: { type: String, required: true, trim: true, maxlength: 120 },
    targetType: { type: String, required: true, trim: true, maxlength: 80 },
    targetId: { type: String, trim: true, maxlength: 64 },
    previousValue: { type: Schema.Types.Mixed },
    newValue: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog = models.AuditLog ?? model<AuditLogDocument>('AuditLog', auditLogSchema);
