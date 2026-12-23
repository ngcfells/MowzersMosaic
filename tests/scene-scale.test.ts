import { describe, expect, it } from 'vitest';
import { planCatArms, planSneakyPaw } from '../src/ui/cat-arm';
import { planCatNap } from '../src/ui/cat-nap';
import { planCrabScene } from '../src/ui/crab';
import { planHintPaw } from '../src/ui/hint-paw';
import { planLeafGust } from '../src/ui/leaf-gust';
import { planHippoScene } from '../src/ui/hippos';
import { planRobotScene } from '../src/ui/robot-arm';
import { LARGE_COLUMNS, planMechScene, planUfoScene, scaleOf, sceneScale, type SceneStage } from '../src/ui/scenes';
import { planHotAirScene } from '../src/ui/sky-scenes';
import type { Box } from '../src/ui/sweep';

/**
 * Scenes keep their size against the squares at every board size (owner, 2026-12-21): a balloon that is about two and a
 * half squares wide on Large is about that on Small, Medium and Extra large too. Large itself does not change.
 */
const SIZES = [
  [6, 10],
  [8, 13],
  [10, 16],
  [12, 19],
] as const;

/** A board fitted to a phone 375 wide, as the game fits it: the squares shrink as the columns grow. */
function phoneStage(columns: number, rows: number, scaled = true): SceneStage {
  const left = 8;
  const top = 90;
  const size = 359 / columns;
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) tiles.push({ x: left + size * (x + 0.5), y: top + size * (y + 0.5), size });
  }
  return {
    table: { left, top, right: left + columns * size, bottom: top + rows * size },
    tiles,
    view: { width: 375, height: 812 },
    ...(scaled ? { scale: sceneScale(columns) } : {}),
  };
}

const fixed = () => 0.37;

/** The box of one of a stage's squares. */
function tileBox(stage: SceneStage, index: number): Box {
  const tile = stage.tiles[index]!;
  const half = tile.size / 2;
  return { left: tile.x - half, top: tile.y - half, right: tile.x + half, bottom: tile.y + half };
}

/** Each planner, and the size of its main actor. */
const ACTORS: Record<string, (stage: SceneStage) => number> = {
  'hint paw': (stage) =>
    planHintPaw({ cells: [tileBox(stage, 0)], board: stage.table, table: stage.table, scale: scaleOf(stage) })!.thickness,
  // The cat that sleeps by a board left alone, in a frame with room to spare under the board.
  'nap cat': (stage) =>
    planCatNap({
      board: stage.table,
      table: { ...stage.table, bottom: stage.table.bottom + 160 },
      view: { width: stage.view.width, height: stage.table.bottom + 200 },
      scale: scaleOf(stage),
      random: fixed,
    })!.width,
  'hot-air balloon': (stage) => planHotAirScene(stage, fixed, 'lift-off').balloons[0]!.width,
  saucer: (stage) => planUfoScene(stage, fixed, 'calm').ufos[0]!.size,
  mech: (stage) => planMechScene(stage, fixed, 'duel').mechs[0].height,
  hippo: (stage) => planHippoScene(stage, fixed, 'four').hippos[0]!.width,
  crab: (stage) => planCrabScene(stage, fixed, 'grumpy').size,
  'crab feast catfish': (stage) => planCrabScene(stage, fixed, 'grumpy').catfish!.size,
  'cat arm': (stage) =>
    planCatArms({ direction: 'left', area: stage.table, view: stage.view, random: fixed, scale: scaleOf(stage) })[0]!.thickness,
  'sneaky paw': (stage) =>
    planSneakyPaw({ direction: 'left', area: stage.table, view: stage.view, random: fixed, scale: scaleOf(stage) }).actors[0]
      .thickness,
  leaf: (stage) => planLeafGust('left', stage.table, fixed, 'leaves', scaleOf(stage)).leaves[0]!.size,
  'whirlwind leaf': (stage) => planLeafGust('left', stage.table, fixed, 'whirlwind', scaleOf(stage)).leaves[0]!.size,
  robot: (stage) => planRobotScene(stage, fixed, 'stack').base.width,
};

describe('scene scale', () => {
  it('is 1 on Large and follows the columns elsewhere', () => {
    expect(sceneScale(LARGE_COLUMNS)).toBe(1);
    expect(sceneScale(8)).toBe(1.25);
    // A tenth under the plain rule on the smallest boards.
    expect(sceneScale(6)).toBeCloseTo(1.5, 3);
    expect(sceneScale(7)).toBeCloseTo(1.357, 3);
    expect(sceneScale(12)).toBeCloseTo(0.833, 3);
    expect(sceneScale(30)).toBe(0.5);
    expect(sceneScale(5)).toBeCloseTo(1.62, 3);
  });

  for (const [name, measure] of Object.entries(ACTORS)) {
    it(`keeps the ${name} the same size against the squares at every size`, () => {
      const large = phoneStage(10, 16);
      const perSquare = measure(large) / large.tiles[0]!.size;
      // Large is as it always was.
      expect(measure(large)).toBe(measure(phoneStage(10, 16, false)));
      for (const [columns, rows] of SIZES) {
        const stage = phoneStage(columns, rows);
        const ratio = measure(stage) / stage.tiles[0]!.size;
        expect(ratio / perSquare, `${columns}x${rows}`).toBeGreaterThan(0.8);
        expect(ratio / perSquare, `${columns}x${rows}`).toBeLessThan(1.25);
      }
    });
  }

  it('keeps every arm of a cat, and room beside the big paw, on a Small board', () => {
    const small = phoneStage(6, 10);
    for (const direction of ['left', 'right', 'top', 'bottom'] as const) {
      const arms = (variant: 'pair' | 'three-paws' | 'big-paw') =>
        planCatArms({ direction, area: small.table, view: small.view, random: fixed, variant, scale: scaleOf(small) });
      expect(arms('pair')).toHaveLength(2);
      expect(arms('three-paws')).toHaveLength(3);
      expect(arms('big-paw')[0]!.thickness).toBeLessThan((small.table.right - small.table.left) / 2);
    }
  });

  it('sends fewer, bigger balloons over a board of big squares', () => {
    expect(planHotAirScene(phoneStage(6, 10), fixed, 'lift-off').balloons.length).toBeLessThan(
      planHotAirScene(phoneStage(10, 16), fixed, 'lift-off').balloons.length,
    );
  });
});
