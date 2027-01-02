import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { SIT_BODY, armTurns, catArm, catBentArm, catCoat, catHold, catSitSvg, elbowOf, heldFrames, sitShoulder, strokeSwings, swung, type Spot } from '../src/ui/pets';

const count = (text: string, part: string) => text.split(part).length - 1;

describe('the sitting cat that holds something', () => {
  it('is the cat it always was when no pose is given', () => {
    let all = '';
    // The brown tabby came later (2026-12-28), and changed none of those before it. The calico and the Siamese have their true
    // markings since 2027-01-01, and the five others are still the same to the letter.
    for (let paint = 0; paint < 5; paint += 1) {
      for (const mood of ['calm', 'scared', 'happy'] as const) {
        for (const ears of ['up', 'flat'] as const) all += catSitSvg(paint, mood, ears);
      }
    }
    // The drawings of every coat, mood and ear as they were before the pose came: a change here changes every sitting cat.
    // Taken again on 2026-12-24, when the two black coats got pale face lines; the other five were the same to the letter.
    // The class by which the finale of a win finds the cats (2026-12-25) is no part of the drawing.
    // Its shoulders are round since 2026-12-29: with the body it had before, all of it is still the same to the letter.
    expect(count(all, SIT_BODY)).toBe(5 * 3 * 2);
    const before = all.replaceAll(SIT_BODY, 'M14 30 C8 40 6 52 9 60 C12 63 38 63 41 60 C44 52 42 40 36 30 Z');
    expect(createHash('sha256').update(before.replaceAll(/#b5404e|#f8bcc1/g, '#e88a93').replaceAll(' class="cat-sit"', '')).digest('hex')).toBe('c500492f43efe86f429e4b8b489424c520f9f4ed2950ec9e0af9d27372ddfbf2');
    expect(all).not.toContain('pet-foot');
  });

  it('leaves out the front legs it is asked to, so the arms make four limbs and not six', () => {
    // The line down the side of a front leg, as often as the two legs draw it.
    const legs = (text: string) => count(text, 'c-0.1 5 0.1 10 0.2 13.6');
    const whole = catSitSvg(0);
    const front = legs(whole);
    expect(front).toBeGreaterThan(0);
    expect(legs(catSitSvg(0, 'calm', 'up', { front: 'none' }))).toBe(0);
    expect(legs(catSitSvg(0, 'calm', 'up', { front: 'left' }))).toBe(front / 2);
    expect(catSitSvg(0, 'calm', 'up', { front: 'left' })).not.toContain('pet-paw');
    expect(catSitSvg(0, 'calm', 'up', { front: 'right' })).toContain('pet-paw');
    // The hind paws can step, and what goes under the chin lies behind the face.
    const posed = catSitSvg(0, 'calm', 'up', { front: 'none', under: '<g id="under"/>' });
    expect(count(posed, 'class="pet-foot"')).toBe(2);
    expect(posed.indexOf('id="under"')).toBeLessThan(posed.indexOf('pet-cat-face'));
  });

  it('draws the arms under what they hold and the toes over it', () => {
    const coat = catCoat(3);
    const held = catHold(coat, '<g id="thing"/>', [[-1, [18, 44]], [1, [32, 44]]]);
    const [before, after] = held.split('<g id="thing"/>');
    expect(before).toBe(catArm(coat, sitShoulder(-1), [18, 44]) + catArm(coat, sitShoulder(1), [32, 44]));
    expect(after).toContain(coat.line);
    expect(after!.length).toBeGreaterThan(0);
    // An arm starts at its shoulder and is wider there than at the wrist.
    expect(sitShoulder(-1)[0]).toBeLessThan(25);
    expect(sitShoulder(1)[0]).toBeGreaterThan(25);
  });

  it('can leave its tail out, behind the side of a boat', () => {
    const tail = 'M38 60 C50 60 50 46 44 42';
    expect(count(catSitSvg(0), tail)).toBe(2);
    expect(count(catSitSvg(0, 'calm', 'up', { front: 'none', tail: false }), tail)).toBe(0);
    expect(count(catSitSvg(0, 'calm', 'up', { front: 'none' }), tail)).toBe(2);
  });
});

describe('an arm that bends, for a paw on something that moves', () => {
  const shoulder = sitShoulder(1);
  const paw: Spot = [38.5, 48];
  const elbow = elbowOf(shoulder, paw, 9.6, 8.2, -1);
  const far = (a: Spot, b: Spot) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const turned = (point: Spot, about: Spot, by: number): Spot => swung(about, point, { turn: by });
  /** Where the paw is when the halves have turned: the forearm about the elbow, then all of it about the shoulder. */
  const reached = (upper: number, fore: number): Spot => turned(turned(paw, elbow, fore), shoulder, upper);

  it('has its elbow where the two halves meet, on the side asked for', () => {
    expect(far(shoulder, elbow)).toBeCloseTo(9.6, 6);
    expect(far(elbow, paw)).toBeCloseTo(8.2, 6);
    // On our right of an arm that points down.
    expect(elbow[0]).toBeGreaterThan(Math.max(shoulder[0], paw[0]));
    expect(elbowOf(shoulder, paw, 9.6, 8.2, 1)[0]).toBeLessThan(Math.min(shoulder[0], paw[0]));
  });

  it('turns its halves so that the paw is where it is wanted', () => {
    expect(armTurns(shoulder, elbow, paw, paw)).toEqual({ upper: 0, fore: 0 });
    for (const to of [[34, 46.5], [43.5, 46.8], [38.5, 44.5], [41, 50]] as Spot[]) {
      const { upper, fore } = armTurns(shoulder, elbow, paw, to);
      const [x, y] = reached(upper, fore);
      expect(x).toBeCloseTo(to[0], 6);
      expect(y).toBeCloseTo(to[1], 6);
      // The elbow has stayed on its side.
      expect(turned(elbow, shoulder, upper)[0]).toBeGreaterThan(shoulder[0]);
    }
    // Out of reach: stretched toward the place.
    const { upper, fore } = armTurns(shoulder, elbow, paw, [80, 34.6]);
    const [x, y] = reached(upper, fore);
    expect(y).toBeCloseTo(34.6, 2);
    expect(x - shoulder[0]).toBeCloseTo(9.6 + 8.2, 2);
  });

  it('is drawn as two limbs without a paw: the upper arm, and the forearm inside it', () => {
    const arm = catBentArm(catCoat(2), shoulder, elbow, paw, 'boat-arm-low');
    expect(count(arm, 'class="boat-arm-low"')).toBe(1);
    expect(count(arm, 'class="pet-forearm"')).toBe(1);
    expect(arm.indexOf('pet-forearm')).toBeGreaterThan(arm.indexOf('boat-arm-low'));
    expect(arm).toContain(`transform-origin:${shoulder[0]}px ${shoulder[1]}px`);
    expect(arm).not.toContain('<ellipse');
    expect(arm.endsWith('</g></g>')).toBe(true);
  });

  it('pulls a stroke from the catch and back to it, with the blade out of the water only on the way forward', () => {
    const stroke = strokeSwings(26, 3.2, 20, 0.55);
    expect(stroke).toHaveLength(21);
    expect(stroke[0]).toEqual({ turn: -26, lift: 0 });
    expect(stroke[11]!.turn).toBeCloseTo(26, 6);
    expect(stroke[20]!.turn).toBeCloseTo(-26, 6);
    expect(stroke[20]!.lift).toBeCloseTo(0, 6);
    for (const [step, { turn, lift = 0 }] of stroke.entries()) {
      expect(Math.abs(turn)).toBeLessThanOrEqual(26 + 1e-9);
      if (step <= 11) expect(lift).toBe(0);
      else if (step < 20) expect(lift).toBeGreaterThan(0);
      // Back through the water, forward through the air.
      if (step > 0) expect(Math.sign(turn - stroke[step - 1]!.turn)).toBe(step <= 11 ? 1 : -1);
    }
  });

  it('gives the thing and both halves of every arm the same number of frames', () => {
    const pivot: Spot = [38.5, 36.5];
    const stroke = strokeSwings(26, 3.2);
    const frames = heldFrames(pivot, stroke, [{ shoulder, elbow, paw }]);
    expect(frames.thing).toHaveLength(stroke.length);
    expect(frames.arms).toHaveLength(1);
    expect(frames.arms[0]!.upper).toHaveLength(stroke.length);
    expect(frames.arms[0]!.fore).toHaveLength(stroke.length);
    expect(frames.thing[0]).toEqual({ transform: 'translateY(0px) rotate(-26deg)' });
    // The paw's place at a moment is the thing's point there.
    expect(swung(pivot, paw, { turn: 0, lift: 2 })).toEqual([38.5, 46]);
    // A stroke ends as it began, so that it can be played over and over.
    expect(frames.arms[0]!.upper.at(-1)).toEqual(frames.arms[0]!.upper[0]);
    expect(frames.arms[0]!.fore.at(-1)).toEqual(frames.arms[0]!.fore[0]);
  });
});
