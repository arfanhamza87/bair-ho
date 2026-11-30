/**
 * Small, deterministic date helpers (local device time; Bangladesh users are on
 * Asia/Dhaka). Formatting is manual so it looks the same on every device.
 */
export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
export const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** The date at a given minute of the day, e.g. withMinutes(d, 630) → 10:30. */
export function withMinutes(day: Date, minutesOfDay: number): Date {
  const date = startOfDay(day);
  date.setMinutes(minutesOfDay);
  return date;
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** "10:30 AM" */
export function formatTime(minutes: number): string {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** "Mon, 1 Dec" */
export function formatShortDate(date: Date): string {
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

/** "Mon, 1 Dec · 10:30 AM" */
export function formatDateTime(date: Date): string {
  return `${formatShortDate(date)} · ${formatTime(minutesOfDay(date))}`;
}

/** "Monday, 1 December 2026" (screen readers). */
export function formatLongDate(date: Date): string {
  return `${WEEKDAYS_LONG[date.getDay()]}, ${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

/** "3 hours", "1 day", "2 months" */
export function formatDuration(period: 'hour' | 'day' | 'month', units: number): string {
  const word = period === 'hour' ? 'hour' : period === 'day' ? 'day' : 'month';
  return `${units} ${word}${units === 1 ? '' : 's'}`;
}
