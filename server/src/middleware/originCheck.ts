import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function originCheckMiddleware(req: Request, _res: Response, next: NextFunction): void {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.headers.origin;
  if (!origin) {
    // Allow same-origin non-browser/test calls without an Origin header.
    next();
    return;
  }

  const allowedOrigins = new Set([env.CLIENT_ORIGIN]);
  if (env.NODE_ENV !== 'production') {
    allowedOrigins.add('http://localhost:5173');
    allowedOrigins.add('http://127.0.0.1:5173');
    allowedOrigins.add(`http://localhost:${env.PORT}`);
  }

  if (!allowedOrigins.has(origin)) {
    next(new AppError(403, 'FORBIDDEN_ORIGIN', 'Cross-origin request rejected'));
    return;
  }

  next();
}
