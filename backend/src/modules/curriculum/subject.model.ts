import { Schema, model, models } from 'mongoose';
import { NAME_COLLATION } from './name-collation';

export interface SubjectDocument {
  _id: unknown;
  curriculumVersion: unknown;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  description?: string;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema = new Schema<SubjectDocument>(
  {
    curriculumVersion: {
      type: Schema.Types.ObjectId,
      ref: 'CurriculumVersion',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    nameBn: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    order: {
      type: Number,
      required: true,
      min: 0,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    description: { type: String, trim: true, maxlength: 1000 },
    icon: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

subjectSchema.index(
  { curriculumVersion: 1, name: 1 },
  { unique: true, collation: NAME_COLLATION }
);

export const Subject = models.Subject ?? model<SubjectDocument>('Subject', subjectSchema);
