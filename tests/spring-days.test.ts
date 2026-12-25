import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { SEASONS } from '../src/seasons';
import { planPranks, planPresent, planTopsy } from '../src/seasons/spring-2027/april';
import { APRIL } from '../src/seasons/spring-2027/april-pack';
import { planGrowing, planPlanting, planTurning } from '../src/seasons/spring-2027/earth-day';
import { EARTH_DAY } from '../src/seasons/spring-2027/earth-day-pack';
import { BEHIND, planDoor, planParting, planSeder } from '../src/seasons/spring-2027/passover';
import { PASSOVER } from '../src/seasons/spring-2027/passover-pack';
import { planStreet, planStupa, planVesakLights } from '../src/seasons/spring-2027/vesak';
import { VESAK } from '../src/seasons/spring-2027/vesak-pack';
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

describe('April Fools, Passover, Earth Day and Vesak', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planPranks, ['paper-fish', 'jack-in-the-box'], mulberry32);
    holdsForTiles(planParting, ['sea', 'to-the-table'], mulberry32);
    holdsForTiles(planGrowing, ['seedlings', 'bicycles'], mulberry32);
    holdsForTiles(planVesakLights, ['lotus-lamps', 'lantern-walk'], mulberry32);
  });

  it('are in Spring, each with a pack and colors that can be read', () => {
    const spring = SEASONS.find(({ id }) => id === 'spring-2027')!;
    for (const id of ['april', 'passover', 'earth-day', 'vesak']) expect(themeIsAccessible(spring.holidays.find((each) => each.id === id)!.theme), id).toBe(true);
    for (const pack of [APRIL, PASSOVER, EARTH_DAY, VESAK]) expect(pack.pictures).toHaveLength(8);
  });

  it('Passover and Vesak show no words at all', () => {
    for (const file of ['passover', 'vesak']) expect(readFileSync(`src/seasons/spring-2027/${file}.ts`, 'utf8'), file).not.toMatch(/showWords|greeting:/);
  });

  it('the sea parts from the middle: tiles go to their own side, the near ones first', () => {
    const stage = STAGES.phone;
    const middle = (stage.board!.left + stage.board!.right) / 2;
    const { hits } = planParting(stage, mulberry32(3), 'sea');
    for (const { tile, way } of hits) expect(way).toBe(stage.tiles[tile]!.x < middle ? -1 : 1);
    const far = (index: number) => Math.abs(stage.tiles[hits[index]!.tile]!.x - middle);
    expect(far(0)).toBeLessThan(far(hits.length - 1));
  });

  it('April Fools: the present, those beside it and the room that turns fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { box, cats } = planPresent(view, floor);
      inside(box.x, box.width, 'present');
      top(floor - box.tall, 'cat on a spring');
      expect(cats.length, label).toBeGreaterThanOrEqual(2);
      for (const cat of cats) inside(cat.x, cat.height * CAT, 'cat');
      const room = planTopsy(view, floor);
      inside(width / 2, room.width, 'room');
      top(floor - room.height, 'room');
    }
  });

  it('Passover: the table with those behind it, and the door, fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { table, cats, window: pane } = planSeder(view, floor);
      inside(width / 2, table.width, 'table');
      top(pane.y - pane.size / 2, 'window');
      expect(cats.length, label).toBeGreaterThanOrEqual(3);
      for (const cat of cats) {
        inside(cat.x, cat.height * CAT, 'cat at the table');
        const head = floor - table.height - cat.height * (1 - BEHIND);
        top(head, 'cat at the table');
        expect(head, `the moon is over their heads, ${label}`).toBeGreaterThan(pane.y + pane.size * 0.05);
      }
      const plan = planDoor(view, floor);
      inside(plan.door.x, plan.door.width, 'door');
      inside(plan.table.x, plan.table.width, 'small table');
      top(floor - plan.door.height * 1.07, 'door');
      expect(plan.table.x - plan.table.width / 2, `the table is clear of the door, ${label}`).toBeGreaterThanOrEqual(plan.door.x + plan.door.width / 2);
      expect(plan.cats.length, label).toBeGreaterThanOrEqual(1);
      for (const cat of plan.cats) inside(cat.x, cat.height * CAT, 'cat at the door');
    }
  });

  it('Earth Day: the hill and the Earth fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside } = on(width, height, floor);
      const { cats, trees, mills } = planPlanting(view, floor);
      for (const cat of cats) inside(cat.x, cat.height * CAT, 'planter');
      for (const tree of trees) top(tree.foot - tree.height * 1.05, 'tree');
      for (const mill of mills) top(mill.foot - mill.height, 'mill');
      const { x, y, half, radius, tall } = planTurning(view, floor);
      inside(x, half * 2, 'Earth');
      top(y - half, 'Earth');
      expect(y + half).toBeLessThanOrEqual(floor + 1);
      expect(radius).toBeGreaterThan(tall);
    }
  });

  it('Vesak: lanterns, moon, stupa and lamps fit', () => {
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const street = planStreet(view, floor);
      for (const lantern of street.lanterns) {
        inside(lantern.x, lantern.height * 0.58, 'lantern');
        top(lantern.top, 'lantern');
        expect(lantern.top + lantern.height, `it hangs clear of the cats, ${label}`).toBeLessThanOrEqual(floor - street.cats[0]!.height);
      }
      for (const cat of street.cats) inside(cat.x, cat.height * CAT, 'cat');
      const { stupa, moon, lamps, cats } = planStupa(view, floor);
      inside(stupa.x, stupa.width, 'stupa');
      top(stupa.foot - stupa.height, 'stupa');
      inside(moon.x, moon.size, 'moon');
      top(moon.y - moon.size / 2, 'moon');
      expect(lamps.length, label).toBeGreaterThanOrEqual(3);
      for (const cat of cats) inside(cat.x, cat.height * CAT, 'cat');
    }
  });
});
