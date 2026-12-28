# Episode 08: Frontend foundation and auth

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior React engineer.

## Read first
AGENTS.md, PROGRESS.md, docs/API.md, the styleguide

## Goal
App shell, routing, data layer, login.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Shell
1. Routes: /login, /, /proof, /habits/:id, /settings. Protected route guard.
2. Bottom navigation on phone, side navigation on desktop.

## Section B: Data
1. One typed API client using shared schemas; handle 401 centrally.
2. TanStack Query key factory and error/retry policy.

## Section C: Auth screens
1. Register and login with inline errors and disabled double submit.
2. Error boundary and offline banner.

## Verify
Component tests for login, guard and 401 handling.

## Definition of done
- Refresh keeps me logged in; logout clears cached data.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-08: frontend foundation and auth`.
4. STOP. Do not start the next episode.
