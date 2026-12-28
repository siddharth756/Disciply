# Proof — Bug & Regression Log (`BUGS.md`)

| ID | Severity | Description | Root Cause | Fix & Regression Test |
|---|---|---|---|---|
| BUG-001 | High | `createHabitHandler` used wall-clock `new Date()` instead of `app.locals.nowProvider` | `habitController.ts` omitted `getClock(req)` when calling `createHabit` | Passed `getClock(req)` in `habitController.ts`; verified by `23:59 / 00:01 Asia/Kolkata` fake-clock test in `server/src/__tests__/habitsLogs.test.ts` |
| BUG-002 | Medium | `HabitSchema` pre-validate hook used Mongoose 8 `next()` callback under Mongoose 9 | Mongoose 9 synchronous pre-hooks do not take a `next` function | Updated `Habit.ts` pre-validate hook; verified by `npm run typecheck` and `models.test.ts` |
| BUG-003 | Medium | Initial client bundle (`839 kB`) exceeded Vite's 500 kB chunk warning | `ProofPage` (Recharts) and `StyleguidePage` were eagerly imported in `App.tsx` | Lazy-loaded `ProofPage`, `HabitDetailPage`, `SettingsPage`, and `StyleguidePage` with `React.lazy` + `Suspense` |
