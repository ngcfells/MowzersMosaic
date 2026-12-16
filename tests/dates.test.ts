import { describe, expect, it } from 'vitest';
import { dateFromDayLabel, utcDayKey } from '../src/game/dates';
import { dailyLabel } from '../src/game/share';

describe('day labels', () => {
  it('reads back the label of any UTC day', () => {
    for (const day of [Date.UTC(2026, 0, 1), Date.UTC(2026, 11, 31), Date.UTC(2028, 1, 29)]) {
      const date = new Date(day);
      expect(utcDayKey(dateFromDayLabel(dailyLabel(date)) ?? new Date(NaN))).toBe(utcDayKey(date));
    }
  });

  it('rejects text that is not a day', () => {
    for (const text of ['', 'today', '31 February 2026', '1 Smarch 2026', '2026-12-14']) {
      expect(dateFromDayLabel(text), text).toBeNull();
    }
  });
});
