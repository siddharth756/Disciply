# Episode 09: Today screen

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior React engineer obsessed with speed of use.

## Read first
AGENTS.md, PROGRESS.md, docs/PRD.md

## Goal
Mark every habit in under 30 seconds.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Add habit
1. One input, "Habit name", Enter to add. Nothing else required.
2. First-use empty state invites the first habit.

## Section B: Marking
1. List each habit with Done and Missed, current streak and a 7-day strip.
2. Optimistic update with rollback and a clear message on failure.
3. Tap the active mark again to clear it. Optional note.
4. Date switcher limited to today and 2 days back.

## Section C: Daily summary
1. "4 of 5 done today" with a progress bar.
2. Handle the date changing at midnight while the app is open.

## Verify
Component tests for each interaction, including a failed request.

## Definition of done
- Add, mark, unmark and failure rollback all work on a 360px screen.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-09: today screen`.
4. STOP. Do not start the next episode.
