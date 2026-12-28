# Episode 11: Proof export and PWA

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a senior frontend engineer.

## Read first
AGENTS.md, PROGRESS.md

## Goal
Make the proof portable and the app installable.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Export
1. Monthly "Proof card" PNG (month grid, days done, best streak, completion) drawn with canvas.
2. GET /api/export.csv for all logs; escape formula characters in cells.

## Section B: PWA
1. Manifest, icons, installable on Android and iOS.
2. Cache the app shell only. Never cache private API responses.
3. Offline: show a clear message and disable marking.

## Section C: Settings
1. Name, timezone, theme, export, archived habits, delete account with confirmation.

## Verify
Test CSV escaping and account deletion; check PWA install manually.

## Definition of done
- App installs on my phone; CSV totals match the dashboard.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-11: proof export and pwa`.
4. STOP. Do not start the next episode.
