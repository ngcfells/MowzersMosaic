import { describe, expect, it } from 'vitest';
import { CAT_COATS } from '../src/ui/cat-arm';
import { PAW_STAMP_TIMELINE, STAMP_MS, pawAt, planPawStamp, stampSize } from '../src/ui/paw-stamp';
import { WIN_VARIANTS } from '../src/ui/variants';

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** Two phones, a phone on its side, a tablet and a desktop. */
const VIEWS = [
  { width: 360, height: 640 },
  { width: 375, height: 812 },
  { width: 800, height: 360 },
  { width: 820, height: 1180 },
  { width: 1280, height: 960 },
];

function plans() {
  return VIEWS.flatMap((view) =>
    Array.from({ length: 40 }, (_, index) => ({ view, plan: planPawStamp(view, seeded((index + 1) * 7919)) })),
  );
}

describe('the paw-print stamp', () => {
  it('is a variant of the rubber stamp win, after the ones there were', () => {
    expect(WIN_VARIANTS.stamp).toEqual(['solved', 'bravo', 'double', 'paw-print']);
  });

  it('sizes the stamp as the page does', () => {
    expect(stampSize({ width: 375, height: 812 })).toBe(180);
    expect(stampSize({ width: 1280, height: 960 })).toBeCloseTo(288, 5);
    expect(stampSize({ width: 2400, height: 1400 })).toBe(320);
  });

  it('puts the print beside the stamp, on the page, on either side', () => {
    const sides = new Set<number>();
    for (const { view, plan } of plans()) {
      const across = stampSize(view);
      const stamp = { x: (plan.stamp.x / 100) * view.width, y: (plan.stamp.y / 100) * view.height };
      const { print } = plan;
      sides.add(plan.side);
      // The whole stamp and the whole print are on the page.
      expect(stamp.x - across / 2).toBeGreaterThanOrEqual(0);
      expect(stamp.x + across / 2).toBeLessThanOrEqual(view.width);
      expect(print.x - print.size / 2).toBeGreaterThanOrEqual(0);
      expect(print.x + print.size / 2).toBeLessThanOrEqual(view.width);
      expect(print.y + print.size / 2).toBeLessThan(view.height);
      // The print is smaller than the stamp, on its own side of it, and clear of the word in the middle.
      expect(print.size).toBeCloseTo(across * 0.44, 5);
      expect((print.x - stamp.x) * plan.side).toBeGreaterThan(across * 0.5);
      expect(Math.abs(print.x - stamp.x)).toBeLessThan(across * 0.5 + print.size);
      expect(print.y).toBeGreaterThan(stamp.y);
      expect(print.y).toBeLessThan(stamp.y + across * 0.5);
    }
    expect([...sides].sort()).toEqual([-1, 1]);
  });

  it('brings the paw down from above onto the place of the print, and takes it away again', () => {
    const t = PAW_STAMP_TIMELINE;
    for (const { view, plan } of plans()) {
      const { arm, print } = plan;
      // It comes in over the top edge, leaning in from the print's side, away from the stamp.
      expect(arm.edge.y).toBe(0);
      expect((arm.edge.x - print.x) * plan.side).toBeGreaterThan(0);
      expect(arm.heading).toBeGreaterThan(60);
      expect(arm.heading).toBeLessThan(120);
      // Out of sight until it starts, and again once it has left: the paw is above the top of the page.
      for (const time of [0, t.reach[0], t.leave[1], t.leave[1] + 500]) {
        expect(pawAt(plan, time).y).toBeLessThan(-arm.thickness * 0.4);
      }
      // Held just short of the paper, then down on it: the middle of the paw is the middle of the print.
      const raised = pawAt(plan, t.reach[1]);
      const down = pawAt(plan, plan.pressAt);
      expect(Math.hypot(raised.x - print.x, raised.y - print.y)).toBeGreaterThan(arm.thickness * 0.1);
      expect(Math.hypot(down.x - print.x, down.y - print.y)).toBeLessThan(1.5);
      // It stays there, rocking by a few pixels at most, until it lifts.
      for (let time = plan.pressAt; time <= t.lift; time += 20) {
        const held = pawAt(plan, time);
        expect(Math.hypot(held.x - print.x, held.y - print.y)).toBeLessThan(print.size * 0.12);
      }
      // The paw is as wide as the print, and the print's toes point the way the arm does.
      expect(arm.thickness * 0.84).toBeCloseTo(print.size, 5);
      expect(print.turn).toBeCloseTo(arm.heading + 90, 5);
      // The shoulder never comes on screen, and the paw never leaves the sides of the page by more than its width.
      for (let time = 0; time <= arm.duration; time += 25) {
        const pose = arm.pose(time);
        expect(pose.pivot).toBeLessThan(0);
        expect(pose.contact).toBe(false);
        expect(pawAt(plan, time).y).toBeLessThanOrEqual(print.y + 3);
      }
      expect(view.width).toBeGreaterThan(0);
    }
  });

  it('presses after the stamp has landed, and is done before the stamp fades', () => {
    const t = PAW_STAMP_TIMELINE;
    for (const { plan } of plans()) {
      expect(t.reach[0]).toBeGreaterThan(420);
      expect(plan.pressAt).toBe(t.press);
      expect(plan.pressAt).toBeGreaterThan(t.reach[1]);
      expect(t.lift).toBeGreaterThan(plan.pressAt + 200);
      expect(plan.goneAt).toBe(plan.arm.duration);
      expect(plan.goneAt).toBeLessThan(t.fade[0]);
      expect(plan.endAt).toBe(STAMP_MS);
      // A swish as it comes, and the thump and the smack as it lands: sounds the game already has.
      expect(plan.sounds).toEqual([
        { at: t.reach[0], sound: 'swish' },
        { at: plan.pressAt, sound: 'stamp' },
      ]);
      expect(plan.voices).toHaveLength(1);
      expect(plan.voices[0]).toMatchObject({ at: plan.pressAt, voice: 'smack' });
    }
  });

  it('is the paw of one of the cats, the same again from the same random numbers', () => {
    const coats = new Set<string>();
    for (const { plan } of plans()) {
      expect(CAT_COATS).toContain(plan.coat);
      expect(plan.arm.svg()).toContain(`data-coat="${plan.coat.id}"`);
      coats.add(plan.coat.id);
    }
    expect(coats.size).toBeGreaterThan(4);
    const view = VIEWS[1]!;
    const again = (seed: number) => {
      const { arm, ...rest } = planPawStamp(view, seeded(seed));
      return { ...rest, edge: arm.edge, heading: arm.heading, length: arm.length };
    };
    expect(again(31)).toEqual(again(31));
    expect(again(31)).not.toEqual(again(32));
  });
});
