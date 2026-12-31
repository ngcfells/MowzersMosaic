import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { DAYS, MOON } from '../src/daily/days';
import { DAY_KEYS, dayWords, easterOf, nextDateOf, sheetWords, specialOf, winWords, type Special } from '../src/daily';
import { loadDaily, piecesFrom, sceneOf } from '../src/daily/load';
import type { DayScene } from '../src/daily/season-kit-daily';
import { dayBeside } from '../src/ui/animation-tour';
// @ts-expect-error A script, without types.
import { YEARS, daysModule } from '../scripts/daily-days.mjs';

interface Row { key: string; tones: string; name: string; line: string; reload: string; win: string }
const FILES = readdirSync('docs/daily').filter((name) => /^\d-.*\.txt$/.test(name));
const ROWS: Row[] = FILES.flatMap((name) =>
  readFileSync(`docs/daily/${name}`, 'utf8').split(/\r?\n/).filter((text) => text.trim() && !text.startsWith('#')).map((text) => {
    const [key = '', tones = '', title = '', line = '', reload = '', win = ''] = text.split('|');
    return { key, tones, name: title, line, reload, win };
  }),
);
const on = (year: number, month: number, date: number): Special => specialOf(new Date(year, month - 1, date));
const key = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

describe('the lists of the daily specials', () => {
  it('have every date of a leap year once, and only days that can come', () => {
    const dates = Array.from({ length: 366 }, (_, index) => key(new Date(2028, 0, 1 + index)).slice(5));
    expect(ROWS.map((row) => row.key).filter((each) => /^\d/.test(each)).sort()).toEqual(dates);
    expect(new Set(ROWS.map((row) => row.key)).size).toBe(ROWS.length);
    const come = new Set<string>();
    for (let day = new Date(2026, 11, 26); day.getFullYear() <= 2036; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
      const special = specialOf(day);
      come.add(special.key);
      if (special.also) come.add(ROWS.find((row) => row.name === special.also)!.key);
    }
    expect(ROWS.map((row) => row.key).filter((each) => !come.has(each) && !DAYS[each]![2]?.includes('c'))).toEqual([]);
  });

  it('say everything about a day, short enough to read', () => {
    for (const row of ROWS) {
      expect(row.tones, row.key).toMatch(/^[cqf]*$/);
      for (const text of [row.name, row.line, row.reload, row.win]) expect(text.trim().length, `${row.key}: ${text}`).toBeGreaterThan(2);
      expect(row.name.length, row.name).toBeLessThanOrEqual(46);
      expect(row.line.length, row.line).toBeLessThanOrEqual(110);
    }
  });

  it('tell no story twice', () => {
    const plain = ROWS.flatMap((row) => [row.reload, row.win]).map((text) => text.toLowerCase().replace(/[^a-z ]/g, ''));
    expect(plain.filter((text, index) => plain.indexOf(text) !== index)).toEqual([]);
  });

  it('are what the game has: run `node scripts/daily-days.mjs` after a change', () => {
    expect(readFileSync('src/daily/days.ts', 'utf8').replaceAll('\r\n', '\n')).toBe((daysModule() as string).replaceAll('\r\n', '\n'));
  });

  it('have the days of the moon and of other calendars for each year', () => {
    for (const [id, dates] of Object.entries(MOON)) {
      const found = dates.split(' ');
      for (const date of found) expect(key(new Date(`${date}T12:00:00`)), `${id} ${date}`).toBe(date);
      const years = new Set(found.map((date) => Number(date.slice(0, 4))));
      expect(years.size, id).toBeGreaterThanOrEqual(YEARS[1] - YEARS[0]);
    }
  });
});

