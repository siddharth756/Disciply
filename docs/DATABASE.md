# Proof — Database Design & Operations (`DATABASE.md`)

## 1. Collections & Indexes

### `users`
- `email`: `String`, required, trimmed, lowercase. **Unique index**: `{ email: 1 }`.
- `passwordHash`: `String`, required (bcrypt cost 12, never returned in API responses).
- `name`: `String`, required (1–60 chars).
- `timezone`: `String`, required, default `"Asia/Kolkata"`.
- `timestamps`: `createdAt`, `updatedAt`.

### `habits`
- `userId`: `ObjectId` ref `User`, required.
- `name`: `String`, required (1–60 chars).
- `nameKey`: `String`, required (`name.trim().toLowerCase()`).
- `startDate`: `String` (`"YYYY-MM-DD"` in user's timezone), required.
- `archivedAt`: `Date | null`, default `null`.
- `order`: `Number`, default `0`.
- `timestamps`: `createdAt`, `updatedAt`.
- **Unique index**: `{ userId: 1, nameKey: 1 }`.

### `logs`
- `userId`: `ObjectId` ref `User`, required.
- `habitId`: `ObjectId` ref `Habit`, required.
- `date`: `String` (`"YYYY-MM-DD"`), required, validated as a real Gregorian date.
- `status`: `'done' | 'missed'`, required. (`unmarked` = no document in `logs`).
- `note`: `String`, default `""`, max 200 chars.
- `timestamps`: `createdAt`, `updatedAt`.
- **Indexes**:
  - `{ habitId: 1, date: 1 }` (**unique** — prevents duplicate logs for the same habit/day).
  - `{ userId: 1, date: 1 }` (fast daily and range queries scoped by user).

### `ratelimits` (Auth brute-force protection)
- `key`: `String`, required, unique.
- `count`: `Number`, required.
- `expiresAt`: `Date`, required, **TTL index** `{ expiresAt: 1 }` (`expireAfterSeconds: 0`).

---

## 2. MongoDB Atlas Free Cluster Setup Guide
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a **Free (M0)** cluster in your nearest region (e.g., `ap-south-1` Mumbai).
2. Under **Database Access**, create a least-privilege database user with role **Read and write to any database** (or scoped to the `proof` database only).
3. Under **Network Access**, allow access from your local IP for development, and add `0.0.0.0/0` only when deploying to Vercel serverless (since Vercel Hobby uses dynamic outbound IPs). Compensate with a strong random 24+ char DB password and TLS.
4. Copy the `mongodb+srv://...` connection string into `MONGODB_URI` in `.env` (local) or Vercel Environment Variables (production). Never commit `.env`.

---

## 3. Manual Backup & Export Routine
- **In-app export**: Use Settings → **Export CSV** (`GET /api/export.csv`) to download a spreadsheet-safe CSV of all habits and logs.
- **Database dump** (when `mongodump` is installed):
  ```bash
  mongodump --uri="$MONGODB_URI" --out="./backups/$(date +%F)"
  ```
- **Restore**:
  ```bash
  mongorestore --uri="$MONGODB_URI" --drop "./backups/YYYY-MM-DD"
  ```
