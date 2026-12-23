import { describe, expect, it } from 'vitest';
import { CANDLES, FIRST_LIGHT, KINARA_MS, LIGHT_EVERY, kinaraSounds, planKinara } from '../src/seasons/winter-2026/kinara';

describe('the kinara', () => {
  it('has its seven candles in the right places, lit in the order of the seven principles', () => {
    // Black in the middle and first; red on its left and green on its right, taking turns outwards.
    expect(CANDLES.map(({ principle, color, place }) => [principle, color, place])).toEqual([
      ['Umoja', 'black', 0],
      ['Kujichagulia', 'red', -1],
      ['Ujima', 'green', 1],
      ['Ujamaa', 'red', -2],
      ['Nia', 'green', 2],
      ['Kuumba', 'red', -3],
      ['Imani', 'green', 3],
    ]);
    expect(CANDLES.map(({ meaning }) => meaning)).toEqual([
      'Unity',
      'Self-determination',
      'Collective work and responsibility',
      'Cooperative economics',
      'Purpose',
      'Creativity',
      'Faith',
    ]);
  });

  it('gives every candle its moment, and lets all seven burn before it goes', () => {
    expect(kinaraSounds()).toHaveLength(7);
    expect(kinaraSounds().at(-1)!.at).toBe(FIRST_LIGHT + 6 * LIGHT_EVERY);
    expect(KINARA_MS - (FIRST_LIGHT + 7 * LIGHT_EVERY)).toBeGreaterThanOrEqual(2000);
  });

  it('stands on the win sheet, whole, with its words above the flames', () => {
    for (const [width, height, floor] of [[320, 640, 300], [390, 844, 420], [844, 390, 180], [1366, 768, 380], [1366, 768, 200]] as const) {
      const plan = planKinara({ width, height }, floor);
      const label = `${width}x${height}, sheet at ${floor}`;
      expect(plan.x - plan.width / 2, label).toBeGreaterThanOrEqual(0);
      expect(plan.x + plan.width / 2, label).toBeLessThanOrEqual(width);
      expect(plan.top + plan.height, label).toBeCloseTo(floor, 5);
      expect(plan.wordsY, label).toBeGreaterThanOrEqual(27);
      expect(plan.wordsY + 27, label).toBeLessThanOrEqual(plan.top + plan.height * 0.25);
    }
  });
});
