import type { CookieOptions, NextFunction, Request, Response } from 'express';
import {
  DeleteAccountSchema,
  LoginSchema,
  RegisterSchema,
  UpdateSettingsSchema,
} from '@proof/shared';
import { env } from '../config/env.js';
import { AUTH_COOKIE_NAME, signAuthToken } from '../middleware/auth.js';
import {
  authenticateUser,
  deleteUserAccount,
  getUserById,
  registerUser,
  updateUserSettings,
} from '../services/authService.js';
import { AppError } from '../utils/errors.js';

function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

export async function registerHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid registration input', parsed.error.flatten());
    }
    const user = await registerUser(parsed.data);
    const token = signAuthToken(user.id);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid login input', parsed.error.flatten());
    }
    const user = await authenticateUser(parsed.data);
    const token = signAuthToken(user.id);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export function logoutHandler(_req: Request, res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
  });
  res.json({ ok: true });
}

export async function meHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.userId) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
    const user = await getUserById(req.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function updateSettingsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
    const parsed = UpdateSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid settings input', parsed.error.flatten());
    }
    const user = await updateUserSettings(req.userId, parsed.data);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccountHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
    const parsed = DeleteAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid confirmation email', parsed.error.flatten());
    }
    await deleteUserAccount(req.userId, parsed.data);
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/',
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
