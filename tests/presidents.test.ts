import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { BOAT_ASPECT, CROSSING_MS, MOST_TILES, PUSH_MS, boatSvg, planCrossing } from '../src/seasons/spring-2027/crossing';
import { BAND_MS, HAT_OVER, planBand, planMonument } from '../src/seasons/spring-2027/presidents-wins';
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
};
const VARIANTS = ['long-boat', 'two-boats'] as const;
const PAGES = [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const;

describe('the crossing', () => {
  it('pushes each tile once, the way its boat goes, and in time', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of VARIANTS) {
        for (let seed = 1; seed < 12; seed += 1) {
          const plan = planCrossing(place, mulberry32(seed), variant);
          const label = `${name} ${variant} ${seed}`;
          const tiles = plan.pushes.map(({ tile }) => tile);
          expect(new Set(tiles).size, label).toBe(tiles.length);
          expect(tiles.length, label).toBeGreaterThan(18);
          expect(tiles.length, label).toBeLessThanOrEqual(MOST_TILES);
          for (const { tile, at, way } of plan.pushes) {
            expect(at + PUSH_MS, label).toBeLessThanOrEqual(CROSSING_MS);
            const boat = plan.boats.find(({ floor }) => place.tiles[tile]!.y <= floor && place.tiles[tile]!.y > floor - plan.water.height)!;
            expect(way, label).toBe(boat.way);
            expect(at, label).toBeGreaterThanOrEqual(boat.enterAt);
            expect(at, label).toBeLessThan(boat.exitAt);
          }
        }
      }
    }
  });

  it('has a boat for each part of the board, off it before and after, from both sides', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of VARIANTS) {
        const { boats, water } = planCrossing(place, mulberry32(4), variant);
        expect(new Set(boats.map(({ floor }) => Math.round(floor))).size, `${name} ${variant}`).toBe(3);
        expect(new Set(boats.map(({ way }) => way)).size).toBe(2);
        for (const { from, to, way, width, exitAt } of boats) {
          expect(Math.sign(to - from)).toBe(way);
          for (const end of [from, to]) expect(end + width / 2 <= place.board!.left || end - width / 2 >= place.board!.right, `${name} ${variant}`).toBe(true);
          expect(width * BOAT_ASPECT, `${name} ${variant}`).toBeLessThanOrEqual(water.height);
          expect(exitAt).toBeLessThanOrEqual(CROSSING_MS);
        }
      }
    }
  });

  it('has a hat and an oar for everyone aboard', () => {
    for (const crew of [[0, 2], [1, 3, 5]]) {
      const boat = boatSvg(crew);
      expect(boat.match(/class="boat-oar"/g)).toHaveLength(crew.length);
      expect(boat.match(/class="pet-cat-face"/g)).toHaveLength(crew.length);
      // Both front paws of each are on its oar: two arms that bend, and no front leg beside them.
      expect(boat.match(/class="boat-arm-high"/g)).toHaveLength(crew.length);
      expect(boat.match(/class="boat-arm-low"/g)).toHaveLength(crew.length);
      expect(boat.match(/class="pet-forearm"/g)).toHaveLength(crew.length * 2);
      expect(boat).not.toContain('c-0.1 5 0.1 10 0.2 13.6');
      // The oars and arms come after the boat's side, the bodies before it.
      expect(boat.indexOf('boat-oar')).toBeGreaterThan(boat.indexOf('fill="#8a5a30"'));
      expect(boat.lastIndexOf('pet-cat-face')).toBeLessThan(boat.indexOf('fill="#8a5a30"'));
    }
  });

  it('plans the same from the same random source, and copes with an empty board', () => {
    for (const variant of VARIANTS) {
      expect(planCrossing(STAGES.phone, mulberry32(5), variant)).toEqual(planCrossing(STAGES.phone, mulberry32(5), variant));
      expect(planCrossing({ ...STAGES.phone, tiles: [] }, mulberry32(5), variant).pushes).toEqual([]);
    }
  });
});

describe('the wins of Presidents’ Day', () => {
  it('march the band under the words, from off the page to off the page', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const plan = planBand({ width, height }, floor, mulberry32(2));
      expect(plan.bunting.height, label).toBeLessThanOrEqual(plan.wordsY - 22);
      expect(floor - plan.height - plan.flagOver, label).toBeGreaterThanOrEqual(plan.wordsY + 22);
      expect(plan.from + plan.height * 0.4, label).toBeLessThanOrEqual(0);
      expect(plan.to - plan.players.at(-1)!.behind - plan.height * 0.4, label).toBeGreaterThanOrEqual(width);
      expect(new Set(plan.players.map(({ part }) => part))).toEqual(new Set(['flag', 'fife', 'drum']));
    }
    expect(BAND_MS).toBeGreaterThan(6000);
  });

  it('keep the monument, the trees and both hats under the words, and the cats clear of the monument', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { wordsY, monument, cats, trees } = planMonument({ width, height }, floor);
      const under = wordsY + 22;
      expect(floor - monument.height, label).toBeGreaterThanOrEqual(under);
      for (const tree of trees) expect(floor - tree.size, label).toBeGreaterThanOrEqual(under);
      expect(cats.map(({ tall }) => tall)).toEqual([false, true]);
      for (const cat of cats) {
        expect(floor - cat.height * (1 + HAT_OVER), label).toBeGreaterThanOrEqual(under);
        expect(Math.abs(cat.x - monument.x), label).toBeGreaterThan(monument.width / 2 + cat.height * 0.4);
        expect(cat.x - cat.height * 0.4, label).toBeGreaterThan(0);
        expect(cat.x + cat.height * 0.4, label).toBeLessThan(width);
      }
    }
  });
});
