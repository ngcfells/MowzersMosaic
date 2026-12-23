/**
 * The seasons (docs/superpowers/specs/2026-12-22-seasons-design.md): each holds a few holidays the player can check one
 * by one. This file is part of the main game and has only what is needed at once: names, colors and what belongs to
 * whom. The pictures and animations are in a piece of their own, fetched when the season is on (load.ts).
 *
 * To add a holiday: its colors in ui/theme.ts, an entry here once its pictures, animations and music are all there, and
 * the rest in its season's folder. A player who had the season on before gets the new holiday checked.
 */
import { CAT_DAY_THEME, CHINESE_NEW_YEAR_THEME, CHRISTMAS_THEME, EASTER_THEME, HANUKKAH_THEME, INDEPENDENCE_THEME, JUNETEENTH_THEME, KWANZAA_THEME, MIDSUMMER_THEME, PATRICK_THEME, PRESIDENTS_THEME, RAMADAN_THEME, SUMMER_THEME, VALENTINE_THEME, WINTER_THEME, YULE_THEME, type Theme } from '../ui/theme';

/** The years are only in the ids, which saved settings and file names have: a season comes back every year. */
export type SeasonId = 'winter-2026' | 'spring-2027' | 'summer' | 'ramadan';
export type HolidayId = 'chinese-new-year' | 'winter' | 'christmas' | 'hanukkah' | 'kwanzaa' | 'yule' | 'ramadan' | 'valentine' | 'presidents' | 'patrick' | 'easter' | 'summer' | 'juneteenth' | 'midsummer' | 'independence' | 'cat-day';
/** The new-puzzle animations and win effects that belong to a holiday; their variants are in ui/variants.ts. */
export type SeasonShuffle = 'lions' | 'snowballs' | 'sleigh' | 'dreidels' | 'drums' | 'yulelog' | 'lanterns' | 'cupid' | 'crossing' | 'gold' | 'eggs' | 'beach' | 'second-line' | 'maypole' | 'rockets' | 'boxes';
export type SeasonWin = 'chinese-new-year' | 'winter' | 'holiday' | 'hanukkah' | 'kwanzaa' | 'yule' | 'ramadan' | 'valentine' | 'presidents' | 'patrick' | 'easter' | 'summer' | 'juneteenth' | 'midsummer' | 'independence' | 'cat-day';

export interface Holiday {
  id: HolidayId;
  name: string;
  theme: Theme;
  shuffle: SeasonShuffle;
  win: SeasonWin;
  /** The id of its picture pack. */
  pack: string;
}

export interface Season {
  id: SeasonId;
  name: string;
  /** The months it belongs to, from 0: the season of the day is on at a first start. None for one that moves through the year. */
  months: readonly number[];
  /** What its Add row says in place of its holidays. */
  about?: string;
  /** In the order Settings lists them. The first one's colors show when the season is switched on. */
  holidays: readonly Holiday[];
}

