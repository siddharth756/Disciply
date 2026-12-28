import mongoose from 'mongoose';
import {
  diffDays,
  getTodayInTimezone,
  type LogDto,
  type LogUpsertInput,
} from '@proof/shared';
import { HabitModel } from '../models/Habit.js';
import { LogModel, type LogDocument } from '../models/Log.js';
import { UserModel } from '../models/User.js';
import { AppError } from '../utils/errors.js';

export function toLogDto(doc: LogDocument): LogDto {
  return {
    id: doc._id.toString(),
    habitId: doc.habitId.toString(),
    date: doc.date,
    status: doc.status,
    note: doc.note,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

async function validateEditableLogDate(
  userId: string,
  habitId: string,
  date: string,
  now: Date,
): Promise<mongoose.Types.ObjectId> {
  if (!mongoose.Types.ObjectId.isValid(habitId)) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }

  const [user, habit] = await Promise.all([
    UserModel.findById(userId),
    HabitModel.findOne({ _id: habitId, userId }),
  ]);

  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User not found');
  }
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }

  const today = getTodayInTimezone(user.timezone, now);
  if (date > today) {
    throw new AppError(400, 'FUTURE_DATE', 'Cannot mark a future date');
  }
  if (date < habit.startDate) {
    throw new AppError(
      400,
      'BEFORE_START_DATE',
      'Cannot mark a date before the habit start date',
    );
  }
  if (diffDays(date, today) > 2) {
    throw new AppError(
      400,
      'EDIT_WINDOW_CLOSED',
      'Editing window is limited to today and the previous 2 days',
    );
  }

  return habit._id;
}

export async function upsertLog(
  userId: string,
  habitId: string,
  date: string,
  input: LogUpsertInput,
  now: Date = new Date(),
): Promise<LogDto> {
  const validHabitId = await validateEditableLogDate(userId, habitId, date, now);

  const doc = await LogModel.findOneAndUpdate(
    { habitId: validHabitId, date },
    {
      $set: {
        userId,
        habitId: validHabitId,
        date,
        status: input.status,
        note: input.note.trim(),
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );

  return toLogDto(doc);
}

export async function deleteLog(
  userId: string,
  habitId: string,
  date: string,
  now: Date = new Date(),
): Promise<void> {
  const validHabitId = await validateEditableLogDate(userId, habitId, date, now);
  await LogModel.deleteOne({ userId, habitId: validHabitId, date });
}

export async function queryLogs(userId: string, from: string, to: string): Promise<LogDto[]> {
  if (from > to) {
    throw new AppError(400, 'INVALID_RANGE', '`from` date must be on or before `to` date');
  }
  if (diffDays(from, to) >= 400) {
    throw new AppError(400, 'RANGE_TOO_LARGE', 'Date range cannot exceed 400 days');
  }

  const docs = await LogModel.find({
    userId,
    date: { $gte: from, $lte: to },
  }).sort({ date: 1 });

  return docs.map(toLogDto);
}

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: string): string {
  const safe = FORMULA_PREFIX_RE.test(value) ? `'${value}` : value;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function exportLogsCsv(userId: string): Promise<string> {
  const [habits, logs] = await Promise.all([
    HabitModel.find({ userId }).sort({ order: 1, createdAt: 1 }),
    LogModel.find({ userId }).sort({ date: 1 }),
  ]);

  const habitNameById = new Map(habits.map((h) => [h._id.toString(), h.name]));
  const header = ['date', 'habit', 'status', 'note'].join(',');
  const rows = logs.map((log) => {
    const habitName = habitNameById.get(log.habitId.toString()) ?? 'Unknown';
    return [
      escapeCsvCell(log.date),
      escapeCsvCell(habitName),
      escapeCsvCell(log.status),
      escapeCsvCell(log.note),
    ].join(',');
  });

  return [header, ...rows].join('\n');
}
