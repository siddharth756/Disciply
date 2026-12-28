# Episode 01: Product spec

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior product manager and tech lead.

## Read first
AGENTS.md, PROGRESS.md

## Goal
Write the spec before any code.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Requirements (docs/PRD.md)
1. User: one person tracking own discipline, mostly on phone, under 30 seconds a day.
2. Core flow: register once -> type habit name -> mark Done or Missed daily -> see proof.
3. Habit: only the name is required (1-60 chars, unique per user, case-insensitive).
4. Marks: done, missed, or unmarked. Optional note up to 200 chars.
5. Editing window: today and the previous 2 days only, so the record stays honest.
6. Screens: Login, Today, Proof (dashboard), Habit detail, Settings.
7. Out of scope v1: social features, reminders, payments, AI coaching.

## Section B: Metric definitions (docs/METRICS.md)
1. Start date = the day the habit was created.
2. Eligible days = every day from start date to today. Today is excluded while it is not marked.
3. Completion % = done days / eligible days, rounded to whole number. Windows: 7, 30, 90, all time. Show "no data yet" when eligible = 0, never 0%.
4. Current streak = consecutive done days ending today (if done) or yesterday (if today is unmarked). Today marked missed = 0.
5. Best streak = longest run of done days.
6. Total done = count of done days. This never goes down after a bad day: it is permanent proof.
7. Past unmarked days count as not done.
8. Day intensity (heatmap) = habits done / habits active that day.
9. Archived habits keep history but leave today's list and overall stats.

## Section C: Stories
1. Write user stories with Given/When/Then acceptance criteria for each screen.
2. Include empty, loading, error and offline states.

## Verify
Walk through one day and one broken-streak week against METRICS.md and show the numbers.

## Definition of done
- Docs exist, contain no contradictions, and I have approved them. No app code yet.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-01: product spec`.
4. STOP. Do not start the next episode.
