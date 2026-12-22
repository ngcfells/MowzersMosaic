import { describe, expect, it } from 'vitest';
import { catLookFace } from '../src/ui/cat-looks';
import { checkFaceSvg, checkMood } from '../src/ui/check-face';
import { CAT_FACES, catCoat, catFace } from '../src/ui/pets';

describe('check face', () => {
  it('is pleased when no mark is wrong, has its ears back when one is, and is calm with nothing to say', () => {
    expect(checkMood({ marked: true, wrong: false, warnings: 0 })).toBe('happy');
    expect(checkMood({ marked: true, wrong: true, warnings: 0 })).toBe('worried');
    // A wrong mark outranks everything else.
    expect(checkMood({ marked: true, wrong: true, warnings: 3 })).toBe('worried');
    // Nothing marked yet; or no wrong mark, but a clue still shows a warning.
    expect(checkMood({ marked: false, wrong: false, warnings: 0 })).toBe('calm');
    expect(checkMood({ marked: true, wrong: false, warnings: 1 })).toBe('calm');
  });

  it('draws every coat in every mood, hidden from screen readers', () => {
    for (const paint of CAT_FACES.keys()) {
      for (const mood of ['happy', 'calm', 'worried'] as const) {
        const svg = checkFaceSvg(mood, paint);
        expect(svg.startsWith('<svg viewBox="0 0 34 26" aria-hidden="true" focusable="false">')).toBe(true);
        expect(svg).toContain(`fill="${catCoat(paint).fur}"`);
        expect(svg).not.toMatch(/NaN|undefined/);
        // No words in it: the message beside it is the only text.
        expect(svg).not.toMatch(/<text|<title/);
      }
    }
  });

  it('keeps the calm face the game already has', () => {
    expect(checkFaceSvg('calm', 4)).toContain(catFace(17, 15, 10, catCoat(4)));
  });

  it('lays the ears back and out to the sides only when a mark is wrong', () => {
    // The head is 10 across its radius, centred on 17, 15: an upright ear's tip is above it, at y 2.5,
    // and an ear laid back points out past the side of the head, to x 2 and x 32.
    const worried = checkFaceSvg('worried', 0);
    expect(worried).toContain('data-look="worried"');
    expect(worried).toContain('L32 9.4');
    expect(worried).toContain('L2 9.4');
    expect(worried).not.toContain(' 2.5 L');
    const happy = checkFaceSvg('happy', 0);
    expect(happy).toContain('data-look="happy"');
    expect(happy).toContain('L24.8 2.5');
    expect(happy).toContain('L9.2 2.5');
    expect(happy).not.toContain('L32 9.4');
    // Every part of either face is inside the drawing's box.
    for (const svg of [worried, happy]) {
      for (const match of svg.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) {
        expect(Number(match[1])).toBeGreaterThanOrEqual(0);
        expect(Number(match[1])).toBeLessThanOrEqual(34);
        expect(Number(match[2])).toBeGreaterThanOrEqual(0);
        expect(Number(match[2])).toBeLessThanOrEqual(26);
      }
    }
  });

  it('smiles in a line that shows on a black cat', () => {
    const black = catLookFace(17, 15, 10, catCoat(2), 'happy');
    expect(black).toContain('stroke="#ece5d8"');
    expect(black).not.toContain('stroke="#2b2420"');
    const ginger = catLookFace(17, 15, 10, catCoat(0), 'happy');
    expect(ginger).toContain('stroke="#2b2420"');
    expect(ginger).not.toContain('stroke="#ece5d8"');
  });
});
