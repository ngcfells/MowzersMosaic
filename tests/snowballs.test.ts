import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { SNOWBALLS_MS, planSnowballs } from '../src/seasons/winter-2026/snowballs';
import { WINTER_WIN_MS, planSkating } from '../src/seasons/winter-2026/winter-wins';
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

describe('the snowball fight', () => {
  it('builds two or three forts inside the table, apart from each other', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const [variant, count] of [['two-forts', 2], ['three-forts', 3]] as const) {
        const { forts } = planSnowballs(place, mulberry32(4), variant);
        expect(forts, name).toHaveLength(count);
        for (const { x, y, width, throws } of forts) {
          expect(x - width / 2, name).toBeGreaterThanOrEqual(place.table.left - 0.01);
          expect(x + width / 2, name).toBeLessThanOrEqual(place.table.right + 0.01);
          expect(y, name).toBeLessThanOrEqual(place.table.bottom + 0.01);
          expect(y - width * 0.86, name).toBeGreaterThanOrEqual(place.table.top - 0.01);
          expect(throws.length, name).toBeGreaterThan(2);
        }
        expect(forts[1]!.x - forts[0]!.x, name).toBeGreaterThan(forts[0]!.width);
      }
    }
  });

  it('knocks each tile off once, when a snowball hits it, and all in time', () => {
    for (const place of Object.values(STAGES)) {
      for (let seed = 1; seed < 12; seed += 1) {
        const plan = planSnowballs(place, mulberry32(seed), seed % 2 ? 'two-forts' : 'three-forts');
        const hit = plan.balls.flatMap(({ tiles }) => tiles);
        expect(new Set(hit).size).toBe(hit.length);
        expect(hit.length).toBeGreaterThan(15);
        for (const ball of plan.balls) {
          expect(ball.hit).toBeGreaterThan(ball.at);
          expect(ball.hit + 880).toBeLessThanOrEqual(SNOWBALLS_MS + 500);
          expect(plan.forts[ball.fort]!.throws).toContain(ball.at);
          expect(ball.to).toMatchObject({ x: place.tiles[ball.tiles[0]!]!.x, y: place.tiles[ball.tiles[0]!]!.y });
          // Never at the thrower's own feet.
          const fort = plan.forts[ball.fort]!;
          expect(Math.hypot(ball.to.x - fort.x, ball.to.y - fort.y)).toBeGreaterThan(fort.width);
        }
        expect(plan.sounds.map(({ at }) => at)).toEqual(plan.sounds.map(({ at }) => at).sort((a, b) => a - b));
      }
    }
  });

  it('plans the same fight from the same random source, and copes with an empty board', () => {
    expect(planSnowballs(STAGES.phone, mulberry32(5))).toEqual(planSnowballs(STAGES.phone, mulberry32(5)));
    expect(planSnowballs({ ...STAGES.phone, tiles: [] }, mulberry32(5)).balls).toEqual([]);
  });
});

describe('skating on the win sheet', () => {
  it('has cats from both sides, and a leap that stays on the screen', () => {
    for (const [width, height, floor] of [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380]] as const) {
      const plan = planSkating({ width, height }, floor, mulberry32(3));
      expect(new Set(plan.skaters.map(({ way }) => way)).size).toBe(2);
      expect(plan.leap).toBeGreaterThan(20);
      expect(floor - plan.leap - plan.size * 0.66).toBeGreaterThanOrEqual(-1);
      for (const { from, to, way, enterAt, exitAt } of plan.skaters) {
        // From off the page to off the page, the way it looks.
        expect(Math.min(from, to)).toBeLessThanOrEqual(-plan.size);
        expect(Math.max(from, to)).toBeGreaterThanOrEqual(width + plan.size);
        expect(Math.sign(to - from)).toBe(way);
        expect(exitAt).toBeLessThanOrEqual(WINTER_WIN_MS);
        expect(exitAt).toBeGreaterThan(enterAt);
      }
    }
  });
});
