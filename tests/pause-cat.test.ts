import { describe, expect, it } from 'vitest';
import { PAUSE_ACTS, PAUSE_WAIT, actOrder, sleepAfter } from '../src/ui/pause-cat';

describe('the cat of the pause', () => {
  it('does each thing once before any comes again, and never one twice in a row', () => {
    for (const random of [Math.random, () => 0, () => 0.999]) {
      const order = actOrder(random);
      const done = Array.from({ length: PAUSE_ACTS.length * 5 }, () => order.next().value);
      for (let round = 0; round < 5; round += 1) {
        expect(new Set(done.slice(round * PAUSE_ACTS.length, (round + 1) * PAUSE_ACTS.length)).size).toBe(PAUSE_ACTS.length);
      }
      done.forEach((act, index) => expect(act).not.toBe(done[index + 1]));
    }
  });

  it('does something every 10 to 20 seconds, and sleeps in between', () => {
    expect(sleepAfter(0, () => 0)).toBe(10_000);
    expect(sleepAfter(0, () => 1)).toBe(20_000);
    expect(3000 + sleepAfter(3000, () => 0.5)).toBe(15_000);
    expect(sleepAfter(9000, () => 0)).toBe(PAUSE_WAIT.sleep);
  });
});
