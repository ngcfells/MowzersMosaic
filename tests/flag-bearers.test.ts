import { describe, expect, it } from 'vitest';
import { kittenWagonSvg, paradeSvg } from '../src/seasons/summer/independence';
import { townCat } from '../src/seasons/summer/june-crowd';
import { allyCatSvg, coupleSvg, floatSvg, marchersSvg, prideCat } from '../src/seasons/summer/pride';
import { catSitSvg } from '../src/ui/pets';

const count = (text: string, part: string) => text.split(part).length - 1;
/** The line down the side of a front leg that stands on the ground, and the sitting cat's tail (as in cat-arms.test.ts). */
const LEG = 'c-0.1 5 0.1 10 0.2 13.6';
const TAIL = 'M38 60 C50 60 50 46 44 42';
const FEET = 'class="pet-foot"';

describe('a cat that holds a flag or a paw', () => {
  it('stands on two feet and has two arms: nothing beside them looks like one more leg', () => {
    // The marks are still those of the drawing.
    expect(count(catSitSvg(0), LEG)).toBeGreaterThan(0);
    expect(count(catSitSvg(0), TAIL)).toBeGreaterThan(0);
    const drawings: [string, string, number][] = [
      ['marchers', marchersSvg(0, 0) + marchersSvg(1, 1) + marchersSvg(2, 2), 9],
      ['float', floatSvg(1), 4],
      ['couples', coupleSvg(0, 3, 0) + coupleSvg(2, 5, 1), 4],
      ['ally', allyCatSvg(6), 1],
      ['Pride crowd', prideCat(0, 1, true) + prideCat(0, 2, true), 2],
      ['Juneteenth crowd', townCat(0, 1, true) + townCat(0, 2, true), 2],
      ['sparkler parade', paradeSvg(1), 1],
      ['kitten wagon', kittenWagonSvg(1), 3],
    ];
    for (const [name, drawing, cats] of drawings) {
      expect(count(drawing, LEG), name).toBe(0);
      expect(count(drawing, TAIL), name).toBe(0);
      expect(count(drawing, FEET), name).toBe(cats * 2);
    }
  });
});
