import mongoose from 'mongoose';
import {
  getTodayInTimezone,
  type HabitCreateInput,
  type HabitDto,
  type HabitUpdateInput,
} from '@proof/shared';
import { HabitModel, type HabitDocument } from '../models/Habit.js';
import { LogModel } from '../models/Log.js';
import { UserModel } from '../models/User.js';
import { AppError, isMongoDuplicateError } from '../utils/errors.js';

export function toHabitDto(doc: HabitDocument): HabitDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description ?? '',
    type: doc.type ?? 'habit',
    goalId: doc.goalId ? doc.goalId.toString() : null,
    startDate: doc.startDate,
    archivedAt: doc.archivedAt ? doc.archivedAt.toISOString() : null,
    order: doc.order,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function listHabits(userId: string): Promise<HabitDto[]> {
  const docs = await HabitModel.find({ userId, type: { $ne: 'rule' } }).sort({ order: 1, createdAt: 1 });
  return docs.map(toHabitDto);
}

export async function createHabit(
  userId: string,
  input: HabitCreateInput,
  now: Date = new Date(),
): Promise<HabitDto> {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User not found');
  }

  const startDate = getTodayInTimezone(user.timezone, now);
  const count = await HabitModel.countDocuments({ userId });

  try {
    const doc = await HabitModel.create({
      userId,
      name: input.name.trim(),
      nameKey: input.name.trim().toLowerCase(),
      description: input.description?.trim() ?? '',
      type: input.type ?? 'habit',
      goalId:
        input.goalId && mongoose.Types.ObjectId.isValid(input.goalId)
          ? new mongoose.Types.ObjectId(input.goalId)
          : null,
      startDate,
      order: count,
    });
    return toHabitDto(doc);
  } catch (err) {
    if (isMongoDuplicateError(err)) {
      throw new AppError(409, 'DUPLICATE_HABIT', 'A habit with this name already exists');
    }
    throw err;
  }
}

export async function updateHabit(
  userId: string,
  habitId: string,
  input: HabitUpdateInput,
): Promise<HabitDto> {
  if (!mongoose.Types.ObjectId.isValid(habitId)) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }

  const habit = await HabitModel.findOne({ _id: habitId, userId });
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }

  if (input.name !== undefined) {
    habit.name = input.name.trim();
    habit.nameKey = input.name.trim().toLowerCase();
  }
  if (input.description !== undefined) {
    habit.description = input.description.trim();
  }
  if (input.goalId !== undefined) {
    habit.goalId =
      input.goalId && mongoose.Types.ObjectId.isValid(input.goalId)
        ? new mongoose.Types.ObjectId(input.goalId)
        : null;
  }
  if (input.order !== undefined) {
    habit.order = input.order;
  }
  if (input.archived !== undefined) {
    habit.archivedAt = input.archived ? new Date() : null;
  }

  try {
    await habit.save();
    return toHabitDto(habit);
  } catch (err) {
    if (isMongoDuplicateError(err)) {
      throw new AppError(409, 'DUPLICATE_HABIT', 'A habit with this name already exists');
    }
    throw err;
  }
}

export async function deleteHabit(
  userId: string,
  habitId: string,
  confirm: boolean,
): Promise<void> {
  if (!confirm) {
    throw new AppError(
      400,
      'CONFIRMATION_REQUIRED',
      'Explicit confirm=true is required to delete a habit',
    );
  }

  if (!mongoose.Types.ObjectId.isValid(habitId)) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }

  const habit = await HabitModel.findOne({ _id: habitId, userId });
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }

  await Promise.all([
    LogModel.deleteMany({ userId, habitId: habit._id }),
    HabitModel.deleteOne({ _id: habit._id, userId }),
  ]);
}
