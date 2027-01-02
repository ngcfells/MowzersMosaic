import { describe, expect, it } from 'vitest';
import { LIVERIES, capybaraSvg, catKnightSvg, heraldBannerSvg, heraldShieldSvg } from '../src/ui/knights';

const all = [...LIVERIES.keys()];

describe('the knights and their arms', () => {
  it('have ten coats of arms, each with a cloth pattern, shield and banner of its own', () => {
    expect(LIVERIES).toHaveLength(10);
    expect(new Set(LIVERIES.map((livery) => JSON.stringify(livery.cloth))).size).toBe(10);
    for (const draw of [capybaraSvg, catKnightSvg, heraldBannerSvg, heraldShieldSvg]) {
      expect(new Set(all.map((livery) => draw(livery))).size).toBe(10);
      expect(draw(13)).toBe(draw(3));
    }
  });

  it('keep the parts that move: four legs, and a lance with a toy on its tip', () => {
    for (const livery of all) {
      expect(capybaraSvg(livery).split('class="mount-leg"')).toHaveLength(5);
      const knight = catKnightSvg(livery);
      expect(knight.split('class="knight-lance"')).toHaveLength(2);
      expect(knight.indexOf('knight-lance-tip')).toBeGreaterThan(knight.indexOf('class="knight-lance"'));
      // On a vacuum it sits up on the shell instead of astride, with the same lance.
      const sitting = catKnightSvg(livery, 'shell');
      expect(sitting).not.toBe(knight);
      expect(sitting.split('class="knight-lance"')).toHaveLength(2);
      expect(sitting).toContain('knight-lance-tip');
    }
  });

  it('can be drawn many times on one page, as no id in them comes twice', () => {
    for (const livery of all) {
      for (const draw of [capybaraSvg, catKnightSvg, heraldBannerSvg, heraldShieldSvg]) {
        // Only the patches of a coat have one, another every time (coat-marks.ts).
        const ids = [...(draw(livery) + draw(livery)).matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id!);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(id).toMatch(/^coat-clip-\d+$/);
      }
    }
  });
});
