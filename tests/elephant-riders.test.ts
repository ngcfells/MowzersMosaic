import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { elephantSvg, planRiders, type Riders } from '../src/seasons/spring-2027/songkran';

describe('the cats on an elephant', () => {
  it('ride on one of the elephants, one to three of them, and on any of the three in turn', () => {
    const random = mulberry32(5);
    const plans = Array.from({ length: 200 }, () => planRiders(3, random));
    for (const plan of plans) expect(plan.filter((cats) => cats > 0)).toHaveLength(1);
    expect(new Set(plans.map((plan) => plan.findIndex((cats) => cats > 0)))).toEqual(new Set([0, 1, 2]));
    expect(new Set(plans.map((plan) => Math.max(...plan)))).toEqual(new Set([1, 2, 3]));
  });

  it('are drawn as many as they are, each on two feet', () => {
    for (const cats of [0, 1, 2, 3] as Riders[]) {
      const drawing = elephantSvg(cats, 1);
      expect(drawing.split('class="elephant-rider"').length - 1).toBe(cats);
      expect(drawing.split('class="pet-foot"').length - 1).toBe(cats * 2);
    }
  });
});
