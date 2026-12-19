import { describe, expect, it } from 'vitest';
import { GUST_MS, planLeafGust } from '../src/ui/leaf-gust';

const area = { left: 20, top: 100, right: 420, bottom: 700 };

describe('leaf gust', () => {
  it('sends leaves across the board from the side the wind starts on', () => {
    const plan = planLeafGust('left', area, () => 0.5);
    expect(plan.leaves.length).toBeGreaterThanOrEqual(8);
    for (const leaf of plan.leaves) {
      expect(leaf.travel).toBeGreaterThan(0);
      expect(leaf.x).toBeLessThan(area.left);
      expect(leaf.delay + leaf.duration).toBeLessThanOrEqual(GUST_MS);
    }
    const back = planLeafGust('right', area, () => 0.5);
    for (const leaf of back.leaves) {
      expect(leaf.travel).toBeLessThan(0);
      expect(leaf.x).toBeGreaterThan(area.right);
    }
  });

  it('is mostly maple and oak leaves, big enough to recognise', () => {
    for (const variant of ['leaves', 'whirlwind', 'changing-wind', 'pounce'] as const) {
      const { leaves } = planLeafGust('left', area, () => 0.5, variant);
      for (const kind of ['maple', 'oak'] as const) {
        expect(leaves.filter((leaf) => leaf.kind === kind).length).toBeGreaterThanOrEqual(3);
      }
      for (const leaf of leaves) expect(leaf.size).toBeGreaterThanOrEqual(26);
    }
  });

  it('draws three streaks and its own sound cues', () => {
    const plan = planLeafGust('left', area, () => 0.25);
    expect(plan.streaks).toHaveLength(3);
    expect(plan.sounds.map((cue) => cue.sound)).toEqual(['gust', 'swish', 'swish']);
    expect(plan.sounds[0]?.at).toBeLessThan(plan.sounds[1]?.at ?? 0);
    expect(plan.duration).toBe(GUST_MS);
  });

  it('keeps leaves inside the board band', () => {
    const plan = planLeafGust('right', area, () => 0.9);
    for (const leaf of plan.leaves) {
      expect(leaf.y).toBeGreaterThan(area.top - 24);
      expect(leaf.y).toBeLessThan(area.bottom + 24);
    }
  });
});
