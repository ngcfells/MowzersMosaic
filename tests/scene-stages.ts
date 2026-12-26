/** Boards and pages for the tests of the scenes, and what every new-puzzle scene of a season must hold to. */
import { expect } from 'vitest';
import { GOING_MS, MOST_TILES, type Hit } from '../src/ui/season-kit';
import type { SceneStage } from '../src/ui/scenes';

function stage(columns: number, rows: number, size: number, view: { width: number; height: number }): SceneStage {
  const left = (view.width - columns * size) / 2;
  const top = 90;
  const board = { left, top, right: left + columns * size, bottom: top + rows * size };
  const tiles: SceneStage['tiles'] = [];
  for (let y = 0; y < rows; y += 1) for (let x = 0; x < columns; x += 1) tiles.push({ x: left + (x + 0.5) * size, y: top + (y + 0.5) * size, size });
  return { table: { left: 0, top: 80, right: view.width, bottom: board.bottom + 10 }, board, tiles, view, scale: Math.max(0.9, Math.min(1.6, 10 / columns)) };
}

export const STAGES = {
  phone: stage(10, 16, 34, { width: 375, height: 812 }),
  small: stage(6, 10, 54, { width: 360, height: 740 }),
  computer: stage(12, 19, 40, { width: 1280, height: 900 }),
  wide: stage(20, 16, 34, { width: 1280, height: 900 }),
};

/** Pages a win is seen on, each with where its sheet begins: phones both ways, and computers. */
export const PAGES = [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const;

/** The lowest the words of a win reach. */
export const UNDER_WORDS = 48;

interface TilePlan {
  duration: number;
  hits: Hit[];
  sounds: readonly { at: number }[];
  /** A tune, for a scene with a band. */
  engines?: readonly { at: number }[];
}

/** Every tile goes once, enough of them go, all of them in time; the same source gives the same plan. */
export function holdsForTiles<V extends string>(plan: (stage: SceneStage, random: () => number, variant: V) => TilePlan, variants: readonly V[], source: (seed: number) => () => number): void {
  for (const variant of variants) {
    for (const [name, place] of Object.entries(STAGES)) {
      for (let seed = 1; seed < 10; seed += 1) {
        const label = `${variant} ${name} ${seed}`;
        const { hits, duration, sounds: made, engines = [] } = plan(place, source(seed), variant);
        const tiles = hits.map(({ tile }) => tile);
        expect(new Set(tiles).size, label).toBe(tiles.length);
        expect(tiles.length, label).toBeGreaterThan(18);
        expect(tiles.length, label).toBeLessThanOrEqual(MOST_TILES);
        for (const { at } of hits) {
          expect(at, label).toBeGreaterThanOrEqual(0);
          expect(at + GOING_MS, label).toBeLessThanOrEqual(duration + 1);
        }
        const sounds = [...made, ...engines];
        expect(sounds.length, label).toBeGreaterThan(0);
        for (const { at } of sounds) expect(at, label).toBeLessThanOrEqual(duration);
      }
    }
    expect(plan(STAGES.phone, source(5), variant)).toEqual(plan(STAGES.phone, source(5), variant));
    expect(plan({ ...STAGES.phone, tiles: [] }, source(5), variant).hits, variant).toEqual([]);
  }
}
