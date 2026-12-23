import { describe, expect, it } from 'vitest';
import {
  SEASONS,
  activeHolidays,
  findHoliday,
  sanitizeSeasons,
  seasonOfPack,
  setHoliday,
  turnSeasonOff,
  turnSeasonOn,
  type HolidayId,
  type Season,
} from '../src/seasons';
import { themeIsAccessible } from '../src/ui/theme';

/** A season of three holidays, whatever the real one has at the moment. */
const [A, B, C] = ['christmas', 'b', 'c'] as HolidayId[] as [HolidayId, HolidayId, HolidayId];
const base = SEASONS[0]!.holidays[0]!;
const THREE: Season[] = [{ id: 'winter-2026', name: 'Test', holidays: [A, B, C].map((id) => ({ ...base, id })) }];
const on = () => turnSeasonOn([], 'winter-2026', THREE);

describe('seasons', () => {
  it('has readable colors for every holiday, and a pack of its own for each', () => {
    const holidays = SEASONS.flatMap((season) => season.holidays);
    for (const holiday of holidays) {
      expect(themeIsAccessible(holiday.theme), holiday.id).toBe(true);
      expect(seasonOfPack(holiday.pack)).not.toBeNull();
      expect(findHoliday(holiday.id)).toBe(holiday);
    }
    expect(new Set(holidays.map((holiday) => holiday.pack)).size).toBe(holidays.length);
    expect(seasonOfPack('nature')).toBeNull();
    expect(seasonOfPack(undefined)).toBeNull();
  });

  it('switches on with every holiday checked, and the first one last so its colors show', () => {
    expect(activeHolidays(on())).toEqual([B, C, A]);
    expect(turnSeasonOff(on(), 'winter-2026')).toEqual([]);
    // Off and on again brings them all back.
    const fewer = setHoliday(on(), 'winter-2026', B, false);
    expect(activeHolidays(turnSeasonOn(turnSeasonOff(fewer, 'winter-2026'), 'winter-2026', THREE))).toEqual([B, C, A]);
  });

  it('puts a holiday just checked last, and goes off with the last one unchecked', () => {
    let list = setHoliday(on(), 'winter-2026', B, false);
    expect(activeHolidays(list)).toEqual([C, A]);
    expect(list[0]!.off).toEqual([B]);
    list = setHoliday(list, 'winter-2026', B, true);
    expect(activeHolidays(list)).toEqual([C, A, B]);
    expect(list[0]!.off).toEqual([]);
    for (const id of [A, B, C]) list = setHoliday(list, 'winter-2026', id, false);
    expect(list).toEqual([]);
    expect(setHoliday([], 'winter-2026', A, true)).toEqual([]);
  });

  it('starts with the season on, and brings a holiday that is new since checked, but not on top', () => {
    expect(activeHolidays(sanitizeSeasons(undefined, THREE))).toEqual([B, C, A]);
    expect(sanitizeSeasons([], THREE)).toEqual([]);
    const saved = [{ id: 'winter-2026', on: [A], off: [B] }];
    expect(sanitizeSeasons(saved, THREE)).toEqual([{ id: 'winter-2026', on: [C, A], off: [B] }]);
  });

  it('drops what it does not know, and never keeps a season with nothing checked', () => {
    const odd = [null, 7, { id: 'gone', on: [A] }, { id: 'winter-2026', on: [A, A, 'x', B], off: [B, C, 5] }, { id: 'winter-2026', on: [C] }];
    expect(sanitizeSeasons(odd, THREE)).toEqual([{ id: 'winter-2026', on: [A], off: [B, C] }]);
    expect(sanitizeSeasons([{ id: 'winter-2026', on: [], off: [A, B, C] }], THREE)).toEqual([]);
  });
});
