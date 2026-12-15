import { Schema, model, models } from 'mongoose';
import { NAME_COLLATION } from './name-collation';

export interface ClassDocument {
  _id: unknown;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const classSchema = new Schema<ClassDocument>(
  {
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
  },
  { timestamps: true }
);

// Phase 3.1.2: unique + case-insensitive (was field-level `unique: true`,
// which cannot carry collation — same index name `name_1`, new options).
classSchema.index({ name: 1 }, { unique: true, collation: NAME_COLLATION });

export const Class = models.Class ?? model<ClassDocument>('Class', classSchema);
