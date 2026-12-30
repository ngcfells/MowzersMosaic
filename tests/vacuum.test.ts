import { describe, expect, it } from 'vitest';
import { VACUUM_SECONDS, vacuumSamples } from '../src/audio/vacuum';
import { planRoombaScene } from '../src/ui/cat-scenes';
import { planJoustScene } from '../src/ui/joust';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';
import { STAGES } from './scene-stages';

const source = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe('the robot vacuums', () => {
  it('sound for as long as they are repeated: no seam, no clipping, no whistle', () => {
    const rate = 24_000;
    const samples = vacuumSamples(rate, source(7));
    expect(samples).toHaveLength(rate * VACUUM_SECONDS);
    const steps = samples.map((value, index) => Math.abs(value - samples.at(index - 1)!));
    const usual = [...steps].sort((a, b) => a - b)[Math.floor(steps.length * 0.999)]!;
    expect(steps[0]).toBeLessThan(usual * 1.5);
    expect(Math.max(...samples.map(Math.abs))).toBeLessThan(0.95);
    // The strength of single tones: the motor's own note stands far above any high one.
    const tone = (note: number) => {
      let [re, im] = [0, 0];
      for (const [index, value] of samples.entries()) {
        re += value * Math.cos((2 * Math.PI * note * index) / rate);
        im += value * Math.sin((2 * Math.PI * note * index) / rate);
      }
      return Math.hypot(re, im) / samples.length;
    };
    for (const high of [3000, 4500, 6000, 8000]) expect(tone(high)).toBeLessThan(tone(236) / 5);
  });

  it('run under every knight and every cat that rides one, from side to side', () => {
    for (const [name, stage] of Object.entries(STAGES)) {
      for (const variant of SHUFFLE_VARIANTS.joust) {
        const plan = planJoustScene(stage, source(3), variant);
        const vacuums = variant.startsWith('vacuum-');
        expect(plan.engines, `${name} ${variant}`).toHaveLength(vacuums ? plan.rides.length : 0);
        expect(plan.voices.some(({ voice }) => voice === 'gallop'), variant).toBe(!vacuums);
        for (const [index, { at, duration, pans, levels, motor }] of plan.engines.entries()) {
          expect(motor).toBe('vacuum');
          expect(at + duration).toBeLessThanOrEqual(plan.duration);
          expect(Math.sign(pans.at(-1)! - pans[0]!)).toBe(plan.rides[index]!.facing);
          expect([levels[0], levels.at(-1)]).toEqual([0, 0]);
          expect(Math.max(...levels)).toBeGreaterThan(0.15);
        }
      }
      for (const variant of SHUFFLE_VARIANTS.roomba) {
        const plan = planRoombaScene(stage, source(3), variant);
        expect(plan.engines, `${name} ${variant}`).toHaveLength(plan.vacuums.length);
        for (const { rates } of plan.engines) expect(new Set(rates).size).toBe(plan.bumpAt === null ? 1 : 2);
      }
    }
  });
});