export const SEASONS: readonly Season[] = [
  {
    id: 'winter-2026',
    name: 'Winter',
    months: [11, 0, 1],
    holidays: [
      { id: 'winter', name: 'Winter', theme: WINTER_THEME, shuffle: 'snowballs', win: 'winter', pack: 'winter' },
      { id: 'christmas', name: 'Christmas', theme: CHRISTMAS_THEME, shuffle: 'sleigh', win: 'holiday', pack: 'christmas' },
      { id: 'hanukkah', name: 'Hanukkah', theme: HANUKKAH_THEME, shuffle: 'dreidels', win: 'hanukkah', pack: 'hanukkah' },
      { id: 'kwanzaa', name: 'Kwanzaa', theme: KWANZAA_THEME, shuffle: 'drums', win: 'kwanzaa', pack: 'kwanzaa' },
      { id: 'yule', name: 'Yule', theme: YULE_THEME, shuffle: 'yulelog', win: 'yule', pack: 'yule' },
      { id: 'chinese-new-year', name: 'Chinese New Year', theme: CHINESE_NEW_YEAR_THEME, shuffle: 'lions', win: 'chinese-new-year', pack: 'chinese-new-year' },
    ],
  },
  {
    id: 'spring-2027',
    name: 'Spring',
    months: [2, 3, 4],
    holidays: [
      { id: 'valentine', name: 'Valentine’s Day', theme: VALENTINE_THEME, shuffle: 'cupid', win: 'valentine', pack: 'valentine' },
      { id: 'presidents', name: 'Presidents’ Day', theme: PRESIDENTS_THEME, shuffle: 'crossing', win: 'presidents', pack: 'presidents' },
      { id: 'patrick', name: 'St. Patrick’s Day', theme: PATRICK_THEME, shuffle: 'gold', win: 'patrick', pack: 'patrick' },
      { id: 'easter', name: 'Easter', theme: EASTER_THEME, shuffle: 'eggs', win: 'easter', pack: 'easter' },
    ],
  },
  {
    id: 'summer',
    name: 'Summer',
    months: [5, 6, 7],
    holidays: [
      { id: 'summer', name: 'Summer', theme: SUMMER_THEME, shuffle: 'beach', win: 'summer', pack: 'summer' },
      { id: 'juneteenth', name: 'Juneteenth', theme: JUNETEENTH_THEME, shuffle: 'second-line', win: 'juneteenth', pack: 'juneteenth' },
      { id: 'midsummer', name: 'Midsummer', theme: MIDSUMMER_THEME, shuffle: 'maypole', win: 'midsummer', pack: 'midsummer' },
      { id: 'independence', name: 'Independence Day', theme: INDEPENDENCE_THEME, shuffle: 'rockets', win: 'independence', pack: 'independence' },
      { id: 'cat-day', name: 'International Cat Day', theme: CAT_DAY_THEME, shuffle: 'boxes', win: 'cat-day', pack: 'cat-day' },
    ],
  },
  {
    id: 'ramadan',
    name: 'Ramadan and Eid',
    months: [],
    about: 'Lanterns, the new moon and Eid',
    holidays: [
      { id: 'ramadan', name: 'Ramadan and Eid', theme: RAMADAN_THEME, shuffle: 'lanterns', win: 'ramadan', pack: 'ramadan' },
    ],
  },
];

/** A season that is on, and what the player checked in it. Never without a checked holiday. */
export interface SeasonOn {
  id: SeasonId;
  /** Checked holidays, in the order they were checked: the last one's colors show. */
  on: HolidayId[];
  /** Unchecked by the player. A holiday in neither list is new since, and comes checked. */
  off: HolidayId[];
}

/** The seasons that are on, in the order they were switched on. */
export type SeasonsOn = readonly SeasonOn[];

export function findHoliday(id: string, seasons: readonly Season[] = SEASONS): Holiday | undefined {
  return seasons.flatMap((season) => season.holidays).find((holiday) => holiday.id === id);
}

/** The season whose piece holds a picture pack, or null for an everyday pack. */
export function seasonOfPack(pack: string | undefined): SeasonId | null {
  return SEASONS.find((season) => season.holidays.some((holiday) => holiday.pack === pack))?.id ?? null;
}

/**
 * The seasons as Settings lists them: the present one first and then on through the year, and last what belongs to no
 * time of year. Where there is no season for the present month the next one is first.
 */
export function inOrder(month: number, seasons: readonly Season[] = SEASONS): Season[] {
  const wait = ({ months }: Season) => (months.length === 0 ? 99 : Math.min(...months.map((each) => (each - month + 12) % 12)));
  return [...seasons].sort((a, b) => wait(a) - wait(b));
}

/** The season that is on at a first start, if there is one for the month. */
export function seasonOfMonth(month: number, seasons: readonly Season[] = SEASONS): SeasonId | undefined {
  return seasons.find(({ months }) => months.includes(month))?.id;
}

