import { describe, expect, it } from 'vitest';
import { CAT_COATS, catArmSvg } from '../src/ui/cat-arm';
import { FIRST_CAT } from '../src/ui/first-cat';
import { MOWZER, CAT_FACES, allowOnlyCat, catCoat, catRiderSvg, catSideSvg, catSitSvg, catTopSvg } from '../src/ui/pets';
import { catAsleepSvg } from '../src/ui/quiet-cats';
import { RIBBON } from '../src/ui/ribbon-pose';

const count = (text: string, part: string) => text.split(part).length - 1;
const coat = CAT_FACES[MOWZER]!;
const marks = coat.tabby!;

describe('the first cat', () => {
  it('is Mowzer, and the only one with his own marks and a collar', () => {
    expect(FIRST_CAT.paint).toBe(MOWZER);
    expect(CAT_COATS).toContain(FIRST_CAT.arm);
    expect(FIRST_CAT.arm).toMatchObject({ id: 'mowzer', fur: coat.fur, line: coat.line, stripe: marks.stripe, sock: marks.white });
    expect(CAT_FACES.filter((other) => other.tabby?.own || other.tabby?.collar)).toEqual([coat]);
    expect(catCoat(coat)).toBe(coat);
  });

  it('is the only cat while the tutorial is open', () => {
    allowOnlyCat(MOWZER);
    for (const paint of CAT_FACES.keys()) expect(catCoat(paint)).toBe(coat);
    allowOnlyCat(null);
    for (const [paint, own] of CAT_FACES.entries()) expect(catCoat(paint)).toBe(own);
  });

  it('has its stripes in every pose, and its collar where the neck shows', () => {
    for (const svg of [catSitSvg(MOWZER), catRiderSvg(MOWZER), catTopSvg(MOWZER)]) expect(svg).toContain(marks.stripe);
    for (const svg of [catSitSvg(MOWZER), catRiderSvg(MOWZER)]) expect(svg).toContain(marks.collar);
  });

  it('has the same fur, stripes, white and blue collar asleep and awake', () => {
    for (const svg of [catAsleepSvg(MOWZER), catSideSvg(MOWZER)]) {
      for (const color of [coat.fur, marks.stripe, marks.white, marks.collar, marks.tag]) expect(svg).toContain(color);
      // The rings of its tail, and the dark tip.
      expect([count(svg, 'stroke-dasharray="7.5 5"'), count(svg, 'stroke-dasharray="26 200"')]).toEqual([1, 1]);
      expect(svg).not.toMatch(/NaN|undefined|object/);
    }
    expect(count(catSideSvg(coat), 'class="pet-leg"')).toBe(4);
  });

  it('has a silver tag that hangs straight down from its ring, and the dark streak on his back when he lies', () => {
    expect(marks.tag).toBe('#d5d8dc');
    for (const svg of [catSitSvg(MOWZER), catRiderSvg(MOWZER), catSideSvg(MOWZER), catAsleepSvg(MOWZER), RIBBON.svg(MOWZER)]) {
      const [, ringX, ringY, tagX, tagY] = svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="0.8"[^>]*\/><circle cx="([\d.]+)" cy="([\d.]+)" r="1.9" fill="#d5d8dc"/)!.map(Number);
      expect(tagX).toBe(ringX);
      expect(tagY!).toBeGreaterThan(ringY!);
    }
    for (const paint of CAT_FACES.keys()) {
      for (const svg of [catAsleepSvg(paint), RIBBON.svg(paint)]) expect(svg.includes('<path d="M28.5 24.4'), `coat ${paint}`).toBe(paint === MOWZER);
    }
  });

  it('has a striped arm that ends in a white paw', () => {
    const svg = catArmSvg({ thickness: 70, length: 400, unit: 0.7 }, FIRST_CAT.arm);
    expect(svg).toContain(`--cat-stripe:${marks.stripe};--cat-sock:${marks.white}`);
    expect(svg).toMatch(/<g class="cat-stripe"><polygon/);
    expect(svg).toMatch(/<g class="cat-sock"><polygon/);
  });

  it('leaves the other cats without a collar, and has one other tabby with rings', () => {
    for (const [paint, other] of CAT_FACES.entries()) {
      if (paint === MOWZER) continue;
      const drawn = catAsleepSvg(paint) + catSideSvg(paint) + catSitSvg(paint) + catRiderSvg(paint);
      expect(drawn).not.toContain(marks.collar);
      expect(drawn).not.toMatch(/undefined|stroke-dasharray="7.5 5"/);
      // A tail has another tip only where the coat has one.
      expect(drawn.includes('stroke-dasharray="26 200"'), `coat ${paint}`).toBe(other.marks?.tip !== undefined);
      expect(/stroke-dasharray="(5 7.5|17 200)"/.test(drawn), `coat ${paint}`).toBe(other.tabby !== undefined);
    }
  });
});
