import mongoose, { Schema, type HydratedDocument, type Types } from 'mongoose';

export interface IGoal {
  userId: Types.ObjectId;
  title: string;
  description: string;
  targetDate: string;
  status: 'active' | 'achieved';
  createdAt: Date;
  updatedAt: Date;
}

export type GoalDocument = HydratedDocument<IGoal>;

const goalSchema = new Schema<IGoal>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 300,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    targetDate: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'achieved'],
      default: 'active',
      required: true,
    },
  },
  { timestamps: true },
);

export const GoalModel = mongoose.model<IGoal>('Goal', goalSchema);
