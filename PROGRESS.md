# PROGRESS
| Episode | Status | Notes |
|---|---|---|
| 01 | done | Created `docs/PRD.md` and `docs/METRICS.md` with requirements, user stories (all 5 screens + empty/loading/error/offline states), metric definitions, and verification walkthroughs. |
| 02 | done | Created `docs/ARCHITECTURE.md`, npm workspaces (`shared`, `server`, `client`, `e2e`), strict TS, ESLint, Prettier, `.editorconfig`, `.gitignore`, `.env.example`, `GET /api/health`, Vite `/api` proxy, and GitHub Actions CI. |
| 03 | done | Mongoose models (`User`, `Habit`, `Log`, `RateLimit`), unique/TTL indexes, serverless connection cache, dev-only seed script, `docs/DATABASE.md`, and `mongodb-memory-server` tests. |
| 04 | done | Express 5 security foundation (`helmet`, 64kb JSON limit, request ID, origin check), bcrypt-12 + 7-day `httpOnly` JWT cookie auth, MongoDB TTL login rate limiter, and Supertest auth suite. |
| 05 | done | Habits & Logs API (`/api/habits`, `/api/habits/:id/logs/:date`, `/api/logs`, `/api/export.csv`), 3-day edit window, cross-user isolation, `docs/API.md`, and fake-clock IST boundary tests. |
| 06 | done | Pure-function stats engine (`completion`, `currentStreak`, `bestStreak`, `totalDone`, `dayIntensity`, `computeOverviewStats`, `computeHabitDetailStats`) and `/api/stats/*` endpoints. |
| 07 | pending | |
| 08 | pending | |
| 09 | pending | |
| 10 | pending | |
| 11 | pending | |
| 12 | pending | |
| 13 | pending | |
| 14 | pending | |
| 15 | pending | |

## Episode 01 Summary
- **Built**: [docs/PRD.md](docs/PRD.md), [docs/METRICS.md](docs/METRICS.md), root [AGENTS.md](AGENTS.md), and [PROGRESS.md](PROGRESS.md).
- **Decisions**:
  - Standardized all calendar dates as `"YYYY-MM-DD"` in the user's configured timezone.
  - Enforced the 3-day editing window (`today`, `today - 1`, `today - 2`) and `"no data yet"` when `eligible_days === 0`.
  - Archived habits retain history in Habit Detail but are excluded from Today and overall Proof dashboard stats/heatmap.
- **Known issues**: No application code or `package.json` exists yet (Episode 01 is docs-only), so lint, typecheck, tests, and build are not applicable until Episode 02.
- **Next episode**: `habit-prompts/02_architecture_setup.md`
