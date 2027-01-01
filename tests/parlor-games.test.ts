import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { DROPS, LADDERS, MAT, TAILS, dominoPath, holeAt, lotAt, planParlorScene, squareAt, winningFour } from '../src/ui/parlor-games';
import type { SceneStage } from '../src/ui/scenes';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';

const stageOf = (width: number, height: number, board: number, top: number, columns = 8): SceneStage => {
  const size = board / columns;
  const left = (width - board) / 2;
  const box = { left, top, right: left + board, bottom: top + board };
  return {
    view: { width, height },
    board: box,
    table: box,
    tiles: Array.from({ length: columns * columns }, (_, index) => ({ row: Math.floor(index / columns), col: index % columns, x: left + ((index % columns) + 0.5) * size, y: top + (Math.floor(index / columns) + 0.5) * size, size })),
  } as unknown as SceneStage;
};
const STAGES = { wide: stageOf(1280, 800, 620, 120), phone: stageOf(375, 812, 350, 190), small: stageOf(320, 568, 300, 130, 6) };
const VARIANTS = SHUFFLE_VARIANTS.parlor;

describe('cats at a board game', () => {
  it.each(VARIANTS)('%s: every move follows the one before it, and the whole game is over in time', (variant) => {
    for (const stage of Object.values(STAGES)) for (let seed = 1; seed < 9; seed += 1) {
      const plan = planParlorScene(stage, mulberry32(seed), variant);
      expect(plan.duration).toBeLessThan(10_000);
      for (const { className, keys } of plan.pieces) {
        for (const [index, [at]] of keys.entries()) {
          expect(Number.isFinite(at)).toBe(true);
          if (index) expect(at, `${className} ${index}`).toBeGreaterThanOrEqual(keys[index - 1]![0]);
        }
        expect(keys.at(-1)![0], className).toBeLessThan(plan.duration);
      }
      for (const { at } of [...plan.sounds, ...plan.voices]) expect(at).toBeLessThan(plan.duration);
      for (const { moods } of plan.watchers) for (const [index, [at]] of moods.entries()) if (index) expect(at).toBeGreaterThan(moods[index - 1]![0]);
    }
  });

  it.each(VARIANTS)('%s: lies on the board, on the screen, with room for the cats that look on', (variant) => {
    for (const stage of Object.values(STAGES)) {
      const { left, top, unit, covered, watchers, pull } = planParlorScene(stage, mulberry32(4), variant);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left + MAT * unit).toBeLessThanOrEqual(stage.view.width);
      expect(top - 62 * unit).toBeGreaterThan(0);
      expect(top + MAT * unit).toBeLessThan(stage.view.height);
      expect(covered.length).toBeGreaterThan(stage.tiles.length / 2);
      expect(new Set(watchers.map(({ paint }) => paint)).size).toBe(3);
      expect(watchers.map(({ paint }) => paint)).toContain(pull.paint);
    }
  });

  it.each(VARIANTS)('%s: an arm comes from off the screen and goes back there', (variant) => {
    for (const stage of Object.values(STAGES)) {
      const { left, top, unit, pieces } = planParlorScene(stage, mulberry32(2), variant);
      for (const { keys } of pieces.filter(({ className }) => className === 'parlor-arm')) {
        for (const end of [keys, [...keys].reverse()]) {
          const x = left + unit * end.find(([, pose]) => pose.x !== undefined)![1].x!;
          const y = top + unit * end.find(([, pose]) => pose.y !== undefined)![1].y!;
          expect(x < 0 || x > stage.view.width || y > stage.view.height).toBe(true);
        }
      }
    }
  });

  it('has the paw of each player press the dome on its own turn', () => {
    const { pieces } = planParlorScene(STAGES.wide, mulberry32(3), 'pop-and-hop');
    const arms = pieces.filter(({ className }) => className === 'parlor-arm');
    expect(arms).toHaveLength(2);
    expect(arms[0]!.html).not.toBe(arms[1]!.html);
    const presses = arms.map(({ keys }) => keys.filter(([, { x, y }]) => x === 214 || y === 214).map(([at]) => at));
    expect(presses.map(({ length }) => length)).toEqual([3, 1]);
    expect(presses[1]![0]).toBeGreaterThan(presses[0]![0]!);
    expect(presses[1]![0]).toBeLessThan(presses[0]![1]!);
  });

  it('has ladders that go up and tails that go down', () => {
    for (const [low, high] of LADDERS) expect(squareAt(high)[1]).toBeLessThan(squareAt(low)[1]);
    for (const [head, tip] of TAILS) expect(squareAt(tip)[1]).toBeGreaterThan(squareAt(head)[1]);
    expect(new Set(Array.from({ length: 25 }, (_, index) => squareAt(index + 1).join())).size).toBe(25);
  });

  it('goes round its boards without a gap', () => {
    expect(new Set(Array.from({ length: 20 }, (_, place) => lotAt(place).join())).size).toBe(20);
    for (let place = 0; place < 20; place += 1) {
      const [[ax, ay], [bx, by]] = [lotAt(place), lotAt(place + 1)];
      expect(Math.hypot(ax - bx, ay - by)).toBeLessThan(70);
    }
    for (let hole = 0; hole < 24; hole += 1) {
      const [[ax, ay], [bx, by]] = [holeAt(hole), holeAt(hole + 1)];
      expect(Math.hypot(ax - bx, ay - by)).toBeGreaterThan(26);
    }
  });

  it('wins with four in a row at the very last fish', () => {
    expect(winningFour()).toHaveLength(4);
    expect(winningFour(DROPS.slice(0, -1))).toEqual([]);
  });

  it('sets its dominoes near enough to knock one another over', () => {
    const path = dominoPath();
    for (const [index, { x, y }] of path.entries()) if (index) expect(Math.hypot(x - path[index - 1]!.x, y - path[index - 1]!.y)).toBeLessThan(45);
  });
});
