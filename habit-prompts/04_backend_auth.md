# Episode 04: Backend foundation and auth

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior backend engineer with security focus.

## Read first
AGENTS.md, PROGRESS.md, docs/ARCHITECTURE.md

## Goal
A hardened Express 5 base with login.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Foundation
1. App factory (exportable for tests and Vercel), helmet, JSON size limit, request id, structured logs.
2. Central error handler and 404 using the standard error shape.

## Section B: Auth
1. POST /api/auth/register (respect ALLOW_REGISTRATION env flag).
2. POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me.
3. bcrypt cost 12; JWT 7 days; cookie httpOnly, Secure in production, SameSite=Lax.
4. Same error message for wrong email and wrong password.

## Section C: Protection
1. Auth middleware sets req.userId.
2. Login rate limit stored in MongoDB with TTL (memory does not persist across serverless instances).
3. Check Origin on state-changing requests.

## Verify
Supertest: success, bad input, wrong password, expired token, rate limit.

## Definition of done
- Protected routes reject anonymous users; no password or token appears in logs.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-04: backend foundation and auth`.
4. STOP. Do not start the next episode.
