import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { GOLD_MS, MOST_TILES, TIPPED_AT, planGold } from '../src/seasons/spring-2027/gold';
import { HAT_OVER, planJig, planRainbow } from '../src/seasons/spring-2027/patrick-wins';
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
const VARIANTS = ['one-pot', 'two-pots'] as const;
const PAGES = [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const;

describe('the pot of gold', () => {
  it('knocks each tile once, where a coin comes down, and in time', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of VARIANTS) {
        for (let seed = 1; seed < 12; seed += 1) {
          const plan = planGold(place, mulberry32(seed), variant);
          const label = `${name} ${variant} ${seed}`;
          const tiles = plan.hits.map(({ tile }) => tile);
          expect(new Set(tiles).size, label).toBe(tiles.length);
          expect(tiles.length, label).toBeGreaterThan(18);
          expect(tiles.length, label).toBeLessThanOrEqual(MOST_TILES);
          for (const { at } of plan.hits) {
            expect(at, label).toBeGreaterThan(TIPPED_AT);
            expect(at + 880, label).toBeLessThanOrEqual(GOLD_MS + 50);
          }
        }
      }
    }
  });

  it('pours every coin from a pot, and each goes down and off the board', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of VARIANTS) {
        const { coins, pots } = planGold(place, mulberry32(6), variant);
        expect(pots).toHaveLength(variant === 'two-pots' ? 2 : 1);
        for (const { hops } of coins) {
          const [first] = hops;
          expect(pots.some(({ x, y, width }) => Math.hypot(first!.x - x, first!.y - y) < width), name).toBe(true);
          for (let hop = 1; hop < hops.length; hop += 1) {
            expect(hops[hop]!.at, name).toBeGreaterThan(hops[hop - 1]!.at);
            expect(hops[hop]!.y, name).toBeGreaterThan(hops[hop - 1]!.y - place.tiles[0]!.size * 2.5);
          }
          expect(hops.at(-1)!.y).toBeGreaterThan(place.table.bottom);
          expect(hops.at(-1)!.at).toBeLessThanOrEqual(GOLD_MS);
        }
        for (const { cat } of pots) {
          expect(cat.x - cat.height * 0.4, name).toBeGreaterThanOrEqual(place.table.left - 2);
          expect(cat.x + cat.height * 0.4, name).toBeLessThanOrEqual(place.table.right + 2);
        }
      }
    }
  });

  it('plans the same from the same random source, and copes with an empty board', () => {
    for (const variant of VARIANTS) {
      expect(planGold(STAGES.phone, mulberry32(5), variant)).toEqual(planGold(STAGES.phone, mulberry32(5), variant));
      expect(planGold({ ...STAGES.phone, tiles: [] }, mulberry32(5), variant).hits).toEqual([]);
    }
  });
});

describe('the wins of St. Patrick’s Day', () => {
  it('end the rainbow in the pot, under the words, with the cat whole on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { arc, pot, cat, wordsY } = planRainbow({ width, height }, floor);
      expect(floor - arc.ry, label).toBeGreaterThanOrEqual(wordsY + 22);
      const middle = arc.x + arc.rx - arc.band * 3;
      expect(Math.abs(middle - pot.x), label).toBeLessThan(1);
      expect(arc.band * 3, label).toBeLessThanOrEqual(pot.width / 2 + 6);
      expect(pot.x + pot.width / 2, label).toBeLessThanOrEqual(width);
      expect(cat.x - cat.height * 0.4, label).toBeGreaterThan(0);
      expect(cat.x + cat.height * 0.4, label).toBeLessThanOrEqual(pot.x - pot.width * 0.4);
      expect(floor - cat.height * (1.08 + HAT_OVER), label).toBeGreaterThanOrEqual(wordsY + 22);
    }
  });

  it('keep the dancers apart and under the words at the top of a hop', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const plan = planJig({ width, height }, floor);
      expect(plan.hop, label).toBeGreaterThan(4);
      expect(floor - plan.height * (1 + HAT_OVER) - plan.hop, label).toBeGreaterThanOrEqual(plan.wordsY + 22);
      for (const { x } of plan.dancers) {
        expect(Math.abs(x - plan.fiddler), label).toBeGreaterThan(plan.height * 0.78);
        expect(x - plan.height * 0.4, label).toBeGreaterThan(0);
        expect(x + plan.height * 0.4, label).toBeLessThan(width);
      }
    }
  });
});
