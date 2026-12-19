import { describe, expect, it } from 'vitest';
import { biplaneSvg, helicopterSvg } from '../src/ui/critters';
import { CREW_BADGES, crewBadge } from '../src/ui/pets';
import { mechSvg, tankSvg, ufoSvg } from '../src/ui/scenes';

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
        expect(crewBadge(0, 0, 8, crew, () => (index + 0.5) / 3)).toContain(`data-badge="${name}"`);
      }
    }
  });
});
