import { describe, expect, it } from 'vitest';
import { biplaneSvg, helicopterSvg } from '../src/ui/critters';
import { mechSvg, tankSvg, ufoSvg } from '../src/ui/scenes';

const CAT = 'paw-badge-cat';
const DOG = 'paw-badge-dog';

describe('the paw on the side', () => {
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
});
