# Proof — Architecture (`ARCHITECTURE.md`)

## 1. System Architecture

```mermaid
flowchart LR
  Browser["Browser (Mobile / Desktop PWA)"]
  VercelClient["Vercel Static Client (React 19 + Vite + Tailwind v4)"]
  Rewrite["Vercel /api/* Rewrite (Same-Origin)"]
  ExpressFn["Express 5 API (Node.js LTS Serverless / Server)"]
  Atlas["MongoDB Atlas (Mongoose)"]

  Browser -->|"HTTPS (httpOnly JWT cookie)"| VercelClient
  Browser -->|"/api/* same-origin requests"| Rewrite
  Rewrite --> ExpressFn
  ExpressFn -->|"Mongoose + userId-scoped queries"| Atlas
```

---

## 2. Key Decisions & Trade-Offs

### 2.1 Why MERN + Strict TypeScript
- **Single language across the stack**: TypeScript (`strict: true`, no `any`) in `client`, `server`, `shared`, and `e2e` eliminates schema drift between API payloads and UI forms.
- **Shared Zod contracts (`/shared`)**: Request/response validation schemas and inferred TypeScript types live in one place, ensuring server validation and client parsing stay identical.
- **MongoDB + Mongoose**: Document model fits user-scoped habits and daily logs cleanly, with compound unique indexes (`userId + nameLower` for habits, `userId + habitId + date` for logs) enforcing invariants at the database level.

### 2.2 Why Same-Origin `httpOnly` Cookie Auth
- **XSS resilience**: Storing JWTs in `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookies prevents client-side JavaScript from reading the token, unlike `localStorage`.
- **Same-origin `/api` rewrite**: In development, Vite proxies `/api` to the local Express server. In production on Vercel, `/api/*` rewrites to the Express function under the same origin, avoiding CORS complexity and third-party cookie blocking on mobile browsers.

### 2.3 Why Server-Side Pure-Function Stats
- **Single source of truth**: All completion percentages, streaks, total done, and heatmap intensities are computed on the server in pure, deterministic functions operating on `"YYYY-MM-DD"` calendar strings in the user's timezone.
- **No client/server drift**: The UI never recomputes streaks or completion percentages independently; it renders server-verified proof, making stats trivial to unit-test thoroughly.

### 2.4 Why `"YYYY-MM-DD"` Calendar Strings
- **Timezone honesty**: Using `toISOString()` shifts dates across UTC midnight boundaries. Storing and computing days as `"YYYY-MM-DD"` in the user's configured IANA timezone guarantees a habit marked at 11:30 PM local time stays on that local calendar day.
