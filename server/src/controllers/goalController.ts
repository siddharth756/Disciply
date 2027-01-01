import type { NextFunction, Request, Response } from 'express';
import { GoalCreateSchema, GoalUpdateSchema } from '@proof/shared';
import { createGoal, deleteGoal, listGoals, updateGoal } from '../services/goalService.js';
import { AppError } from '../utils/errors.js';

export async function listGoalsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const goals = await listGoals(req.userId);
    res.json({ goals });
  } catch (err) {
    next(err);
  }
}

export async function createGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const parsed = GoalCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid goal input', parsed.error.flatten());
    }
    const goal = await createGoal(req.userId, parsed.data);
    res.status(201).json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function updateGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const id = req.params.id;
    if (!id || typeof id !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'Goal id is required');
    }
    const parsed = GoalUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid goal update', parsed.error.flatten());
    }
    const goal = await updateGoal(req.userId, id, parsed.data);
    res.json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function deleteGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const id = req.params.id;
    if (!id || typeof id !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'Goal id is required');
    }
    await deleteGoal(req.userId, id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
