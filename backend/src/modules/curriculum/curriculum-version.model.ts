import { Schema, model, models } from 'mongoose';
import { NAME_COLLATION } from './name-collation';

export interface CurriculumVersionDocument {
  _id: unknown;
  class: unknown;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  year?: number;
  language?: 'bn' | 'en';
  createdAt: Date;
  updatedAt: Date;
}

const curriculumVersionSchema = new Schema<CurriculumVersionDocument>(
  {
    class: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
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
    year: { type: Number, min: 2000, max: 2100 },
    language: { type: String, enum: ['bn', 'en'] },
  },
  { timestamps: true }
);

curriculumVersionSchema.index(
  { class: 1, name: 1 },
  { unique: true, collation: NAME_COLLATION }
);

export const CurriculumVersion =
  models.CurriculumVersion ?? model<CurriculumVersionDocument>('CurriculumVersion', curriculumVersionSchema);
