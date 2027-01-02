import { describe, expect, it } from 'vitest';
import { catLookFace, lineOn } from '../src/ui/cat-looks';
import { relativeLuminance } from '../src/ui/contrast';
import { CAT_FACES, catFace, catTopSvg } from '../src/ui/pets';

const BLACK = 2;
const TUXEDO = 3;
const apart = (a: string, b: string): number => {
  const [low, high] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
};
/** The lines of a face, in the order they are drawn: closed eyes, mouth, whiskers. */
const lines = (face: string): string[] => [...face.matchAll(/stroke="(#[0-9a-f]{6})" stroke-width="[\d.]+" stroke-linecap="round"/g)].map((match) => match[1]!);

describe('the faces of the cats', () => {
  it('can be read on every coat: eyes and whiskers on the fur, the mouth on the muzzle', () => {
    for (const [paint, coat] of CAT_FACES.entries()) {
      for (const face of [catFace(20, 20, 10, coat, 'happy'), catLookFace(20, 20, 10, coat, 'happy')]) {
        const [eyes, mouth, whiskers] = lines(face);
        // A cat with a mask has its eyes in the mask.
        expect(apart(eyes!, coat.marks?.around ?? coat.fur), `eyes of ${paint}`).toBeGreaterThan(3);
        expect(apart(mouth!, coat.muzzle ?? coat.fur), `mouth of ${paint}`).toBeGreaterThan(3);
        expect(apart(whiskers!, coat.fur), `whiskers of ${paint}`).toBeGreaterThan(3);
      }
    }
  });

  it('are pale on the black cat, and the tuxedo keeps a dark mouth on its white muzzle', () => {
    const pale = lineOn('#000000');
    const dark = lineOn('#ffffff');
    expect(lines(catFace(20, 20, 10, CAT_FACES[BLACK]!, 'happy'))).toEqual([pale, pale, pale]);
    expect(lines(catFace(20, 20, 10, CAT_FACES[TUXEDO]!, 'happy'))).toEqual([pale, dark, pale]);
    expect(catTopSvg(BLACK)).toContain(pale);
    expect(catTopSvg(0)).not.toContain(pale);
  });
});
