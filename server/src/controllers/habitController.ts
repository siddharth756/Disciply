import type { NextFunction, Request, Response } from 'express';
import { HabitCreateSchema, HabitUpdateSchema } from '@proof/shared';
import {
  createHabit,
  deleteHabit,
  listHabits,
  updateHabit,
} from '../services/habitService.js';
import { AppError } from '../utils/errors.js';

export async function listHabitsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const habits = await listHabits(req.userId);
    res.json({ habits });
  } catch (err) {
    next(err);
  }
}

function getClock(req: Request): Date {
  const provider = req.app.locals.nowProvider as (() => Date) | undefined;
  return provider ? provider() : new Date();
}

export async function createHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const parsed = HabitCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid habit input', parsed.error.flatten());
    }
    const habit = await createHabit(req.userId, parsed.data, getClock(req));
    res.status(201).json({ habit });
  } catch (err) {
    next(err);
  }
}

export async function updateHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const id = req.params.id;
    if (!id || typeof id !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'Habit id is required');
    }
    const parsed = HabitUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid habit update', parsed.error.flatten());
    }
    const habit = await updateHabit(req.userId, id, parsed.data);
    res.json({ habit });
  } catch (err) {
    next(err);
  }
}

export async function deleteHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const id = req.params.id;
    if (!id || typeof id !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'Habit id is required');
    }
    const confirm = req.query.confirm === 'true';
    await deleteHabit(req.userId, id, confirm);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
