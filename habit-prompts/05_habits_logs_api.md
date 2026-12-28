# Episode 05: Habits and daily marking API

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior API engineer.

## Read first
AGENTS.md, PROGRESS.md, docs/PRD.md

## Goal
Everything needed to add habits and mark days.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Habits
1. GET /api/habits, POST /api/habits {name}.
2. PATCH /api/habits/:id (rename, order, archive, restore).
3. DELETE /api/habits/:id only after explicit confirm=true; removes its logs.

## Section B: Logs
1. PUT /api/habits/:id/logs/:date {status, note?}: idempotent upsert.
2. DELETE /api/habits/:id/logs/:date: back to unmarked.
3. GET /api/logs?from=&to= (maximum 400 days).
4. Reject future dates, dates before startDate, and dates outside the 3-day editing window, using the user's timezone.

## Section C: Docs
1. Write docs/API.md with request, response and error examples.

## Verify
Integration tests including cross-user access and 23:59 / 00:01 in Asia/Kolkata with a fake clock.

## Definition of done
- Repeating the same PUT changes nothing; one user can never touch another's data.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-05: habits and daily marking api`.
4. STOP. Do not start the next episode.
