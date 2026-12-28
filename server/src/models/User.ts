import mongoose, { Schema, type HydratedDocument } from 'mongoose';
import { isValidTimezone } from '@proof/shared';

export interface IUser {
  email: string;
  passwordHash: string;
  name: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 60,
    },
    timezone: {
      type: String,
      required: true,
      default: 'Asia/Kolkata',
      validate: {
        validator: (v: string) => isValidTimezone(v),
        message: 'Invalid IANA timezone',
      },
    },
  },
  {
    timestamps: true,
  },
);

userSchema.index({ email: 1 }, { unique: true });

export const UserModel = mongoose.model<IUser>('User', userSchema);
