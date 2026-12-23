import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { DREIDELS_MS, LETTERS, MOST_TILES, planDreidels, planGimel } from '../src/seasons/winter-2026/dreidels';
import { FIRST_NIGHT, HELPER_LIGHT, HELPER_WICK_Y, MENORAH_MS, NIGHTS, NIGHT_EVERY, WICK_Y, helperWay, nightX, planMenorah } from '../src/seasons/winter-2026/menorah';
import { YULE_LOG_MS, planYuleLog } from '../src/seasons/winter-2026/yule-log';
import { DAWN_AT, SUN_RETURNS_MS, SUN_UP_AT, planSunReturns } from '../src/seasons/winter-2026/yule-wins';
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
const PAGES = [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const;

describe('the menorah', () => {
  it('has four candles on either side of a helper that stands higher', () => {
    const places = NIGHTS.map(nightX);
    expect(places).toHaveLength(8);
    expect(places.filter((x) => x < 150)).toHaveLength(4);
    expect(places.filter((x) => x > 150)).toHaveLength(4);
    expect(HELPER_WICK_Y).toBeLessThan(WICK_Y);
  });

  it('lights the helper first, then the eight from left to right with it, and puts it back', () => {
    expect(HELPER_LIGHT).toBeLessThan(FIRST_NIGHT);
    expect(NIGHTS.map(nightX)).toEqual(NIGHTS.map(nightX).sort((a, b) => a - b));
    const way = helperWay();
    expect(way.map(({ at }) => at)).toEqual(way.map(({ at }) => at).sort((a, b) => a - b));
    for (const place of NIGHTS) {
      // It is at each candle's wick from just before that candle lights until just after.
      const at = FIRST_NIGHT + place * NIGHT_EVERY;
      const before = way.filter((point) => point.at <= at).at(-1)!;
      const after = way.find((point) => point.at > at)!;
      for (const { x, y } of [before, after]) expect(Math.hypot(x - nightX(place), y - WICK_Y)).toBeLessThan(8);
    }
    expect(way.at(-1)).toMatchObject({ x: 150, y: HELPER_WICK_Y, turn: 0 });
    expect(MENORAH_MS - way.at(-1)!.at).toBeGreaterThan(2500);
  });

  it('stands on the win sheet, whole, with the words above it', () => {
    for (const [width, height, floor] of PAGES) {
      const plan = planMenorah({ width, height }, floor);
      const label = `${width}x${height}, sheet at ${floor}`;
      expect(plan.x - plan.width / 2, label).toBeGreaterThanOrEqual(0);
      expect(plan.top + plan.height, label).toBeCloseTo(floor, 5);
      expect(plan.wordsY, label).toBeGreaterThanOrEqual(22);
      expect(plan.wordsY + 22, label).toBeLessThanOrEqual(plan.top + 0.01);
    }
  });
});

describe('the dreidels', () => {
  it('have the four letters in the order of the saying', () => {
    expect(LETTERS).toEqual(['nun', 'gimel', 'hey', 'shin']);
  });

  it('stay on the board, and knock each tile off once and in time', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (let seed = 1; seed < 16; seed += 1) {
        const variant = seed % 2 ? 'three-tops' : 'kittens';
        const plan = planDreidels(place, mulberry32(seed), variant);
        expect(plan.dreidels, name).toHaveLength(variant === 'kittens' ? 2 : 3);
        for (const { path, stopAt } of plan.dreidels) {
          for (const { x, y } of path) {
            expect(x, name).toBeGreaterThanOrEqual(place.board!.left);
            expect(x, name).toBeLessThanOrEqual(place.board!.right);
            expect(y, name).toBeGreaterThanOrEqual(place.board!.top);
            expect(y, name).toBeLessThanOrEqual(place.board!.bottom);
          }
          expect(path.at(-1)!.at).toBeLessThanOrEqual(stopAt);
          expect(stopAt + 700, name).toBeLessThanOrEqual(DREIDELS_MS);
        }
        const tiles = plan.hits.map(({ tile }) => tile);
        expect(new Set(tiles).size).toBe(tiles.length);
        expect(tiles.length, `${name} ${variant} ${seed}`).toBeGreaterThan(18);
        expect(tiles.length).toBeLessThanOrEqual(MOST_TILES);
        for (const { at } of plan.hits) expect(at + 880).toBeLessThanOrEqual(DREIDELS_MS + 300);
      }
    }
  });

  it('are at a kitten when it bats', () => {
    for (const place of Object.values(STAGES)) {
      const { kittens, dreidels } = planDreidels(place, mulberry32(3), 'kittens');
      expect(kittens).toHaveLength(2);
      for (const { bats, x, y, height } of kittens) {
        expect(bats).toHaveLength(4);
        for (const when of bats) {
          const nearest = Math.min(...dreidels.flatMap(({ path }) => path.filter(({ at }) => Math.abs(at - when) <= 40).map((point) => Math.hypot(point.x - x, point.y - y))));
          expect(nearest).toBeLessThan(height);
        }
      }
    }
  });

  it('plan the same from the same random source, and cope with an empty board', () => {
    expect(planDreidels(STAGES.phone, mulberry32(5))).toEqual(planDreidels(STAGES.phone, mulberry32(5)));
    expect(planDreidels({ ...STAGES.phone, tiles: [] }, mulberry32(5)).hits).toEqual([]);
  });

  it('fit on the win sheet with a kitten on either side', () => {
    for (const [width, height, floor] of PAGES) {
      const plan = planGimel({ width, height }, floor, mulberry32(2));
      expect(plan.height).toBeLessThan(floor);
      for (const { x, height: tall } of plan.kittens) {
        expect(x - (tall * 50) / 64 / 2).toBeGreaterThanOrEqual(0);
        expect(x + (tall * 50) / 64 / 2).toBeLessThanOrEqual(width);
      }
    }
  });
});

