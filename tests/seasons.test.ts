import { describe, expect, it, vi } from 'vitest';
import {
  SEASONS,
  activeHolidays,
  findHoliday,
  inOrder,
  followTheYear,
  holidayOpen,
  sanitizeSeasons,
  seasonOfMonth,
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
const THREE: Season[] = [{ id: 'winter-2026', name: 'Test', months: [11, 0, 1], holidays: [A, B, C].map((id) => ({ ...base, id })) }];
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
    expect(activeHolidays(sanitizeSeasons(undefined, THREE, new Date(2026, 11, 20)))).toEqual([B, C, A]);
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

describe('the seasons through the year', () => {
  it('start a new player with the season of the day, and no month has two', () => {
    for (let month = 0; month < 12; month += 1) {
      expect(SEASONS.filter(({ months }) => months.includes(month)).length, String(month)).toBeLessThanOrEqual(1);
      const first = seasonOfMonth(month);
      const now = new Date(2027, month, 10);
      expect(sanitizeSeasons(undefined, SEASONS, now).map(({ id }) => id)).toEqual(first ? [first] : []);
      // Someone who has turned every season off is not given another as the year goes on.
      expect(sanitizeSeasons([], SEASONS, now)).toEqual([]);
    }
    expect([11, 0, 1].map((month) => seasonOfMonth(month))).toEqual(['winter-2026', 'winter-2026', 'winter-2026']);
    expect(seasonOfMonth(3)).toBe('spring-2027');
  });

  it('go on by the date: the season of the day gives its place to the next, and the player’s own choices stay', () => {
    const ids = (list: readonly { id: string }[]) => list.map(({ id }) => id);
    const on = (...list: ('winter-2026' | 'spring-2027' | 'summer' | 'ramadan')[]) => list.reduce((all, id) => turnSeasonOn(all, id), [] as ReturnType<typeof turnSeasonOn>);
    const spring = followTheYear(on('winter-2026'), 'winter-2026', 'spring-2027');
    expect(spring).toEqual(on('spring-2027'));
    expect(ids(followTheYear(on('ramadan', 'winter-2026', 'summer'), 'winter-2026', 'spring-2027'))).toEqual(['ramadan', 'spring-2027', 'summer']);
    // On already: it stays as the player has it, and the one that is over goes.
    const some = setHoliday(on('winter-2026', 'spring-2027'), 'spring-2027', 'easter', false);
    expect(followTheYear(some, 'winter-2026', 'spring-2027')).toEqual(some.slice(1));
    // Turned off, or another one chosen in its place: nothing comes by itself.
    expect(followTheYear([], 'winter-2026', 'spring-2027')).toEqual([]);
    expect(ids(followTheYear(on('summer'), 'winter-2026', 'spring-2027'))).toEqual(['summer']);
    // The same season: what is unchecked stays unchecked.
    const less = setHoliday(on('winter-2026'), 'winter-2026', 'yule', false);
    expect(followTheYear(less, 'winter-2026', 'winter-2026')).toEqual(less);
  });

  it('are listed from the present one on, and Ramadan and Eid, which moves, always last', () => {
    for (let month = 0; month < 12; month += 1) {
      const list = inOrder(month).map(({ id }) => id);
      expect(list).toHaveLength(SEASONS.length);
      expect(list.at(-1)).toBe('ramadan');
      const first = seasonOfMonth(month);
      if (first) expect(list[0]).toBe(first);
    }
    expect(inOrder(4)[0]!.id).toBe('spring-2027');
    expect(inOrder(1)[1]!.id).toBe('spring-2027');
  });

  it('have Festivus in Winter, unchecked for who had unchecked it before it came there', () => {
    const winter = (raw: unknown) => sanitizeSeasons(raw).find(({ id }) => id === 'winter-2026')!;
    const saved = { id: 'winter-2026', on: ['winter'], off: ['christmas'] };
    expect(winter([saved, { id: 'ramadan', on: ['ramadan', 'festivus'], off: [] }]).on).toContain('festivus');
    expect(winter([saved, { id: 'ramadan', on: ['ramadan'], off: ['festivus'] }]).off).toEqual(['christmas', 'festivus']);
    // Checked again in Winter: that holds.
    expect(winter([{ ...saved, on: ['winter', 'festivus'] }, { id: 'ramadan', on: ['ramadan'], off: ['festivus'] }]).on).toContain('festivus');
  });

  it('keep Ramadan and Eid for who had it checked in Spring, and only for them', () => {
    const had = sanitizeSeasons([{ id: 'spring-2027', on: ['ramadan', 'valentine'], off: ['easter'] }]);
    expect(had.map(({ id }) => id)).toEqual(['spring-2027', 'ramadan']);
    // The others of its row come with it, and its colors show.
    expect(had[1]).toEqual({ id: 'ramadan', on: ['eid-al-adha', 'galungan', 'friday-13', 'birthday', 'ramadan'], off: [] });
    expect(had[0]!.on).not.toContain('ramadan');
    // Nothing else checked: Spring itself goes off.
    const alone = [{ id: 'spring-2027', on: ['ramadan'], off: ['valentine', 'presidents', 'patrick', 'easter'] }];
    expect(sanitizeSeasons(alone).map(({ id }) => id)).toEqual(['ramadan']);
    expect(sanitizeSeasons([{ id: 'spring-2027', on: ['valentine'], off: ['ramadan'] }]).map(({ id }) => id)).toEqual(['spring-2027']);
    // Once turned off it does not come back.
    expect(sanitizeSeasons(sanitizeSeasons([{ id: 'spring-2027', on: ['valentine'], off: [] }])).map(({ id }) => id)).toEqual(['spring-2027']);
  });

  it('show May the Fourth on May 4 and 5 alone, and keep it checked meanwhile', () => {
    for (const day of [new Date(2027, 4, 4, 23, 59), new Date(2027, 4, 5, 23, 59)]) expect(holidayOpen('fourth', day)).toBe(true);
    for (const day of [new Date(2027, 4, 3), new Date(2027, 4, 6), new Date(2027, 3, 4)]) expect(holidayOpen('fourth', day)).toBe(false);
    expect(holidayOpen('cinco', new Date(2027, 0, 1))).toBe(true);
    vi.useFakeTimers({ now: new Date(2027, 4, 6) });
    const spring = turnSeasonOn([], 'spring-2027');
    expect(spring[0]!.on).toContain('fourth');
    expect(activeHolidays(spring)).not.toContain('fourth');
    const alone = [{ id: 'spring-2027' as const, on: ['fourth' as const, 'cinco' as const], off: [] }];
    // The last one that can be seen, unchecked: the season is off.
    expect(setHoliday(alone, 'spring-2027', 'cinco', false)).toEqual([]);
    vi.setSystemTime(new Date(2027, 4, 4));
    expect(activeHolidays(spring)).toContain('fourth');
    expect(activeHolidays(setHoliday(alone, 'spring-2027', 'cinco', false))).toEqual(['fourth']);
    vi.useRealTimers();
  });
});
