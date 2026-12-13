import { Schema, model, models } from 'mongoose';
import { ROLES, Role } from '../../shared/types';

export interface UserDocument {
  _id: unknown;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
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
  },
  { timestamps: true }
);

export const User = models.User ?? model<UserDocument>('User', userSchema);
