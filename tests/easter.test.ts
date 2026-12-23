import { describe, expect, it } from 'vitest';
import { canPlayTrack, holidayTrackIds, musicQueue, DEFAULT_MUSIC_TRACK_IDS } from '../src/audio/music';
import { mulberry32 } from '../src/game/random';
import { EGGS_MS, EGG_ASPECT, MOST_TILES, eggSvg, planEggs } from '../src/seasons/spring-2027/eggs';
import { EARS_OVER, HATCH_MS, planHatching, planParade } from '../src/seasons/spring-2027/easter-wins';
import type { SceneStage } from '../src/ui/scenes';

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
  wide: stage(20, 16, 34, { width: 1280, height: 900 }),
};
const VARIANTS = ['bunny-hop', 'egg-roll'] as const;
const PAGES = [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const;

describe('the rolling eggs', () => {
  it('knock each tile once, and in time', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of VARIANTS) {
        for (let seed = 1; seed < 12; seed += 1) {
          const plan = planEggs(place, mulberry32(seed), variant);
          const label = `${name} ${variant} ${seed}`;
          const tiles = plan.hits.map(({ tile }) => tile);
          expect(new Set(tiles).size, label).toBe(tiles.length);
          expect(tiles.length, label).toBeGreaterThan(18);
          expect(tiles.length, label).toBeLessThanOrEqual(MOST_TILES);
          for (const { at } of plan.hits) {
            expect(at).toBeGreaterThan(0);
            expect(at + 880).toBeLessThanOrEqual(EGGS_MS);
          }
        }
      }
    }
  });

  it('roll over all of the board and off it, each with someone to push it', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const hop = planEggs(place, mulberry32(2), 'bunny-hop');
      expect(hop.bunnies).toHaveLength(3);
      expect(hop.eggs).toHaveLength(3);
      for (const { exitAt, to, width } of hop.bunnies) {
        expect(exitAt).toBeLessThanOrEqual(EGGS_MS);
        expect(to + width / 2 <= place.board!.left || to - width / 2 >= place.board!.right, name).toBe(true);
      }
      const roll = planEggs(place, mulberry32(2), 'egg-roll');
      expect(roll.eggs).toHaveLength(roll.cats.length * 2);
      for (const { pushes } of roll.cats) expect(pushes).toHaveLength(2);
      for (const { path } of roll.eggs) {
        expect(path.at(-1)!.y).toBeGreaterThan(place.table.bottom);
        expect(path.at(-1)!.at).toBeLessThanOrEqual(EGGS_MS);
        for (let step = 1; step < path.length; step += 1) expect(path[step]!.at).toBeGreaterThan(path[step - 1]!.at);
      }
    }
  });

  it('plan the same from the same random source, and cope with an empty board', () => {
    for (const variant of VARIANTS) {
      expect(planEggs(STAGES.phone, mulberry32(5), variant)).toEqual(planEggs(STAGES.phone, mulberry32(5), variant));
      expect(planEggs({ ...STAGES.phone, tiles: [] }, mulberry32(5), variant).hits).toEqual([]);
    }
  });

  it('are painted each in its own outline', () => {
    const ids = Array.from({ length: 6 }, (_, design) => /clipPath id="([^"]+)"/.exec(eggSvg(design))![1]);
    expect(new Set(ids).size).toBe(6);
  });
});

describe('the wins of Easter', () => {
  it('open every egg, the kitten’s last, whole on the page and under the words', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const plan = planHatching({ width, height }, floor, mulberry32(2));
      expect(plan.eggs.length, label).toBeGreaterThanOrEqual(3);
      expect(plan.eggs.filter(({ kitten }) => kitten)).toHaveLength(1);
      const last = Math.max(...plan.eggs.map(({ opens }) => opens));
      expect(plan.eggs.find(({ kitten }) => kitten)!.opens).toBe(last);
      expect(last).toBeLessThan(HATCH_MS - 3000);
      expect(floor - plan.height - plan.rise, label).toBeGreaterThanOrEqual(plan.wordsY + 22);
      for (const { x } of plan.eggs) {
        expect(x - (plan.height * EGG_ASPECT) / 2, label).toBeGreaterThanOrEqual(0);
        expect(x + (plan.height * EGG_ASPECT) / 2, label).toBeLessThanOrEqual(width);
      }
    }
  });

  it('lead the parade across the whole page, under the words', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { bunny, cat, chicks, flowers, wordsY } = planParade({ width, height }, floor, mulberry32(2));
      expect(bunny.from + bunny.width / 2, label).toBeLessThanOrEqual(0);
      expect(bunny.to - cat.behind - cat.height * 0.4, label).toBeGreaterThanOrEqual(width);
      expect(floor - bunny.width * (0.9 + 0.26 + 0.08), label).toBeGreaterThanOrEqual(wordsY + 22);
      expect(floor - cat.height * (1 + EARS_OVER), label).toBeGreaterThanOrEqual(wordsY + 22);
      expect(chicks).toHaveLength(3);
      for (const flower of flowers) expect(floor - flower.height, label).toBeGreaterThanOrEqual(wordsY + 22);
    }
  });
});

describe('The Cutest Bunny', () => {
  it('is a standard track that plays for Easter too', () => {
    expect(holidayTrackIds(['easter'])).toEqual(['the-cutest-bunny']);
    expect(musicQueue(DEFAULT_MUSIC_TRACK_IDS, ['easter'], false)).toEqual(['the-cutest-bunny']);
    expect(canPlayTrack('le-croissant', ['easter'], false)).toBe(false);
    expect(canPlayTrack('the-cutest-bunny', ['valentine'], false)).toBe(false);
    expect(canPlayTrack('the-cutest-bunny', [], false)).toBe(true);
  });
});
