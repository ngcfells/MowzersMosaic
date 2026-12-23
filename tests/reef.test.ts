import { describe, expect, it } from 'vitest';
import { cheerPaths, facingAt, planReefScene, planReefSleigh, REEF_CAST, REEF_MS, REEF_SLEIGH_MS, SEA_FOLK, treeRow, turnsOf, walk } from '../src/ui/reef';
import { pointAt } from '../src/ui/cat-scenes';
import type { SceneStage } from '../src/ui/scenes';
import { SHUFFLE_VARIANTS, WIN_VARIANTS } from '../src/ui/variants';

function stage(wide = false, columns = 9, rows = 12, size = 40): SceneStage {
  const left = wide ? 460 : 8;
  const top = 100;
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      tiles.push({ x: left + size * (x + 0.5), y: top + size * (y + 0.5), size });
    }
  }
  const board = { left, top, right: left + columns * size, bottom: top + rows * size };
  return {
    table: wide ? { left: 20, top: 90, right: 1260, bottom: 600 } : board,
    board,
    tiles,
    view: wide ? { width: 1280, height: 760 } : { width: 376, height: 760 },
  };
}

const STAGES = [stage(), stage(true), stage(false, 6, 6, 60)];

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

describe('under the sea', () => {
  it('has each of the sea folk alone, every pair, and all three, for a new board and a win', () => {
    const casts = SHUFFLE_VARIANTS.reef.map((variant) => [...REEF_CAST[variant]].sort().join('+'));
    expect(new Set(casts).size).toBe(7);
    expect(WIN_VARIANTS.reef).toEqual(SHUFFLE_VARIANTS.reef);
    for (const folk of Object.keys(SEA_FOLK)) {
      expect(casts.filter((cast) => cast.split('+').includes(folk))).toHaveLength(4);
    }
  });

  it('brings the right sea folk on and off, and floats each tile away once', () => {
    for (const variant of SHUFFLE_VARIANTS.reef) {
      for (const place of STAGES) {
        for (let seed = 1; seed < 6; seed += 1) {
          const plan = planReefScene(place, seeded(seed), variant);
          expect(plan.actors.map((actor) => actor.folk).sort()).toEqual([...REEF_CAST[variant]].sort());
          const tiles = plan.floats.map((float) => float.tile);
          expect(new Set(tiles).size).toBe(tiles.length);
          expect(tiles.length).toBeGreaterThan(4);
          for (const float of plan.floats) expect(float.at + 1500).toBeLessThanOrEqual(REEF_MS + 100);
          for (const actor of plan.actors) {
            for (let index = 1; index < actor.path.length; index += 1) {
              expect(actor.path[index]!.at).toBeGreaterThanOrEqual(actor.path[index - 1]!.at);
            }
            if (actor.ridesOn !== null) continue;
            // Everyone walks on from off screen and off again.
            const first = actor.path[0]!;
            const last = actor.path[actor.path.length - 1]!;
            expect(first.x <= 0 || first.x >= place.view.width).toBe(true);
            expect(last.x <= 0 || last.x >= place.view.width).toBe(true);
          }
          // The grumpy crab rides the snail cat when the two come together.
          if (variant === 'crab-snail' || variant === 'all-three') {
            expect(plan.actors.find((actor) => actor.folk === 'grumpy')!.ridesOn).not.toBeNull();
          }
          for (const cue of [...plan.sounds, ...plan.voices]) expect(cue.at).toBeLessThan(plan.duration);
        }
      }
    }
  });

  it('dresses all three for the holidays and drops presents from the snail cat', () => {
    for (const place of STAGES) {
      const plan = planReefSleigh(place, seeded(3));
      expect(plan.actors.map((actor) => actor.folk).sort()).toEqual(['grumpy', 'pearl', 'snail']);
      expect(plan.actors.every((actor) => actor.hat)).toBe(true);
      expect(plan.snow).toBe(true);
      expect(plan.load).not.toBeNull();
      expect(plan.presents.length).toBeGreaterThan(3);
      const tiles = plan.floats.map((float) => float.tile);
      expect(new Set(tiles).size).toBe(tiles.length);
      expect(plan.duration).toBe(REEF_SLEIGH_MS);
    }
    expect(SHUFFLE_VARIANTS.sleigh).toContain('reef-sleigh');
    expect(WIN_VARIANTS.holiday).toEqual(expect.arrayContaining(['reef-tree', 'reef-carols']));
  });

  it('walks at an even pace and waits where asked', () => {
    const path = walk([{ x: 0, y: 0 }, { x: 100, y: 0, pause: 500 }, { x: 200, y: 0 }], 0, 1500);
    expect(path.map((point) => point.at)).toEqual([0, 500, 1000, 1500]);
  });
});

