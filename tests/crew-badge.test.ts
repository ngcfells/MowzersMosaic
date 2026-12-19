import { describe, expect, it } from 'vitest';
import { biplaneSvg, helicopterSvg } from '../src/ui/critters';
import { CREW_BADGES, crewBadge, sideBadges } from '../src/ui/pets';
import { planBattleScene } from '../src/ui/battle';
import { mechSvg, planMechScene, planUfoScene, tankSvg, ufoSvg } from '../src/ui/scenes';
import { planBiplaneScene } from '../src/ui/sky-scenes';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';

const CAT = 'crew-badge-cat';
const DOG = 'crew-badge-dog';

describe('the badge on the side', () => {
  it.each([
    ['biplane', biplaneSvg],
    ['helicopter', helicopterSvg],
    ['saucer', ufoSvg],
  ])("is a cat's on the %s, whatever its paint", (_name, art) => {
    for (let paint = 0; paint < 8; paint++) {
      expect(art(paint).split(CAT)).toHaveLength(2);
      expect(art(paint)).not.toContain(DOG);
    }
  });

  it.each([
    ['tank', tankSvg],
    ['mech', mechSvg],
  ])("is a dog's on the %s, whatever its paint", (_name, art) => {
    for (let paint = 0; paint < 8; paint++) {
      expect(art(paint).split(DOG)).toHaveLength(2);
      expect(art(paint)).not.toContain(CAT);
    }
  });

  it('is any of the pictures its crew has', () => {
    for (const crew of ['cat', 'dog'] as const) {
      const names = Object.keys(CREW_BADGES[crew]);
      expect(names).toHaveLength(3);
      for (const [index, name] of names.entries()) {
        expect(crewBadge(0, 0, 8, crew, index)).toContain(`data-badge="${name}"`);
      }
    }
  });

  it('is never the same on two sides that fight', () => {
    const seen = new Set<string>();
    for (let a = 0.05; a < 1; a += 0.1) {
      for (const b of [0.2, 0.7]) {
        const draws = [a, b];
        const [one, other] = sideBadges(() => draws.shift() ?? 0);
        expect(one).not.toBe(other);
        seen.add(`${one}${other}`);
      }
    }
    expect(seen.size).toBe(6);
  });

  it('is shared by a whole side in the battles, the mech fights and the dogfight', () => {
    const tiles = Array.from({ length: 64 }, (_, index) => ({ x: 120 + (index % 8) * 40, y: 120 + Math.floor(index / 8) * 40, size: 38 }));
    const stage = { table: { left: 100, top: 100, right: 420, bottom: 420 }, tiles, view: { width: 520, height: 700 } };
    for (let run = 0; run < 20; run += 1) {
      for (const variant of SHUFFLE_VARIANTS.battle) {
        const { units } = planBattleScene(stage, Math.random, variant);
        const worn = [0, 1].map((team) => new Set(units.filter((unit) => unit.team === team).map((unit) => unit.badge)));
        expect(worn.map((side) => side.size)).toEqual([1, 1]);
        expect([...worn[0]!][0]).not.toBe([...worn[1]!][0]);
      }
      const mechs = planMechScene(stage).badges;
      expect(mechs[0]).not.toBe(mechs[1]);
      const saucers = planUfoScene(stage, Math.random, 'fight').badges;
      expect(saucers[0]).not.toBe(saucers[1]);
      const [hunted, hunter, again, after] = planBiplaneScene(stage, Math.random, 'dogfight').planes.map((plane) => plane.badge);
      expect(hunted).not.toBe(hunter);
      expect([again, after]).toEqual([hunted, hunter]);
    }
  });
});
