import { localDayKey } from './dates';
import { browserStorage, readJson, readText, writeJson, writeText } from './local-store';
import { isTafLevel } from './taf-levels';
import { MAX_BOARD_SIZE, MIN_BOARD_SIZE, isDifficultyId, type Puzzle } from './types';

/**
 * The daily mosaic is the same board for every player on a calendar date, changing at each
 * player's own midnight. Keep the date of the
 * last daily that was solved, so the calendar can show a check mark until the next day.
 */
export const DAILY_COMPLETE_KEY = 'mosaic-plus-daily-complete-v1';
/** Every completed daily day, newest last, for the streak calendar. */
export const DAILY_DAYS_KEY = 'mosaic-plus-daily-days-v1';
export const MAX_DAILY_DAYS = 400;
/** The kind of board that was in play when the daily was opened. */
export const BEFORE_DAILY_KEY = 'mosaic-plus-before-daily-v1';
const DAY_MS = 86_400_000;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

type DailyStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** A stable key for the player's calendar day, such as 2026-12-14. */
export function dailyCompleteKey(date: Date = new Date()): string {
  return localDayKey(date);
}

export function completedDailyKey(
  storage: DailyStorage | null = browserStorage(),
): string {
  return (readText(DAILY_COMPLETE_KEY, storage) ?? '').trim().slice(0, 10);
}

export function isDailyComplete(
  date: Date = new Date(),
  storage: DailyStorage | null = browserStorage(),
): boolean {
  const key = dailyCompleteKey(date);
  return key !== '' && completedDailyKey(storage) === key;
}

/**
 * Saves the date of the daily that was solved: today's by default, or an
 * earlier day's when that board is finished after midnight. A later day that
 * is already marked keeps its mark. A failure leaves the game playable.
 */
export function markDailyComplete(
  date: Date = new Date(),
  storage: DailyStorage | null = browserStorage(),
): void {
  const key = dailyCompleteKey(date);
  if (!key) return;
  const marked = completedDailyKey(storage);
  // ISO day keys sort by date. The board is still complete if this fails.
  if (!DATE_KEY.test(marked) || key >= marked) writeText(DAILY_COMPLETE_KEY, key, storage);
  recordDailyDay(date, storage);
}

/** The completed daily days, oldest first. Bad values are dropped. */
export function loadDailyDays(storage: DailyStorage | null = browserStorage()): string[] {
  const parsed = readJson(DAILY_DAYS_KEY, storage);
  if (!Array.isArray(parsed)) return [];
  const days = new Set<string>();
  for (const value of parsed) {
    if (typeof value === 'string' && DATE_KEY.test(value)) days.add(value);
  }
  return [...days].sort().slice(-MAX_DAILY_DAYS);
}

/** Adds one calendar day to the streak history. A repeat or a failure changes nothing else. */
export function recordDailyDay(
  date: Date = new Date(),
  storage: DailyStorage | null = browserStorage(),
): string[] {
  const key = dailyCompleteKey(date);
  const days = loadDailyDays(storage);
  if (!key || days.includes(key)) return days;
  const next = [...days, key].sort().slice(-MAX_DAILY_DAYS);
  // The streak is a nicety. A blocked store does not stop the game.
  writeJson(DAILY_DAYS_KEY, next, storage);
  return next;
}

/** What New puzzle needs to make another board like this one. */
export type BoardKind = Pick<Puzzle, 'width' | 'height' | 'difficulty' | 'clueRatio' | 'tafLevel'>;

/** Keeps the size and level being left for the daily, so New puzzle can go back to them. */
export function rememberBoardBeforeDaily(
  board: BoardKind,
  storage: DailyStorage | null = browserStorage(),
): void {
  const { width, height, difficulty, clueRatio, tafLevel } = board;
  writeJson(BEFORE_DAILY_KEY, { width, height, difficulty, clueRatio, tafLevel }, storage);
}

/** The kind of board played before the daily, or null when there is none or it makes no sense. */
export function loadBoardBeforeDaily(
  storage: DailyStorage | null = browserStorage(),
): BoardKind | null {
  const saved = readJson(BEFORE_DAILY_KEY, storage);
  if (!saved || typeof saved !== 'object') return null;
  const { width, height, difficulty, clueRatio, tafLevel } = saved as Record<string, unknown>;
  const isSide = (value: unknown): value is number =>
    Number.isInteger(value) && (value as number) >= MIN_BOARD_SIZE && (value as number) <= MAX_BOARD_SIZE;
  if (!isSide(width) || !isSide(height) || !isDifficultyId(difficulty)) return null;
  if (typeof clueRatio !== 'number' || !(clueRatio > 0 && clueRatio <= 1)) return null;
  return { width, height, difficulty, clueRatio, ...(isTafLevel(tafLevel) ? { tafLevel } : {}) };
}

function dayNumber(key: string): number | null {
  if (!DATE_KEY.test(key)) return null;
  const [year, month, day] = key.split('-').map(Number);
  const time = Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
  return Number.isFinite(time) ? Math.floor(time / DAY_MS) : null;
}

/**
 * The run of days that ends today (or yesterday, before today is solved) and the longest
 * run ever. Date keys count as UTC day numbers, so a daylight saving change cannot break a streak.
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
