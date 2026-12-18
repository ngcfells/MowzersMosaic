import { expect, it } from 'vitest';
import { runCycle } from './mimic';
import { buildNeighborhoods, clueValuesFromSolution } from '../../src/game/solver';

// A frontier overlap needs a resolved cell next to it, so hand-made strips are awkward.
// Property test instead: random 8x8 boards with random clues shown. runCycle checks every
// forced cell against the solution and throws on a slip, so a clean run proves the overlap
// maths is sound; and some boards must actually use Tier 1 and Tier 2.
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

it('overlaps fire, are sound, and appear on sparse boards', () => {
  const rnd = lcg(12345);
  const nb = buildNeighborhoods(8, 8);
  let t1 = 0;
  let t2 = 0;
  let unsolved = 0;
  for (let n = 0; n < 3000; n += 1) {
    const solution = Array.from({ length: 64 }, () => (rnd() < 0.5 ? 1 : 0));
    const full = clueValuesFromSolution(solution, 8, 8, nb);
    const clues = full.map((v) => (rnd() < 0.45 ? v : -1));
    for (const which of ['A', 'B', 'C'] as const) {
      const r = runCycle(clues, solution, 8, 8, which, nb);
      t1 += r.t1;
      t2 += r.t2;
      if (!r.solved) unsolved += 1;
    }
  }
  console.log('RANDOM 8x8', JSON.stringify({ t1, t2, unsolved }));
  expect(t1).toBeGreaterThan(0);
  expect(t2).toBeGreaterThan(0);
});
