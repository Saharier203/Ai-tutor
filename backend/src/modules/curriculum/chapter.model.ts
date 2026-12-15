import { Schema, model, models } from 'mongoose';
import { NAME_COLLATION } from './name-collation';

export interface ChapterDocument {
  _id: unknown;
  subject: unknown;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  chapterNumber?: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const chapterSchema = new Schema<ChapterDocument>(
  {
    subject: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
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
    chapterNumber: { type: Number, min: 0 },
    description: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

chapterSchema.index({ subject: 1, name: 1 }, { unique: true, collation: NAME_COLLATION });

export const Chapter = models.Chapter ?? model<ChapterDocument>('Chapter', chapterSchema);
