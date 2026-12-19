import { describe, expect, it } from 'vitest';
import { heldFrames } from '../src/ui/scenes';
import { hotAirSvg } from '../src/ui/critters';
import { catTopSvg } from '../src/ui/pets';
import { BATTLE_SIDES, CATS_WIN, beatenTeam } from '../src/ui/battle';
import {
  PERCH_MS,
  ROOMBA_MS,
  SNICKER_CHANCE,
  planPerchScene,
  planRoombaScene,
  planSnickerScene,
  pointAt,
} from '../src/ui/cat-scenes';
import { planToysScene, TOYS_MS } from '../src/ui/cat-toys';
import type { SceneStage } from '../src/ui/scenes';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';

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

function expectOnce(tiles: number[]): void {
  expect(new Set(tiles).size).toBe(tiles.length);
}

describe('battles between cats and dogs', () => {
  it('lets the cats win nineteen times in twenty, and leaves dog-on-dog fights to chance', () => {
    expect(CATS_WIN).toBe(0.95);
    // The cats fly; the dogs drive. Team 1 is the dogs wherever cats meet dogs.
    for (const variant of ['helicopters-and-tanks', 'biplanes-and-mechs', 'everyone'] as const) {
      const dogs = BATTLE_SIDES[variant].findIndex((side) => side.includes('tank') || side.includes('mech'));
      expect(beatenTeam(variant, 0.1)).toBe(dogs);
      expect(beatenTeam(variant, 0.949)).toBe(dogs);
      expect(beatenTeam(variant, 0.96)).toBe(1 - dogs);
    }
    expect(beatenTeam('tanks-and-mechs', 0.2)).toBe(0);
    expect(beatenTeam('tanks-and-mechs', 0.8)).toBe(1);
  });
});

describe('cats on robot vacuums', () => {
  it('rides every vacuum off the board and sucks each tile up once', () => {
    for (const variant of SHUFFLE_VARIANTS.roomba) {
      for (const place of STAGES) {
        for (let seed = 1; seed < 6; seed += 1) {
          const plan = planRoombaScene(place, seeded(seed), variant);
          expect(plan.vacuums).toHaveLength(variant === 'solo' ? 1 : 2);
          expect(plan.riders).toHaveLength(plan.vacuums.length);
          expectOnce(plan.sucked.map((suck) => suck.tile));
          expect(plan.sucked.length).toBeGreaterThan(5);
          for (const vacuum of plan.vacuums) {
            const end = vacuum.path[vacuum.path.length - 1]!;
            expect(end.at).toBeLessThanOrEqual(ROOMBA_MS);
            expect(end.x < 0 || end.x > place.view.width).toBe(true);
            for (let index = 1; index < vacuum.path.length; index += 1) {
              expect(vacuum.path[index]!.at).toBeGreaterThanOrEqual(vacuum.path[index - 1]!.at);
            }
          }
          // Only in the swap do the cats change rides.
          for (const rider of plan.riders) expect(rider.rides.length).toBe(variant === 'swap' ? 2 : 1);
          expect(plan.bumpAt !== null).toBe(variant === 'swap');
          for (const cue of [...plan.sounds, ...plan.voices]) expect(cue.at).toBeLessThan(plan.duration);
        }
      }
    }
  });

  it('finds a point between timed points', () => {
    const path = [
      { at: 0, x: 0, y: 0 },
      { at: 100, x: 100, y: 50 },
    ];
    expect(pointAt(path, 50)).toEqual({ x: 50, y: 25 });
    expect(pointAt(path, 500)).toEqual({ x: 100, y: 50 });
  });
});

describe('cats on the board', () => {
  it('walks on, sits twice, knocks tiles off once each, and walks away', () => {
    for (const variant of SHUFFLE_VARIANTS.perch) {
      for (const place of STAGES) {
        for (let seed = 1; seed < 6; seed += 1) {
          const plan = planPerchScene(place, seeded(seed), variant);
          expect(plan.cats).toHaveLength(variant === 'one' ? 1 : 2);
          expectOnce(plan.cats.flatMap((cat) => cat.swats.map((swat) => swat.tile)));
          for (const cat of plan.cats) {
            expect(cat.steps.filter((step) => step.sitting).length).toBe(4);
            const last = cat.steps[cat.steps.length - 1]!;
            expect(last.at).toBeLessThanOrEqual(PERCH_MS);
            expect(last.x < 0 || last.x > place.view.width).toBe(true);
            for (const swat of cat.swats) expect(swat.at).toBeLessThan(PERCH_MS - 880);
          }
          if (variant === 'kitten') {
            const [mother, kitten] = plan.cats;
            expect(kitten!.size).toBeLessThan(mother!.size);
            expect(kitten!.steps[0]!.y).toBe(mother!.steps[0]!.y);
          }
        }
      }
    }
  });
});

