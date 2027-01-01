import mongoose, { Schema, type HydratedDocument, type Types } from 'mongoose';
import { isValidCalendarDate } from '@proof/shared';

export interface IHabit {
  userId: Types.ObjectId;
  name: string;
  nameKey: string;
  description: string;
  type: 'habit' | 'rule';
  goalId: Types.ObjectId | null;
  startDate: string;
  archivedAt: Date | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export type HabitDocument = HydratedDocument<IHabit>;

const habitSchema = new Schema<IHabit>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 60,
    },
    nameKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    type: {
      type: String,
      enum: ['habit', 'rule'],
      default: 'habit',
      required: true,
    },
    goalId: {
      type: Schema.Types.ObjectId,
      ref: 'Goal',
      default: null,
    },
    startDate: {
      type: String,
      required: true,
      validate: {
        validator: (v: string) => isValidCalendarDate(v),
        message: 'Invalid calendar date for startDate',
      },
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

habitSchema.pre('validate', function () {
  if (this.name) {
    this.nameKey = this.name.trim().toLowerCase();
  }
});

habitSchema.index({ userId: 1, nameKey: 1 }, { unique: true });

export const HabitModel = mongoose.model<IHabit>('Habit', habitSchema);
