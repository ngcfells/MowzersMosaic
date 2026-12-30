import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { TUNES, beatOf, tune } from '../src/audio/tunes';
import { DRUMMER_ASPECT, DRUMS_MS, FIRST_BEAT, planDrumScene, planDrumWin } from '../src/seasons/winter-2026/drums';
import type { SceneStage } from '../src/ui/scenes';

/** A board of squares, and the screen round it. */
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

describe('the drums of Kwanzaa', () => {
  it('seats two cats, or a circle of three, whole and inside the table', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const [variant, count] of [['pair', 2], ['circle', 3]] as const) {
        const plan = planDrumScene(place, mulberry32(7), variant);
        expect(plan.drummers, name).toHaveLength(count);
        for (const { x, y, height } of plan.drummers) {
          const half = (height * DRUMMER_ASPECT) / 2;
          expect(x - half, name).toBeGreaterThanOrEqual(place.table.left - 0.01);
          expect(x + half, name).toBeLessThanOrEqual(place.table.right + 0.01);
          expect(y - height / 2, name).toBeGreaterThanOrEqual(place.table.top - 0.01);
          expect(y + height / 2, name).toBeLessThanOrEqual(place.table.bottom + 0.01);
        }
        // They do not sit on each other.
        const [a, b] = plan.drummers;
        expect(Math.abs(a!.x - b!.x), name).toBeGreaterThan(a!.height * DRUMMER_ASPECT);
        expect(new Set(plan.drummers.map(({ paint }) => paint % 7)).size).toBe(count);
      }
    }
  });

  it('plays to its tune, on the beat, and ends in good time', () => {
    const plan = planDrumScene(STAGES.phone, mulberry32(3), 'circle');
    expect(plan.voices).toEqual([tune('djembe', FIRST_BEAT)]);
    for (const { beats } of plan.drummers) {
      for (const { at } of beats) {
        const steps = (at - FIRST_BEAT) / (beatOf('djembe') / 4);
        expect(steps).toBeCloseTo(Math.round(steps), 6);
        expect(at).toBeLessThanOrEqual(FIRST_BEAT + TUNES.djembe.ms);
      }
    }
    expect(plan.duration).toBe(DRUMS_MS);
    expect(DRUMS_MS).toBeGreaterThanOrEqual(5000);
    expect(DRUMS_MS).toBeLessThanOrEqual(7000);
  });

  it('makes each tile hop to one drum only, one hop at a time, and most of them right off the board', () => {
    for (const place of Object.values(STAGES)) {
      for (let seed = 1; seed < 12; seed += 1) {
        const plan = planDrumScene(place, mulberry32(seed), seed % 2 ? 'pair' : 'circle');
        expect(new Set(plan.tiles.map(({ tile }) => tile)).size).toBe(plan.tiles.length);
        expect(plan.tiles.length).toBeLessThanOrEqual(60);
        for (const { hops, off } of plan.tiles) {
          for (const [index, hop] of hops.entries()) {
            if (index > 0) expect(hop.at - hops[index - 1]!.at).toBeGreaterThanOrEqual(260);
          }
          if (!off) continue;
          if (hops.length) expect(off.at).toBeGreaterThanOrEqual(hops.at(-1)!.at);
          expect(off.at + 760).toBeLessThanOrEqual(DRUMS_MS);
        }
        const gone = plan.tiles.filter(({ off }) => off).length;
        expect(gone).toBeGreaterThan(plan.tiles.length * 0.6);
      }
    }
  });

  it('stands three whole drummers on the win sheet', () => {
    for (const [width, height, floor] of [[320, 640, 300], [390, 844, 420], [844, 390, 200], [1366, 768, 380]] as const) {
      const drummers = planDrumWin({ width, height }, floor, mulberry32(2));
      expect(drummers).toHaveLength(3);
      for (const [index, { x, y, height: tall }] of drummers.entries()) {
        const half = (tall * DRUMMER_ASPECT) / 2;
        expect(x - half).toBeGreaterThanOrEqual(0);
        expect(x + half).toBeLessThanOrEqual(width);
        expect(y - tall / 2).toBeGreaterThanOrEqual(0);
        expect(y + tall / 2).toBeCloseTo(floor, 5);
        if (index > 0) expect(x - drummers[index - 1]!.x).toBeGreaterThan(half * 2);
      }
    }
  });

  it('plans the same scene from the same random source, and copes with an empty board', () => {
    expect(planDrumScene(STAGES.phone, mulberry32(5), 'pair')).toEqual(planDrumScene(STAGES.phone, mulberry32(5), 'pair'));
    expect(planDrumScene({ ...STAGES.phone, tiles: [] }, mulberry32(5), 'pair').tiles).toEqual([]);
  });
});
