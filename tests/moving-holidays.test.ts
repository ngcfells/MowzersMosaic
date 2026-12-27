import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { BIRTHDAY } from '../src/seasons/ramadan/birthday-pack';
import { LIGHTS_AT, planPresents, planSurprise, planWish } from '../src/seasons/ramadan/birthday';
import { TURNS, planFeat, planLongPole, reachedAt } from '../src/seasons/ramadan/festivus';
import { FESTIVUS } from '../src/seasons/ramadan/festivus-pack';
import { ARCH, CAT_EVERY, FENCE_MS, FIRST_CAT, planFence, planLadder, planLuck } from '../src/seasons/ramadan/friday-13';
import { FRIDAY_13 } from '../src/seasons/ramadan/friday-13-pack';
import { PENJOR, planGate, planPenjors, planRoad } from '../src/seasons/ramadan/galungan';
import { GALUNGAN } from '../src/seasons/ramadan/galungan-pack';
import { SEASONS } from '../src/seasons';
import { themeIsAccessible } from '../src/ui/theme';
import { PAGES, STAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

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

describe('the holidays of no season', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planPenjors, ['springing-up', 'offerings'], mulberry32);
    holdsForTiles(planLuck, ['black-cats', 'horseshoes'], mulberry32);
    holdsForTiles(planLongPole, ['mind-the-pole', 'warm-up'], mulberry32);
    holdsForTiles(planPresents, ['pop-open', 'cake-parade'], mulberry32);
  });

  it('are of more than one faith and of none, each with a pack and colors that can be read', () => {
    const row = SEASONS.find(({ id }) => id === 'ramadan')!;
    expect(row.holidays.map(({ id }) => id)).toEqual(['ramadan', 'eid-al-adha', 'galungan', 'friday-13', 'festivus', 'birthday']);
    for (const { theme, name } of row.holidays) expect(themeIsAccessible(theme), name).toBe(true);
    for (const pack of [GALUNGAN, FRIDAY_13, FESTIVUS, BIRTHDAY]) expect(pack.pictures).toHaveLength(8);
  });

  it('Galungan: the road and the gate fit under the words', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const road = planRoad(view, floor);
      expect(road.penjors.filter(({ way }) => way === 1), label).toHaveLength(road.penjors.length / 2);
      for (const penjor of road.penjors) {
        top(penjor.foot - penjor.height, 'penjor');
        // Its foot, and the tip that reaches over the road.
        expect(penjor.x, label).toBeGreaterThanOrEqual(0);
        expect(penjor.x, label).toBeLessThanOrEqual(width);
        inside(penjor.x + penjor.way * penjor.height * PENJOR * 0.5, 4, 'tip of a penjor');
      }
      for (const cat of road.cats) inside(cat.x, cat.height * CAT, 'cat on the road');
      const gate = planGate(view, floor);
      top(floor - gate.half.height, 'gate');
      for (const x of gate.half.xs) inside(x, gate.half.width * 0.88, 'half of the gate');
      top(gate.sun.to - gate.sun.size / 2, 'sun');
      for (const cat of gate.cats) {
        inside(cat.x, cat.height * CAT, 'carrier');
        top(floor - cat.height * (1 + 60 / 64), 'tower of fruit');
      }
      for (const parasol of gate.parasols) inside(parasol.x, (parasol.height * 60) / 130, 'parasol');
    }
  });

  it('Friday the 13th: there are thirteen, and all fit', () => {
    expect(ARCH).toHaveLength(13);
    expect(FIRST_CAT + 12 * CAT_EVERY).toBeLessThan(FENCE_MS - 3000);
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { cats, moon } = planFence(view, floor);
      expect(cats, label).toHaveLength(13);
      top(moon.y - moon.size / 2, 'moon');
      for (const cat of cats) {
        inside(cat.x, cat.height * CAT, 'black cat');
        top(floor - cat.foot - cat.height * 1.1, 'black cat');
      }
      const { ladder, walker, top: above, cats: guests } = planLadder(view, floor);
      top(floor - ladder.height * 0.955 - above.height, 'cat on the ladder');
      // The black cat fits under the lowest crossbar.
      expect(walker.height, label).toBeLessThan(ladder.height * 0.41);
      inside(ladder.x, ladder.width, 'ladder');
      for (const guest of guests) inside(guest.x, guest.height * CAT, 'guest');
      // The umbrella reaches out on our right.
      inside(guests[1]!.x + guests[1]!.height * 0.33, guests[1]!.height, 'umbrella');
      top(floor - guests[1]!.height * (1 + 33 / 64), 'umbrella');
    }
  });

  it('Festivus: the pole goes over every tile it takes, and only the kitten gets it over its head', () => {
    for (let seed = 1; seed < 6; seed += 1) {
      const { hits, middle, pole, callers } = planLongPole(STAGES.phone, mulberry32(seed));
      for (const { tile, at } of hits) {
        const { x, y } = STAGES.phone.tiles[tile]!;
        expect(Math.hypot(x - middle.x, y - middle.y)).toBeLessThanOrEqual(pole / 2);
        expect(TURNS.some((turn) => at >= turn.at && at <= turn.at + turn.ms), `${tile} goes at ${at}`).toBe(true);
      }
      // Whoever calls is down before the pole is there.
      for (const [index, { x, y, until }] of callers.entries()) {
        const angle = ((Math.atan2(x - middle.x, middle.y - y) * 180) / Math.PI + 360) % 360;
        expect(until, `caller ${index}`).toBeLessThan(reachedAt(Math.min(index, 2), angle));
      }
    }
    expect(reachedAt(0, 90)).toBe(TURNS[0].at + TURNS[0].ms / 2);
    expect(reachedAt(1, 45)).toBeGreaterThan(reachedAt(1, 135));
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { pole, riders, strong, kitten, stools, heads } = planFeat(view, floor);
      expect(riders.length, label).toBeGreaterThanOrEqual(4);
      expect(strong.height, label).toBeGreaterThan(kitten.height * 1.4);
      inside(pole.x, pole.width, 'pole');
      for (const rider of riders) {
        inside(rider.x, rider.height * CAT, 'rider');
        // They jump on it in the finale.
        top(floor - pole.up - pole.thick - rider.height * 1.2, 'rider');
        expect(Math.abs(rider.x - pole.x) + rider.height * CAT * 0.5, label).toBeLessThanOrEqual(pole.width / 2 + 2);
      }
      for (const stool of stools) inside(stool.x, stool.width, 'stool');
      for (const head of heads) expect(head.width, `heads under the pole, ${label}`).toBeLessThan(pole.up);
    }
  });

  it('Birthday: the cake, the crowns and the bunting fit, and nothing gives an age', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const wish = planWish(view, floor);
      top(floor - wish.cake.height, 'cake');
      inside(wish.cake.x, wish.cake.width, 'cake');
      const party = planSurprise(view, floor);
      expect(party.cats.length, label).toBeGreaterThanOrEqual(3);
      for (const cat of [...wish.cats, ...party.cats]) {
        inside(cat.x, cat.height * CAT, 'cat in a crown');
        top(floor - cat.height * 1.22, 'crown');
      }
      for (const { at } of party.cats) expect(at, label).toBeGreaterThanOrEqual(LIGHTS_AT);
      // The cats jump up under the bunting.
      expect(floor - party.cats[0]!.height * 1.22, label).toBeGreaterThanOrEqual(UNDER_WORDS + party.flags.height * 0.5);
    }
    expect(JSON.stringify(BIRTHDAY)).not.toMatch(/\d\d?(st|nd|rd|th)|years? old/i);
  });
});
