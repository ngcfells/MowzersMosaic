import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { SEASONS } from '../src/seasons';
import { SHUT, planCrackers, planFort, planLeftovers } from '../src/seasons/winter-2026/boxing-day';
import { BOXING_DAY } from '../src/seasons/winter-2026/boxing-day-pack';
import { planRoad, planShoes, planStarRoad } from '../src/seasons/winter-2026/tres-reyes';
import { TRES_REYES } from '../src/seasons/winter-2026/tres-reyes-pack';
import { themeIsAccessible } from '../src/ui/theme';
import { FLEAS_MS, SANTA_OVER, planFleas } from '../src/seasons/winter-2026/fleas';
import { PAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

/** The checks of one page: under the words, and between its sides. */
function on(width: number, height: number, floor: number) {
  const label = `${width}x${height}, sheet at ${floor}`;
  return {
    view: { width, height },
    label,
    top: (y: number, what: string) => expect(y, `${what}, ${label}`).toBeGreaterThanOrEqual(UNDER_WORDS - 3),
    inside: (x: number, wide: number, what: string) => {
      expect(x - wide / 2, `${what}, ${label}`).toBeGreaterThanOrEqual(-1);
      expect(x + wide / 2, `${what}, ${label}`).toBeLessThanOrEqual(width + 1);
    },
  };
}
const CAT = 0.78;

describe('Día de los Tres Reyes and Boxing Day', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planStarRoad, ['camels', 'guiding-stars'], mulberry32);
    holdsForTiles(planCrackers, ['crackers', 'sled-run'], mulberry32);
  });

  it('are in the winter row, each with a pack and colors that can be read', () => {
    const { holidays } = SEASONS.find(({ id }) => id === 'winter-2026')!;
    for (const id of ['tres-reyes', 'boxing-day']) expect(themeIsAccessible(holidays.find((each) => each.id === id)!.theme), id).toBe(true);
    for (const pack of [TRES_REYES, BOXING_DAY]) expect(pack.pictures).toHaveLength(8);
  });

  it('the day of the three kings shows no words at all', () => {
    expect(readFileSync('src/seasons/winter-2026/tres-reyes.ts', 'utf8')).not.toMatch(/showWords|greeting:/);
  });

  it('Tres Reyes: the three, the star over the town, and the shoes fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { camels, star, town } = planRoad(view, floor, mulberry32(3));
      expect(camels).toHaveLength(3);
      for (const camel of camels) {
        inside(camel.x, camel.width, 'camel');
        top(floor - camel.height, 'crown');
      }
      top(star.y - star.size / 2, 'star');
      inside(star.x, star.size, 'star');
      inside(town.x, town.width, 'town');
      expect(star.y + star.size / 2, `the star is over the roofs, ${label}`).toBeLessThanOrEqual(town.foot - town.height * 0.5);
      const { window: pane, shoes, cats } = planShoes(view, floor);
      inside(pane.x, pane.width, 'window');
      top(pane.y - pane.height / 2, 'window');
      expect(shoes.length, label).toBeGreaterThanOrEqual(3);
      for (const cat of cats) {
        inside(cat.x, cat.height * CAT, 'cat');
        for (const shoe of shoes) expect(Math.abs(cat.x - shoe.x), `no cat on a shoe, ${label}`).toBeGreaterThanOrEqual((cat.height * CAT + shoe.width) / 2 - 1);
      }
      expect(shoes.at(-1)!.at + 900, 'the last present is there before the finale').toBeLessThan(8300);
    }
  });

  it('Boxing Day: the fort stands, and the table with its crackers fits', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { boxes, open } = planFort(view, floor);
      expect(open.length, label).toBeGreaterThanOrEqual(1);
      for (const box of [...boxes, ...open]) {
        inside(box.x, box.width, 'box');
        top(box.foot - box.height, 'box');
      }
      // What is under a box is down before it lands.
      const last = Math.max(...boxes.filter(({ foot }) => foot > floor - 1).map(({ at }) => at));
      expect(Math.min(...boxes.filter(({ foot }) => foot < floor - 1).map(({ at }) => at))).toBeGreaterThan(last);
      expect(Math.min(...open.map(({ at }) => at))).toBeGreaterThan(Math.max(...boxes.map(({ at }) => at)));
      expect(boxes[0]!.height / boxes[0]!.width).toBeCloseTo(SHUT);
      const { table, cats, crackers, dishes } = planLeftovers(view, floor);
      inside(width / 2, table.width, 'table');
      expect(cats.length, label).toBeGreaterThanOrEqual(3);
      expect(crackers).toHaveLength(cats.length - 1);
      for (const cat of cats) {
        inside(cat.x, cat.height * CAT, 'cat');
        top(cat.foot - cat.height * 1.06, 'paper crown');
      }
      for (const dish of dishes) expect(table.top - dish.height * 0.76, `the dishes hide no face, ${label}`).toBeGreaterThan(cats[0]!.foot - cats[0]!.height * 0.48);
      for (const { at } of crackers) expect(at).toBeLessThan(6500);
    }
  });
});

describe('Fleas Navipaws', () => {
  it('has every cat, hat and flea under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { cats, flea, fleas, high } = planFleas({ width, height }, floor);
      expect(cats.length, label).toBeGreaterThanOrEqual(3);
      for (const cat of cats) {
        expect(cat.x - cat.height * 0.4, label).toBeGreaterThanOrEqual(-1);
        expect(cat.x + cat.height * 0.4, label).toBeLessThanOrEqual(width + 1);
        expect(floor - cat.height * (1 + SANTA_OVER), label).toBeGreaterThanOrEqual(UNDER_WORDS);
      }
      const ways = new Set<number>();
      for (const { hops, way } of fleas) {
        ways.add(way);
        expect(Math.min(...hops.map(({ y }) => y)) - high - flea * 0.9, label).toBeGreaterThanOrEqual(UNDER_WORDS - 6);
        expect(Math.min(hops[0]!.x, hops.at(-1)!.x), label).toBeLessThanOrEqual(-flea);
        expect(Math.max(hops[0]!.x, hops.at(-1)!.x), label).toBeGreaterThanOrEqual(width + flea);
        for (let hop = 1; hop < hops.length; hop += 1) expect(hops[hop]!.at).toBeGreaterThan(hops[hop - 1]!.at);
      }
      expect(ways.size).toBe(2);
      expect(fleas[0]!.hops.at(-1)!.at).toBeLessThan(FLEAS_MS);
    }
  });
});
