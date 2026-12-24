import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { planKrathongs, planPeng } from '../src/seasons/fall/krathong';
import { planRabbits, planTea, planWalk } from '../src/seasons/fall/mid-autumn';
import { planFinish, planParcels, planRace } from '../src/seasons/summer/dragon-boat';
import { planDance, planObon } from '../src/seasons/summer/obon';
import { planBamboo, planMeeting, planWishes } from '../src/seasons/summer/tanabata';
import { planBowl, planHill, planRiddles } from '../src/seasons/winter-2026/lantern-festival';
import { planBuns, planCrown, planLucia } from '../src/seasons/winter-2026/lucia';
import { planLanternSky, planRiver } from '../src/ui/season-kit';
import { PAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('the new-puzzle scenes of the holidays from around the world', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planRace, ['race', 'drums'], mulberry32);
    holdsForTiles(planWishes, ['paper-wishes', 'shooting-stars'], mulberry32);
    holdsForTiles(planObon, ['floating-lanterns', 'bon-dancers'], mulberry32);
    holdsForTiles(planRabbits, ['rabbits', 'rolling-moon'], mulberry32);
    holdsForTiles(planKrathongs, ['floating-baskets', 'sky-lanterns'], mulberry32);
    holdsForTiles(planLucia, ['procession', 'star-wands'], mulberry32);
    holdsForTiles(planRiddles, ['sky-lanterns', 'riddle-lanterns'], mulberry32);
  });
});

describe('their wins', () => {
  it('fit under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const view = { width, height };
      const label = `${width}x${height}, sheet at ${floor}`;
      const top = (y: number, what: string) => expect(y, `${what}, ${label}`).toBeGreaterThanOrEqual(UNDER_WORDS - 3);
      const inside = (x: number, wide: number, what: string) => {
        expect(x - wide / 2, `${what}, ${label}`).toBeGreaterThanOrEqual(-1);
        expect(x + wide / 2, `${what}, ${label}`).toBeLessThanOrEqual(width + 1);
      };

      const finish = planFinish(view, floor);
      for (const boat of finish.boats) top(boat.y - boat.width * (84 / 220), 'boat');
      top(floor - finish.post.height, 'post');
      const parcels = planParcels(view, floor);
      expect(parcels.parcels.length, label).toBeGreaterThanOrEqual(7);
      for (const { x, y, size } of parcels.parcels) {
        top(y - size, 'parcel');
        inside(x, size, 'parcel');
      }
      for (const cat of parcels.cats) inside(cat.x, cat.height * 0.78, 'parcel cat');

      const meeting = planMeeting(view, floor, mulberry32(3));
      for (const { to, from, size } of meeting.stars) {
        inside(to, size, 'star');
        inside(from, size * 0.9, 'star at first');
      }
      top(meeting.middle.y - meeting.stars[0]!.size * 0.56, 'stars');
      const bamboo = planBamboo(view, floor);
      for (const stalk of bamboo.stalks) top(floor - stalk.height, 'bamboo');
      for (const { y, height: tall } of bamboo.wishes) top(y - tall / 2, 'wish');
      expect(new Set(bamboo.wishes.map(({ at }) => at)).size, label).toBe(bamboo.wishes.length);

      const dance = planDance(view, floor);
      top(floor - dance.tower.height, 'tower');
      for (const cat of dance.dancers) inside(cat.x, cat.height * 0.78, 'dancer');

      const walk = planWalk(view, floor);
      top(walk.moon.y - walk.moon.size / 2, 'moon');
      expect(walk.to - walk.walkers.at(-1)!.behind, label).toBeGreaterThan(width);
      const tea = planTea(view, floor);
      top(tea.moon.y - tea.moon.size / 2, 'tea moon');
      for (const thing of tea.things) {
        top(thing.y - thing.height, thing.kind);
        inside(thing.x, thing.width, thing.kind);
      }
      const peng = planPeng(view, floor);
      expect(peng.cats.length, label).toBeGreaterThan(0);
      for (const cat of peng.cats) {
        top(cat.y - cat.height, 'cat on the platform');
        inside(cat.x, cat.height * 0.78, 'cat on the platform');
        expect(Math.abs(cat.x - peng.deck.x) + cat.height * 0.39, label).toBeLessThanOrEqual(peng.deck.width / 2 + 1);
      }
      // The deck is over every roof, so nobody sits on a spike.
      for (const roof of peng.roofs) expect(floor - roof.height, label).toBeGreaterThan(peng.deck.y);

      const crown = planCrown(view, floor);
      top(floor - crown.lucia.height * 1.32, 'crown');
      expect(crown.lit).toHaveLength(5);
      expect(Math.min(...crown.lit)).toBe(crown.lit[2]);
      for (const maid of crown.maids) inside(maid.x, maid.height * 0.7, 'maid');
      const buns = planBuns(view, floor);
      expect(buns.bakes.length, label).toBeGreaterThanOrEqual(4);
      for (const { x, y, width: wide } of buns.bakes) {
        top(y - wide * 0.667, 'bun');
        inside(x, wide, 'bun');
      }

      const bowl = planBowl(view, floor);
      top(floor - bowl.bowl.height, 'bowl');
      for (const ball of bowl.balls) inside(ball.x, ball.size, 'rice ball');
      expect(planHill(view, floor).cats.length, label).toBeGreaterThanOrEqual(2);

      const river = planRiver(view, floor, mulberry32(3));
      top(river.shore, 'shore');
      for (let index = 1; index < river.lights.length; index += 1) expect(river.lights[index]!.y, label).toBeGreaterThanOrEqual(river.lights[index - 1]!.y);
      for (const light of river.lights) expect(light.y, label).toBeLessThanOrEqual(floor);
      const sky = planLanternSky(view, floor, mulberry32(3)).lanterns;
      expect(sky.length, label).toBeGreaterThanOrEqual(14);
      for (const { at, ms } of sky) expect(at + ms, label).toBeLessThan(10_000);
    }
  });
});
