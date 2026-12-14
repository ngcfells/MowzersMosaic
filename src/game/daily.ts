/**
 * The daily mosaic is the same board for every player on a UTC day. Keep the date of the
 * last daily that was solved, so the calendar can show a check mark until the next day.
 */
export const DAILY_COMPLETE_KEY = 'mosaic-plus-daily-complete-v1';

type DailyStorage = Pick<Storage, 'getItem' | 'setItem'>;

function browserStorage(): DailyStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

const pad2 = (value: number) => String(value).padStart(2, '0');

/** A stable key for the UTC day, such as 2026-12-14. */
export function dailyCompleteKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return '';
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function completedDailyKey(
  storage: DailyStorage | null = browserStorage(),
): string {
  try {
    const raw = storage?.getItem(DAILY_COMPLETE_KEY) ?? '';
    return raw.trim().slice(0, 10);
  } catch {
    return '';
  }
}

export function isDailyComplete(
  date: Date = new Date(),
  storage: DailyStorage | null = browserStorage(),
): boolean {
  const key = dailyCompleteKey(date);
  return key !== '' && completedDailyKey(storage) === key;
}

/** Saves today's UTC date. A failure leaves the game playable. */
export function markDailyComplete(
  date: Date = new Date(),
  storage: DailyStorage | null = browserStorage(),
): void {
  const key = dailyCompleteKey(date);
  if (!key) return;
  try {
    storage?.setItem(DAILY_COMPLETE_KEY, key);
  } catch {
    // The board is still complete. Only the calendar mark is lost.
  }
}
