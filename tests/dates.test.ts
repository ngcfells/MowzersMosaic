import { describe, expect, it } from 'vitest';
import { dateFromDayLabel, localDayKey } from '../src/game/dates';
import { dailyLabel } from '../src/game/share';

describe('day labels', () => {
  it('runs in a zone behind UTC', () => {
    expect(new Date(2026, 11, 14).getTimezoneOffset()).toBeGreaterThan(0);
  });

  it('reads back the label of any local day, late evening included', () => {
    for (const date of [
      new Date(2026, 0, 1, 0, 0),
      new Date(2026, 11, 31, 23, 30),
      new Date(2028, 1, 29, 21, 0),
    ]) {
      expect(localDayKey(dateFromDayLabel(dailyLabel(date)) ?? new Date(NaN))).toBe(
        localDayKey(date),
      );
    }
  });

  it('rejects text that is not a day', () => {
    for (const text of ['', 'today', '31 February 2026', '1 Smarch 2026', '2026-12-14']) {
      expect(dateFromDayLabel(text), text).toBeNull();
    }
  });
});
