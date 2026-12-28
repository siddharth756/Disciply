# Episode 10: Proof dashboard

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a data visualisation engineer.

## Read first
AGENTS.md, PROGRESS.md, docs/METRICS.md, docs/API.md

## Goal
Show evidence clearly. The client never recalculates metrics.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Hero
1. 365-day heatmap with legend, month labels, and tap for that day's details.
2. Horizontal scroll inside its own container on phones, starting at today.

## Section B: Numbers
1. Total days done, current streak, best streak, completion % for 7/30/90/all.
2. Compare last 30 days with the previous 30 ("+8 points"). Hide if not enough data.

## Section C: Detail
1. Weekly trend chart, per-habit comparison, month calendar, best and weakest weekday.
2. Plain-language lines built from real numbers only, e.g. "You showed up 22 of the last 30 days."
3. After a broken streak, show total days done. No shaming copy.
4. Text alternative for every chart.

## Verify
Tests with seed data, new-user data and one-day data.

## Definition of done
- Every number matches the API for the seed data.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-10: proof dashboard`.
4. STOP. Do not start the next episode.
