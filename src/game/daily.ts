/**
 * The daily mosaic is the same board for every player on a UTC day. Keep the date of the
 * last daily that was solved, so the calendar can show a check mark until the next day.
 */
export const DAILY_COMPLETE_KEY = 'mosaic-plus-daily-complete-v1';
/** Every completed daily day, newest last, for the streak calendar. */
export const DAILY_DAYS_KEY = 'mosaic-plus-daily-days-v1';
export const MAX_DAILY_DAYS = 400;
const DAY_MS = 86_400_000;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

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
  recordDailyDay(date, storage);
}

/** The completed daily days, oldest first. Bad values are dropped. */
export function loadDailyDays(storage: DailyStorage | null = browserStorage()): string[] {
  try {
    const raw = storage?.getItem(DAILY_DAYS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const days = new Set<string>();
    for (const value of parsed) {
      if (typeof value === 'string' && DATE_KEY.test(value)) days.add(value);
    }
    return [...days].sort().slice(-MAX_DAILY_DAYS);
  } catch {
    return [];
  }
}

/** Adds one UTC day to the streak history. A repeat or a failure changes nothing else. */
export function recordDailyDay(
  date: Date = new Date(),
  storage: DailyStorage | null = browserStorage(),
): string[] {
  const key = dailyCompleteKey(date);
  const days = loadDailyDays(storage);
  if (!key || days.includes(key)) return days;
  const next = [...days, key].sort().slice(-MAX_DAILY_DAYS);
  try {
    storage?.setItem(DAILY_DAYS_KEY, JSON.stringify(next));
  } catch {
    // The streak is a nicety. A blocked store does not stop the game.
  }
  return next;
}

function dayNumber(key: string): number | null {
  if (!DATE_KEY.test(key)) return null;
  const [year, month, day] = key.split('-').map(Number);
  const time = Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
  return Number.isFinite(time) ? Math.floor(time / DAY_MS) : null;
}

/**
 * The run of days that ends today (or yesterday, before today is solved) and the longest
 * run ever. Days are UTC day numbers, so a daylight saving change cannot break a streak.
 */
export function dailyStreak(
  days: readonly string[],
  date: Date = new Date(),
): { current: number; best: number } {
  const numbers = [...new Set(days.map(dayNumber).filter((value): value is number => value !== null))]
    .sort((left, right) => left - right);
  let best = 0;
  let run = 0;
  let previous: number | null = null;
  for (const number of numbers) {
    run = previous !== null && number === previous + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = number;
  }

  const today = dayNumber(dailyCompleteKey(date));
  if (today === null || numbers.length === 0) return { current: 0, best };
  const present = new Set(numbers);
  let cursor = present.has(today) ? today : today - 1;
  let current = 0;
  while (present.has(cursor)) {
    current += 1;
    cursor -= 1;
  }
  return { current, best };
}
