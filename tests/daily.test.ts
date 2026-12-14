import { describe, expect, it } from 'vitest';
import {
  DAILY_COMPLETE_KEY,
  completedDailyKey,
  dailyCompleteKey,
  isDailyComplete,
  markDailyComplete,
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

describe('daily completion', () => {
  it('uses the UTC day', () => {
    expect(dailyCompleteKey(new Date(Date.UTC(2026, 11, 14, 23, 59)))).toBe('2026-12-14');
    expect(dailyCompleteKey(new Date(Date.UTC(2027, 0, 1, 0, 1)))).toBe('2027-01-01');
  });

  it('remembers only the daily that was marked', () => {
    const storage = memoryStorage();
    const today = new Date(Date.UTC(2026, 11, 14, 12));
    const tomorrow = new Date(Date.UTC(2026, 11, 15, 12));

    expect(isDailyComplete(today, storage)).toBe(false);
    markDailyComplete(today, storage);
    expect(completedDailyKey(storage)).toBe('2026-12-14');
    expect(isDailyComplete(today, storage)).toBe(true);
    expect(isDailyComplete(tomorrow, storage)).toBe(false);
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

  it('stores one key for the current UTC day', () => {
    const values = new Map<string, string>();
    markDailyComplete(new Date(Date.UTC(2026, 11, 14)), {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    });
    expect(values.get(DAILY_COMPLETE_KEY)).toBe('2026-12-14');
  });
});
