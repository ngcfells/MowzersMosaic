import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { BOW, CUPID_MS, ON_ARROW, STILL_AFTER, STILL_BEFORE, cupidAt, planCupid } from '../src/seasons/spring-2027/cupid';
import {
  FIRST_ROSE,
  MET_AT,
  HEARTS_AT,
  ROSES_MS,
  ROSE_ASPECT,
  ROSE_OPENS_MS,
  SWEETHEARTS_MS,
  planRoses,
  planSweethearts,
} from '../src/seasons/spring-2027/valentine-wins';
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
const VARIANTS = ['one-cupid', 'two-cupids'] as const;
const PAGES = [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const;

describe('Cupid’s cat', () => {
  it('takes each tile once, off the board the way the arrow flies, and in time', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of VARIANTS) {
        for (let seed = 1; seed < 12; seed += 1) {
          const plan = planCupid(place, mulberry32(seed), variant);
          const label = `${name} ${variant} ${seed}`;
          const tiles = plan.arrows.flatMap((arrow) => arrow.tiles.map(({ tile }) => tile));
          expect(new Set(tiles).size, label).toBe(tiles.length);
          expect(tiles.length, label).toBeGreaterThan(20);
          for (const arrow of plan.arrows) {
            expect(arrow.tiles.length).toBeGreaterThan(0);
            expect(arrow.tiles.length).toBeLessThanOrEqual(ON_ARROW);
            expect(arrow.at + arrow.ms).toBeLessThanOrEqual(CUPID_MS);
            let last = arrow.at;
            for (const { tile, at, dx } of arrow.tiles) {
              expect(place.tiles[tile]!.y, label).toBeCloseTo(arrow.y, 0);
              expect(at, label).toBeGreaterThanOrEqual(last);
              expect(at, label).toBeLessThan(arrow.at + arrow.ms);
              expect(Math.sign(dx), label).toBe(arrow.way);
              const end = place.tiles[tile]!.x + dx;
              expect(end < place.board!.left || end > place.board!.right, label).toBe(true);
              last = at;
            }
          }
        }
      }
    }
  });

  it('shoots from where it is, the way it faces, and never at the other cat', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      for (const variant of VARIANTS) {
        const plan = planCupid(place, mulberry32(3), variant);
        expect(plan.cupids).toHaveLength(variant === 'two-cupids' ? 2 : 1);
        expect(plan.arrows.length, `${name} ${variant}`).toBeGreaterThan(6);
        expect(new Set(plan.arrows.map(({ way }) => way)).size, `${name} ${variant}`).toBe(2);
        for (const { cupid, at, way, from, y } of plan.arrows) {
          const cat = plan.cupids[cupid]!;
          const here = cupidAt(cat.path, at);
          expect(here.way).toBe(way);
          // The arrow leaves from the tip of the one on the string, and the cat hangs still until it is away.
          expect(from).toBeCloseTo(here.x + way * cat.width * BOW.x, 3);
          expect(Math.abs(y - (here.y + cat.width * BOW.y))).toBeLessThan(1);
          for (const time of [at - STILL_BEFORE + 1, at + STILL_AFTER - 1]) {
            const then = cupidAt(cat.path, time);
            expect([then.x, then.y, then.way]).toEqual([expect.closeTo(here.x, 3), expect.closeTo(here.y, 3), way]);
          }
          for (const [index, other] of plan.cupids.entries()) {
            if (index !== cupid) expect(Math.abs(cupidAt(other.path, at + 300).y - here.y)).toBeGreaterThanOrEqual(cat.width * 0.6);
          }
        }
      }
    }
  });

  it('plans the same from the same random source, and copes with an empty board', () => {
    for (const variant of VARIANTS) {
      expect(planCupid(STAGES.phone, mulberry32(5), variant)).toEqual(planCupid(STAGES.phone, mulberry32(5), variant));
      expect(planCupid({ ...STAGES.phone, tiles: [] }, mulberry32(5), variant).arrows).toEqual([]);
    }
  });
});

describe('the wins of Valentine’s Day', () => {
  it('opens every rose, whole on the page and under the words', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { roses, wordsY } = planRoses({ width, height }, floor, mulberry32(2));
      expect(roses.length, label).toBeGreaterThanOrEqual(3);
      expect(Math.min(...roses.map(({ opens }) => opens)), label).toBeGreaterThanOrEqual(FIRST_ROSE);
      for (const rose of roses) {
        expect(rose.x - (rose.height * ROSE_ASPECT) / 2, label).toBeGreaterThanOrEqual(-1);
        expect(rose.x + (rose.height * ROSE_ASPECT) / 2, label).toBeLessThanOrEqual(width + 1);
        expect(floor - rose.height, label).toBeGreaterThanOrEqual(wordsY + 22);
        expect(rose.opens + ROSE_OPENS_MS, label).toBeLessThan(ROSES_MS - 2500);
      }
    }
  });

  it('draws the heart under the words and over the cats, once they have met', () => {
    expect(HEARTS_AT).toBeGreaterThan(MET_AT);
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { dots, cat, wordsY } = planSweethearts({ width, height }, floor);
      for (const { x, y, size, at } of dots) {
        expect(x - size / 2, label).toBeGreaterThanOrEqual(0);
        expect(x + size / 2, label).toBeLessThanOrEqual(width);
        expect(y - size / 2, label).toBeGreaterThanOrEqual(wordsY + 21);
        expect(y + size / 2, label).toBeLessThanOrEqual(floor - cat.width * 0.6);
        expect(at).toBeLessThan(SWEETHEARTS_MS - 2500);
      }
      expect(width / 2 - cat.apart - cat.width / 2, label).toBeGreaterThanOrEqual(0);
    }
  });
});
