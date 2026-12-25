import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { SEASONS } from '../src/seasons';
import { CAP_OVER } from '../src/seasons/fall/caps';
import { DOWN_AT, LAMP_MS, ROLES, UP_AT, planRescue, planStation, planTree } from '../src/seasons/fall/responders';
import { RESPONDERS } from '../src/seasons/fall/responders-pack';
import { planColors, planHome, planRibbons } from '../src/seasons/fall/veterans';
import { VETERANS } from '../src/seasons/fall/veterans-pack';
import { planDusk, planNoon, planRemembrance } from '../src/seasons/spring-2027/memorial';
import { MEMORIAL } from '../src/seasons/spring-2027/memorial-pack';
import { STARS_AND_STRIPES, flagTop, type FlagPole } from '../src/ui/season-kit';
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
const read = (path: string) => readFileSync(new URL(`../src/seasons/${path}`, import.meta.url), 'utf8');

/** Nothing that stands under the flag reaches up to it, wherever it is on its pole. */
function clearOf(pole: FlagPole, top: number, things: { x: number; height: number }[], over: number, label: string): void {
  const [left, right, foot] = [pole.x, pole.x + pole.flag.width, top + pole.flag.height];
  expect(foot, `flag over the ground, ${label}`).toBeLessThan(pole.floor);
  for (const { x, height } of things) {
    if (x + (height * CAT) / 2 < left || x - (height * CAT) / 2 > right) continue;
    expect(pole.floor - height * (1 + over), `under the flag, ${label}`).toBeGreaterThanOrEqual(foot);
  }
}

