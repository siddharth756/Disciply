import bcrypt from 'bcryptjs';
import {
  type DeleteAccountInput,
  type LoginInput,
  type RegisterInput,
  type UpdateSettingsInput,
  type UserPublic,
} from '@proof/shared';
import { UserModel, type UserDocument } from '../models/User.js';
import { HabitModel } from '../models/Habit.js';
import { LogModel } from '../models/Log.js';
import { AppError, isMongoDuplicateError } from '../utils/errors.js';
import { env } from '../config/env.js';

const BCRYPT_COST = 12;

export function toUserPublic(user: UserDocument): UserPublic {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    timezone: user.timezone,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function registerUser(input: RegisterInput): Promise<UserPublic> {
  if (!env.ALLOW_REGISTRATION) {
    throw new AppError(403, 'REGISTRATION_DISABLED', 'Registration is currently disabled');
  }

  const email = input.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

  try {
    const user = await UserModel.create({
      email,
      passwordHash,
      name: input.name.trim(),
      timezone: input.timezone,
    });
    return toUserPublic(user);
  } catch (err) {
    if (isMongoDuplicateError(err)) {
      throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists');
    }
    throw err;
  }
}

export async function authenticateUser(input: LoginInput): Promise<UserPublic> {
  const email = input.email.trim().toLowerCase();
  const user = await UserModel.findOne({ email });

  // Always compare against a hash to keep timing consistent and return the same error message.
  const dummyHash = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6Q9hK5k.9H6iN5P0aO3s6V5q/3p1i6W';
  const passwordValid = await bcrypt.compare(input.password, user?.passwordHash ?? dummyHash);

  if (!user || !passwordValid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  return toUserPublic(user);
}

export async function getUserById(userId: string): Promise<UserPublic> {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User not found');
  }
  return toUserPublic(user);
}

export async function updateUserSettings(
  userId: string,
  input: UpdateSettingsInput,
): Promise<UserPublic> {
  const update: Partial<{ name: string; timezone: string }> = {};
  if (input.name !== undefined) {
    update.name = input.name.trim();
  }
  if (input.timezone !== undefined) {
    update.timezone = input.timezone;
  }

  const user = await UserModel.findByIdAndUpdate(userId, { $set: update }, { returnDocument: 'after' });
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }
  return toUserPublic(user);
}

export async function deleteUserAccount(
  userId: string,
  input: DeleteAccountInput,
): Promise<void> {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }
  if (user.email.toLowerCase() !== input.confirmEmail.trim().toLowerCase()) {
    throw new AppError(400, 'CONFIRMATION_MISMATCH', 'Confirmation email does not match');
  }

  await Promise.all([
    LogModel.deleteMany({ userId: user._id }),
    HabitModel.deleteMany({ userId: user._id }),
    UserModel.deleteOne({ _id: user._id }),
  ]);
}
