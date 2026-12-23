import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { LIONS_MS, LION_ASPECT, lionSvg, planEnvelope, planFestival, planLions } from '../src/seasons/winter-2026/lion';
import { PAGES, STAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('the lion dance and the firecrackers', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planLions, ['lion-dance', 'firecrackers'], mulberry32);
  });

  it('dance over each part of the board, inside its lane, from out of sight to out of sight', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { passes } = planLions(place, mulberry32(3), 'lion-dance');
      expect(passes, name).toHaveLength(3);
      for (const { from, to, width, height, lane, exitAt } of passes) {
        for (const end of [from, to]) expect(end + width / 2 <= place.board!.left || end - width / 2 >= place.board!.right, name).toBe(true);
        expect(height, name).toBeLessThanOrEqual(lane);
        expect(exitAt).toBeLessThanOrEqual(LIONS_MS);
      }
    }
  });

  it('go off from the bottom of a string to its top, on the board', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { strings } = planLions(place, mulberry32(3), 'firecrackers');
      expect(strings.length).toBeGreaterThanOrEqual(4);
      for (const { x, top, size, count, pops } of strings) {
        expect(pops).toHaveLength(count);
        expect([...pops].sort((a, b) => a - b)).toEqual(pops);
        expect(pops.at(-1)!).toBeLessThan(LIONS_MS - 900);
        expect(top + size * count, name).toBeLessThanOrEqual(place.board!.bottom);
        expect(x).toBeGreaterThan(place.board!.left);
        expect(x).toBeLessThan(place.board!.right);
      }
    }
  });

  it('are danced by two cats, who have four legs between them', () => {
    const lion = lionSvg(2);
    expect(lion.match(/class="lion-leg"/g)).toHaveLength(4);
    expect(lion.match(/class="pet-cat-face"/g)).toHaveLength(1);
  });
});

describe('the wins of Chinese New Year', () => {
  it('hang the lanterns under the words, and the fireworks over the cats', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { lanterns, rockets, cats } = planFestival({ width, height }, floor, mulberry32(2));
      for (const lantern of lanterns) expect(lantern.y - lantern.height / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      for (const { y, x, size } of rockets) {
        expect(y, label).toBeGreaterThan(UNDER_WORDS);
        expect(y, label).toBeLessThan(floor);
        expect(x).toBeGreaterThan(0);
        expect(size).toBeGreaterThan(30);
      }
      for (const cat of cats) expect(floor - cat.height, label).toBeGreaterThanOrEqual(UNDER_WORDS);
    }
  });

  it('hang the envelope where the lion can reach it, and keep the lion on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const label = `${width}x${height}, sheet at ${floor}`;
      const { lion, envelope, jump } = planEnvelope({ width, height }, floor);
      const tall = lion.width * LION_ASPECT;
      expect(floor - tall - jump, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      expect(lion.at + lion.width / 2, label).toBeLessThanOrEqual(width);
      expect(Math.abs(envelope.y - (floor - jump - tall * 0.4)), label).toBeLessThan(1);
      expect(envelope.x + envelope.width / 2, label).toBeLessThan(width);
    }
  });
});
