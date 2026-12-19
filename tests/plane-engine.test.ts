import { describe, expect, it } from 'vitest';
import { ENGINE_NOTES, ENGINE_STEP_MS, planEngines } from '../src/ui/plane-engine';
import { loopPath } from '../src/ui/sky-scenes';

const VIEW = 1000;
const near = (values: readonly number[], ms: number) => values[Math.round(ms / ENGINE_STEP_MS)]!;

describe('plane engines', () => {
  it('falls in pitch as a plane goes by, and is loudest in the middle', () => {
    const [cue] = planEngines([{ path: loopPath(-100, 1100, 300, 0, 0, 500, 4500), paint: 0 }], VIEW);
    expect(cue!.at).toBe(500);
    expect(cue!.duration).toBe(4000);
    expect(near(cue!.rates, 1000)).toBeGreaterThan(near(cue!.rates, 3000) * 1.1);
    expect(near(cue!.levels, 2000)).toBeGreaterThan(near(cue!.levels, 600) * 1.4);
    expect(cue!.levels[0]).toBe(0);
    expect(cue!.levels.at(-1)).toBe(0);
    expect(cue!.pans[0]).toBeLessThan(0);
    expect(cue!.pans.at(-1)).toBeGreaterThan(0);
  });

  it('rises in pitch in a loop, most of all on the way down', () => {
    const flat = planEngines([{ path: loopPath(-100, 1100, 300, 0, 0.5, 0, 4000), paint: 0 }], VIEW)[0]!;
    const loop = planEngines([{ path: loopPath(-100, 1100, 300, 150, 0.5, 0, 4000), paint: 0 }], VIEW)[0]!;
    const peak = Math.max(...loop.rates);
    expect(peak).toBeGreaterThan(Math.max(...flat.rates) * 1.12);
    // The loop takes the middle of the flight; its second half is the dive.
    expect(loop.rates.indexOf(peak)).toBeGreaterThan(loop.rates.length / 2);
  });

  it('gives planes in the air together notes of their own, left or right', () => {
    const path = loopPath(1100, -100, 300, 100, 0.5, 0, 4000);
    const cues = planEngines([0, 1, 2, 3].map((paint) => ({ path, paint })), VIEW);
    expect(new Set(cues.map((cue) => cue.rates[0]!.toFixed(3))).size).toBe(ENGINE_NOTES.length);
    for (const cue of cues) {
      expect(cue.pans[0]).toBeGreaterThan(0);
      for (const values of [cue.rates, cue.levels, cue.pans]) {
        expect(values).toHaveLength(cue.rates.length);
        expect(values.every(Number.isFinite)).toBe(true);
      }
      expect(Math.min(...cue.rates)).toBeGreaterThan(0.6);
      expect(Math.max(...cue.rates)).toBeLessThan(1.7);
      expect(Math.max(...cue.levels)).toBeLessThan(0.5);
    }
  });
});
