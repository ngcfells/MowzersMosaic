import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { planMariachi, planPinata, planPuebla } from '../src/seasons/spring-2027/cinco';
import { planBands, planPowder, planThrong } from '../src/seasons/spring-2027/holi';
import { planBalcony, planCake, planFloats } from '../src/seasons/spring-2027/mardi-gras';
import { FIRE_TALL, LEAP_UP, leapsOf, planGarden, planLeaps, planSeven } from '../src/seasons/spring-2027/nowruz';
import { planArches, planSand, planWater } from '../src/seasons/spring-2027/songkran';
import { PAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('the new-puzzle scenes of the spring holidays from around the world', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planFloats, ['float', 'beads'], mulberry32);
    holdsForTiles(planLeaps, ['over-the-fire', 'goldfish'], mulberry32);
    holdsForTiles(planPowder, ['powder', 'squirters'], mulberry32);
    holdsForTiles(planWater, ['buckets', 'elephant'], mulberry32);
    holdsForTiles(planPinata, ['pinata', 'dancers'], mulberry32);
  });

  it('lets the cats leap over the fires, with ground to run on in between', () => {
    for (const [way, width] of [[440, 130], [900, 150], [1500, 160], [300, 120]] as const) {
      const leaps = leapsOf({ from: 0, to: way, width });
      expect(leaps.length).toBeGreaterThan(0);
      for (const [index, { up, over, down }] of leaps.entries()) {
        expect(up).toBeGreaterThan(index === 0 ? 0.02 : leaps[index - 1]!.down + 0.04);
        expect(down).toBeLessThan(0.98);
        // Its paws are over the flames, which flicker up by a seventh, for all of the fire's width.
        const u = (width * 0.6 * FIRE_TALL * 0.5) / ((over - up) * way);
        expect(LEAP_UP * (1 - u * u)).toBeGreaterThan(FIRE_TALL * 1.15 + 0.3);
      }
    }
  });
});

describe('their wins', () => {
  it('fit under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const view = { width, height };
      const label = `${width}x${height}, sheet at ${floor}`;
      const fits = (tall: number, over = 0) => expect(floor - tall * (1 + over), label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
      const inside = (x: number, wide: number) => {
        expect(x - wide / 2, label).toBeGreaterThanOrEqual(-1);
        expect(x + wide / 2, label).toBeLessThanOrEqual(width + 1);
      };

      const balcony = planBalcony(view, floor);
      expect(balcony.cats.length, label).toBeGreaterThanOrEqual(3);
      for (const cat of balcony.cats) {
        fits(cat.height, 0.06);
        // It looks over the rail.
        expect(cat.height * 0.5, label).toBeLessThan(floor - (floor - cat.height));
        expect(balcony.rail.height, label).toBeLessThan(cat.height * 0.7);
      }
      const cake = planCake(view, floor, mulberry32(3));
      inside(cake.cake.x, cake.cake.width);
      fits(cake.cake.width / 2);
      expect(cake.cats[cake.finder], label).toBeDefined();
      for (const cat of cake.cats) fits(cat.height, 0.16);

      const table = planSeven(view, floor);
      expect(table.seven).toHaveLength(7);
      for (let index = 1; index < 7; index += 1) {
        expect(table.seven[index]!.at).toBeGreaterThan(table.seven[index - 1]!.at);
        expect(table.seven[index - 1]!.x - table.seven[index]!.x, label).toBeGreaterThanOrEqual(table.seven[index]!.size * 0.99);
      }
      for (const { x, size } of table.seven) inside(x, size);
      for (const { x, width: wide, height: tall } of table.back) {
        inside(x, wide);
        expect(table.backFoot - tall, label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
      }
      const garden = planGarden(view, floor, mulberry32(3));
      expect(garden.sun.y - garden.sun.size / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
      expect(garden.flowers.length, label).toBeGreaterThanOrEqual(3);
      for (const flower of garden.flowers) {
        fits(flower.height, 0.06);
        for (const cat of garden.cats) expect(Math.abs(flower.x - cat.x), label).toBeGreaterThan(cat.height * 0.4);
      }

      const throng = planThrong(view, floor, mulberry32(3));
      for (const cat of throng.cats) fits(cat.height, 0.13);
      // Everyone gets some color.
      expect(new Set(throng.bursts.map(({ cat }) => cat)).size, label).toBe(throng.cats.length);
      const bands = planBands(view, floor);
      expect(bands.center.y - bands.bands[0]!.radius - bands.bands[0]!.thick / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
      expect(bands.bands[0]!.radius, label).toBeLessThanOrEqual(width / 2);
      for (const cat of bands.cats) expect(cat.height, label).toBeLessThan(bands.bands.at(-1)!.radius);

      const arches = planArches(view, floor);
      for (const cat of arches.cats) inside(cat.x, cat.height * 0.78);
      for (const { y, high } of arches.arches) expect(y - high, label).toBeGreaterThanOrEqual(UNDER_WORDS - 12);
      const sand = planSand(view, floor);
      for (const { x, height: tall } of sand.towers) {
        fits(tall);
        inside(x, tall * 0.9);
      }
      for (const cat of sand.cats) for (const tower of sand.towers) expect(Math.abs(cat.x - tower.x), label).toBeGreaterThan(tower.height * 0.45);

      const puebla = planPuebla(view, floor, mulberry32(3));
      for (const { y, height: tall } of puebla.rows) for (const house of puebla.houses) expect(floor - house.height, label).toBeGreaterThan(y + tall * 0.9);
      const players = planMariachi(view, floor).players;
      for (const { x, height: tall } of players) {
        fits(tall, 0.04);
        inside(x, tall * 0.78);
      }
    }
  });
});
