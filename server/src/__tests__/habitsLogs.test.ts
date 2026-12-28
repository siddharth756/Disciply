import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { connectDb, disconnectDb } from '../db/connection.js';
import { HabitModel } from '../models/Habit.js';
import { LogModel } from '../models/Log.js';
import { UserModel } from '../models/User.js';

describe('Habits, Daily Logs, Timezone Clock & CSV Export API', () => {
  let mongod: MongoMemoryServer;
  const app = createApp();
  let fakeNow = new Date('2026-12-10T12:00:00.000Z'); // 17:30 IST on 2026-12-10

  beforeAll(async () => {
    app.locals.nowProvider = () => fakeNow;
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
    fakeNow = new Date('2026-12-10T12:00:00.000Z');
    await Promise.all([
      UserModel.deleteMany({}),
      HabitModel.deleteMany({}),
      LogModel.deleteMany({}),
    ]);
  });

  it('creates habits, enforces case-insensitive uniqueness, and requires confirm=true to delete', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      email: 'alice@example.com',
      password: 'Password123!',
      name: 'Alice',
      timezone: 'Asia/Kolkata',
    });

    const created = await agent.post('/api/habits').send({ name: 'Read 10 Pages' });
    expect(created.status).toBe(201);
    const habitId = created.body.habit.id as string;

    const dup = await agent.post('/api/habits').send({ name: 'read 10 pages' });
    expect(dup.status).toBe(409);

    const noConfirm = await agent.delete(`/api/habits/${habitId}`);
    expect(noConfirm.status).toBe(400);

    const confirmed = await agent.delete(`/api/habits/${habitId}?confirm=true`);
    expect(confirmed.status).toBe(200);
  });

  it('prevents cross-user access to habits and logs', async () => {
    const alice = request.agent(app);
    const bob = request.agent(app);

    await alice.post('/api/auth/register').send({
      email: 'alice2@example.com',
      password: 'Password123!',
      name: 'Alice',
    });
    await bob.post('/api/auth/register').send({
      email: 'bob2@example.com',
      password: 'Password123!',
      name: 'Bob',
    });

    const h = await alice.post('/api/habits').send({ name: 'Run' });
    const habitId = h.body.habit.id as string;

    const bobPatch = await bob.patch(`/api/habits/${habitId}`).send({ name: 'Hacked' });
    expect(bobPatch.status).toBe(404);

    const bobPut = await bob
      .put(`/api/habits/${habitId}/logs/2026-12-10`)
      .send({ status: 'done' });
    expect(bobPut.status).toBe(404);
  });

  it('handles idempotent PUT, 3-day edit window, and 23:59 / 00:01 Asia/Kolkata clock transition', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      email: 'clock@example.com',
      password: 'Password123!',
      name: 'Clock',
      timezone: 'Asia/Kolkata',
    });

    // 2026-12-08 23:59 IST = 2026-12-08T18:29:00.000Z
    fakeNow = new Date('2026-12-08T18:29:00.000Z');
    const h = await agent.post('/api/habits').send({ name: '=Meditate' });
    expect(h.status).toBe(201);
    expect(h.body.habit.startDate).toBe('2026-12-08');
    const habitId = h.body.habit.id as string;

    // 2026-12-09 00:01 IST = 2026-12-08T18:31:00.000Z
    fakeNow = new Date('2026-12-08T18:31:00.000Z');
    const put1 = await agent
      .put(`/api/habits/${habitId}/logs/2026-12-09`)
      .send({ status: 'done', note: '+good' });
    expect(put1.status).toBe(200);

    // Repeating same PUT changes nothing (idempotent)
    const put2 = await agent
      .put(`/api/habits/${habitId}/logs/2026-12-09`)
      .send({ status: 'done', note: '+good' });
    expect(put2.status).toBe(200);
    expect(await LogModel.countDocuments({ habitId })).toBe(1);

    // Future date rejected
    const futureRes = await agent
      .put(`/api/habits/${habitId}/logs/2026-12-10`)
      .send({ status: 'done' });
    expect(futureRes.status).toBe(400);
    expect(futureRes.body.error.code).toBe('FUTURE_DATE');

    // Before startDate rejected
    const beforeStart = await agent
      .put(`/api/habits/${habitId}/logs/2026-12-07`)
      .send({ status: 'done' });
    expect(beforeStart.status).toBe(400);
    expect(beforeStart.body.error.code).toBe('BEFORE_START_DATE');

    // Advance to 2026-12-12 => 2026-12-09 is 3 days ago (outside 2-day back window)
    fakeNow = new Date('2026-12-12T12:00:00.000Z');
    const tooOld = await agent
      .put(`/api/habits/${habitId}/logs/2026-12-09`)
      .send({ status: 'missed' });
    expect(tooOld.status).toBe(400);
    expect(tooOld.body.error.code).toBe('EDIT_WINDOW_CLOSED');

    // Verify CSV escaping for formula characters (=Meditate, +good)
    const csvRes = await agent.get('/api/export.csv');
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain('"\'=Meditate"');
    expect(csvRes.text).toContain('"\'+good"');
  });
});