describe('the Yule log', () => {
  it('rolls from off the board to off the board, once down each third of it', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of ['there-and-back', 'two-logs'] as const) {
        const { rolls } = planYuleLog(place, mulberry32(7), variant);
        expect(rolls, name).toHaveLength(3);
        expect(new Set(rolls.map(({ floor }) => Math.round(floor))).size).toBe(3);
        for (const { from, to, way, floor, size, enterAt, exitAt } of rolls) {
          expect(Math.sign(to - from)).toBe(way);
          expect(Math.min(from, to) + size).toBeLessThan(place.board!.left);
          expect(Math.max(from, to) - size).toBeGreaterThan(place.board!.right);
          expect(floor).toBeLessThanOrEqual(place.board!.bottom + 0.01);
          expect(exitAt).toBeGreaterThan(enterAt);
          expect(exitAt).toBeLessThanOrEqual(YULE_LOG_MS);
        }
      }
    }
  });

  it('knocks tiles off as it gets to them', () => {
    for (const place of Object.values(STAGES)) {
      for (let seed = 1; seed < 12; seed += 1) {
        const plan = planYuleLog(place, mulberry32(seed), seed % 2 ? 'there-and-back' : 'two-logs');
        const tiles = plan.hits.map(({ tile }) => tile);
        expect(new Set(tiles).size).toBe(tiles.length);
        expect(tiles.length).toBeGreaterThan(18);
        for (const { at } of plan.hits) {
          expect(at).toBeLessThanOrEqual(YULE_LOG_MS);
        }
      }
    }
    expect(planYuleLog({ ...STAGES.phone, tiles: [] }, mulberry32(5)).hits).toEqual([]);
  });
});

describe('the sun returning', () => {
  it('starts below the win sheet and comes up over the low trees, after the night', () => {
    expect(DAWN_AT).toBeGreaterThan(3000);
    expect(SUN_RETURNS_MS - SUN_UP_AT).toBeGreaterThan(1500);
    for (const [width, height, floor] of PAGES) {
      const { sun, trees, cat, log } = planSunReturns({ width, height }, floor, mulberry32(4));
      expect(sun.from - sun.size / 2).toBeGreaterThanOrEqual(floor);
      expect(sun.y - sun.size / 2).toBeGreaterThan(0);
      for (const tree of trees.filter(({ x }) => Math.abs(x - sun.x) < sun.size * 0.5)) expect(floor - tree.height).toBeGreaterThan(sun.y);
      expect(cat.x - cat.height * 0.4).toBeGreaterThan(0);
      expect(cat.x + cat.height * 0.4).toBeLessThan(log.x - log.size * 0.2);
    }
  });
});
