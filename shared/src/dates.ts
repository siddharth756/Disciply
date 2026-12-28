const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Checks that a string is a valid Gregorian calendar date in YYYY-MM-DD format
 * (e.g. rejects "2026-02-30" or "2026-13-01").
 */
export function isValidCalendarDate(value: string): boolean {
  if (!DATE_RE.test(value)) {
    return false;
  }
  const parts = value.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Validates an IANA timezone identifier (e.g. "Asia/Kolkata", "UTC", "America/New_York").
 */
export function isValidTimezone(tz: string): boolean {
  if (!tz || tz.length > 100) {
    return false;
  }
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns today's calendar date ("YYYY-MM-DD") in the given IANA timezone.
 * Never uses Date.prototype.toISOString() for day calculation.
 */
export function getTodayInTimezone(timezone: string, now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

/**
 * Adds a signed integer number of calendar days to a YYYY-MM-DD string.
 */
export function addDays(dateStr: string, delta: number): string {
  const parts = dateStr.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const dt = new Date(Date.UTC(year, month - 1, day + delta));
  const y = String(dt.getUTCFullYear()).padStart(4, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Signed difference in calendar days: (to - from).
 * Positive when `to` is after `from`.
 */
export function diffDays(from: string, to: string): number {
  const f = from.split('-').map(Number);
  const t = to.split('-').map(Number);
  const msFrom = Date.UTC(f[0] ?? 0, (f[1] ?? 1) - 1, f[2] ?? 1);
  const msTo = Date.UTC(t[0] ?? 0, (t[1] ?? 1) - 1, t[2] ?? 1);
  return Math.round((msTo - msFrom) / 86_400_000);
}

/**
 * Inclusive list of YYYY-MM-DD dates from `from` to `to`.
 * Returns [] if `from > to`.
 */
export function listDateRange(from: string, to: string): string[] {
  if (from > to) {
    return [];
  }
  const total = diffDays(from, to) + 1;
  const result: string[] = [];
  for (let i = 0; i < total; i++) {
    result.push(addDays(from, i));
  }
  return result;
}
