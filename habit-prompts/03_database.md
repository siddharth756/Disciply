# Episode 03: Database

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior database engineer.

## Read first
AGENTS.md, PROGRESS.md, docs/METRICS.md

## Goal
Design a small, safe, indexed schema.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Models
1. users: email (unique, lowercase), passwordHash, name, timezone (default Asia/Kolkata), timestamps.
2. habits: userId, name, nameKey (lowercased), startDate, archivedAt (null), order, timestamps.
3. logs: userId, habitId, date "YYYY-MM-DD", status done|missed, note, timestamps. Unmarked = no document.

## Section B: Indexes
1. users {email:1} unique.
2. habits {userId:1, nameKey:1} unique.
3. logs {habitId:1, date:1} unique; {userId:1, date:1}.

## Section C: Connection and data
1. Cache the Mongoose connection for serverless reuse.
2. Write a dev-only seed script: 3 habits, 120 days. It must refuse to run in production.
3. Document a manual backup/export routine in docs/DATABASE.md.
4. Guide me through creating the Atlas Free cluster and a least-privilege DB user.

## Verify
Tests with mongodb-memory-server: duplicate habit name, duplicate log, invalid date such as 2026-02-30.

## Definition of done
- Models and indexes exist; duplicate log for one day is impossible.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-03: database`.
4. STOP. Do not start the next episode.
