# Proof — Test Plan (`TEST_PLAN.md`)

## 1. Traceability Matrix

| Acceptance Criterion | Test Layer | Test Location |
|---|---|---|
| Register once, login, logout, 7-day `httpOnly` cookie | Integration (Supertest + MMS) | `server/src/__tests__/auth.test.ts` |
| `ALLOW_REGISTRATION=false` blocks new signups | Integration (Supertest) | `server/src/__tests__/auth.test.ts` |
| Same error message for wrong email & wrong password | Integration (Supertest) | `server/src/__tests__/auth.test.ts` |
| Login rate limit (10 attempts / 15m in MongoDB TTL) | Integration (Supertest) | `server/src/__tests__/auth.test.ts` |
| Origin check rejects cross-origin mutations | Integration (Supertest) | `server/src/__tests__/auth.test.ts` |
| Duplicate case-insensitive habit rejected (DB + API) | Unit + Integration | `server/src/__tests__/models.test.ts`, `habitsLogs.test.ts` |
| Duplicate log for same habit/day rejected (DB) | Unit (MMS) | `server/src/__tests__/models.test.ts` |
| Invalid calendar date (`2026-02-30`) rejected | Unit (MMS + Zod) | `server/src/__tests__/models.test.ts` |
| Idempotent `PUT /logs/:date`, 3-day edit window, `23:59`/`00:01` IST | Integration (Fake clock) | `server/src/__tests__/habitsLogs.test.ts` |
| Cross-user access blocked (`userId` scoping) | Integration (Supertest) | `server/src/__tests__/habitsLogs.test.ts` |
| CSV formula escaping (`=`, `+`, `-`, `@`, `\t`, `\r`) | Integration (Supertest) | `server/src/__tests__/habitsLogs.test.ts` |
| Account deletion removes user, habits, and logs | Integration (Supertest) | `server/src/__tests__/auth.test.ts` |
| Stats fixtures (`01..10`, `"no data yet"`, leap day, archived) | Unit (Pure functions) | `server/src/__tests__/statsEngine.test.ts` |
| Protected route redirect, inline login error, optimistic rollback | Component (Testing Library) | `client/src/__tests__/App.test.tsx` |
| Proof dashboard `"no data yet"` display | Component (Testing Library) | `client/src/__tests__/App.test.tsx` |
| End-to-end: register -> add -> mark -> proof -> reload -> persist | E2E (Playwright) | `e2e/src/proof.spec.ts` |
| Mobile (`360px`) + Desktop (`1280px`) & axe accessibility scan | E2E (Playwright + axe) | `e2e/src/proof.spec.ts` |
