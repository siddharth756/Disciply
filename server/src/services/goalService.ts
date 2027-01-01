import mongoose from 'mongoose';
import type { GoalCreateInput, GoalDto, GoalUpdateInput } from '@proof/shared';
import { GoalModel, type GoalDocument } from '../models/Goal.js';
import { HabitModel } from '../models/Habit.js';
import { AppError } from '../utils/errors.js';

export function toGoalDto(doc: GoalDocument): GoalDto {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description ?? '',
    targetDate: doc.targetDate ?? '',
    status: doc.status ?? 'active',
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function listGoals(userId: string): Promise<GoalDto[]> {
  const docs = await GoalModel.find({ userId }).sort({ status: 1, createdAt: 1 });
  return docs.map(toGoalDto);
}

export async function createGoal(userId: string, input: GoalCreateInput): Promise<GoalDto> {
  const doc = await GoalModel.create({
    userId,
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    targetDate: input.targetDate?.trim() ?? '',
    status: 'active',
  });
  return toGoalDto(doc);
}

export async function updateGoal(
  userId: string,
  goalId: string,
  input: GoalUpdateInput,
): Promise<GoalDto> {
  if (!mongoose.Types.ObjectId.isValid(goalId)) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  const goal = await GoalModel.findOne({ _id: goalId, userId });
  if (!goal) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  if (input.title !== undefined) goal.title = input.title.trim();
  if (input.description !== undefined) goal.description = input.description.trim();
  if (input.targetDate !== undefined) goal.targetDate = input.targetDate.trim();
  if (input.status !== undefined) goal.status = input.status;
  await goal.save();
  return toGoalDto(goal);
}

export async function deleteGoal(userId: string, goalId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(goalId)) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  const goal = await GoalModel.findOneAndDelete({ _id: goalId, userId });
  if (!goal) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  // Unlink any habits that were assigned to this goal
  await HabitModel.updateMany({ userId, goalId: goal._id }, { $set: { goalId: null } });
}