describe('a cat and its toys', () => {
  it('chases each toy over the board, knocks tiles once each, and leaves with it', () => {
    for (const variant of SHUFFLE_VARIANTS.toys) {
      for (const place of STAGES) {
        for (let seed = 1; seed <= 20; seed += 1) {
          const plan = planToysScene(place, seeded(seed), variant);
          expectOnce(plan.knocks.map((knock) => knock.tile));
          expect(plan.knocks.length).toBeGreaterThan(12);
          for (const knock of plan.knocks) expect(knock.at).toBeLessThan(TOYS_MS - 880);
          for (const path of [plan.toy.path, plan.cat.path]) {
            for (let index = 1; index < path.length; index += 1) {
              expect(path[index]!.at).toBeGreaterThanOrEqual(path[index - 1]!.at);
            }
            const last = path[path.length - 1]!;
            expect(last.at).toBeLessThanOrEqual(TOYS_MS);
            expect(last.x < 0 || last.x > place.view.width).toBe(true);
          }
          expect(plan.bats).toHaveLength(variant === 'ball' ? 8 : 0);
        }
      }
    }
  });
});

describe('the mice who laugh at an unfinished game', () => {
  it('opens a spread of clues as doors, then shuts them before the board is swapped', () => {
    expect(SNICKER_CHANCE).toBe(0.25);
    for (const place of STAGES) {
      const clues = place.tiles.map((_, index) => index).filter((index) => index % 3 === 0);
      const plan = planSnickerScene(place, clues, seeded(7));
      expect(plan.mice.length).toBeGreaterThanOrEqual(Math.min(4, clues.length));
      expect(plan.mice.length).toBeLessThanOrEqual(9);
      expectOnce(plan.mice.map((mouse) => mouse.tile));
      for (const mouse of plan.mice) {
        expect(clues).toContain(mouse.tile);
        expect(mouse.closeAt).toBeGreaterThan(mouse.openAt);
        expect(mouse.closeAt).toBeLessThan(plan.duration);
      }
      expect(plan.voices.length).toBeGreaterThan(0);
      expect(plan.voices.every((voice) => voice.voice === 'snicker')).toBe(true);
    }
    // No clues on screen, no mice.
    expect(planSnickerScene(STAGES[0]!, [], seeded(1)).mice).toHaveLength(0);
  });
});

describe('the hungry cats', () => {
  it('open their mouths by the snout that the scene folds back', () => {
    for (let paint = 0; paint < 7; paint += 1) {
      expect(catTopSvg(paint)).toContain('class="hippo-snout"');
    }
  });
});

describe('cat balloons', () => {
  it('are at least half of those in the air, and all different', () => {
    for (let first = 0; first < 6; first += 1) {
      for (const count of [3, 4, 5, 7]) {
        const all = Array.from({ length: count }, (_, index) => hotAirSvg(first + index, index));
        const cats = all.filter((svg) => svg.includes('cat-balloon'));
        expect(cats.length).toBe(Math.ceil(count / 2));
        // Compared without the parts every balloon has.
        const looks = cats.map((svg) => svg.split('<rect x="26"')[0]);
        expect(new Set(looks).size).toBe(cats.length);
      }
    }
  });
});

describe('a path shorter than its animation', () => {
  it('holds still at both ends, instead of sliding from or to the corner of the screen', () => {
    const path = [
      { offset: 0.1, transform: 'translate(5px, 6px)' },
      { offset: 0.98, transform: 'translate(900px, 80px)' },
    ];
    expect(heldFrames(path)).toEqual([{ ...path[0], offset: 0 }, ...path, { ...path[1], offset: 1 }]);
    const whole = [{ offset: 0, opacity: 0 }, { offset: 1, opacity: 1 }];
    expect(heldFrames(whole)).toEqual(whole);
  });
});
