import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export const AUTH_COOKIE_NAME = 'proof_token';

export interface JwtPayload {
  sub: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
  }
}

export function signAuthToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '7d' });
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
  if (!token) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    if (!decoded.sub || typeof decoded.sub !== 'string') {
      next(new AppError(401, 'UNAUTHORIZED', 'Invalid authentication token'));
      return;
    }
    req.userId = decoded.sub;
    next();
  } catch {
    next(new AppError(401, 'UNAUTHORIZED', 'Session expired or invalid'));
  }
}
