/**
 * Daily specials (owner, 2026-12-26): every Daily Puzzle has a new-puzzle and a win animation of its own, for what that
 * calendar day is, and names the day on screen. This part is always loaded: which day a date gets, and its words. The
 * scenes come in monthly pieces (load.ts). The lists are in docs/daily; days.ts is made from them.
 *
 * A cat day comes before anything else, then a holiday that moves, then the date's own day.
 */
import { DAYS, MOON } from './days';

export interface Special {
  date: Date;
  /** The scenes go by this: MM-DD, or the name of a day that moves. */
  key: string;
  name: string;
  /** What the day is, in one sentence. */
  line: string;
  /** Quiet: a day of remembrance. Faith: never a joke, and the win ends without words. */
  tone: 'merry' | 'quiet' | 'faith';
  cat: boolean;
  /** The piece its scenes are in: 01 to 12, or `moving`. */
  piece: string;
  /** A big holiday on the same date, for which a cat day did not make way. */
  also?: string;
}

const pad = (value: number) => String(value).padStart(2, '0');
const keyOf = (date: Date) => `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** The `count`th (from 1) or last (-1) given weekday of a month; Sunday is 0. */
function nth(year: number, month: number, weekday: number, count: number): Date {
  if (count > 0) {
    const first = new Date(year, month, 1).getDay();
    return new Date(year, month, 1 + ((weekday - first + 7) % 7) + (count - 1) * 7);
  }
  const last = new Date(year, month + 1, 0);
  return new Date(year, month, last.getDate() - ((last.getDay() - weekday + 7) % 7));
}

/** Easter Sunday (the Gregorian reckoning of Meeus, Jones and Butcher). */
export function easterOf(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - d + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

const dayAfter = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** The days that move, cats first. */
const RULES: Readonly<Record<string, (year: number) => Date>> = {
  'save-the-florida-panther': (year) => nth(year, 2, 6, 3),
  hairball: (year) => nth(year, 3, 5, -1),
  'take-your-cat-to-work': (year) => dayAfter(nth(year, 5, 0, 3), 1),
  easter: easterOf,
  'mardi-gras': (year) => dayAfter(easterOf(year), -47),
  'presidents-day': (year) => nth(year, 1, 1, 3),
  'mothers-day': (year) => nth(year, 4, 0, 2),
  'memorial-day': (year) => nth(year, 4, 1, -1),
  'fathers-day': (year) => nth(year, 5, 0, 3),
  'labor-day': (year) => nth(year, 8, 1, 1),
  thanksgiving: (year) => nth(year, 10, 4, 4),
};

function movingOn(date: Date): string[] {
  const year = date.getFullYear();
  const key = keyOf(date);
  const found = Object.keys(RULES).filter((id) => keyOf(RULES[id]!(year)) === key);
  const day = `${year}-${key}`;
  found.push(...Object.keys(MOON).filter((id) => MOON[id]!.split(' ').includes(day)));
  if (date.getDate() === 13 && date.getDay() === 5) found.push('friday-13');
  return found;
}

function special(key: string, piece: string, date: Date): Special {
  const [name, line, tones = ''] = DAYS[key]!;
  return { date, key, name, line, piece, cat: tones.includes('c'), tone: tones.includes('q') ? 'quiet' : tones.includes('f') ? 'faith' : 'merry' };
}

/** The day a date's daily celebrates. */
export function specialOf(date: Date): Special {
  const key = keyOf(date);
  const own = special(key, key.slice(0, 2), date);
  const moving = movingOn(date).map((id) => special(id, 'moving', date));
  // Leap Day keeps its date, which comes once in four years: Mardi Gras is on it in 2028, and comes every year (owner, 2026-12-31).
  const cat = own.cat || key === '02-29' ? own : moving.find((each) => each.cat);
  const holiday = moving.find((each) => !each.cat);
  if (!cat) return holiday ?? own;
  return holiday ? { ...cat, also: holiday.name } : cat;
}

/** Every daily special: the dates of the year in order, and after them the days that move. */
export const DAY_KEYS: readonly string[] = [
  ...Object.keys(DAYS).filter((key) => /^\d/.test(key)).sort(),
  ...Object.keys(DAYS).filter((key) => !/^\d/.test(key)),
];

/** The next date, from `from` on, that gets this special, or null when none is known. */
export function nextDateOf(key: string, from: Date): Date | null {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const years = Array.from({ length: 12 }, (_, later) => today.getFullYear() + later);
  const on = (text: string) => {
    const [year, month, date] = text.split('-').map(Number);
    return new Date(year!, month! - 1, date);
  };
  const dates = /^\d/.test(key)
    ? years.map((year) => on(`${year}-${key}`)).filter((date) => keyOf(date) === key)
    : key === 'friday-13'
      ? years.flatMap((year) => Array.from({ length: 12 }, (_, month) => new Date(year, month, 13)))
      : (MOON[key]?.split(' ').map(on) ?? years.flatMap((year) => (RULES[key] ? [RULES[key](year)] : [])));
  return dates.find((date) => date >= today && specialOf(date).key === key) ?? null;
}

/** What the card says. "Today is" is for the day itself: an older daily gives its date. */
export function dayWords(day: Special, isToday: boolean, label: string): { over: string; title: string; under: string } {
  return { over: isToday ? 'Today is' : label, title: day.name, under: day.also ? `Also ${day.also}` : '' };
}

/** Names that tell you to do something (or are happy already): "Happy Eat Outside Day" is no greeting. */
const TELLS = /^(Happy|What If|Answer|Be|Bake|Bring|Celebrate|Clean|Dance|Do|Eat|Embrace|Find|Go|Hug|I|Look for|Love|Make|Name|Open|Plant|Play|Pretend|Put|Race|Read|Respect|Ride|Save|Step|Swap|Take|Tell|Thank|Walk|Work) /;

/** What a win calls out, or nothing on a day of faith. */
export function winWords(day: Special): string {
  if (day.tone === 'faith') return '';
  if (day.tone !== 'merry' || !/\bDay$/.test(day.name)) return day.name;
  return TELLS.test(day.name) ? `It’s ${day.name}!` : `Happy ${day.name}!`;
}

/** The win sheet's line about the day. */
export const sheetWords = (day: Special): string => `${day.name}${/[.!?]$/.test(day.name) ? '' : ':'} ${day.line}${day.also ? ` Also ${day.also}.` : ''}`;
