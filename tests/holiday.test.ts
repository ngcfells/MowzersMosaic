import { describe, expect, it } from 'vitest';
import {
  PRESENT_FALL_MS,
  SLEIGH_MS,
  holidayTeamWidth,
  planSleighScene,
  sackPoint,
  sleighPoint,
  sleighSoundCues,
} from '../src/seasons/winter-2026/christmas';
import { sceneScale, type SceneStage } from '../src/ui/scenes';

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
      expect(plan.duration).toBeGreaterThanOrEqual(Math.max(...plan.passes.map((pass) => pass.exitAt)));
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
        expect(drop.landAt + 450).toBeLessThanOrEqual(plan.duration);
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

  it('is as wide as a phone, at every board size, and still drops its presents', () => {
    // A phone 375 wide: Small, Medium, Large and Extra large.
    for (const [columns, rows] of [[6, 10], [8, 13], [10, 16], [12, 19]] as const) {
      const phone = {
        ...stage(columns, rows, 340 / columns),
        view: { width: 375, height: 812 },
        scale: sceneScale(columns),
      };
      for (const seed of [3, 11, 58, 2024]) {
        const plan = planSleighScene(phone, seeded(seed));
        expect(plan.passes[0]!.width).toBeGreaterThanOrEqual(345);
        expect(plan.passes[0]!.width).toBeLessThanOrEqual(400);
        expect(plan.drops.length).toBeGreaterThanOrEqual(3);
        const crossing = planSleighScene(phone, seeded(seed), 'crossing');
        expect(crossing.passes[0]!.width).toBeGreaterThanOrEqual(280);
        expect(crossing.drops.length).toBeGreaterThanOrEqual(3);
      }
    }
    expect(holidayTeamWidth({ width: 375, height: 812 })).toBe(380);
  });

  it('keeps its size and its time on a computer', () => {
    const wide = { ...stage(10, 16, 48), view: { width: 1280, height: 960 }, scale: 1 };
    wide.table = { left: 26, right: 1254, top: 68, bottom: 875 };
    const plan = planSleighScene(wide, seeded(7));
    expect(plan.passes[0]!.width).toBe(420);
    expect(plan.duration).toBe(SLEIGH_MS);
    // The holiday win's team grows with the screen, up to a limit.
    expect(holidayTeamWidth({ width: 1280, height: 960 })).toBeCloseTo(537.6, 1);
    expect(holidayTeamWidth({ width: 1366, height: 768 })).toBeCloseTo(460.8, 1);
    expect(holidayTeamWidth({ width: 2560, height: 1440 })).toBe(640);
    // A phone on its side has no height for a bigger one.
    expect(holidayTeamWidth({ width: 812, height: 375 })).toBeLessThanOrEqual(375);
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
