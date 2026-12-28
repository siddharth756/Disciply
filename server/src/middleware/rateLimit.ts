import type { NextFunction, Request, Response } from 'express';
import { RateLimitModel } from '../models/RateLimit.js';
import { AppError } from '../utils/errors.js';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;

export async function loginRateLimitMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const ip = req.ip || 'unknown';
    const emailRaw =
      typeof req.body === 'object' && req.body !== null && 'email' in req.body
        ? String((req.body as { email?: unknown }).email ?? '').trim().toLowerCase()
        : '';
    const key = `login:${ip}:${emailRaw}`;
    const now = new Date();

    const existing = await RateLimitModel.findOne({ key });
    if (existing && existing.expiresAt > now) {
      if (existing.count >= MAX_ATTEMPTS) {
        next(
          new AppError(
            429,
            'RATE_LIMITED',
            'Too many login attempts. Please try again in 15 minutes.',
          ),
        );
        return;
      }
      await RateLimitModel.updateOne({ _id: existing._id }, { $inc: { count: 1 } });
    } else {
      await RateLimitModel.findOneAndUpdate(
        { key },
        {
          $set: {
            count: 1,
            expiresAt: new Date(now.getTime() + WINDOW_MS),
          },
        },
        { upsert: true, returnDocument: 'after' },
      );
    }
    next();
  } catch (err) {
    next(err);
  }
}