describe('the holiday tree', () => {
  it('keeps everyone on the screen and out of each other\u2019s way', () => {
    for (const width of [320, 360, 390, 430, 800, 1280, 1920]) {
      for (const height of [300, 600, 900]) {
        const { unit, treeX, treeWidth, spots } = treeRow({ width, height }, 250);
        const edges = [
          ...(['grumpy', 'snail'] as const).map((folk) => [spots[folk], SEA_FOLK[folk].width * unit] as const),
          [treeX, treeWidth * 0.76] as const,
          [spots.pearl, SEA_FOLK.pearl.width * unit] as const,
        ].map(([x, wide]) => ({ left: x - wide / 2, right: x + wide / 2 }));
        expect(edges[0]!.left).toBeGreaterThanOrEqual(0);
        expect(edges[3]!.right).toBeLessThanOrEqual(width);
        for (let index = 1; index < edges.length; index += 1) {
          expect(edges[index]!.left).toBeGreaterThanOrEqual(edges[index - 1]!.right);
        }
        expect(unit).toBeGreaterThan(50);
      }
    }
    expect(treeRow({ width: 1920, height: 900 }, 230).treeX).toBe(960);
  });

  it('leaves room over the rock for the star, also on a phone held sideways', () => {
    for (const height of [128, 150, 172, 260, 412, 900]) {
      const { treeHeight } = treeRow({ width: 812, height }, 150);
      expect(treeHeight).toBeLessThanOrEqual(height * 0.7);
    }
  });
});

describe('three to cheer', () => {
  it('turns the snail cat to face the way it goes, and leaves the crabs as they are', () => {
    for (const cast of [['snail'], ['grumpy', 'snail', 'pearl'], ['pearl', 'snail'], ['grumpy', 'snail']] as const) {
      const actors = cheerPaths(cast, { width: 900, height: 600 }, () => 0.3, 7000, false);
      for (const actor of actors) {
        const turns = turnsOf(actor);
        if (actor.folk !== 'snail') {
          expect(turns).toEqual([]);
          continue;
        }
        // It leaves the way it came, so it turns once, and not for its sway.
        expect(turns).toHaveLength(1);
        for (let index = 1; index < actor.path.length; index += 1) {
          const [from, to] = [actor.path[index - 1]!, actor.path[index]!];
          if (Math.abs(to.x - from.x) < actor.width * 0.2) continue;
          expect(facingAt(turns, actor.facing, (from.at + to.at) / 2)).toBeCloseTo(Math.sign(to.x - from.x), 5);
        }
      }
      // A crab on its shell goes round with it.
      const rider = actors.find(({ ridesOn }) => ridesOn !== null);
      if (rider) {
        const snail = actors[rider.ridesOn!]!;
        const side = (time: number) => Math.sign(rider.path.filter(({ at }) => at <= time).at(-1)!.x - pointAt(snail.path, time).x);
        expect(side(1000)).toBe(-snail.facing);
        expect(side(turnsOf(snail)[0]!.at + 500)).toBe(snail.facing);
      }
    }
  });

  it('keeps the crabs clear of the snail cat on any screen', () => {
    for (const width of [320, 390, 800, 1920]) {
      const cast = cheerPaths(['grumpy', 'snail', 'pearl'], { width, height: 600 }, () => 0.5, 7000, false);
      const spots = cast.map((one) => {
        const xs = one.path.slice(1, -1).map((point) => point.x);
        return { left: Math.min(...xs) - one.width / 2, right: Math.max(...xs) + one.width / 2 };
      });
      expect(spots[0]!.right).toBeLessThanOrEqual(spots[1]!.left);
      expect(spots[1]!.right).toBeLessThanOrEqual(spots[2]!.left);
    }
  });
});
