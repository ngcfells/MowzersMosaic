import { describe, expect, it } from 'vitest';
import { dateFromDayLabel, isHolidaySeason, localDayKey } from '../src/game/dates';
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

describe('the holiday season', () => {
  it('runs from Thanksgiving through New Year, every year', () => {
    // Thanksgiving: 26 November 2026, 25 November 2027, 28 November 2030 (the latest), 22 November 2029 (the earliest).
    for (const [year, day] of [[2026, 26], [2027, 25], [2029, 22], [2030, 28]] as const) {
      expect(isHolidaySeason(new Date(year, 10, day - 1, 23, 59)), `${year} before`).toBe(false);
      expect(isHolidaySeason(new Date(year, 10, day)), `${year} first day`).toBe(true);
      expect(isHolidaySeason(new Date(year, 11, 24)), `${year} December`).toBe(true);
      expect(isHolidaySeason(new Date(year + 1, 0, 1, 23, 59)), `${year} last day`).toBe(true);
      expect(isHolidaySeason(new Date(year + 1, 0, 2)), `${year} after`).toBe(false);
    }
  });

  it('is off from February to October', () => {
    for (let month = 1; month < 10; month += 1) expect(isHolidaySeason(new Date(2027, month, 15))).toBe(false);
  });
});
