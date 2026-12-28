# PROGRESS
| Episode | Status | Notes |
|---|---|---|
| 01 | done | Created `docs/PRD.md` and `docs/METRICS.md` with requirements, user stories (all 5 screens + empty/loading/error/offline states), metric definitions, and verification walkthroughs. |
| 02 | done | Created `docs/ARCHITECTURE.md`, npm workspaces (`shared`, `server`, `client`, `e2e`), strict TS, ESLint, Prettier, `.editorconfig`, `.gitignore`, `.env.example`, `GET /api/health`, Vite `/api` proxy, and GitHub Actions CI. |
| 03 | done | Mongoose models (`User`, `Habit`, `Log`, `RateLimit`), unique/TTL indexes, serverless connection cache, dev-only seed script, `docs/DATABASE.md`, and `mongodb-memory-server` tests. |
| 04 | done | Express 5 security foundation (`helmet`, 64kb JSON limit, request ID, origin check), bcrypt-12 + 7-day `httpOnly` JWT cookie auth, MongoDB TTL login rate limiter, and Supertest auth suite. |
| 05 | done | Habits & Logs API (`/api/habits`, `/api/habits/:id/logs/:date`, `/api/logs`, `/api/export.csv`), 3-day edit window, cross-user isolation, `docs/API.md`, and fake-clock IST boundary tests. |
| 06 | done | Pure-function stats engine (`completion`, `currentStreak`, `bestStreak`, `totalDone`, `dayIntensity`, `computeOverviewStats`, `computeHabitDetailStats`) and `/api/stats/*` endpoints. |
| 07 | done | Light/dark WCAG AA tokens, Bricolage Grotesque + Figtree + tabular-nums, 10 UI components (`Button`, `Input`, `MarkToggle`, `StatTile`, `HabitRow`, `Heatmap`, `Dialog`, `Toast`, `Skeleton`, `EmptyState`), and dev-only `/styleguide`. |
| 08 | done | App shell (mobile bottom nav, desktop side nav), typed API client with central 401 handling, TanStack Query key factory, protected route guard, Login/Register, ErrorBoundary, and offline banner. |
| 09 | done | Today screen: quick habit creation, Done/Missed/Unmarked toggles + notes, 7-day strip, 3-day edit window switcher, optimistic rollback on failure, daily summary bar, and midnight rollover. |
| 10 | done | Proof dashboard: 365-day scrollable heatmap, 7/30/90/all windows, 30-day delta, Recharts weekly trend with text alternative, per-habit breakdown, and Habit Detail page. |
| 11 | done | Monthly Proof Card PNG canvas export, CSV export, Settings page (name, timezone, theme, archived habits, delete account), and `vite-plugin-pwa` app-shell-only service worker. |
| 12 | done | `docs/TEST_PLAN.md`, `docs/BUGS.md`, Playwright E2E (`desktop` 1280px & `mobile` 360px) + `@axe-core/playwright` accessibility scans in `e2e/src/proof.spec.ts`, and E2E added to `.github/workflows/ci.yml`. |
| 13 | done | Security & code review documented in `docs/REVIEW.md`; route-level `React.lazy` code splitting reduced main bundle from 839 kB to 388 kB (117 kB gzip); 0 open high/medium findings. |
| 14 | done | `client/vercel.json` (`/api/:path*` rewrite + SPA fallback), `server/vercel.json`, and `docs/RUNBOOK.md` (env vars, rollback, secret rotation, backup/restore, `ALLOW_REGISTRATION=false`). |
| 15 | pending | Ready for user's live MongoDB Atlas + Vercel deployment and post-signup `ALLOW_REGISTRATION=false` lockdown. |

## Episode 01 Summary
- **Built**: [docs/PRD.md](docs/PRD.md), [docs/METRICS.md](docs/METRICS.md), root [AGENTS.md](AGENTS.md), and [PROGRESS.md](PROGRESS.md).
- **Decisions**:
  - Standardized all calendar dates as `"YYYY-MM-DD"` in the user's configured timezone.
  - Enforced the 3-day editing window (`today`, `today - 1`, `today - 2`) and `"no data yet"` when `eligible_days === 0`.
  - Archived habits retain history in Habit Detail but are excluded from Today and overall Proof dashboard stats/heatmap.
- **Known issues**: No application code or `package.json` exists yet (Episode 01 is docs-only), so lint, typecheck, tests, and build are not applicable until Episode 02.
- **Next episode**: `habit-prompts/02_architecture_setup.md`
