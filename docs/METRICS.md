# Proof — Metric Definitions & Verification (`METRICS.md`)

All metrics are computed **server-side in pure functions** using calendar date strings `"YYYY-MM-DD"` in the user's configured timezone.

---

## 1. Core Definitions

1. **Start date (`startDate`)**: The calendar date (`YYYY-MM-DD`) on which the habit was created in the user's timezone.
2. **Eligible days**: Every calendar day from `startDate` through `today` (inclusive), **excluding `today` while `today` is `unmarked`**.
   - If `today` is marked `done` or `missed`, `today` is included in `eligible_days`.
   - If `today` is `unmarked`, `today` is **not** in `eligible_days`.
3. **Past unmarked days**: Any calendar day `D` with `startDate <= D < today` that has no log (or is `unmarked`) counts as **not done** (included in `eligible_days`, not counted in `done_days`, and breaks streaks).
4. **Completion %**:
   $$\text{Completion \%} = \text{round}\left(\frac{\text{done\_days}}{\text{eligible\_days}} \times 100\right)$$
   - Rounded to the nearest whole number (`Math.round`).
   - **Windows**:
     - `7` days: `[max(startDate, today - 6 days), today]`
     - `30` days: `[max(startDate, today - 29 days), today]`
     - `90` days: `[max(startDate, today - 89 days), today]`
     - `all time`: `[startDate, today]`
   - **Zero-eligible rule**: When `eligible_days === 0`, display **`"no data yet"`** — **never** `0%`.
5. **Current streak**:
   - Count of consecutive `done` days ending on `today` (if `today` is `done`) **or** ending on `yesterday` (if `today` is `unmarked`).
   - If `today` is marked `missed`, **current streak = `0`**.
   - Any `missed` or past `unmarked` day breaks the streak.
6. **Best streak**:
   - Longest consecutive run of `done` days across `[startDate, today]`.
7. **Total done**:
   - Total count of days marked `done` across `[startDate, today]`.
   - **Permanent proof**: Never decreases after a `missed` or `unmarked` day.
8. **Day intensity (heatmap)**:
   - For a given calendar day `D`:
     $$\text{intensity}(D) = \frac{\text{habits\_done}(D)}{\text{habits\_active}(D)}$$
   - Where `habits_active(D)` is the count of non-archived habits with `startDate <= D`, and `habits_done(D)` is the count of those habits marked `done` on day `D`.
   - If `habits_active(D) === 0`, day `D` has no active habits (neutral/empty).
9. **Archived habits**:
   - Retain all historical logs (`done`, `missed`, notes) and remain viewable in Habit Detail.
   - Excluded from the **Today** screen list and from **overall Proof dashboard stats** (overall completion, active habit count, and heatmap).

---

## 2. Verification Walkthrough

### Walkthrough A: One Day (Day 1 = `2026-12-28`)
Assume user creates 1 habit **"Read 10 pages"** on `2026-12-28` (`startDate = "2026-12-28"`, `today = "2026-12-28"`).

| Scenario on `2026-12-28` | Eligible Days | Done Days | Completion % | Current Streak | Best Streak | Total Done | Heatmap Intensity (`2026-12-28`) |
|---|---|---|---|---|---|---|---|
| 1. Just created (`unmarked`) | `0` (`today` excluded) | `0` | `"no data yet"` | `0` | `0` | `0` | `0 / 1 = 0.0` |
| 2. Marked `done` | `1` (`today` included) | `1` | `round(1/1 * 100) = 100%` | `1` | `1` | `1` | `1 / 1 = 1.0` |
| 3. Marked `missed` | `1` (`today` included) | `0` | `round(0/1 * 100) = 0%` | `0` | `0` | `0` | `0 / 1 = 0.0` |

---

### Walkthrough B: One Broken-Streak Week (`2026-12-22` to `2026-12-28`)
Assume 1 active habit **"Workout"** with `startDate = "2026-12-22"` and `today = "2026-12-28"`.

**Daily log state**:
- `2026-12-22` (Tue): `done`
- `2026-12-23` (Wed): `done`
- `2026-12-24` (Thu): `done`
- `2026-12-25` (Fri): `missed` *(streak broken)*
- `2026-12-26` (Sat): `unmarked` *(past unmarked = not done)*
- `2026-12-27` (Sun): `done`
- `2026-12-28` (Mon / `today`): **`unmarked`**

**Calculated numbers (before marking `today`)**:
- **Eligible days (7-day / all-time)**: `6` (`2026-12-22` through `2026-12-27`; `today` excluded while `unmarked`)
- **Done days**: `4` (`Dec 22, 23, 24, 27`)
- **Not-done days**: `2` (`Dec 25` missed + `Dec 26` past unmarked)
- **Completion %**: `round(4 / 6 * 100) = round(66.666...) = 67%`
- **Current streak**: `1` (counts consecutive `done` ending `yesterday` `Dec 27`, since `today` is `unmarked` and `Dec 26` is `unmarked`)
- **Best streak**: `3` (`Dec 22–24`)
- **Total done**: `4`

**What changes if `today` (`2026-12-28`) is then marked `missed`?**
- **Eligible days**: `7` (`today` is now marked, so included)
- **Done days**: `4`
- **Completion %**: `round(4 / 7 * 100) = round(57.142...) = 57%`
- **Current streak**: `0` (`today` marked `missed` forces current streak to `0`)
- **Best streak**: `3` (unchanged)
- **Total done**: `4` (unchanged — permanent proof)
