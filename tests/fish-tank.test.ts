import { describe, expect, it } from 'vitest';
import { FISH_TANK_MS, planFishTank } from '../src/ui/fish-tank';

const area = { left: 20, top: 100, right: 420, bottom: 700 };

describe('fish tank', () => {
  it('swims fish across the board from the side the tank starts on', () => {
    const plan = planFishTank('left', area, () => 0.5);
    expect(plan.fishes.length).toBeGreaterThanOrEqual(4);
    for (const fish of plan.fishes) {
      expect(fish.travel).toBeGreaterThan(0);
      expect(fish.x).toBeLessThan(area.left);
      expect(fish.delay + fish.duration).toBeLessThanOrEqual(plan.duration);
    }
    const back = planFishTank('right', area, () => 0.5);
    for (const fish of back.fishes) {
      expect(fish.travel).toBeLessThan(0);
      expect(fish.x).toBeGreaterThan(area.right);
    }
  });

  it('sends up bubbles that finish before the new board arrives', () => {
    const plan = planFishTank('left', area, () => 0.3);
    expect(plan.bubbles.length).toBeGreaterThanOrEqual(8);
    for (const bubble of plan.bubbles) {
      expect(bubble.rise).toBeGreaterThan(0);
      expect(bubble.delay).toBeGreaterThan(0);
      expect(bubble.delay + bubble.duration).toBeLessThanOrEqual(plan.duration);
      expect(bubble.duration).toBeGreaterThan(0);
    }
  });

  it('brings bubble sounds and a water swish', () => {
    const plan = planFishTank('right', area, () => 0.6);
    expect(plan.duration).toBe(FISH_TANK_MS[plan.variant]);
    expect(plan.sounds.filter((cue) => cue.sound === 'bubble').length).toBeGreaterThanOrEqual(3);
    expect(plan.sounds.some((cue) => cue.sound === 'swish')).toBe(true);
    const times = plan.sounds.map((cue) => cue.at);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it('draws larger fish on a computer in every tank but the two with big ones', () => {
    for (const variant of Object.keys(FISH_TANK_MS) as (keyof typeof FISH_TANK_MS)[]) {
      const phone = planFishTank('left', area, () => 0.5, variant);
      const computer = planFishTank('left', area, () => 0.5, variant, true);
      const scale = variant === 'parade' || variant === 'chase' ? 1 : 1.3;
      for (const [index, fish] of computer.fishes.entries()) {
        expect(fish.size).toBeCloseTo(phone.fishes[index]!.size * scale);
        if (fish.travel > 0) expect(fish.x + fish.size).toBeLessThanOrEqual(area.left);
        else expect(fish.x).toBeGreaterThanOrEqual(area.right);
      }
    }
  });

  it('has one catfish, with a cat for a head, in every tank', () => {
    for (const variant of Object.keys(FISH_TANK_MS) as (keyof typeof FISH_TANK_MS)[]) {
      const { fishes } = planFishTank('left', area, () => 0.5, variant);
      expect(fishes.filter((fish) => fish.shape === 'catfish')).toHaveLength(1);
    }
  });
});
