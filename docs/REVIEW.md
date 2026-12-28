# Proof — Security & Code Review (`REVIEW.md`)

## 1. Security Audit Checklist
| Area | Status | Evidence & Control |
|---|---|---|
| **Authentication & Session** | Pass | `server/src/middleware/auth.ts`: 7-day JWT in `httpOnly`, `SameSite=Lax`, `Secure` (prod) cookie; `bcrypt` cost 12 (`authService.ts`); identical error message for wrong email & wrong password. |
| **Authorization & `userId` Scoping** | Pass | Every protected route applies `requireAuth`; every Mongoose query on `HabitModel` and `LogModel` filters by `userId: req.userId`; `habitId` validated with `mongoose.Types.ObjectId.isValid`. |
| **NoSQL Injection & Input Validation** | Pass | All request bodies, params, and query strings validated via Zod schemas from `@proof/shared` before reaching services. |
| **CSRF & Origin Protection** | Pass | `server/src/middleware/originCheck.ts` rejects mismatched `Origin` headers on `POST`/`PUT`/`PATCH`/`DELETE` with `403 FORBIDDEN_ORIGIN`. |
| **Headers & Payload Limits** | Pass | `server/src/app.ts` enables `helmet()`, `express.json({ limit: '64kb' })`, `trust proxy`, and standard error shape `{ error: { code, message, details? } }`. |
| **Rate Limiting** | Pass | `server/src/middleware/rateLimit.ts` persists login attempts in MongoDB `RateLimitModel` with a TTL index (`expireAfterSeconds: 0`) so limits hold across serverless instances. |
| **CSV Formula Injection** | Pass | `server/src/services/logService.ts` (`escapeCsvCell`) prefixes `=`, `+`, `-`, `@`, `\t`, `\r` with `'`. |
| **Secrets & Git History** | Pass | `.env` is gitignored; `.env.example` contains placeholders only; no secrets in code or structured logs. |

---

## 2. Findings & Fixes
1. **[Medium — Fixed] Initial Client Bundle Size (`839 kB` > `500 kB` threshold)**:
   - *Location*: `client/src/App.tsx`
   - *Cause*: `ProofPage` (Recharts) and `StyleguidePage` were eagerly bundled into the main entry chunk.
   - *Fix*: Converted `ProofPage`, `HabitDetailPage`, `SettingsPage`, and `StyleguidePage` to `React.lazy` + `Suspense` route chunks.
2. **[Low — Noted] `server/src/stats/statsEngine.ts` coverage & edge cases**:
   - All pure functions accept `today` explicitly and are covered by unit tests in `server/src/__tests__/statsEngine.test.ts` (Episode 06 fixtures, `"no data yet"`, leap day, year boundary, archived habits).
3. **Open High/Medium Findings**: **0**
