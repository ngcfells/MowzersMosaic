import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { KNIGHT_ASPECT, planJoustScene } from '../src/ui/joust';
import { CAT_FACES, catCoat } from '../src/ui/pets';
import { AT_TABLE, IN_OPEN, TREATS, bitesHeard, treatArt, treatInPaw } from '../src/ui/treats';
import { STAGES } from './scene-stages';

describe('what cats eat out of the paw', () => {
  it('is whole, or has one bite or two out of it, each with a mask of its own', () => {
    for (const treat of TREATS) {
      expect(treatArt(treat)).not.toContain('<mask');
      const ids = [1, 2, 1].map((bites) => /<mask id="([^"]+)"/.exec(treatArt(treat, bites))![1]);
      expect(new Set(ids).size).toBe(3);
      expect(treatArt(treat, 2).split('<circle').length).toBeGreaterThan(treatArt(treat, 1).split('<circle').length);
    }
  });

  it('is held by one arm, whole at first, in every coat', () => {
    for (const paint of CAT_FACES.keys()) {
      for (const paw of [AT_TABLE, IN_OPEN]) {
        const held = treatInPaw(catCoat(paint), 'turkey-leg', paw, 20);
        expect(held.match(/class="treat-held"/g)).toHaveLength(1);
        expect(held.match(/class="treat-step"/g)).toHaveLength(3);
        expect(held.match(/class="treat-step" opacity="0"/g)).toHaveLength(2);
      }
    }
  });

  it('is heard when it is at the mouth', () => {
    const [first, second] = bitesHeard([1000, 2000]);
    expect(first).toBeGreaterThan(1000);
    expect(second! - first!).toBe(1000);
  });
});

describe('the crowd at the jousts', () => {
  it('sits under the hoofs at every one of them, and is done before the scene is', () => {
    let squabbles = 0;
    for (const [name, stage] of Object.entries(STAGES)) {
      for (const variant of ['two-passes', 'unseated', 'tourney', 'vacuum-passes', 'vacuum-unseated', 'vacuum-tourney'] as const) {
        for (let seed = 1; seed <= 4; seed += 1) {
          const label = `${name} ${variant} ${seed}`;
          const plan = planJoustScene(stage, mulberry32(seed), variant);
          const { cats, watched, livery, rival, squabble } = plan.crowd!;
          expect(cats.length, label).toBeGreaterThan(3);
          for (const ride of plan.rides) {
            const hoofs = ride.path[0]!.y + (ride.width * KNIGHT_ASPECT) / 2;
            for (const cat of cats) expect(cat.y - cat.width * 0.65, label).toBeGreaterThan(hoofs - cat.width * 0.12);
          }
          // Heads turn in the order of time, and never past the end.
          expect(watched[0]!.at, label).toBe(0);
          watched.slice(1).forEach(({ at }, index) => expect(at, label).toBeGreaterThan(watched[index]!.at));
          expect(watched.at(-1)!.at, label).toBeLessThanOrEqual(plan.duration);
          // They wave the colors of knights who are there.
          for (const arms of [livery, rival!]) expect(plan.rides.some((ride) => ride.livery === arms), label).toBe(true);
          for (const treat of TREATS) expect(cats.filter(({ holds }) => holds === treat).length, label).toBeLessThanOrEqual(2);
          if (squabble) {
            squabbles += 1;
            expect(squabble.at + 2600 + 7 * 190, label).toBeLessThanOrEqual(plan.duration - 500);
          }
        }
      }
    }
    expect(squabbles).toBeGreaterThan(3);
  });
});
