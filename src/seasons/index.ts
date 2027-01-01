/**
 * The seasons (docs/superpowers/specs/2026-12-22-seasons-design.md): each holds a few holidays the player can check one
 * by one. This file is part of the main game and has only what is needed at once: names, colors and what belongs to
 * whom. The pictures and animations are in a piece of their own, fetched when the season is on (load.ts).
 *
 * To add a holiday: its colors in ui/theme.ts, an entry here once its pictures, animations and music are all there, and
 * the rest in its season's folder. A player who had the season on before gets the new holiday checked.
 */
import { APRIL_THEME, BIRTHDAY_THEME, BOXING_DAY_THEME, CAT_DAY_THEME, CHINESE_NEW_YEAR_THEME, CHRISTMAS_THEME, CHUSEOK_THEME, CINCO_THEME, DIWALI_THEME, DRAGON_BOAT_THEME, EARTH_DAY_THEME, EASTER_THEME, EID_AL_ADHA_THEME, FALL_THEME, FATHERS_THEME, FESTIVUS_THEME, FOURTH_THEME, FRIDAY_13_THEME, GALUNGAN_THEME, HALLOWEEN_THEME, HANAMI_THEME, HANUKKAH_THEME, HOLI_THEME, INDEPENDENCE_THEME, JUNETEENTH_THEME, KWANZAA_THEME, LABOR_THEME, LANTERN_FESTIVAL_THEME, LOY_KRATHONG_THEME, LUCIA_THEME, MARDI_GRAS_THEME, MEMORIAL_THEME, MIDSUMMER_THEME, MID_AUTUMN_THEME, MOTHERS_THEME, MUERTOS_THEME, NAVRATRI_THEME, NEW_YEAR_THEME, NOWRUZ_THEME, OBON_THEME, PASSOVER_THEME, PATRICK_THEME, PRESIDENTS_THEME, PRIDE_THEME, RAMADAN_THEME, RESPONDERS_THEME, ROSH_HASHANAH_THEME, SETSUBUN_THEME, SONGKRAN_THEME, SUMMER_THEME, TANABATA_THEME, THANKSGIVING_THEME, TRES_REYES_THEME, VALENTINE_THEME, VESAK_THEME, VETERANS_THEME, WINTER_THEME, YULE_THEME, type Theme } from '../ui/theme';
import { developerRemembered } from '../ui/developer-view';

