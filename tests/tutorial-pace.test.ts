import { describe, expect, it } from 'vitest';
import { helpAfter, helpCatAfter, lessonCatAfter } from '../src/ui/tutorial-pace';
import { LESSONS } from '../src/ui/tutorial-steps';

describe('the pace of the cat in the tutorial (owner, 2026-12-28)', () => {
  const shares = LESSONS.map((_, nr) => nr / (LESSONS.length - 1));

  it('starts with just the time to read, and waits 3 seconds more at the last lesson', () => {
    const text = 'one two three four';
    const waits = shares.map((share) => lessonCatAfter(text, share));
    expect(waits[0]).toBe(1000);
    expect(waits.at(-1)).toBe(4000);
    for (const [nr, wait] of waits.slice(1).entries()) {
      expect(wait).toBeGreaterThan(waits[nr]!);
      expect(wait - waits[nr]!).toBeLessThan(500);
    }
  });

  it('starts another puzzle at the pace the lessons end with, and gives more time with each move', () => {
    expect([0, 0.5, 1].map(helpAfter)).toEqual([3000, 5500, 8000]);
    expect([0, 0.5, 1].map((share) => helpCatAfter('one two', share))).toEqual([3500, 4250, 5000]);
    expect(helpCatAfter('one two', 0)).toBe(lessonCatAfter('one two', 1));
  });
});