describe('Memorial Day, Veterans Day and First Responders Day', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planRemembrance, ['poppies', 'doves'], mulberry32);
    holdsForTiles(planRibbons, ['ribbons', 'jeep'], mulberry32);
    holdsForTiles(planRescue, ['fire-engine', 'ambulance'], mulberry32);
  });

  it('are in their seasons, each with a pack and colors that can be read', () => {
    const season = (id: string) => SEASONS.find(({ holidays }) => holidays.some((each) => each.id === id))!;
    expect(['memorial', 'veterans', 'responders'].map((id) => season(id).id)).toEqual(['spring-2027', 'fall', 'fall']);
    for (const id of ['memorial', 'veterans', 'responders']) expect(themeIsAccessible(season(id).holidays.find((each) => each.id === id)!.theme), id).toBe(true);
    for (const pack of [MEMORIAL, VETERANS, RESPONDERS]) expect(pack.pictures).toHaveLength(8);
  });

  it('say thank you in words', () => {
    expect(read('spring-2027/memorial.ts')).toMatch(/'Thank you for your service'[\s\S]*'We remember you'/);
    expect(read('spring-2027/memorial.ts')).not.toMatch(/happy memorial/i);
    expect(read('fall/veterans.ts')).toContain("'Thank you for your service'");
    expect(read('fall/responders.ts')).toContain("'Thank you, first responders!'");
  });

  it('the flag has fifty stars and thirteen stripes, its union at the pole', () => {
    const stars = /class="flag-stars" d="([^"]+)"/.exec(STARS_AND_STRIPES)![1]!;
    expect(stars.match(/Z/g)).toHaveLength(50);
    // Seven red stripes on white.
    expect(/d="([^"]+)" fill="#b22234"/.exec(STARS_AND_STRIPES)![1]!.match(/z/g)).toHaveLength(7);
    // All stars lie on the union, seven stripes high in the corner at the pole.
    for (const [, x, y] of stars.matchAll(/([\d.]+) ([\d.]+)/g)) {
      expect(Number(x)).toBeGreaterThan(0);
      expect(Number(x)).toBeLessThan(76);
      expect(Number(y)).toBeGreaterThan(0);
      expect(Number(y)).toBeLessThan((700 / 13));
    }
  });

  it('Memorial Day: the flag is at half-staff in the morning and at the top from noon', () => {
    // From half-staff to the top, and never the other way.
    expect(read('spring-2027/memorial.ts')).toContain("flagPole(scene, pole, flagTop(pole, 'half'), flagTop(pole, 'peak'), NOON_AT");
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { pole, clock, cats } = planNoon(view, floor);
      const [half, peak] = [flagTop(pole, 'half'), flagTop(pole, 'peak')];
      expect(half + pole.flag.height / 2, label).toBeCloseTo(floor - pole.height / 2, 5);
      expect(half - peak, `it goes up, ${label}`).toBeGreaterThan(pole.flag.height * 0.7);
      top(floor - pole.height, 'pole');
      inside(pole.x + pole.flag.width / 2, pole.flag.width, 'flag');
      inside(clock.x, clock.height * 0.36, 'clock');
      expect(clock.x - clock.height * 0.18, `the clock is clear of the flag, ${label}`).toBeGreaterThanOrEqual(pole.x + pole.flag.width);
      expect(cats.length, label).toBeGreaterThanOrEqual(3);
      for (const cat of cats) inside(cat.x, cat.height * CAT, 'cat');
      clearOf(pole, half, cats, 0, label);
      const dusk = planDusk(view, floor);
      top(floor - dusk.wreath.height * 1.02, 'wreath');
      for (const cat of dusk.cats) inside(cat.x, cat.height * CAT, 'cat at dusk');
      expect(dusk.lights.length, label).toBeGreaterThan(12);
      for (const { at } of dusk.lights) expect(at, label).toBeLessThan(3300);
    }
  });

  it('Veterans Day: the flag goes from over the caps to the top, and stays there', () => {
    expect(read('fall/veterans.ts')).not.toContain("'half'");
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { pole, clear, cats } = planColors(view, floor);
      const [low, peak] = [flagTop(pole, 'low', clear), flagTop(pole, 'peak')];
      expect(low - peak, `it goes up, ${label}`).toBeGreaterThan(pole.flag.height * 0.7);
      top(floor - pole.height, 'pole');
      inside(pole.x + pole.flag.width / 2, pole.flag.width, 'flag');
      clearOf(pole, low, cats, CAP_OVER, label);
      for (const cat of cats) inside(cat.x, cat.height * CAT, 'cat');
      const { tree, family, home } = planHome(view, floor);
      top(floor - tree.height, 'tree');
      for (const cat of [...family, home]) {
        inside(cat.x, cat.height * CAT, 'family');
        top(floor - cat.height * (1 + CAP_OVER), 'family');
      }
    }
  });

  it('First Responders Day: the rescue and the station fit, and the lamps are slow', () => {
    expect(UP_AT).toBeLessThan(DOWN_AT);
    // Three flashes a second are too many for some eyes: this is one.
    expect(LAMP_MS).toBeGreaterThanOrEqual(1000);
    expect(ROLES).toHaveLength(5);
    for (const [width, height, floor] of PAGES) {
      const { view, top, inside, label } = on(width, height, floor);
      const { tree, ladder, climber, kitten, crowd } = planTree(view, floor);
      top(floor - tree.height, 'tree');
      inside(ladder.x, climber.height * CAT, 'firefighter');
      top(floor - climber.up - climber.height * (1 + CAP_OVER * 1.4), 'firefighter on the ladder');
      inside(kitten.x, kitten.height * CAT, 'kitten');
      top(kitten.foot - kitten.height, 'kitten');
      for (const cat of crowd) {
        inside(cat.x, cat.height * CAT, 'crowd');
        expect(cat.x + (cat.height * CAT) / 2, `clear of the ladder, ${label}`).toBeLessThan(ladder.x);
      }
      const { house, crew } = planStation(view, floor);
      top(floor - house.height, 'station');
      expect(crew, label).toHaveLength(5);
      for (const cat of crew) {
        inside(cat.x, cat.height * CAT, 'crew');
        top(floor - cat.height * (1 + CAP_OVER * 1.4), 'crew');
      }
    }
  });
});