/** The years are only in the ids, which saved settings and file names have: a season comes back every year. */
export type SeasonId = 'winter-2026' | 'spring-2027' | 'summer' | 'fall' | 'ramadan';
export type HolidayId = 'festivus' | 'tres-reyes' | 'boxing-day' | 'rosh-hashanah' | 'eid-al-adha' | 'navratri' | 'chuseok' | 'april' | 'passover' | 'earth-day' | 'vesak' | 'mothers' | 'fathers' | 'labor' | 'memorial' | 'veterans' | 'responders' | 'galungan' | 'friday-13' | 'birthday' | 'new-year' | 'fourth' | 'chinese-new-year' | 'winter' | 'christmas' | 'hanukkah' | 'kwanzaa' | 'yule' | 'ramadan' | 'valentine' | 'presidents' | 'patrick' | 'easter' | 'summer' | 'pride' | 'juneteenth' | 'midsummer' | 'independence' | 'cat-day' | 'fall' | 'halloween' | 'muertos' | 'diwali' | 'thanksgiving' | 'mardi-gras' | 'nowruz' | 'holi' | 'songkran' | 'cinco' | 'dragon-boat' | 'tanabata' | 'obon' | 'mid-autumn' | 'loy-krathong' | 'lucia' | 'lantern-festival' | 'hanami' | 'setsubun';
/** The new-puzzle animations and win effects that belong to a holiday; their variants are in ui/variants.ts. */
export type SeasonShuffle = 'long-pole' | 'star-road' | 'crackers' | 'sweet-year' | 'sharing' | 'garba' | 'songpyeon' | 'pranks' | 'parting' | 'growing' | 'vesak-lights' | 'bouquets' | 'paper-planes' | 'at-work' | 'remembrance' | 'yellow-ribbon' | 'to-the-rescue' | 'penjors' | 'luck' | 'presents' | 'party' | 'space-saga' | 'lions' | 'snowballs' | 'sleigh' | 'dreidels' | 'drums' | 'yulelog' | 'lanterns' | 'cupid' | 'crossing' | 'gold' | 'eggs' | 'beach' | 'pride-march' | 'second-line' | 'maypole' | 'rockets' | 'boxes' | 'leaf-pile' | 'trick-or-treat' | 'marigolds' | 'rangoli' | 'clearing' | 'floats' | 'leaping' | 'powder' | 'water-fight' | 'pinata' | 'dragon-boats' | 'wishes' | 'river-lanterns' | 'moon-rabbits' | 'krathongs' | 'lucia-lights' | 'riddles' | 'blossom-wind' | 'beans';
export type SeasonWin = 'festivus' | 'tres-reyes' | 'boxing-day' | 'rosh-hashanah' | 'eid-al-adha' | 'navratri' | 'chuseok' | 'april' | 'passover' | 'earth-day' | 'vesak' | 'mothers' | 'fathers' | 'labor' | 'memorial' | 'veterans' | 'responders' | 'galungan' | 'friday-13' | 'birthday' | 'new-year' | 'fourth' | 'chinese-new-year' | 'winter' | 'holiday' | 'hanukkah' | 'kwanzaa' | 'yule' | 'ramadan' | 'valentine' | 'presidents' | 'patrick' | 'easter' | 'summer' | 'pride' | 'juneteenth' | 'midsummer' | 'independence' | 'cat-day' | 'fall' | 'halloween' | 'muertos' | 'diwali' | 'thanksgiving' | 'mardi-gras' | 'nowruz' | 'holi' | 'songkran' | 'cinco' | 'dragon-boat' | 'tanabata' | 'obon' | 'mid-autumn' | 'loy-krathong' | 'lucia' | 'lantern-festival' | 'hanami' | 'setsubun';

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
      { id: 'lucia', name: 'Saint Lucia’s Day', theme: LUCIA_THEME, shuffle: 'lucia-lights', win: 'lucia', pack: 'lucia' },
      { id: 'christmas', name: 'Christmas', theme: CHRISTMAS_THEME, shuffle: 'sleigh', win: 'holiday', pack: 'christmas' },
      { id: 'boxing-day', name: 'Boxing Day', theme: BOXING_DAY_THEME, shuffle: 'crackers', win: 'boxing-day', pack: 'boxing-day' },
      { id: 'hanukkah', name: 'Hanukkah', theme: HANUKKAH_THEME, shuffle: 'dreidels', win: 'hanukkah', pack: 'hanukkah' },
      { id: 'kwanzaa', name: 'Kwanzaa', theme: KWANZAA_THEME, shuffle: 'drums', win: 'kwanzaa', pack: 'kwanzaa' },
      { id: 'yule', name: 'Yule', theme: YULE_THEME, shuffle: 'yulelog', win: 'yule', pack: 'yule' },
      { id: 'festivus', name: 'Festivus', theme: FESTIVUS_THEME, shuffle: 'long-pole', win: 'festivus', pack: 'festivus' },
      { id: 'new-year', name: 'New Year’s', theme: NEW_YEAR_THEME, shuffle: 'party', win: 'new-year', pack: 'new-year' },
      { id: 'tres-reyes', name: 'Día de los Tres Reyes', theme: TRES_REYES_THEME, shuffle: 'star-road', win: 'tres-reyes', pack: 'tres-reyes' },
      { id: 'setsubun', name: 'Setsubun', theme: SETSUBUN_THEME, shuffle: 'beans', win: 'setsubun', pack: 'setsubun' },
      { id: 'chinese-new-year', name: 'Chinese New Year', theme: CHINESE_NEW_YEAR_THEME, shuffle: 'lions', win: 'chinese-new-year', pack: 'chinese-new-year' },
      { id: 'lantern-festival', name: 'Lantern Festival', theme: LANTERN_FESTIVAL_THEME, shuffle: 'riddles', win: 'lantern-festival', pack: 'lantern-festival' },
    ],
  },
  {
    id: 'spring-2027',
    name: 'Spring',
    months: [2, 3, 4],
    holidays: [
      { id: 'valentine', name: 'Valentine’s Day', theme: VALENTINE_THEME, shuffle: 'cupid', win: 'valentine', pack: 'valentine' },
      { id: 'mardi-gras', name: 'Mardi Gras', theme: MARDI_GRAS_THEME, shuffle: 'floats', win: 'mardi-gras', pack: 'mardi-gras' },
      { id: 'presidents', name: 'Presidents’ Day', theme: PRESIDENTS_THEME, shuffle: 'crossing', win: 'presidents', pack: 'presidents' },
      { id: 'holi', name: 'Holi', theme: HOLI_THEME, shuffle: 'powder', win: 'holi', pack: 'holi' },
      { id: 'patrick', name: 'St. Patrick’s Day', theme: PATRICK_THEME, shuffle: 'gold', win: 'patrick', pack: 'patrick' },
      { id: 'nowruz', name: 'Nowruz', theme: NOWRUZ_THEME, shuffle: 'leaping', win: 'nowruz', pack: 'nowruz' },
      { id: 'hanami', name: 'Hanami', theme: HANAMI_THEME, shuffle: 'blossom-wind', win: 'hanami', pack: 'hanami' },
      { id: 'april', name: 'April Fools', theme: APRIL_THEME, shuffle: 'pranks', win: 'april', pack: 'april' },
      { id: 'passover', name: 'Passover', theme: PASSOVER_THEME, shuffle: 'parting', win: 'passover', pack: 'passover' },
      { id: 'easter', name: 'Easter', theme: EASTER_THEME, shuffle: 'eggs', win: 'easter', pack: 'easter' },
      { id: 'songkran', name: 'Songkran', theme: SONGKRAN_THEME, shuffle: 'water-fight', win: 'songkran', pack: 'songkran' },
      { id: 'earth-day', name: 'Earth Day', theme: EARTH_DAY_THEME, shuffle: 'growing', win: 'earth-day', pack: 'earth-day' },
      { id: 'fourth', name: 'May the Fourth', theme: FOURTH_THEME, shuffle: 'space-saga', win: 'fourth', pack: 'fourth' },
      { id: 'cinco', name: 'Cinco de Mayo', theme: CINCO_THEME, shuffle: 'pinata', win: 'cinco', pack: 'cinco' },
      { id: 'mothers', name: 'Mother’s Day', theme: MOTHERS_THEME, shuffle: 'bouquets', win: 'mothers', pack: 'mothers' },
      { id: 'vesak', name: 'Vesak', theme: VESAK_THEME, shuffle: 'vesak-lights', win: 'vesak', pack: 'vesak' },
      { id: 'memorial', name: 'Memorial Day', theme: MEMORIAL_THEME, shuffle: 'remembrance', win: 'memorial', pack: 'memorial' },
    ],
  },
  {
    id: 'summer',
    name: 'Summer',
    months: [5, 6, 7],
    holidays: [
      { id: 'summer', name: 'Summer', theme: SUMMER_THEME, shuffle: 'beach', win: 'summer', pack: 'summer' },
      { id: 'dragon-boat', name: 'Dragon Boat Festival', theme: DRAGON_BOAT_THEME, shuffle: 'dragon-boats', win: 'dragon-boat', pack: 'dragon-boat' },
      { id: 'pride', name: 'Pride', theme: PRIDE_THEME, shuffle: 'pride-march', win: 'pride', pack: 'pride' },
      { id: 'juneteenth', name: 'Juneteenth', theme: JUNETEENTH_THEME, shuffle: 'second-line', win: 'juneteenth', pack: 'juneteenth' },
      { id: 'fathers', name: 'Father’s Day', theme: FATHERS_THEME, shuffle: 'paper-planes', win: 'fathers', pack: 'fathers' },
      { id: 'midsummer', name: 'Midsummer', theme: MIDSUMMER_THEME, shuffle: 'maypole', win: 'midsummer', pack: 'midsummer' },
      { id: 'independence', name: 'Independence Day', theme: INDEPENDENCE_THEME, shuffle: 'rockets', win: 'independence', pack: 'independence' },
      { id: 'tanabata', name: 'Tanabata', theme: TANABATA_THEME, shuffle: 'wishes', win: 'tanabata', pack: 'tanabata' },
      { id: 'cat-day', name: 'International Cat Day', theme: CAT_DAY_THEME, shuffle: 'boxes', win: 'cat-day', pack: 'cat-day' },
      { id: 'obon', name: 'Obon', theme: OBON_THEME, shuffle: 'river-lanterns', win: 'obon', pack: 'obon' },
    ],
  },
  {
    id: 'fall',
    name: 'Fall',
    months: [8, 9, 10],
    holidays: [
      { id: 'fall', name: 'Fall', theme: FALL_THEME, shuffle: 'leaf-pile', win: 'fall', pack: 'fall' },
      { id: 'labor', name: 'Labor Day', theme: LABOR_THEME, shuffle: 'at-work', win: 'labor', pack: 'labor' },
      { id: 'rosh-hashanah', name: 'Rosh Hashanah', theme: ROSH_HASHANAH_THEME, shuffle: 'sweet-year', win: 'rosh-hashanah', pack: 'rosh-hashanah' },
      { id: 'mid-autumn', name: 'Mid-Autumn Festival', theme: MID_AUTUMN_THEME, shuffle: 'moon-rabbits', win: 'mid-autumn', pack: 'mid-autumn' },
      { id: 'chuseok', name: 'Chuseok', theme: CHUSEOK_THEME, shuffle: 'songpyeon', win: 'chuseok', pack: 'chuseok' },
      { id: 'navratri', name: 'Navratri', theme: NAVRATRI_THEME, shuffle: 'garba', win: 'navratri', pack: 'navratri' },
      { id: 'responders', name: 'First Responders Day', theme: RESPONDERS_THEME, shuffle: 'to-the-rescue', win: 'responders', pack: 'responders' },
      { id: 'halloween', name: 'Halloween', theme: HALLOWEEN_THEME, shuffle: 'trick-or-treat', win: 'halloween', pack: 'halloween' },
      { id: 'muertos', name: 'Día de los Muertos', theme: MUERTOS_THEME, shuffle: 'marigolds', win: 'muertos', pack: 'muertos' },
      { id: 'diwali', name: 'Diwali', theme: DIWALI_THEME, shuffle: 'rangoli', win: 'diwali', pack: 'diwali' },
      { id: 'veterans', name: 'Veterans Day', theme: VETERANS_THEME, shuffle: 'yellow-ribbon', win: 'veterans', pack: 'veterans' },
      { id: 'loy-krathong', name: 'Loy Krathong', theme: LOY_KRATHONG_THEME, shuffle: 'krathongs', win: 'loy-krathong', pack: 'loy-krathong' },
      { id: 'thanksgiving', name: 'Thanksgiving', theme: THANKSGIVING_THEME, shuffle: 'clearing', win: 'thanksgiving', pack: 'thanksgiving' },
    ],
  },
  {
    id: 'ramadan',
    // For holidays that move through the year, or belong to no time of it (owner, 2026-12-23), of more than one faith and of none
    // (owner, 2026-12-25). Ramadan and Eid and Eid al-Adha come about eleven days earlier each year, Galungan every 210 days.
    name: 'Non Season-Specific Holidays',
    months: [],
    holidays: [
      { id: 'ramadan', name: 'Ramadan and Eid', theme: RAMADAN_THEME, shuffle: 'lanterns', win: 'ramadan', pack: 'ramadan' },
      { id: 'eid-al-adha', name: 'Eid al-Adha', theme: EID_AL_ADHA_THEME, shuffle: 'sharing', win: 'eid-al-adha', pack: 'eid-al-adha' },
      { id: 'galungan', name: 'Galungan', theme: GALUNGAN_THEME, shuffle: 'penjors', win: 'galungan', pack: 'galungan' },
      { id: 'friday-13', name: 'Friday the 13th', theme: FRIDAY_13_THEME, shuffle: 'luck', win: 'friday-13', pack: 'friday-13' },
      { id: 'birthday', name: 'Birthday', theme: BIRTHDAY_THEME, shuffle: 'presents', win: 'birthday', pack: 'birthday' },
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

/** Holidays that show on their own days only: the month (from 0) and its dates. May the Fourth goes on into the Fifth (owner, 2027-01-01). */
const OWN_DAYS: Partial<Record<HolidayId, { month: number; dates: readonly number[] }>> = { fourth: { month: 4, dates: [4, 5] } };

/** Whether a holiday may show today: May the Fourth on May 4 and 5 alone, or in Developer View (owner, 2026-12-31). */
export function holidayOpen(id: HolidayId, now = new Date()): boolean {
  const days = OWN_DAYS[id];
  return !days || (now.getMonth() === days.month && days.dates.includes(now.getDate())) || developerRemembered();
}

/**
 * The checked holidays whose animations play today in place of all others (owner, 2027-01-01): May the Fourth on May 4, and on
 * May 5 in turn with Cinco de Mayo, whose day that is. The dailies keep their own. Empty on any other day.
 */
export function rulingHolidays(list: SeasonsOn, now = new Date()): HolidayId[] {
  const date = now.getMonth() === 4 ? now.getDate() : 0;
  const ruling: readonly HolidayId[] = date === 4 ? ['fourth'] : date === 5 ? ['fourth', 'cinco'] : [];
  const checked = list.flatMap(({ on }) => on).filter((id) => ruling.includes(id));
  return checked.includes('fourth') ? checked : [];
}

/** The seasons with something to show today. What is checked stays saved as it is. */
export function openSeasons(list: SeasonsOn): SeasonOn[] {
  return list.map((season) => ({ ...season, on: season.on.filter((id) => holidayOpen(id)) })).filter(({ on }) => on.length > 0);
}

/** Every holiday checked now that may show today, the newest choice last. */
export function activeHolidays(list: SeasonsOn): HolidayId[] {
  return openSeasons(list).flatMap((season) => season.on);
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

/** Checks or unchecks one holiday. The last one unchecked, of those that may show today, turns its season off. */
export function setHoliday(list: SeasonsOn, id: SeasonId, holiday: HolidayId, checked: boolean): SeasonOn[] {
  const now = list.find((season) => season.id === id);
  if (!now) return [...list];
  const without = (ids: readonly HolidayId[]) => ids.filter((each) => each !== holiday);
  const next: SeasonOn = checked
    ? { id, on: [...without(now.on), holiday], off: without(now.off) }
    : { id, on: without(now.on), off: [...without(now.off), holiday] };
  if (!next.on.some((each) => holidayOpen(each))) return turnSeasonOff(list, id);
  // A holiday just checked is the newest choice of all, so its season goes last with it.
  if (checked) return [...turnSeasonOff(list, id), next];
  return list.map((season) => (season.id === id ? next : season));
}

/**
 * The year goes on by the date of the device, as the daily does (owner, 2026-12-29): the season that was of the day gives
 * its place to the one of today. A player who had turned it off gets no other, and seasons they turned on themselves stay.
 */
export function followTheYear(list: SeasonsOn, was: SeasonId | undefined, today: SeasonId | undefined, seasons: readonly Season[] = SEASONS): SeasonOn[] {
  const next = seasons.find(({ id }) => id === today);
  if (!next || was === today) return [...list];
  const there = list.some(({ id }) => id === today);
  return list.flatMap((season) => (season.id !== was ? [season] : there ? [] : [allOf(next)]));
}

/** Repairs what was saved. Anything that is no list is a first start: the season of the day is on. */
export function sanitizeSeasons(raw: unknown, seasons: readonly Season[] = SEASONS, now = new Date()): SeasonOn[] {
  if (!Array.isArray(raw)) {
    const first = seasonOfMonth(now.getMonth(), seasons);
    return first ? turnSeasonOn([], first, seasons) : [];
  }
  const list: SeasonOn[] = [];
  // Festivus was a holiday of no season until it came to Winter (owner, 2026-12-31): who had unchecked it there finds it so.
  const noFestivus = (raw as Partial<SeasonOn>[]).some((item) => item?.id === 'ramadan' && Array.isArray(item.off) && item.off.includes('festivus'));
  for (const item of raw as Partial<SeasonOn>[]) {
    const season = seasons.find((each) => each.id === item?.id);
    if (!season || list.some((each) => each.id === season.id)) continue;
    const known = season.holidays.map((holiday) => holiday.id);
    const keep = (ids: unknown) => [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => known.includes(id)) as HolidayId[];
    const off = keep(item.off);
    if (noFestivus && season.id === 'winter-2026' && known.includes('festivus') && !off.includes('festivus') && !(item.on ?? []).includes('festivus')) off.push('festivus');
    const on = keep(item.on).filter((id) => !off.includes(id));
    const fresh = known.filter((id) => !on.includes(id) && !off.includes(id));
    // New holidays join a season the player has something of; one with nothing left of its own stays off.
    if (on.length > 0) list.push({ id: season.id, on: [...fresh, ...on], off });
  }
  // Ramadan and Eid was in Spring at first: who had it checked there keeps it.
  const spring = (raw as Partial<SeasonOn>[]).find((item) => item?.id === 'spring-2027');
  if (Array.isArray(spring?.on) && spring.on.includes('ramadan') && !list.some(({ id }) => id === 'ramadan')) return turnSeasonOn(list, 'ramadan', seasons);
  return list;
}
