import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { SEASONS } from '../src/seasons';
import { HAT_OVER, TRADES, planLake, planTrades, planWork } from '../src/seasons/fall/labor';
import { LABOR } from '../src/seasons/fall/labor-pack';
import { planBouquets, planBreakfast, planMothersGarden } from '../src/seasons/spring-2027/mothers';
import { MOTHERS } from '../src/seasons/spring-2027/mothers-pack';
import { ROD, STICK, planCamp, planDock, planPlanes } from '../src/seasons/summer/fathers';
import { FATHERS } from '../src/seasons/summer/fathers-pack';
import { themeIsAccessible } from '../src/ui/theme';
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

describe('Mother’s Day, Father’s Day and Labor Day', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planBouquets, ['bouquets', 'kittens-in-tow'], mulberry32);
    holdsForTiles(planPlanes, ['paper-planes', 'piggyback'], mulberry32);
    holdsForTiles(planWork, ['crew', 'hammers'], mulberry32);
  });

  it('are in their seasons, each with a pack and colors that can be read', () => {
    const season = (id: string) => SEASONS.find(({ holidays }) => holidays.some((each) => each.id === id))!;
    expect(['mothers', 'fathers', 'labor'].map((id) => season(id).id)).toEqual(['spring-2027', 'summer', 'fall']);
    for (const id of ['mothers', 'fathers', 'labor']) expect(themeIsAccessible(season(id).holidays.find((each) => each.id === id)!.theme), id).toBe(true);
    for (const pack of [MOTHERS, FATHERS, LABOR]) expect(pack.pictures).toHaveLength(8);
  });

  it('Mother’s Day: the bed, the tray and the garden fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { bed, tray } = planBreakfast(view, floor);
      inside(bed.x, bed.width, 'bed');
      inside(tray.x, tray.width * 0.94, 'tray');
      top(floor - bed.height, 'bed');
      top(floor - tray.height * 1.1, 'flower on the tray');
      const { mother, kittens, flowers } = planMothersGarden(view, floor);
      top(floor - mother.height * 1.05, 'crown of flowers');
      expect(kittens.length, label).toBeGreaterThanOrEqual(2);
      for (const kitten of kittens) inside(kitten.x, kitten.height * CAT, 'kitten');
      for (const flower of flowers) top(flower.foot - flower.height, 'flower');
    }
  });

  it('Father’s Day: the rods reach past the dock, and the sticks to the fire', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { father, kitten, deck, end, jumps } = planDock(view, floor);
      inside(father.x, father.height * CAT, 'father');
      top(deck - father.height * (1 + ROD.up), 'rod');
      for (const [cat, reach] of [[father, ROD.father], [kitten, ROD.kitten]] as const) {
        expect(cat.x + cat.height * reach, `its line is over water, ${label}`).toBeGreaterThan(end);
        expect(cat.x + cat.height * reach, `rod, ${label}`).toBeLessThanOrEqual(width);
      }
      for (const { x, size } of jumps) {
        inside(x, size, 'fish');
        expect(x - size / 2, `fish are clear of the dock, ${label}`).toBeGreaterThan(end);
      }
      const { fire, cats } = planCamp(view, floor);
      expect(cats.length, label).toBeGreaterThanOrEqual(2);
      top(floor - fire.width * 1.2, 'fire');
      for (const { x, height: tall, way } of cats) {
        inside(x, tall * CAT, 'cat at the fire');
        expect(way, label).toBe(x < width / 2 ? -1 : 1);
      }
      for (const { x, height: tall } of cats.slice(0, 1)) expect(Math.abs(x - fire.x) - tall * STICK, `the marshmallow is over the fire, ${label}`).toBeLessThan(fire.width / 2);
    }
  });

  it('Labor Day: every trade and its hat fit, and so does the hammock', () => {
    expect(TRADES).toHaveLength(5);
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { site, crew } = planTrades(view, floor);
      top(floor - site.height, 'crane');
      inside(width / 2, site.width, 'site');
      expect(crew, label).toHaveLength(5);
      for (const cat of crew) {
        inside(cat.x, cat.height * CAT, 'worker');
        top(floor - cat.height * (1 + HAT_OVER), 'hat');
      }
      const { hammock, guests } = planLake(view, floor);
      inside(hammock.x, hammock.width, 'hammock');
      top(floor - hammock.height * 1.02, 'pines');
      for (const guest of guests) inside(guest.x, guest.height * CAT, 'guest');
    }
  });
});