describe('the day of a daily', () => {
  it('is the cat’s, before anything else', () => {
    expect(on(2027, 2, 22)).toMatchObject({ cat: true, key: '02-22' });
    expect(on(2027, 3, 28)).toMatchObject({ name: 'Respect Your Cat Day', also: 'Easter' });
    for (let year = 2026; year <= 2036; year += 1) expect(on(year, 12, 25).cat, `Christmas ${year}`).toBe(true);
  });

  it('then a holiday that moves, then its own, but Leap Day keeps its date', () => {
    expect(on(2027, 11, 25).key).toBe('thanksgiving');
    expect(on(2026, 11, 26).key).toBe('thanksgiving');
    expect(on(2027, 2, 9).key).toBe('mardi-gras');
    expect(on(2027, 1, 1).key).toBe('01-01');
    expect(on(2028, 2, 29)).toMatchObject({ key: '02-29', also: 'Mardi Gras' });
    expect(on(2032, 2, 29).key).toBe('02-29');
    expect(on(2026, 11, 13).key).toBe('friday-13');
  });

  it('knows Easter', () => {
    expect([2026, 2027, 2028, 2029, 2030, 2038].map((year) => key(easterOf(year)))).toEqual(['2026-04-05', '2027-03-28', '2028-04-16', '2029-04-01', '2030-04-21', '2038-04-25']);
  });

  it('is there for any date, also after the lists of the moon end', () => {
    for (const year of [1999, 2060]) for (let index = 0; index < 366; index += 1) expect(specialOf(new Date(year, 0, 1 + index)).name).toBeTruthy();
  });

  it('is "today" only today', () => {
    const day = on(2027, 1, 3);
    expect(dayWords(day, true, '3 January 2027').over).toBe('Today is');
    expect(dayWords(day, false, '3 January 2027').over).toBe('3 January 2027');
    expect(dayWords(on(2027, 3, 28), true, '').under).toBe('Also Easter');
  });

  it('is greeted as it should be', () => {
    expect(winWords(on(2027, 1, 7))).toBe('Happy Bobblehead Day!');
    expect(winWords(on(2026, 12, 27))).toBe('It’s Make Cut-Out Snowflakes Day!');
    expect(winWords(on(2027, 1, 2))).toBe('It’s Happy Mew Year for Cats Day!');
    expect(winWords(on(2027, 1, 6))).toBe('');
    for (const row of ROWS.filter(({ tones }) => /[qf]/.test(tones))) {
      const special = { ...on(2027, 1, 7), name: row.name, tone: row.tones.includes('q') ? 'quiet' : 'faith' } as Special;
      expect(winWords(special), row.name).not.toMatch(/Happy|!/);
      expect(sheetWords(special)).toContain(row.name);
    }
  });
});

describe('the scenes of the daily specials', () => {
  it('are asked for once, and again after a fetch that failed', async () => {
    const scene = { reload: [1, () => {}], win: [1, () => {}], show: { shapes: ['star'], colors: ['#fff'] } } as unknown as DayScene;
    const loader = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ default: { 'test-day': scene } });
    expect(sceneOf('test-day')).toBeNull();
    expect(await loadDaily('test', { test: loader })).toBe(false);
    expect(sceneOf('test-day')).toBeNull();
    expect(await Promise.all([loadDaily('test', { test: loader }), loadDaily('test', { test: loader })])).toEqual([true, true]);
    expect(sceneOf('test-day')?.scene).toBe(scene);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(await loadDaily('constructor', {})).toBe(false);
  });

  it('are kept for a month ahead', () => {
    expect(piecesFrom(new Date(2026, 11, 27))).toEqual(['12', '01', 'moving']);
  });

  it('are in the piece where the game looks for them', async () => {
    const pieces = readdirSync('src/daily', { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
    expect(pieces.length).toBeGreaterThan(0);
    for (const piece of pieces) {
      const { default: days } = (await import(`../src/daily/${piece}/season-daily-${piece}.ts`)) as { default: Record<string, DayScene> };
      const files = readdirSync(`src/daily/${piece}`).filter((name) => name.endsWith('.ts') && !name.startsWith('season-')).map((name) => name.slice(0, -3));
      expect(Object.keys(days).sort(), piece).toEqual(files.sort());
      expect(await loadDaily(piece), piece).toBe(true);
      for (const [id, { reload, win, show }] of Object.entries(days)) {
        const row = ROWS.find((each) => each.key === id)!;
        expect(row, id).toBeDefined();
        if (piece !== 'moving') expect(id.slice(0, 2)).toBe(piece);
        expect(reload[0], id).toBeGreaterThanOrEqual(3000);
        expect(reload[0], id).toBeLessThanOrEqual(6500);
        expect(win[0], id).toBeGreaterThanOrEqual(6000);
        expect(win[0], id).toBeLessThanOrEqual(10_000);
        // No cannons on a day of remembrance or of faith.
        if (/[qf]/.test(row.tones)) expect(show.calm ?? show.still, id).toBe(true);
      }
    }
  });
});

it('lists every date and every day that moves, and finds the next date of each', () => {
  expect(DAY_KEYS.filter((key) => /^\d/.test(key))).toHaveLength(366);
  expect(DAY_KEYS).toHaveLength(Object.keys(DAYS).length);
  expect(dayBeside('02-28', 1)).toBe('02-29');
  expect(dayBeside('01-01', -1)).toBe(DAY_KEYS.at(-1));
  for (const key of DAY_KEYS.filter((each) => !/^\d/.test(each))) {
    const when = nextDateOf(key, new Date(2026, 11, 31));
    expect(when && specialOf(when).key, key).toBe(key);
  }
});
