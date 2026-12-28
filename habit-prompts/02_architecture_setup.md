# Episode 02: Architecture and setup

> Paste this whole file into your AI coding agent. Do only this episode.

## Role
You are a principal full-stack architect.

## Read first
AGENTS.md, PROGRESS.md, docs/PRD.md

## Goal
Create a clean, runnable skeleton.

## Before writing code
1. Inspect the existing repo. Do not rewrite work from earlier episodes.
2. Post a short plan (files to create or change, risks) and wait for my "go".

## Section A: Architecture (docs/ARCHITECTURE.md)
1. Draw a Mermaid diagram: browser -> Vercel client -> /api rewrite -> Express function -> Atlas.
2. Record decisions and trade-offs (why MERN, why same-origin cookie, why server-side stats).

## Section B: Repo
1. Create npm workspaces: client, server, shared, e2e.
2. Configure strict TypeScript, ESLint, Prettier, .editorconfig, .gitignore.
3. Add scripts: dev, lint, typecheck, test, build.
4. Vite dev proxy: /api -> local server.

## Section C: Skeleton and CI
1. Server: GET /api/health. Client: one page that calls it.
2. Validate env at boot with Zod; add .env.example.
3. GitHub Actions: install, lint, typecheck, test, build on every push.

## Verify
Run a clean install from scratch and all scripts.

## Definition of done
- `npm run dev` starts both apps; health check shows in the browser; CI is green.

## Finish
1. Run lint, typecheck, tests and build. Paste the real output.
2. Update PROGRESS.md: what was built, decisions, known issues, next episode.
3. Commit with message `episode-02: architecture and setup`.
4. STOP. Do not start the next episode.
