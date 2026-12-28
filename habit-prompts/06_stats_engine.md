# Episode 06: Stats engine

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior engineer who writes tests first.

## Read first
AGENTS.md, PROGRESS.md, docs/METRICS.md

## Goal
Correct numbers. Wrong proof is worse than no proof.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Tests first
1. Fixture: start 2026-12-01, today 2026-12-10, done on 01,02,03,05,06,07,08,09, missed on 04, today unmarked.
   Expect: current 5, best 5, total 8, all-time 89%, last-7 83%.
2. Same fixture with today done. Expect: current 6, best 6, total 9, all-time 90%, last-7 86%.
3. Add cases: new habit, today missed, gap of unmarked days, month and year boundary, leap day, archived habit.

## Section B: Pure functions
1. completion(), currentStreak(), bestStreak(), totalDone(), dayIntensity(). Pass "today" in as a parameter.

## Section C: Endpoints
1. GET /api/stats/overview?range=30: totals, completion, streaks, per-day intensity for 365 days, per-habit rows, weekly series.
2. GET /api/stats/habits/:id: same detail plus best and weakest weekday.

## Verify
Unit tests with 100% branch coverage on the stats module.

## Definition of done
- All fixtures pass; overview needs no N+1 queries.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-06: stats engine`.
4. STOP. Do not start the next episode.
