/**
 * Makes src/daily/days.ts from the lists in docs/daily, and the table of the holidays that follow the moon or another
 * calendar. Run it after every change of a list: node scripts/daily-days.mjs (tests/daily-special.test.ts says when it was not).
 *
 * A line of a list: MM-DD | tones | name | sentence | new-puzzle story | win story. Tones: c cat day, q quiet, f faith.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const FOLDER = 'docs/daily';
export const YEARS = [2027, 2036];

export function readList() {
  return readdirSync(FOLDER)
    .filter((name) => name.endsWith('.txt'))
    .sort()
    .flatMap((name) => readFileSync(`${FOLDER}/${name}`, 'utf8').split(/\r?\n/))
    .filter(Boolean)
    .map((line) => {
      const [key, tones, name, line_, reload, win, ...more] = line.split('|').map((part) => part.trim());
      if (more.length > 0 || !win) throw new Error(`Not six parts: ${line}`);
      return { key, tones, name, line: line_, reload, win };
    });
}

const partsOf = (calendar) => {
  const format = new Intl.DateTimeFormat(`en-u-ca-${calendar}`, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  return (date) => Object.fromEntries(format.formatToParts(date).map(({ type, value }) => [type, value]));
};
const chinese = partsOf('chinese');
const islamic = partsOf('islamic-umalqura');
const hebrewFormat = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const hebrew = (date) => hebrewFormat.format(date);

const RULES = {
  'dragon-boat': (date) => is(chinese(date), '5', '5'),
  'mid-autumn': (date) => is(chinese(date), '8', '15'),
  vesak: (date) => is(chinese(date), '4', '15'),
  'loy-krathong': (date) => chinese(date).day === '16' && ((date.getUTCMonth() === 10 && date.getUTCDate() <= 30)),
  ramadan: (date) => is(islamic(date), '9', '1'),
  'eid-al-fitr': (date) => is(islamic(date), '10', '1'),
  'eid-al-adha': (date) => is(islamic(date), '12', '10'),
  passover: (date) => /^(15 Nisan|Nisan 15)$/.test(hebrew(date)),
  'rosh-hashanah': (date) => /^(1 Tishri|Tishri 1)$/.test(hebrew(date)),
  hanukkah: (date) => /^(25 Kislev|Kislev 25)$/.test(hebrew(date)),
  galungan: (date) => (date.getTime() - Date.UTC(2027, 0, 13)) % (210 * 86_400_000) === 0,
};
const is = ({ month, day }, wantedMonth, wantedDay) => month === wantedMonth && day === wantedDay;

/**
 * The Lunar New Year is given here: in 2027 and 2030 the new moon is within minutes of midnight in China, and the calendar
 * that Node has is a day off then. The Lantern Festival is two weeks later. The Hindu festivals are those of India.
 */
const NEW_YEAR = ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08', '2036-01-28'];
// Looked up on 2026-12-26: Diwali for every year, Holi to 2033, Navratri to 2030 (sources differ by a day now and then).
// The later ones are reckoned, not looked up: check them before their year.
const GIVEN = {
  'chinese-new-year': NEW_YEAR,
  'lantern-festival': NEW_YEAR.map((day) => new Date(Date.parse(day) + 14 * 86_400_000).toISOString().slice(0, 10)),
  holi: ['2027-03-22', '2028-03-11', '2029-03-01', '2030-03-20', '2031-03-09', '2032-03-27', '2033-03-16', '2034-03-05', '2035-03-24', '2036-03-12'],
  navratri: ['2027-09-30', '2028-09-19', '2029-10-08', '2030-09-28', '2031-10-17', '2032-10-05', '2033-09-24', '2034-10-13', '2035-10-02', '2036-09-20'],
  diwali: ['2027-10-29', '2028-10-17', '2029-11-05', '2030-10-26', '2031-11-14', '2032-11-02', '2033-10-22', '2034-11-10', '2035-10-30', '2036-10-18'],
};

export function moonTable() {
  const table = Object.fromEntries(Object.entries(GIVEN).map(([id, dates]) => [id, [...dates]]));
  for (const id of Object.keys(RULES)) table[id] = [];
  for (let time = Date.UTC(YEARS[0], 0, 1); time < Date.UTC(YEARS[1] + 1, 0, 1); time += 86_400_000) {
    const date = new Date(time);
    for (const [id, rule] of Object.entries(RULES)) if (rule(date)) table[id].push(date.toISOString().slice(0, 10));
  }
  return table;
}

export function daysModule() {
  const list = readList();
  const quote = (text) => JSON.stringify(text);
  const rows = list.map(({ key, tones, name, line }) => `  ${quote(key)}: [${quote(name)}, ${quote(line)}${tones ? `, ${quote(tones)}` : ''}],`);
  const moon = Object.entries(moonTable()).map(([id, dates]) => `  ${quote(id)}: ${quote(dates.join(' '))},`);
  return [
    '// Made by scripts/daily-days.mjs from docs/daily: change the lists there, not this file.',
    '',
    '/** Name, sentence and tones (c a cat day, q quiet, f faith) of every date, and of the days that move. */',
    'export const DAYS: Readonly<Record<string, readonly [name: string, line: string, tones?: string]>> = {',
    ...rows,
    '};',
    '',
    '/** The days that follow the moon or another calendar. */',
    'export const MOON: Readonly<Record<string, string>> = {',
    ...moon,
    '};',
    '',
  ].join('\n');
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('scripts/daily-days.mjs')) writeFileSync('src/daily/days.ts', daysModule());
