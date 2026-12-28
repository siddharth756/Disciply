# Episode 07: UI design system

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a design lead. Do not produce a generic template dashboard.

## Read first
AGENTS.md, PROGRESS.md, docs/PRD.md

## Goal
One identity: a personal ledger of proof. The year wall of squares is the hero.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Tokens (light and dark)
1. Light: background #F4F7F9, surface #FFFFFF, ink #16243A, accent #2F4BD8, done #13795B, missed #B4461F.
2. Define dark equivalents and check WCAG AA contrast.
3. Type: Bricolage Grotesque for headings and big numbers, Figtree for body, tabular numerals.
4. Spacing scale of 4px; radius by hierarchy, not one value everywhere.

## Section B: Components
1. Button, Input, MarkToggle (Done / Missed), StatTile, HabitRow, Heatmap, Dialog, Toast, Skeleton, EmptyState.
2. Status is never colour alone: check for done, cross for missed, outline for unmarked.
3. Touch targets at least 44px; visible focus; respect reduced motion.

## Section C: Review page
1. Build a dev-only /styleguide route showing every component and state.
2. Signature motion: a square fills when a day is marked done. No other decorative animation.

## Verify
Screenshots of the styleguide plus an axe scan.

## Definition of done
- I approve the styleguide at 360px and 1280px, light and dark.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-07: ui design system`.
4. STOP. Do not start the next episode.
