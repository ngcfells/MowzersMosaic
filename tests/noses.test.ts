import { expect, it } from 'vitest';
import { contrastRatio } from '../src/ui/contrast';
import { CAT_FACES, MOWZER, noseOf } from '../src/ui/pets';

it('every cat has a nose that shows on the fur behind it (TAF, 2027-01-02)', () => {
  for (const [place, coat] of CAT_FACES.entries()) {
    // Mowzer's has an outline.
    if (place === MOWZER) continue;
    const behind = coat.tabby?.bridge ?? coat.muzzle ?? coat.marks?.around ?? coat.fur;
    expect(contrastRatio(noseOf(coat), behind), `cat ${place}, ${coat.fur}`).toBeGreaterThan(1.6);
  }
});
