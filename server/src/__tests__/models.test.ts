import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDb, disconnectDb } from '../db/connection.js';
import { UserModel } from '../models/User.js';
import { HabitModel } from '../models/Habit.js';
import { LogModel } from '../models/Log.js';

describe('Database models & indexes', () => {
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDb(mongod.getUri());
    await Promise.all([
      UserModel.syncIndexes(),
      HabitModel.syncIndexes(),
      LogModel.syncIndexes(),
    ]);
  });

  afterAll(async () => {
    await disconnectDb();
    if (mongod) await mongod.stop();
  });

  beforeEach(async () => {
    await Promise.all([
      UserModel.deleteMany({}),
      HabitModel.deleteMany({}),
      LogModel.deleteMany({}),
    ]);
  });

  it('rejects duplicate habit name (case-insensitive) for the same user', async () => {
    const user = await UserModel.create({
      email: 'alice@example.com',
      passwordHash: 'hashed-password',
      name: 'Alice',
    });

    await HabitModel.create({
      userId: user._id,
      name: 'Read 10 Pages',
      startDate: '2026-12-01',
    });

    await expect(
      HabitModel.create({
        userId: user._id,
        name: 'read 10 pages',
        startDate: '2026-12-01',
      }),
    ).rejects.toThrow(/duplicate key/i);
  });

  it('rejects duplicate log for the same habit and date', async () => {
    const user = await UserModel.create({
      email: 'bob@example.com',
      passwordHash: 'hashed-password',
      name: 'Bob',
    });
    const habit = await HabitModel.create({
      userId: user._id,
      name: 'Workout',
      startDate: '2026-12-01',
    });

    await LogModel.create({
      userId: user._id,
      habitId: habit._id,
      date: '2026-12-10',
      status: 'done',
    });

    await expect(
      LogModel.create({
        userId: user._id,
        habitId: habit._id,
        date: '2026-12-10',
        status: 'missed',
      }),
    ).rejects.toThrow(/duplicate key/i);
  });

  it('rejects invalid calendar date such as 2026-02-30', async () => {
    const user = await UserModel.create({
      email: 'carol@example.com',
      passwordHash: 'hashed-password',
      name: 'Carol',
    });
    const habit = await HabitModel.create({
      userId: user._id,
      name: 'Meditate',
      startDate: '2026-12-01',
    });

    await expect(
      LogModel.create({
        userId: user._id,
        habitId: habit._id,
        date: '2026-02-30',
        status: 'done',
      }),
    ).rejects.toThrow(/Invalid calendar date/i);
  });
});
