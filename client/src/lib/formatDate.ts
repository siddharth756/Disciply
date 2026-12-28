const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/**
 * Formats a "YYYY-MM-DD" calendar string as "DD Mon YYYY" (e.g. "28 Dec 2026").
 */
export function formatDisplayDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = parts[2];
  const monthName = SHORT_MONTHS[monthIdx];
  if (!year || !day || !monthName) return dateStr;
  return `${day} ${monthName} ${year}`;
}

/**
 * Formats a "YYYY-MM-DD" calendar string as "DD Mon" (e.g. "28 Dec").
 */
export function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const monthIdx = Number(parts[1]) - 1;
  const day = parts[2];
  const monthName = SHORT_MONTHS[monthIdx];
  if (!day || !monthName) return dateStr;
  return `${day} ${monthName}`;
}
