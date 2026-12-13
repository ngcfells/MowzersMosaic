import { describe, expect, it } from 'vitest';
import {
  PRESENT_FALL_MS,
  SLEIGH_MS,
  planSleighScene,
  sackPoint,
  sleighPoint,
  sleighSoundCues,
} from '../src/ui/holiday';
import type { SceneStage } from '../src/ui/scenes';

function stage(columns = 8, rows = 10, size = 44): SceneStage {
  const left = 20;
  const top = 100;
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      tiles.push({ x: left + size * (x + 0.5), y: top + size * (y + 0.5), size });
    }
  }
  return {
    table: { left, top, right: left + columns * size, bottom: top + rows * size },
    tiles,
    view: { width: 400, height: 800 },
  };
}

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

describe('holiday sleigh scene', () => {
  it('flies across and back, from off screen to off screen', () => {
    for (const seed of [1, 7, 42, 99]) {
      const plan = planSleighScene(stage(), seeded(seed));
      expect(plan.duration).toBe(SLEIGH_MS);
      expect(plan.passes).toHaveLength(2);
      const [there, back] = plan.passes;
      expect(back!.side).not.toBe(there!.side);
      expect(back!.enterAt).toBeGreaterThanOrEqual(there!.exitAt);
      for (const pass of plan.passes) {
        const start = sleighPoint(pass, pass.enterAt).x;
        const end = sleighPoint(pass, pass.exitAt).x;
        const half = pass.width / 2;
        expect(Math.min(start, end) + half).toBeLessThanOrEqual(0);
        expect(Math.max(start, end) - half).toBeGreaterThanOrEqual(400);
      }
    }
  });

  it('drops presents from the sack onto tiles, each tile knocked once and in time', () => {
    for (const seed of [3, 11, 58, 2024]) {
      const test = stage();
      const plan = planSleighScene(test, seeded(seed));
      expect(plan.drops.length).toBeGreaterThanOrEqual(5);
      const knocked = plan.drops.flatMap((drop) => [drop.tile, drop.neighbour]).filter((i) => i >= 0);
      expect(new Set(knocked).size).toBe(knocked.length);
      for (const drop of plan.drops) {
        const pass = plan.passes[drop.pass]!;
        expect(drop.at).toBeGreaterThanOrEqual(pass.enterAt);
        expect(drop.at).toBeLessThanOrEqual(pass.exitAt);
        expect(drop.landAt).toBe(drop.at + PRESENT_FALL_MS);
        expect(drop.landAt + 450).toBeLessThanOrEqual(SLEIGH_MS);
        // It leaves from the sack, above the tile it lands on.
        const sack = sackPoint(pass, drop.at);
        expect(drop.from.x).toBeCloseTo(sack.x, 5);
        const tile = test.tiles[drop.tile]!;
        expect(drop.from.y).toBeLessThan(tile.y);
        // The neighbour is next to the tile it lands on.
        if (drop.neighbour >= 0) {
          const near = test.tiles[drop.neighbour]!;
          expect(Math.hypot(near.x - tile.x, near.y - tile.y)).toBeLessThan(tile.size * 1.6);
        }
      }
    }
  });

  it('lands each present with a thud', () => {
    const plan = planSleighScene(stage(), seeded(9));
    const thuds = sleighSoundCues(plan).filter((cue) => cue.sound === 'thud');
    expect(thuds.map((cue) => cue.at).sort((a, b) => a - b)).toEqual(
      plan.drops.map((drop) => drop.landAt).sort((a, b) => a - b),
    );
  });

  it('carries the present on with the sleigh as it falls', () => {
    const test = stage();
    const plan = planSleighScene(test, seeded(5));
    for (const drop of plan.drops) {
      const pass = plan.passes[drop.pass]!;
      const tile = test.tiles[drop.tile]!;
      const ahead = pass.side === 'left' ? tile.x - drop.from.x : drop.from.x - tile.x;
      expect(ahead).toBeGreaterThan(0);
    }
  });
});
