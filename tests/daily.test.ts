import { describe, expect, it } from 'vitest';
import {
  BEFORE_DAILY_KEY,
  DAILY_COMPLETE_KEY,
  completedDailyKey,
  dailyCompleteKey,
  dailyStreak,
  isDailyComplete,
  loadBoardBeforeDaily,
  loadDailyDays,
  markDailyComplete,
  recordDailyDay,
  rememberBoardBeforeDaily,
} from '../src/game/daily';

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
}

describe('the board played before the daily', () => {
  it('comes back with its size and level, and nothing else of the puzzle', () => {
    const storage = memoryStorage();
    expect(loadBoardBeforeDaily(storage)).toBeNull();
    const board = { width: 6, height: 10, difficulty: 'small', clueRatio: 0.4, tafLevel: 'insane' } as const;
    rememberBoardBeforeDaily({ ...board, solution: [1, 0] } as typeof board, storage);
    expect(loadBoardBeforeDaily(storage)).toEqual(board);
    expect(storage.getItem(BEFORE_DAILY_KEY)).not.toContain('solution');
  });

  it('is left out when the saved value makes no sense', () => {
    const storage = memoryStorage();
    const good = { width: 6, height: 10, difficulty: 'small', clueRatio: 0.4 };
    for (const bad of [null, 7, { ...good, width: 900 }, { ...good, height: 2.5 }, { ...good, difficulty: 'x' }, { ...good, clueRatio: 0 }]) {
      storage.setItem(BEFORE_DAILY_KEY, JSON.stringify(bad));
      expect(loadBoardBeforeDaily(storage)).toBeNull();
    }
    storage.setItem(BEFORE_DAILY_KEY, JSON.stringify({ ...good, tafLevel: 'x' }));
    expect(loadBoardBeforeDaily(storage)).toEqual(good);
  });
});

describe('daily completion', () => {
  it('uses the player\'s own calendar day', () => {
    expect(dailyCompleteKey(new Date(2026, 11, 14, 23, 59))).toBe('2026-12-14');
    expect(dailyCompleteKey(new Date(2027, 0, 1, 0, 1))).toBe('2027-01-01');
    // 21:00 in New York is already the next UTC day, but still the player's evening.
    expect(dailyCompleteKey(new Date('2026-12-14T21:00:00-05:00'))).toBe('2026-12-14');
  });

  it('is not complete the next morning after an evening finish', () => {
    const storage = memoryStorage();
    markDailyComplete(new Date('2026-12-14T21:00:00-05:00'), storage);
    expect(isDailyComplete(new Date('2026-12-14T23:00:00-05:00'), storage)).toBe(true);
    expect(isDailyComplete(new Date('2026-12-15T08:00:00-05:00'), storage)).toBe(false);
  });

  it('remembers only the daily that was marked', () => {
    const storage = memoryStorage();
    const today = new Date(2026, 11, 14, 12);
    const tomorrow = new Date(2026, 11, 15, 12);

    expect(isDailyComplete(today, storage)).toBe(false);
    markDailyComplete(today, storage);
    expect(completedDailyKey(storage)).toBe('2026-12-14');
    expect(isDailyComplete(today, storage)).toBe(true);
    expect(isDailyComplete(tomorrow, storage)).toBe(false);
  });

  it('credits a daily finished after midnight to its own day without unmarking a later one', () => {
    const storage = memoryStorage();
    const yesterday = new Date(2026, 11, 14);
    const today = new Date(2026, 11, 15, 12);

    markDailyComplete(today, storage);
    markDailyComplete(yesterday, storage);
    expect(completedDailyKey(storage)).toBe('2026-12-15');
    expect(isDailyComplete(today, storage)).toBe(true);
    expect(loadDailyDays(storage)).toEqual(['2026-12-14', '2026-12-15']);
    expect(dailyStreak(loadDailyDays(storage), today)).toEqual({ current: 2, best: 2 });
  });

  it('ignores missing or damaged storage', () => {
    const storage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(isDailyComplete(new Date(), storage)).toBe(false);
    expect(() => markDailyComplete(new Date(), storage)).not.toThrow();
    expect(completedDailyKey(null)).toBe('');
    expect(completedDailyKey({ getItem: () => 'not-a-date', setItem: () => {} })).toBe(
      'not-a-date',
    );
  });

  it('keeps a history of the days that were finished', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
    };
    markDailyComplete(new Date(2026, 11, 12), storage);
    recordDailyDay(new Date(2026, 11, 13), storage);
    // A repeated day is not stored twice.
    recordDailyDay(new Date(2026, 11, 13), storage);
    markDailyComplete(new Date(2026, 11, 14), storage);
    expect(loadDailyDays(storage)).toEqual(['2026-12-12', '2026-12-13', '2026-12-14']);
  });

  it('counts the current run and the longest run of daily days', () => {
    const today = new Date(2026, 11, 14, 9);
    expect(
      dailyStreak(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'], today),
    ).toEqual({ current: 5, best: 5 });
    expect(
      dailyStreak(['2026-11-01', '2026-11-02', '2026-11-03', '2026-12-13'], today),
    ).toEqual({ current: 1, best: 3 });
    // A missed day breaks the run.
    expect(dailyStreak(['2026-12-11', '2026-12-12'], today)).toEqual({ current: 0, best: 2 });
    expect(dailyStreak([], today)).toEqual({ current: 0, best: 0 });
  });

  it('stores one key for the current UTC day', () => {
    const values = new Map<string, string>();
    markDailyComplete(new Date(2026, 11, 14), {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    });
    expect(values.get(DAILY_COMPLETE_KEY)).toBe('2026-12-14');
  });
});
