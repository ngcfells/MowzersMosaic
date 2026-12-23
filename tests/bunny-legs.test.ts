import { describe, expect, it } from 'vitest';
import { BUNNY_COATS, bunnySvg } from '../src/seasons/spring-2027/eggs';

const count = (text: string, part: string) => text.split(part).length - 1;

describe('the Easter bunny', () => {
  it('hops on four legs, two in front and two behind', () => {
    for (let coat = 0; coat < BUNNY_COATS.length; coat += 1) {
      const bunny = bunnySvg(coat);
      expect(count(bunny, 'class="bunny-leg is-front"')).toBe(2);
      expect(count(bunny, 'class="bunny-leg"')).toBe(2);
      expect(bunny).not.toContain('bunny-arm');
    }
  });

  it('pushes with both front legs and stands on both hind ones', () => {
    const bunny = bunnySvg(0, '', true);
    expect(count(bunny, 'class="bunny-arm"')).toBe(1);
    expect(count(bunny, 'class="bunny-arm is-far"')).toBe(1);
    expect(count(bunny, 'class="bunny-leg"')).toBe(2);
    expect(bunny).not.toContain('is-front');
    // The far arm lies behind the body and the near one over the face.
    expect(bunny.indexOf('bunny-arm is-far')).toBeLessThan(bunny.indexOf('class="bunny-arm"'));
  });

  it('keeps its box and takes what it is given to wear', () => {
    expect(bunnySvg(1, '<g id="hat"/>')).toMatch(/^<svg viewBox="0 0 100 90"[^>]*>.*<g id="hat"\/><\/svg>$/);
  });
});
