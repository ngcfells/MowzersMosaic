import { describe, expect, it } from 'vitest';
import { backCat, wildSide } from '../src/daily/season-kit-daily';
import { CAT_FACES, catCoat, catSideSvg } from '../src/ui/pets';
import { catAsleepSvg } from '../src/ui/quiet-cats';
import { SIDE_LONG, SLEEK_SIDE, SLEEK_SIDE_TAIL } from '../src/ui/hair';
import { RIBBON } from '../src/ui/ribbon-pose';
import { tailOnBody, tailRoot } from '../src/ui/tabby-marks';

const WILD = { fur: '#d4b07c', line: '#4c3420', mark: '#8c6844', pale: '#f4e4c4' };

/** A tail grows out of its body: no line runs across its base (owner, 2026-12-29). */
describe('the base of a cat tail', () => {
  it('has its fur over the outline of the body where the tail is behind it', () => {
    for (const paint of CAT_FACES.keys()) {
      // A tail of another color than the body ends where the body begins (owner, 2027-01-01).
      const { fur, marks, hair } = catCoat(paint);
      const [tail, wide] = hair === 'sleek' ? [SLEEK_SIDE_TAIL, 2.6] as const : ['M20 32 C6 30 4 14 12 6', 4.4] as const;
      const body = hair === 'sleek' ? SLEEK_SIDE : hair === 'long' ? SIDE_LONG : 'M16 32 C16 22';
      const root = tailRoot(tail, wide, marks?.tail ?? fur, 21, 'class="pet-tail"', marks?.tail ? 9 : 0);
      const cat = catSideSvg(paint);
      expect(cat.indexOf(root)).toBeGreaterThan(cat.indexOf(body));
    }
    expect(wildSide(WILD)).toContain(tailRoot('M22 32 C6 32 8 54 -8 54 C-14 54 -16 49 -13 45', 5, WILD.fur, 16));
    expect(backCat(0)).toContain(tailRoot('M30 66 C28 78 40 74 41 82', 3.6, catCoat(0).fur, 40));
  });

  it('starts open where the tail lies on the body, and only its tip is round', () => {
    const tail = tailOnBody('M76 45 C82 56 66 56 53 54', 7, 4.6, '#111', '#eee');
    expect(tail).not.toContain('stroke-linecap');
    expect(tail).toContain('<circle cx="53" cy="54" r="3.5" fill="#111"/>');
    for (const cat of [catAsleepSvg(0), RIBBON.svg(0)]) expect(cat).not.toMatch(/stroke-width="7" stroke-linecap="round"/);
  });
});
