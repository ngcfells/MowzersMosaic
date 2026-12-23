import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { planBlossom, planGrove } from '../src/seasons/spring-2027/hanami';
import { planBeans, planChase, planRolls } from '../src/seasons/winter-2026/setsubun';
import { PAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('Hanami and Setsubun', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planBlossom, ['petal-wind', 'rolling-dango'], mulberry32);
    holdsForTiles(planBeans, ['bean-throw', 'ogre-run'], mulberry32);
  });

  it('have wins that fit under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const view = { width, height };
      const label = `${width}x${height}, sheet at ${floor}`;
      const top = (y: number, what: string) => expect(y, `${what}, ${label}`).toBeGreaterThanOrEqual(UNDER_WORDS - 3);
      const inside = (x: number, wide: number, what: string) => {
        expect(x - wide / 2, `${what}, ${label}`).toBeGreaterThanOrEqual(-1);
        expect(x + wide / 2, `${what}, ${label}`).toBeLessThanOrEqual(width + 1);
      };
      const grove = planGrove(view, floor);
      expect(grove.trees.length, label).toBeGreaterThanOrEqual(2);
      for (const { size } of grove.trees) top(floor - size - grove.mat.height * 0.4 + grove.mat.height * 0.4, 'tree');
      expect(grove.cats.length, label).toBeGreaterThanOrEqual(2);
      for (const cat of grove.cats) inside(cat.x, cat.height * 0.78, 'cat');
      inside(grove.mat.x, grove.mat.width, 'mat');

      const chase = planChase(view, floor);
      top(floor - chase.house.height, 'house');
      for (const cat of chase.throwers) inside(cat.x, cat.height * 0.7, 'thrower');
      expect(chase.to - chase.from, label).toBeGreaterThan(width * 0.4);
      expect(chase.to - chase.ogres[0]!.height * 0.75, label).toBeGreaterThan(width);
      const rolls = planRolls(view, floor, mulberry32(3));
      expect(rolls.cats.length, label).toBeGreaterThanOrEqual(2);
      for (const cat of rolls.cats) top(floor - cat.height * 1.05, 'cat with a roll');
    }
  });
});
