import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { SEASONS } from '../src/seasons';
import { FAR, evenTurns, planDance, planPorch, planSongpyeon } from '../src/seasons/fall/chuseok';
import { CHUSEOK } from '../src/seasons/fall/chuseok-pack';
import { NIGHTS, planDandiya, planDolls, planGarba } from '../src/seasons/fall/navratri';
import { NAVRATRI } from '../src/seasons/fall/navratri-pack';
import { HORN_OVER, planShofar, planSweet, planWater } from '../src/seasons/fall/rosh-hashanah';
import { ROSH_HASHANAH } from '../src/seasons/fall/rosh-hashanah-pack';
import { planShared, planSharing, planTents } from '../src/seasons/ramadan/eid-al-adha';
import { EID_AL_ADHA } from '../src/seasons/ramadan/eid-al-adha-pack';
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

describe('Rosh Hashanah, Eid al-Adha, Navratri and Chuseok', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planSweet, ['apples', 'honeybees'], mulberry32);
    holdsForTiles(planSharing, ['baskets', 'star-tiles'], mulberry32);
    holdsForTiles(planGarba, ['dandiya', 'lamp-pots'], mulberry32);
    holdsForTiles(planSongpyeon, ['rice-cakes', 'hanbok'], mulberry32);
  });

  it('are in their rows, each with a pack and colors that can be read', () => {
    const holidays = (row: string) => SEASONS.find(({ id }) => id === row)!.holidays;
    for (const id of ['rosh-hashanah', 'navratri', 'chuseok']) expect(themeIsAccessible(holidays('fall').find((each) => each.id === id)!.theme), id).toBe(true);
    expect(themeIsAccessible(holidays('ramadan').find(({ id }) => id === 'eid-al-adha')!.theme)).toBe(true);
    for (const pack of [ROSH_HASHANAH, EID_AL_ADHA, NAVRATRI, CHUSEOK]) expect(pack.pictures).toHaveLength(8);
  });

  it('the holidays of faith show no words at all', () => {
    for (const file of ['fall/rosh-hashanah', 'fall/navratri', 'ramadan/eid-al-adha']) expect(readFileSync(`src/seasons/${file}.ts`, 'utf8'), file).not.toMatch(/showWords|greeting:/);
  });

  it('Rosh Hashanah: the shofar with those who listen, and the river, fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { blower, listeners } = planShofar(view, floor);
      top(blower.foot - blower.height * (1 + HORN_OVER), 'horn');
      inside(blower.x, blower.height * 1.32, 'horn');
      expect(listeners.length, label).toBeGreaterThanOrEqual(2);
      for (const cat of listeners) inside(cat.x, cat.height * CAT, 'listener');
      const { edge, back, cats, trees, crumbs, moon } = planWater(view, floor, mulberry32(5));
      for (const cat of cats) inside(cat.x, cat.height * CAT, 'cat at the river');
      for (const tree of trees) top(back - tree.height, 'tree');
      top(moon.y - moon.size / 2, 'moon');
      for (const { y } of crumbs) {
        expect(y, `crumbs fall on the water, ${label}`).toBeGreaterThan(edge);
        expect(y, label).toBeLessThan(floor);
      }
    }
  });

  it('Eid al-Adha: the long table and the tents fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { arches, cloth, cats, dishes } = planShared(view, floor);
      inside(width / 2, cloth.width, 'cloth');
      expect(arches[0]!.x - arches[0]!.width / 2, `arches from side to side, ${label}`).toBeLessThanOrEqual(1);
      expect(cats.length, label).toBeGreaterThanOrEqual(4);
      for (const cat of cats) {
        inside(cat.x, cat.height * CAT, 'cat');
        top(floor - cloth.height * 0.78 - cat.height, 'cat');
      }
      for (const dish of dishes) expect(dish.y - dish.width * 0.6, `the dishes hide no face, ${label}`).toBeGreaterThan(floor - cloth.height * 0.78 - cats[1]!.height * 0.55);
      const plan = planTents(view, floor);
      for (const tent of plan.tents) {
        top(tent.foot - tent.height, 'tent');
        expect(tent.at).toBeLessThan(6000);
      }
      for (const cat of plan.cats) inside(cat.x, cat.height * CAT, 'cat');
      top(plan.moon.y - plan.moon.size / 2, 'moon');
      inside(plan.moon.x, plan.moon.size, 'moon');
    }
  });

  it('Navratri: the pairs, the pot and the steps fit, and there are nine lamps in nine colors', () => {
    expect(new Set(NIGHTS).size).toBe(9);
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { pot, dancers } = planDandiya(view, floor);
      expect(pot.height, label).toBeGreaterThan(14);
      top(pot.foot - pot.height, 'pot');
      expect(dancers.length % 2).toBe(0);
      for (const dancer of dancers) {
        inside(dancer.x, dancer.height * CAT, 'dancer');
        expect(floor - dancer.height, `the pot is over their heads, ${label}`).toBeGreaterThan(pot.foot);
      }
      const { steps, lamps, cats } = planDolls(view, floor);
      expect(steps.length % 2, 'an odd number of steps').toBe(1);
      top(steps.at(-1)!.top - steps.at(-1)!.tall, 'top step');
      for (const step of steps) inside(width / 2, step.width, 'step');
      expect(lamps).toHaveLength(9);
      for (const lamp of lamps) inside(lamp.x, lamp.height * 2, 'lamp');
      expect(cats.length, label).toBeGreaterThanOrEqual(2);
      for (const cat of cats) inside(cat.x, cat.height * CAT, 'cat');
    }
  });

  it('Chuseok: the dancers keep the same distance all round, near enough to hold hands', () => {
    const [rx, ry] = [200, 50];
    const turnAt = evenTurns(rx, ry);
    const place = (share: number) => [Math.cos(turnAt(share)) * rx, Math.sin(turnAt(share)) * ry] as const;
    const steps = Array.from({ length: 40 }, (_, index) => Math.hypot(place((index + 1) / 40)[0] - place(index / 40)[0], place((index + 1) / 40)[1] - place(index / 40)[1]));
    expect(Math.max(...steps) / Math.min(...steps)).toBeLessThan(1.15);
  });

  it('Chuseok: the ring of dancers and the house fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { ring, dancer, count, moon } = planDance(view, floor);
      inside(ring.x, ring.rx * 2 + dancer * CAT, 'ring');
      expect(ring.y + ring.ry, label).toBeLessThanOrEqual(floor);
      top(ring.y - ring.ry - dancer * FAR, 'farthest dancer');
      top(moon.y - moon.size / 2, 'moon');
      expect(count, label).toBeGreaterThanOrEqual(6);
      const { house, porch, cats, cakes, table } = planPorch(view, floor);
      inside(house.x, house.width, 'house');
      top(floor - house.height, 'house');
      expect(cats.length, label).toBeGreaterThanOrEqual(2);
      for (const cat of cats) {
        inside(cat.x, cat.height * CAT, 'cat');
        expect(Math.abs(cat.x - table.x), `beside the table, ${label}`).toBeGreaterThan(table.width / 2);
        top(porch.top - cat.height, 'cat');
      }
      for (const cake of cakes) top(cake.y - cake.width, 'cake');
    }
  });
});
