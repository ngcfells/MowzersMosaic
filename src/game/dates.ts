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

/**
 * A stable key for the player's own calendar day, such as 2026-12-14, or '' for a bad date.
 * The daily mosaic runs on this day, so it changes at the player's midnight.
 */
export function localDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return '';
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** The holiday season: Thanksgiving (the fourth Thursday of November) through New Year's Day, on the player's calendar. */
export function isHolidaySeason(date: Date): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 0) return day === 1;
  if (month === 11) return true;
  if (month !== 10) return false;
  const firstWeekday = new Date(date.getFullYear(), 10, 1).getDay();
  return day >= 22 + ((4 - firstWeekday + 7) % 7);
}

/** Local midnight of the day a label such as "13 December 2026" names, or null. */
export function dateFromDayLabel(label: string): Date | null {
  const match = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(label.trim());
  if (!match) return null;
  const month = (MONTH_NAMES as readonly string[]).indexOf(match[2] ?? '');
  if (month < 0) return null;
  const day = Number(match[1]);
  const year = Number(match[3]);
  const date = new Date(year, month, day);
  return date.getDate() === day ? date : null;
}
