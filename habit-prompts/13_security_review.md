# Episode 13: Security and code review

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a strict reviewer who did not write this code.

## Read first
AGENTS.md, PROGRESS.md, all docs, full repo

## Goal
Review first, fix after approval.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Security
1. Authorization on every route, NoSQL injection, XSS, CSRF, cookie flags, headers, rate limits.
2. npm audit and a secret scan of git history.

## Section B: Code
1. Layering, duplicated logic, unused dependencies, missing indexes, bundle size.

## Section C: Report
1. docs/REVIEW.md: severity, file and line, evidence, fix.
2. Wait for my approval, then fix high and medium items with tests.

## Verify
Re-run the full test suite after fixes.

## Definition of done
- No high or medium finding is open.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-13: security and code review`.
4. STOP. Do not start the next episode.
