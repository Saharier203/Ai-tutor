import { Schema, model, models } from 'mongoose';
import { NAME_COLLATION } from './name-collation';

export interface TopicDocument {
  _id: unknown;
  chapter: unknown;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const topicSchema = new Schema<TopicDocument>(
  {
    chapter: {
      type: Schema.Types.ObjectId,
      ref: 'Chapter',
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
  },
  { timestamps: true }
);

topicSchema.index({ chapter: 1, name: 1 }, { unique: true, collation: NAME_COLLATION });

export const Topic = models.Topic ?? model<TopicDocument>('Topic', topicSchema);
