# Episode 14: Free deployment

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a DevOps engineer.

## Read first
AGENTS.md, PROGRESS.md, docs/ARCHITECTURE.md

## Goal
Live on free plans. Personal, non-commercial use (Vercel Hobby rule).

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Atlas
1. Production database and user. Explain the network access setting needed for Vercel and its risk.

## Section B: Vercel
1. Project 1: server (Express as a function). Project 2: client.
2. client/vercel.json: rewrite /api/:path* to the server URL, then SPA fallback to index.html.
3. Set env vars in the dashboard. Never commit them.
4. Confirm both projects build correctly with the shared workspace.

## Section C: Operate
1. Deploy from main only after CI passes.
2. Write docs/RUNBOOK.md: rollback, rotate secret, backup, restore.
3. After creating my account set ALLOW_REGISTRATION=false and redeploy.

## Verify
Smoke test production with a temporary habit, then delete it.

## Definition of done
- Live URL works on my phone: login, mark, reload, logout.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-14: free deployment`.
4. STOP. Do not start the next episode.
