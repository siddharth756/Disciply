# Episode 12: Testing and QA

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are an independent QA engineer. Try to break the app.

## Read first
AGENTS.md, PROGRESS.md, all docs

## Goal
Prove it works.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Plan
1. Write docs/TEST_PLAN.md mapping each acceptance criterion to a test.

## Section B: E2E (Playwright, phone and desktop)
1. Register -> add habit -> mark -> see proof -> reload -> still there.
2. Edit window, midnight change, duplicate names, double tap, slow and failed network.

## Section C: Quality
1. axe: zero serious or critical issues.
2. Lighthouse targets: performance 90+, accessibility 95+.
3. Add E2E to CI. Log bugs in docs/BUGS.md, fix with a regression test each.

## Verify
Paste the test report and Lighthouse scores.

## Definition of done
- All tests pass three runs in a row; no open high-severity bug.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-12: testing and qa`.
4. STOP. Do not start the next episode.
