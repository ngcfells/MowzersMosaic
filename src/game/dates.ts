/** Month names, January first. Take the first three letters for a short name. */
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const pad2 = (value: number): string => String(value).padStart(2, '0');

/** A stable key for the UTC day, such as 2026-12-14, or '' for a bad date. */
export function utcDayKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return '';
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** The UTC day a label such as "13 December 2026" names, or null. */
export function dateFromDayLabel(label: string): Date | null {
  const match = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(label.trim());
  if (!match) return null;
  const month = (MONTH_NAMES as readonly string[]).indexOf(match[2] ?? '');
  if (month < 0) return null;
  const day = Number(match[1]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));
  return date.getUTCDate() === day ? date : null;
}
