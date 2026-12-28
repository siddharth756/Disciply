import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { connectDb, disconnectDb } from '../db/connection.js';
import { AUTH_COOKIE_NAME } from '../middleware/auth.js';
import { HabitModel } from '../models/Habit.js';
import { LogModel } from '../models/Log.js';
import { RateLimitModel } from '../models/RateLimit.js';
import { UserModel } from '../models/User.js';

describe('Auth & Security Foundation', () => {
  let mongod: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDb(mongod.getUri());
    await Promise.all([
      UserModel.syncIndexes(),
      HabitModel.syncIndexes(),
      LogModel.syncIndexes(),
      RateLimitModel.syncIndexes(),
    ]);
  });

  afterAll(async () => {
    await disconnectDb();
    if (mongod) await mongod.stop();
  });

  beforeEach(async () => {
    env.ALLOW_REGISTRATION = true;
    await Promise.all([
      UserModel.deleteMany({}),
      HabitModel.deleteMany({}),
      LogModel.deleteMany({}),
      RateLimitModel.deleteMany({}),
    ]);
  });

  it('registers, returns /me, logs out, and logs back in', async () => {
    const agent = request.agent(app);

    const reg = await agent.post('/api/auth/register').send({
      email: 'Keyur@Example.com',
      password: 'StrongPassword123!',
      name: 'Keyur',
      timezone: 'Asia/Kolkata',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.email).toBe('keyur@example.com');
    expect(reg.body.user.passwordHash).toBeUndefined();

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.name).toBe('Keyur');

    const logout = await agent.post('/api/auth/logout');
    expect(logout.status).toBe(200);

    const meAfterLogout = await agent.get('/api/auth/me');
    expect(meAfterLogout.status).toBe(401);

    const login = await agent.post('/api/auth/login').send({
      email: 'keyur@example.com',
      password: 'StrongPassword123!',
    });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe('keyur@example.com');
  });

  it('respects ALLOW_REGISTRATION=false', async () => {
    env.ALLOW_REGISTRATION = false;
    const res = await request(app).post('/api/auth/register').send({
      email: 'blocked@example.com',
      password: 'StrongPassword123!',
      name: 'Blocked',
    });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('REGISTRATION_DISABLED');
  });

  it('returns the same error message for wrong email and wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'user@example.com',
      password: 'StrongPassword123!',
      name: 'User',
    });

    const wrongEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'StrongPassword123!',
    });
    const wrongPassword = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'WrongPassword!',
    });

    expect(wrongEmail.status).toBe(401);
    expect(wrongPassword.status).toBe(401);
    expect(wrongEmail.body.error.message).toBe(wrongPassword.body.error.message);
  });

  it('rejects expired JWT token and anonymous requests', async () => {
    const anon = await request(app).get('/api/auth/me');
    expect(anon.status).toBe(401);

    const expiredToken = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, env.JWT_SECRET, {
      expiresIn: -10,
    });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${AUTH_COOKIE_NAME}=${expiredToken}`);
    expect(res.status).toBe(401);
  });

  it('rate limits repeated failed logins in MongoDB', async () => {
    for (let i = 0; i < 10; i++) {
      await request(app).post('/api/auth/login').send({
        email: 'ratelimit@example.com',
        password: 'wrong',
      });
    }
    const eleventh = await request(app).post('/api/auth/login').send({
      email: 'ratelimit@example.com',
      password: 'wrong',
    });
    expect(eleventh.status).toBe(429);
    expect(eleventh.body.error.code).toBe('RATE_LIMITED');
  });

  it('rejects mismatched Origin header on state-changing requests', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Origin', 'https://evil.example.com');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN_ORIGIN');
  });

  it('deletes account and all user data on confirmation', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      email: 'delete-me@example.com',
      password: 'StrongPassword123!',
      name: 'Delete Me',
    });
    const habitRes = await agent.post('/api/habits').send({ name: 'Read' });
    expect(habitRes.status).toBe(201);

    const badDelete = await agent.delete('/api/auth/me').send({ confirmEmail: 'wrong@example.com' });
    expect(badDelete.status).toBe(400);

    const okDelete = await agent.delete('/api/auth/me').send({
      confirmEmail: 'delete-me@example.com',
    });
    expect(okDelete.status).toBe(200);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(401);
    expect(await HabitModel.countDocuments({})).toBe(0);
  });
});
