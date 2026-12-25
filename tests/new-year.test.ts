import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { DROP_MS, planClock, planDrop, planParty } from '../src/seasons/winter-2026/new-year';
import { NEW_YEAR } from '../src/seasons/winter-2026/new-year-pack';
import { PAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('New Year’s', () => {
  it('takes each tile once, enough of them, and in time', () => {
    holdsForTiles(planParty, ['poppers', 'party-line'], mulberry32);
  });

  it('has wins that fit under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const view = { width, height };
      const label = `${width}x${height}, sheet at ${floor}`;
      const top = (y: number, what: string) => expect(y, `${what}, ${label}`).toBeGreaterThanOrEqual(UNDER_WORDS - 3);
      const inside = (x: number, wide: number, what: string) => {
        expect(x - wide / 2, `${what}, ${label}`).toBeGreaterThanOrEqual(-1);
        expect(x + wide / 2, `${what}, ${label}`).toBeLessThanOrEqual(width + 1);
      };
      const drop = planDrop(view, floor, mulberry32(3));
      top(drop.ball.from - drop.ball.size / 2, 'ball');
      expect(drop.ball.to - drop.ball.from, `the way down, ${label}`).toBeGreaterThan(drop.ball.size);
      expect(drop.cats.length % 2, label).toBe(0);
      for (const cat of drop.cats) {
        inside(cat.x, cat.height * 0.78, 'cat on a roof');
        top(floor - drop.roof - cat.height * 1.31, 'its hat');
      }
      // Never near three flashes a second.
      for (const [index, { at }] of drop.rockets.entries()) {
        if (index) expect(at - drop.rockets[index - 1]!.at, label).toBeGreaterThanOrEqual(500);
        expect(at + 1250, label).toBeLessThanOrEqual(DROP_MS);
      }
      const { clock, cats } = planClock(view, floor);
      top(clock.y - clock.size / 2, 'clock');
      inside(clock.x, clock.size, 'clock');
      expect(cats.length, label).toBeGreaterThanOrEqual(2);
      for (const cat of cats) {
        inside(cat.x, cat.height * 0.78, 'cat with a glass');
        top(floor - cat.height * 1.31, 'its hat');
      }
    }
  });

  it('names no year, so it is right every year', () => {
    expect(NEW_YEAR.pictures).toHaveLength(8);
    expect(JSON.stringify(NEW_YEAR)).not.toMatch(/20\d\d/);
  });
});
