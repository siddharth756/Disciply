# Proof — Product Requirements Document (PRD)

## 1. Product Overview
**Proof** is a personal daily discipline tracker designed for one person tracking their own habits, primarily on mobile, in **under 30 seconds a day**.

- **Core Value**: Honest, measurable proof of consistency—no gimmicks, no social noise, no fake streaks.
- **Core Flow**: Register once → type a habit name → mark **Done** or **Missed** daily → see proof.

---

## 2. Requirements

### 2.1 User & Platform
- Single-user personal discipline tracking per account (all data strictly scoped by `userId`).
- Mobile-first web app (usable comfortably on a phone screen in < 30 seconds/day).
- Calendar dates are always `"YYYY-MM-DD"` in the user's configured timezone (never derived from UTC `toISOString()`).

### 2.2 Habits
- **Creation**: Only the **name** is required.
- **Name rules**: 1–60 characters (trimmed), unique per user (case-insensitive, e.g. `"Read"` and `"read"` cannot both exist for the same user).
- **Lifecycle**: Habits can be **active** or **archived**.
  - Archived habits retain all historical logs and remain inspectable in Habit Detail, but are excluded from the **Today** screen and from overall Proof dashboard stats.

### 2.3 Daily Marks & Editing Window
- **States**: `done`, `missed`, or `unmarked` (default when no log exists for a day).
- **Optional Note**: Up to 200 characters per habit per day.
- **Editing Window**: Users can create or edit marks/notes for **today and the previous 2 days only** (`today`, `today - 1`, `today - 2` in the user's timezone). Days older than 2 days ago are locked (read-only) so the historical record stays honest.

### 2.4 Screens
1. **Login** (Sign in & Register)
2. **Today** (Daily check-in & quick habit creation)
3. **Proof** (Dashboard: overall consistency, windows, heatmap, habit summaries)
4. **Habit Detail** (Per-habit metrics, history, edit name, archive/unarchive)
5. **Settings** (Timezone, account info, logout)

### 2.5 Out of Scope (v1)
- Social features (friends, leaderboards, sharing feeds)
- Reminders / push notifications / email nudges
- Payments, subscriptions, or paid tiers
- AI coaching or automated habit recommendations

---

## 3. User Stories & Acceptance Criteria

### 3.1 Screen: Login (Auth)
**Story**: As a user, I want to register once and sign in so my habit data is private and persisted.
- **Given** I am a new user on the Login screen
  **When** I switch to Register, enter a valid email and password, and submit
  **Then** my account is created, an `httpOnly` session cookie is set, and I am redirected to the **Today** screen.
- **Given** I am a returning user with valid credentials
  **When** I submit the Login form
  **Then** I am authenticated and redirected to **Today**.
- **Given** I enter an invalid email/password or duplicate email on Register
  **When** I submit
  **Then** an inline validation or API error message is shown without clearing my email input.
- **States**:
  - *Loading*: Submit button shows a spinner/disabled state while the auth request is in flight.
  - *Error*: Clear inline error banner (e.g., `"Invalid email or password"`) on 401/400/500 responses.
  - *Offline*: Submitting while offline displays `"You appear to be offline. Check your connection and try again."`

### 3.2 Screen: Today
**Story**: As a user, I want to add a habit by typing only its name and mark my habits Done or Missed in under 30 seconds.
- **Given** I am on the Today screen
  **When** I type a habit name (1–60 chars) and submit
  **Then** the habit is created with `startDate = today` (in my timezone) and appears immediately in Today's active list.
- **Given** I try to add a duplicate habit name (case-insensitive) or an empty/over-60-char name
  **When** I submit
  **Then** creation is blocked and a clear validation message is shown.
- **Given** an active habit on Today (or `today - 1` / `today - 2` via the day switcher)
  **When** I tap **Done**, **Missed**, or clear back to **Unmarked**, or add/edit a note (≤ 200 chars)
  **Then** the log is saved and UI updates immediately.
- **Given** I view a day older than `today - 2`
  **When** I inspect that day's logs
  **Then** mark/note controls are disabled (read-only) with a clear indicator that the 3-day editing window has closed.
- **States**:
  - *Empty*: When no active habits exist, show a clean prompt: `"No active habits yet. Type a habit name above to start."`
  - *Loading*: Show skeleton rows matching the habit card layout while fetching Today's data.
  - *Error*: Show a retryable error banner if loading or saving fails; revert optimistic state on save failure.
  - *Offline*: Show an offline indicator banner; disable or queue mutations clearly without silently dropping marks.

### 3.3 Screen: Proof (Dashboard)
**Story**: As a user, I want to see honest, measurable proof of my overall discipline across time windows and a daily intensity heatmap.
- **Given** I am on the Proof dashboard
  **When** I select a time window (`7`, `30`, `90`, or `All time`)
  **Then** overall completion %, total done, and per-habit summaries update to reflect that window using server-computed stats.
- **Given** a habit has `0` eligible days (e.g., created today and still unmarked)
  **When** its completion % is displayed
  **Then** it displays `"no data yet"` instead of `0%`.
- **Given** I have active habits over multiple days
  **When** I view the heatmap
  **Then** each day displays intensity equal to `habits done / habits active that day`.
- **States**:
  - *Empty*: When there are no active habits (or no eligible days yet), show `"no data yet"` and a link to add a habit on Today.
  - *Loading*: Show skeleton placeholders for summary cards, heatmap, and habit rows.
  - *Error*: Show an error state with a `"Retry"` button if stats fail to load.
  - *Offline*: Show cached data if available with a `"Viewing offline — data may be outdated"` notice, or an offline message if uncached.

### 3.4 Screen: Habit Detail
**Story**: As a user, I want to inspect a single habit's streaks, total done, and history, and rename or archive it.
- **Given** I tap a habit from Today or Proof
  **When** Habit Detail loads
  **Then** I see its **Current streak**, **Best streak**, **Total done**, **Completion %** (for `7`, `30`, `90`, `All time`), and day-by-day history with notes.
- **Given** I edit the habit's name to a valid, unique (case-insensitive) name
  **When** I save
  **Then** the updated name is persisted and reflected across all screens.
- **Given** I archive an active habit
  **When** I confirm archive
  **Then** the habit disappears from Today and overall Proof stats, while its history remains accessible in an Archived section.
- **States**:
  - *Empty*: For a brand-new unmarked habit, show `"no data yet"` for completion %, `0` for streaks/total done, and `"No logs recorded yet."`
  - *Loading*: Skeleton view for metric cards and history list.
  - *Error*: Error banner with retry if the habit fails to load (or `"Habit not found"` on 404).
  - *Offline*: Read-only notice if offline; disable rename/archive/log edits while disconnected.

### 3.5 Screen: Settings
**Story**: As a user, I want to manage my timezone and account session so my habit days align with my local calendar.
- **Given** I am on Settings
  **When** I change my timezone (e.g., `Asia/Kolkata`) and save
  **Then** all `"YYYY-MM-DD"` day boundaries (Today, 3-day edit window, streaks, stats) use the updated timezone.
- **Given** I tap **Log out**
  **When** the request completes
  **Then** my session cookie is cleared and I am redirected to Login.
- **States**:
  - *Empty*: N/A (always shows current user email and timezone).
  - *Loading*: Disable form controls / show loading indicator while fetching or saving settings.
  - *Error*: Inline error message if timezone update or logout fails.
  - *Offline*: Disable timezone save and show offline notice.
