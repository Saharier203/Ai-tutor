import { Schema, model, models } from 'mongoose';
import { ROLES, Role } from '../../shared/types';

export interface UserDocument {
  _id: unknown;
  name?: string;
  email: string;
  passwordHash: string;
  role: Role;
  class?: unknown | null;
  curriculumVersion?: unknown | null;
  goalIds: string[];
  dailyMinutes?: number | null;
  examName?: string | null;
  examYear?: number | null;
  examDate?: Date | null;
  targetGpa?: string | null;
  onboardingCompleted: boolean;
  onboardingCompletedAt?: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ROLES,
      required: true,
      default: 'student',
    },
    class: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
      default: null,
    },
    curriculumVersion: {
      type: Schema.Types.ObjectId,
      ref: 'CurriculumVersion',
      default: null,
    },
    goalIds: {
      type: [String],
      default: [],
    },
    dailyMinutes: {
      type: Number,
      min: 15,
      max: 1440,
      default: null,
    },
    examName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },
    examYear: {
      type: Number,
      min: 2000,
      max: 2100,
      default: null,
    },
    examDate: {
      type: Date,
      default: null,
    },
    targetGpa: {
      type: String,
      enum: ['5.00', '4.50', '4.00', '3.50', 'best'],
      default: null,
    },
    onboardingCompleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    onboardingCompletedAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { timestamps: true }
);

export const User = models.User ?? model<UserDocument>('User', userSchema);
