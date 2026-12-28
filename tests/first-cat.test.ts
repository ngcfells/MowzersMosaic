import { describe, expect, it } from 'vitest';
import { CAT_COATS, catArmSvg } from '../src/ui/cat-arm';
import { FIRST_CAT } from '../src/ui/first-cat';
import { CAT_FACES, catCoat, catSideSvg, type FaceCoat } from '../src/ui/pets';
import { catAsleepSvg } from '../src/ui/quiet-cats';

const count = (text: string, part: string) => text.split(part).length - 1;
const coat = FIRST_CAT.paint as FaceCoat;
const marks = coat.tabby!;

describe('the first cat', () => {
  it('is a coat of its own, which no other scene picks', () => {
    expect(CAT_FACES).not.toContain(coat);
    expect(CAT_COATS).not.toContain(FIRST_CAT.arm);
    expect(CAT_FACES.every((other) => !other.tabby)).toBe(true);
    expect(catCoat(coat)).toBe(coat);
  });

  it('has the same fur, stripes, white and blue collar asleep and awake', () => {
    for (const svg of [catAsleepSvg(coat), catSideSvg(coat)]) {
      for (const color of [coat.fur, marks.stripe, marks.white, marks.collar, marks.tag]) expect(svg).toContain(color);
      // The rings of its tail, and the dark tip.
      expect(count(svg, 'pathLength="100"')).toBe(2);
      expect(svg).not.toMatch(/NaN|undefined|object/);
    }
    expect(count(catSideSvg(coat), 'class="pet-leg"')).toBe(4);
  });

  it('has a striped arm that ends in a white paw', () => {
    const svg = catArmSvg({ thickness: 70, length: 400, unit: 0.7 }, FIRST_CAT.arm);
    expect(svg).toContain(`--cat-stripe:${marks.stripe};--cat-sock:${marks.white}`);
    expect(svg).toMatch(/<g class="cat-stripe"><polygon/);
    expect(svg).toMatch(/<g class="cat-sock"><polygon/);
  });

  it('leaves the other cats without a collar or rings', () => {
    for (const paint of CAT_FACES.keys()) expect(catAsleepSvg(paint) + catSideSvg(paint)).not.toContain('pathLength');
  });
});