/** Whether the player has a season: the one they started with, one they added, or one that is on. */
export function hasSeason({ id }: Season, own: readonly SeasonId[], list: SeasonsOn): boolean {
  return own.includes(id) || list.some((each) => each.id === id);
}

/**
 * The seasons a player has, from what was saved. Before there was a list of them everyone had Winter, and
 * `addedSeasons` had the others.
 */
export function sanitizeOwnSeasons(own: unknown, before: unknown, list: SeasonsOn): SeasonId[] {
  const ids: unknown[] = Array.isArray(own) ? own : ['winter-2026', ...(Array.isArray(before) ? before : [])];
  return SEASONS.map(({ id }) => id).filter((id) => ids.includes(id) || list.some((each) => each.id === id));
}

/** Every holiday checked now, the newest choice last. */
export function activeHolidays(list: SeasonsOn): HolidayId[] {
  return list.flatMap((season) => season.on);
}

/** A season with all its holidays checked, the first one last in order so that its colors show. */
function allOf(season: Season): SeasonOn {
  const [lead, ...rest] = season.holidays.map((holiday) => holiday.id);
  return { id: season.id, on: lead ? [...rest, lead] : rest, off: [] };
}

export function turnSeasonOff(list: SeasonsOn, id: SeasonId): SeasonOn[] {
  return list.filter((season) => season.id !== id);
}

export function turnSeasonOn(list: SeasonsOn, id: SeasonId, seasons: readonly Season[] = SEASONS): SeasonOn[] {
  const season = seasons.find((each) => each.id === id);
  return season ? [...turnSeasonOff(list, id), allOf(season)] : [...list];
}

/** Checks or unchecks one holiday. The last one unchecked turns its season off. */
export function setHoliday(list: SeasonsOn, id: SeasonId, holiday: HolidayId, checked: boolean): SeasonOn[] {
  const now = list.find((season) => season.id === id);
  if (!now) return [...list];
  const without = (ids: readonly HolidayId[]) => ids.filter((each) => each !== holiday);
  const next: SeasonOn = checked
    ? { id, on: [...without(now.on), holiday], off: without(now.off) }
    : { id, on: without(now.on), off: [...without(now.off), holiday] };
  if (next.on.length === 0) return turnSeasonOff(list, id);
  // A holiday just checked is the newest choice of all, so its season goes last with it.
  if (checked) return [...turnSeasonOff(list, id), next];
  return list.map((season) => (season.id === id ? next : season));
}

/** Repairs what was saved. Anything that is no list is a first start: the season of the day is on. */
export function sanitizeSeasons(raw: unknown, seasons: readonly Season[] = SEASONS, now = new Date()): SeasonOn[] {
  if (!Array.isArray(raw)) {
    const first = seasonOfMonth(now.getMonth(), seasons);
    return first ? turnSeasonOn([], first, seasons) : [];
  }
  const list: SeasonOn[] = [];
  for (const item of raw as Partial<SeasonOn>[]) {
    const season = seasons.find((each) => each.id === item?.id);
    if (!season || list.some((each) => each.id === season.id)) continue;
    const known = season.holidays.map((holiday) => holiday.id);
    const keep = (ids: unknown) => [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => known.includes(id)) as HolidayId[];
    const off = keep(item.off);
    const on = keep(item.on).filter((id) => !off.includes(id));
    const fresh = known.filter((id) => !on.includes(id) && !off.includes(id));
    if (on.length + fresh.length > 0) list.push({ id: season.id, on: [...fresh, ...on], off });
  }
  // Ramadan and Eid was in Spring at first: who had it checked there keeps it.
  const spring = (raw as Partial<SeasonOn>[]).find((item) => item?.id === 'spring-2027');
  if (Array.isArray(spring?.on) && spring.on.includes('ramadan') && !list.some(({ id }) => id === 'ramadan')) return turnSeasonOn(list, 'ramadan', seasons);
  return list;
}
