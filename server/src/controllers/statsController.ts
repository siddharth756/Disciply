import mongoose from 'mongoose';
import type { NextFunction, Request, Response } from 'express';
import { getTodayInTimezone, StatsRangeSchema } from '@proof/shared';
import { HabitModel } from '../models/Habit.js';
import { LogModel } from '../models/Log.js';
import { UserModel } from '../models/User.js';
import { toHabitDto } from '../services/habitService.js';
import { toLogDto } from '../services/logService.js';
import { computeHabitDetailStats, computeOverviewStats } from '../stats/statsEngine.js';
import { AppError } from '../utils/errors.js';

function getClock(req: Request): Date {
  const provider = req.app.locals.nowProvider as (() => Date) | undefined;
  return provider ? provider() : new Date();
}

export async function overviewStatsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');

    const rangeRaw = typeof req.query.range === 'string' ? req.query.range : '30';
    const rangeParsed = StatsRangeSchema.safeParse(rangeRaw);
    if (!rangeParsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'range must be 7, 30, 90, or all');
    }

    const [user, habitDocs, logDocs] = await Promise.all([
      UserModel.findById(req.userId),
      HabitModel.find({ userId: req.userId }).sort({ order: 1, createdAt: 1 }),
      LogModel.find({ userId: req.userId }),
    ]);

    if (!user) throw new AppError(401, 'UNAUTHORIZED', 'User not found');

    const typeFilter =
      req.query.type === 'habit' || req.query.type === 'rule' ? req.query.type : undefined;

    const today = getTodayInTimezone(user.timezone, getClock(req));
    const allHabits = habitDocs.map(toHabitDto);
    const filteredHabits =
      typeFilter === 'rule'
        ? allHabits.filter((h) => h.type === 'rule')
        : allHabits.filter((h) => h.type !== 'rule');
    const stats = computeOverviewStats(
      filteredHabits,
      logDocs.map(toLogDto),
      today,
      rangeParsed.data,
    );

    res.json(stats);
  } catch (err) {
    next(err);
  }
}

export async function habitDetailStatsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const id = req.params.id;
    if (!id || typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError(404, 'NOT_FOUND', 'Habit not found');
    }

    const [user, habitDoc, logDocs] = await Promise.all([
      UserModel.findById(req.userId),
      HabitModel.findOne({ _id: id, userId: req.userId }),
      LogModel.find({ userId: req.userId, habitId: id }).sort({ date: -1 }),
    ]);

    if (!user) throw new AppError(401, 'UNAUTHORIZED', 'User not found');
    if (!habitDoc) throw new AppError(404, 'NOT_FOUND', 'Habit not found');

    const today = getTodayInTimezone(user.timezone, getClock(req));
    const stats = computeHabitDetailStats(
      toHabitDto(habitDoc),
      logDocs.map(toLogDto),
      today,
    );

    res.json(stats);
  } catch (err) {
    next(err);
  }
}
