import type { NextFunction, Request, Response } from 'express';
import { CalendarDateSchema, LogQuerySchema, LogUpsertSchema } from '@proof/shared';
import { deleteLog, exportLogsCsv, queryLogs, upsertLog } from '../services/logService.js';
import { AppError } from '../utils/errors.js';

function getClock(req: Request): Date {
  const provider = req.app.locals.nowProvider as (() => Date) | undefined;
  return provider ? provider() : new Date();
}

export async function upsertLogHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const habitId = req.params.id;
    const dateRaw = req.params.date;
    if (!habitId || typeof habitId !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'Habit id is required');
    }
    const dateParsed = CalendarDateSchema.safeParse(dateRaw);
    if (!dateParsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid calendar date');
    }
    const bodyParsed = LogUpsertSchema.safeParse(req.body);
    if (!bodyParsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid log input', bodyParsed.error.flatten());
    }

    const log = await upsertLog(
      req.userId,
      habitId,
      dateParsed.data,
      bodyParsed.data,
      getClock(req),
    );
    res.json({ log });
  } catch (err) {
    next(err);
  }
}

export async function deleteLogHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const habitId = req.params.id;
    const dateRaw = req.params.date;
    if (!habitId || typeof habitId !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'Habit id is required');
    }
    const dateParsed = CalendarDateSchema.safeParse(dateRaw);
    if (!dateParsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid calendar date');
    }

    await deleteLog(req.userId, habitId, dateParsed.data, getClock(req));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function queryLogsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const parsed = LogQuerySchema.safeParse({
      from: req.query.from,
      to: req.query.to,
    });
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Valid from and to dates are required');
    }

    const logs = await queryLogs(req.userId, parsed.data.from, parsed.data.to);
    res.json({ logs });
  } catch (err) {
    next(err);
  }
}

export async function exportCsvHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    const csv = await exportLogsCsv(req.userId);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="proof-export.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}
