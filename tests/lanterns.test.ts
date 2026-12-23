import { describe, expect, it } from 'vitest';
import { canPlayTrack, EVERYDAY_TRACK_IDS, musicQueue } from '../src/audio/music';
import { mulberry32 } from '../src/game/random';
import { SEASONS, hasSeason, turnSeasonOn } from '../src/seasons';
import { LANTERNS_MS, LANTERN_ASPECT, MOST_TILES, STRING_DOWN_MS, STRING_UP_MS, litAt, planLanterns } from '../src/seasons/spring-2027/lanterns';
import { EID_MS, FIRST_LANTERN, LANTERN_EVERY, MOON_AT, NEW_MOON_MS, planEid, planNewMoon } from '../src/seasons/spring-2027/moon-wins';
import type { SceneStage } from '../src/ui/scenes';
import { sanitizeSettings } from '../src/ui/settings';

function stage(columns: number, rows: number, size: number, view: { width: number; height: number }): SceneStage {
  const left = (view.width - columns * size) / 2;
  const top = 90;
  const board = { left, top, right: left + columns * size, bottom: top + rows * size };
  const tiles: SceneStage['tiles'] = [];
  for (let y = 0; y < rows; y += 1) for (let x = 0; x < columns; x += 1) tiles.push({ x: left + (x + 0.5) * size, y: top + (y + 0.5) * size, size });
  return { table: { left: 0, top: 80, right: view.width, bottom: board.bottom + 10 }, board, tiles, view, scale: Math.max(0.9, Math.min(1.6, 10 / columns)) };
}
const STAGES = {
  phone: stage(10, 16, 34, { width: 375, height: 812 }),
  small: stage(6, 10, 54, { width: 360, height: 740 }),
  computer: stage(12, 19, 40, { width: 1280, height: 900 }),
};
const PAGES = [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const;

describe('the lanterns', () => {
  it('take each tile once, upwards, and in time', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (let seed = 1; seed < 16; seed += 1) {
        const plan = planLanterns(place, mulberry32(seed), seed % 2 ? 'rising' : 'strings');
        const tiles = plan.lifts.map(({ tile }) => tile);
        expect(new Set(tiles).size).toBe(tiles.length);
        expect(tiles.length, `${name} ${seed}`).toBeGreaterThan(18);
        expect(tiles.length).toBeLessThanOrEqual(MOST_TILES);
        for (const { dy, at, ms } of plan.lifts) {
          expect(dy).toBeLessThan(0);
          expect(at + ms).toBeLessThanOrEqual(LANTERNS_MS);
        }
      }
    }
  });

  it('go up over every part of the board, from below it to above it', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { rising } = planLanterns(place, mulberry32(4), 'rising');
      const lanes = rising.map(({ x }) => Math.round(x));
      expect(new Set(lanes).size, name).toBe(rising.length);
      for (const { x, from, to, height, at, ms } of rising) {
        expect(from - height / 2).toBeGreaterThan(place.board!.bottom);
        expect(to).toBeLessThan(place.board!.top);
        expect(x - (height * LANTERN_ASPECT) / 2, name).toBeGreaterThanOrEqual(place.board!.left - 1);
        expect(x + (height * LANTERN_ASPECT) / 2, name).toBeLessThanOrEqual(place.board!.right + 1);
        expect(at + ms).toBeLessThanOrEqual(LANTERNS_MS);
      }
    }
  });

  it('on strings are all lit before their string goes up again', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { strings } = planLanterns(place, mulberry32(4), 'strings');
      expect(strings).toHaveLength(3);
      for (const string of strings) {
        expect(string.downAt + STRING_DOWN_MS).toBeLessThan(litAt(string, 0));
        expect(litAt(string, string.count - 1) + 200, name).toBeLessThanOrEqual(string.upAt);
        expect(string.upAt + STRING_UP_MS).toBeLessThanOrEqual(LANTERNS_MS);
      }
    }
  });

  it('plan the same from the same random source, and cope with an empty board', () => {
    for (const variant of ['rising', 'strings'] as const) {
      expect(planLanterns(STAGES.phone, mulberry32(5), variant)).toEqual(planLanterns(STAGES.phone, mulberry32(5), variant));
      expect(planLanterns({ ...STAGES.phone, tiles: [] }, mulberry32(5), variant).lifts).toEqual([]);
    }
  });
});

describe('the wins of Ramadan and Eid', () => {
  it('show the moon first, and then every lantern lit, whole on the page', () => {
    expect(MOON_AT).toBeLessThan(FIRST_LANTERN);
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { moon, lanterns, wordsY } = planNewMoon({ width, height }, floor);
      expect(moon.y - moon.size / 2, label).toBeGreaterThanOrEqual(wordsY + 22);
      expect(moon.y + moon.size / 2, label).toBeLessThan(floor);
      for (const lantern of lanterns) {
        expect(lantern.x - (lantern.height * LANTERN_ASPECT) / 2, label).toBeGreaterThanOrEqual(0);
        expect(lantern.x + (lantern.height * LANTERN_ASPECT) / 2, label).toBeLessThanOrEqual(width);
        // Below the moon where they stand under it.
        if (Math.abs(lantern.x - moon.x) < moon.size / 2) expect(floor - lantern.height * 0.87, label).toBeGreaterThanOrEqual(moon.y + moon.size / 2 - 2);
      }
      expect(FIRST_LANTERN + lanterns.length * LANTERN_EVERY).toBeLessThan(NEW_MOON_MS - 1500);
    }
  });

  it('hang the lanterns of Eid above the words, and the words above the cats', () => {
    expect(EID_MS).toBeGreaterThan(6000);
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { string, wordsY, cats } = planEid({ width, height }, floor, mulberry32(3));
      expect(string.y + string.sag + string.height, label).toBeLessThanOrEqual(wordsY - 22);
      for (const cat of cats) {
        expect(floor - cat.height, label).toBeGreaterThanOrEqual(wordsY + 22);
        expect(cat.x - cat.height * 0.4, label).toBeGreaterThan(0);
        expect(cat.x + cat.height * 0.4, label).toBeLessThan(width);
      }
    }
  });
});

describe('an add-on season', () => {
  const spring = SEASONS.find(({ id }) => id === 'spring-2027')!;

  it('is the player’s once added, and stays so while it is off', () => {
    expect(hasSeason(SEASONS[0]!, [], [])).toBe(true);
    expect(hasSeason(spring, [], [])).toBe(false);
    expect(hasSeason(spring, ['spring-2027'], [])).toBe(true);
    expect(hasSeason(spring, [], turnSeasonOn([], 'spring-2027'))).toBe(true);
  });

  it('is not on or added at a first start, and what is saved is repaired', () => {
    expect(sanitizeSettings({})).toMatchObject({ addedSeasons: [], seasons: [{ id: 'winter-2026' }] });
    expect(sanitizeSettings({ addedSeasons: ['spring-2027', 'spring-2027', 'nope', 7] as never }).addedSeasons).toEqual(['spring-2027']);
    expect(sanitizeSettings({ addedSeasons: 'spring-2027' as never }).addedSeasons).toEqual([]);
  });

  it('without a track of its own leaves the standard music to play', () => {
    expect(musicQueue(EVERYDAY_TRACK_IDS, ['ramadan'], false)).toEqual(EVERYDAY_TRACK_IDS);
    expect(canPlayTrack('le-croissant', ['ramadan'], false)).toBe(true);
    // Beside a holiday that has tracks, only those play.
    expect(canPlayTrack('le-croissant', ['ramadan', 'winter'], false)).toBe(false);
  });
});
