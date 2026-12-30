import mongoose, { Schema, type HydratedDocument, type Types } from 'mongoose';
import { isValidCalendarDate } from '@proof/shared';

export interface ILog {
  userId: Types.ObjectId;
  habitId: Types.ObjectId;
  date: string;
  status: 'done' | 'missed' | 'followed' | 'break';
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

export type LogDocument = HydratedDocument<ILog>;

const logSchema = new Schema<ILog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    habitId: {
      type: Schema.Types.ObjectId,
      ref: 'Habit',
      required: true,
    },
    date: {
      type: String,
      required: true,
      validate: {
        validator: (v: string) => isValidCalendarDate(v),
        message: 'Invalid calendar date (expected YYYY-MM-DD)',
      },
    },
    status: {
      type: String,
      enum: ['done', 'missed', 'followed', 'break'],
      required: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
  },
  {
    timestamps: true,
  },
);

logSchema.index({ habitId: 1, date: 1 }, { unique: true });
logSchema.index({ userId: 1, date: 1 });

export const LogModel = mongoose.model<ILog>('Log', logSchema);
