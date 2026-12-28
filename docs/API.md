# Proof — API Reference (`API.md`)

All endpoints return JSON (except `GET /api/export.csv`) and use a single standard error shape:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

## Health
### `GET /api/health`
- **200**: `{ "status": "ok", "service": "proof-api", "timestamp": "..." }`

---

## Auth (`/api/auth`)
Session uses an `httpOnly`, `SameSite=Lax` (`Secure` in production) JWT cookie (`proof_token`, 7-day expiry).

### `POST /api/auth/register`
- Respects `ALLOW_REGISTRATION` env flag (`403 REGISTRATION_DISABLED` when `false`).
- **Body**: `{ "email": "a@b.com", "password": "password123", "name": "Keyur", "timezone": "Asia/Kolkata" }`
- **201**: `{ "user": { "id", "email", "name", "timezone", "createdAt" } }`
- **409**: `{ "error": { "code": "EMAIL_EXISTS", ... } }`

### `POST /api/auth/login`
- Rate-limited in MongoDB (10 attempts / 15 min -> `429 RATE_LIMITED`).
- **Body**: `{ "email": "a@b.com", "password": "password123" }`
- **200**: `{ "user": { ... } }`
- **401**: `{ "error": { "code": "INVALID_CREDENTIALS", "message": "Invalid email or password" } }`

### `POST /api/auth/logout`
- **200**: `{ "ok": true }` (clears cookie)

### `GET /api/auth/me` *(auth required)*
- **200**: `{ "user": { ... } }`

### `PATCH /api/auth/me` *(auth required)*
- **Body**: `{ "name"?: "...", "timezone"?: "America/New_York" }`
- **200**: `{ "user": { ... } }`

### `DELETE /api/auth/me` *(auth required)*
- **Body**: `{ "confirmEmail": "a@b.com" }`
- **200**: `{ "ok": true }` (deletes all logs, habits, and user)

---

## Habits (`/api/habits`) *(auth required)*
### `GET /api/habits`
- **200**: `{ "habits": [ { "id", "name", "startDate", "archivedAt", "order", "createdAt", "updatedAt" } ] }`

### `POST /api/habits`
- **Body**: `{ "name": "Read 20 pages" }` (1–60 chars, unique per user case-insensitively)
- **201**: `{ "habit": { ... } }`
- **409**: `{ "error": { "code": "DUPLICATE_HABIT", ... } }`

### `PATCH /api/habits/:id`
- **Body**: `{ "name"?: "...", "order"?: 0, "archived"?: true }`
- **200**: `{ "habit": { ... } }`

### `DELETE /api/habits/:id?confirm=true`
- Requires explicit `confirm=true` (`400 CONFIRMATION_REQUIRED` otherwise). Deletes habit and all its logs.
- **200**: `{ "ok": true }`

---

## Daily Logs (`/api/habits/:id/logs/:date`, `/api/logs`) *(auth required)*
Dates are `"YYYY-MM-DD"` in the user's timezone. Editing is restricted to `today`, `today - 1`, and `today - 2` (and `>= startDate`).

### `PUT /api/habits/:id/logs/:date`
- Idempotent upsert.
- **Body**: `{ "status": "done" | "missed", "note"?: "..." }` (`note` max 200 chars)
- **200**: `{ "log": { "id", "habitId", "date", "status", "note", "updatedAt" } }`
- **400**: `FUTURE_DATE` | `BEFORE_START_DATE` | `EDIT_WINDOW_CLOSED` | `VALIDATION_ERROR`

### `DELETE /api/habits/:id/logs/:date`
- Returns day to `unmarked`. Same editing window rules apply.
- **200**: `{ "ok": true }`

### `GET /api/logs?from=YYYY-MM-DD&to=YYYY-MM-DD`
- Maximum 400-day range (`400 RANGE_TOO_LARGE`).
- **200**: `{ "logs": [ ... ] }`

---

## Stats (`/api/stats`) *(auth required)*
All metrics are computed server-side in pure functions.

### `GET /api/stats/overview?range=30` (`range` = `7` | `30` | `90` | `all`)
- **200**: `{ today, range, activeHabitCount, totalDoneAllTime, currentOverallStreak, bestOverallStreak, completion, windows, thirtyDayDeltaPoints, heatmap, weeklySeries, habits }`

### `GET /api/stats/habits/:id`
- **200**: `{ today, habit, currentStreak, bestStreak, totalDone, windows, bestWeekday, weakestWeekday, weekdays, logs }`

---

## Export *(auth required)*
### `GET /api/export.csv`
- **200**: `text/csv` attachment (`proof-export.csv`) with formula-character escaping (`=`, `+`, `-`, `@`, `\t`, `\r`).
