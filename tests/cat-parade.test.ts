import { describe, expect, it } from 'vitest';
import { PARADE_SIT_MS, PARADE_START, planCatParade, type CatParadePlan } from '../src/ui/cat-parade';
import { CAT_FACES } from '../src/ui/pets';
import { catRoom, type CatPoint, type CatRoom, type SheetCatAct } from '../src/ui/sheet-cat';

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** A phone and a desktop with the win sheet open, a tablet and a small phone. */
const ROOMS: Record<string, CatRoom> = {
  phone: catRoom({ width: 400, height: 800 }, { top: 528, left: 8, right: 392 }),
  desktop: catRoom({ width: 1280, height: 800 }, { top: 500, left: 250, right: 1030 }),
  tablet: catRoom({ width: 820, height: 1180 }, { top: 880, left: 25, right: 795 }),
  small: catRoom({ width: 360, height: 640 }, { top: 330, left: 7, right: 353 }),
};

function parades(): { room: CatRoom; plan: CatParadePlan }[] {
  const all: { room: CatRoom; plan: CatParadePlan }[] = [];
  for (const room of Object.values(ROOMS)) {
    for (let seed = 1; seed <= 40; seed += 1) {
      const plan = planCatParade(room, seeded(seed * 7919));
      expect(plan, `seed ${seed}`).not.toBeNull();
      if (plan) all.push({ room, plan });
    }
  }
  return all;
}

/** A cat's place at a moment, as its animation runs; null when it is not yet in, or gone. */
function catAt(cat: SheetCatAct, time: number): CatPoint | null {
  if (time < cat.enterAt || time > cat.exitAt) return null;
  const after = cat.path.findIndex((point) => point.at > time);
  const next = after < 0 ? cat.path.length - 1 : Math.max(1, after);
  const from = cat.path[next - 1]!;
  const to = cat.path[next]!;
  const along = to.at > from.at ? Math.min(1, (time - from.at) / (to.at - from.at)) : 0;
  return { ...from, x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
}

describe('the pack-complete parade', () => {
  it('brings every coat once, in an order of its own each time', () => {
    const orders = new Set<string>();
    const doors = new Set<number>();
    for (const { plan } of parades()) {
      expect(plan.cats.length).toBe(CAT_FACES.length);
      expect(plan.cats.length).toBe(9);
      const coats = plan.cats.map((cat) => cat.paint);
      expect([...coats].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      orders.add(coats.join(''));
      doors.add(plan.door);
      for (const cat of plan.cats) {
        expect(cat.size).toBe(plan.size);
        expect(cat.mood).toBe('pleased');
        expect(cat.hold).toBeNull();
        expect(cat.bats).toEqual([]);
      }
    }
    expect(orders.size).toBeGreaterThan(20);
    expect([...doors].sort()).toEqual([-1, 1]);
  });

  it('is sized to the sheet, so that nine sit along it side by side', () => {
    for (const { plan, room } of parades()) {
      const wide = room.right - room.left;
      expect(plan.size).toBeGreaterThanOrEqual(40);
      expect(plan.size).toBeLessThanOrEqual(96);
      // A sitting cat is half as wide as it is long.
      expect(plan.size * 0.5 * 9).toBeLessThanOrEqual(wide);
      const seats = [...plan.seats].sort((a, b) => a - b);
      expect(seats.length).toBe(9);
      for (const [index, seat] of seats.entries()) {
        expect(seat - plan.size * 0.25).toBeGreaterThanOrEqual(room.left);
        expect(seat + plan.size * 0.25).toBeLessThanOrEqual(room.right);
        // Evenly along the sheet, and close: shoulder to shoulder, give or take a whisker.
        if (index > 0) {
          expect(seat - seats[index - 1]!).toBeCloseTo((seats[8]! - seats[0]!) / 8, 6);
          expect(seat - seats[index - 1]!).toBeGreaterThan(plan.size * 0.45);
        }
      }
      // The first in sits furthest from the end they come in over.
      const far = plan.door === -1 ? Math.max(...plan.seats) : Math.min(...plan.seats);
      expect(plan.seats[0]).toBe(far);
    }
    const phone = planCatParade(ROOMS.phone!, seeded(3))!;
    const desktop = planCatParade(ROOMS.desktop!, seeded(3))!;
    expect(desktop.size).toBeGreaterThan(phone.size);
  });

  it('comes in over one end of the sheet in single file, and leaves by the other', () => {
    for (const { plan, room } of parades()) {
      const way = plan.door === -1 ? 1 : -1;
      for (const [index, cat] of plan.cats.entries()) {
        expect(cat.enterAt).toBeGreaterThanOrEqual(PARADE_START);
        if (index > 0) {
          // One after another, a cat's length or so apart: the same gap all down the file.
          const gap = cat.enterAt - plan.cats[index - 1]!.enterAt;
          expect(gap).toBeCloseTo(plan.cats[1]!.enterAt - plan.cats[0]!.enterAt, 6);
          expect(gap).toBeGreaterThan(120);
          expect(gap).toBeLessThan(400);
          expect(cat.exitAt).toBeGreaterThan(plan.cats[index - 1]!.exitAt);
        }
        expect(cat.path[0]!.at).toBe(cat.enterAt);
        expect(cat.path[cat.path.length - 1]!.at).toBe(cat.exitAt);
        for (let point = 1; point < cat.path.length; point += 1) {
          expect(cat.path[point]!.at).toBeGreaterThanOrEqual(cat.path[point - 1]!.at);
        }
        const first = cat.path[0]!;
        const last = cat.path[cat.path.length - 1]!;
        for (const point of [first, last]) {
          const offSide = point.x + plan.size / 2 <= 0 || point.x - plan.size / 2 >= room.view.width;
          const below = point.y - plan.size * 0.6 >= room.view.height;
          expect(offSide || below).toBe(true);
        }
        // In at the door, out at the other end.
        expect(Math.sign(first.x - (room.left + room.right) / 2)).toBe(plan.door);
        expect(Math.sign(last.x - (room.left + room.right) / 2)).toBe(way);
        for (const point of cat.path) {
          if (point.x >= room.left && point.x <= room.right) expect(point.y).toBeLessThanOrEqual(room.floor + 1e-6);
          // Along the sheet it only ever goes forward.
          if (point.pose === 'side' && point.y >= room.floor - 1e-6) expect(point.facing).toBe(way);
        }
      }
      // On the sheet nobody passes or treads on the one in front: sampled all through.
      for (let time = PARADE_START; time <= plan.duration; time += 60) {
        const places = plan.cats.map((cat) => catAt(cat, time));
        for (let index = 1; index < places.length; index += 1) {
          const ahead = places[index - 1];
          const behind = places[index];
          if (!ahead || !behind) continue;
          expect((ahead.x - behind.x) * way).toBeGreaterThan(plan.size * 0.4);
        }
      }
    }
  });

  it('sits all nine side by side for a moment, facing us', () => {
    for (const { plan, room } of parades()) {
      expect(plan.standAt - plan.sitAt).toBeCloseTo(PARADE_SIT_MS, 6);
      for (const [index, cat] of plan.cats.entries()) {
        for (const time of [plan.sitAt, plan.sitAt + PARADE_SIT_MS / 2, plan.standAt - 1]) {
          const at = catAt(cat, time)!;
          expect(at.pose).toBe('sit');
          // A cat does not take a step for less than a pixel.
          expect(Math.abs(at.x - plan.seats[index]!)).toBeLessThan(1);
          expect(at.y).toBeCloseTo(room.floor, 6);
        }
        // Each sits as soon as it reaches its place, so the row fills from the far end.
        const sat = cat.path.find((point) => point.pose === 'sit')!;
        expect(sat.at).toBeLessThanOrEqual(plan.sitAt);
        if (index > 0) {
          const before = plan.cats[index - 1]!.path.find((point) => point.pose === 'sit')!;
          expect(sat.at).toBeGreaterThan(before.at - 400);
        }
        // And gets up in its turn, the first in first.
        const up = cat.path.filter((point) => point.pose === 'sit').pop()!;
        expect(up.at).toBeGreaterThanOrEqual(plan.standAt);
        if (index > 0) {
          const before = plan.cats[index - 1]!.path.filter((point) => point.pose === 'sit').pop()!;
          expect(up.at).toBeGreaterThan(before.at);
        }
        expect(cat.path.some((point) => point.pose === 'startled')).toBe(false);
      }
    }
  });

  it('is over in a few seconds, and makes little noise for nine cats', () => {
    for (const { plan } of parades()) {
      expect(plan.duration).toBe(Math.max(...plan.cats.map((cat) => cat.exitAt)));
      expect(plan.duration).toBeGreaterThan(plan.standAt);
      expect(plan.duration).toBeLessThan(9000);
      const sounds = plan.cats.flatMap((cat) => cat.sounds);
      const voices = plan.cats.flatMap((cat) => cat.voices);
      expect(sounds.length).toBe(1);
      expect(voices.filter((cue) => cue.voice !== 'purr').map((cue) => cue.voice).sort()).toEqual(['meow', 'trill', 'trill']);
      expect(voices.filter((cue) => cue.voice === 'purr').length).toBe(1);
      expect(voices.find((cue) => cue.voice === 'purr')!.at).toBeGreaterThanOrEqual(plan.sitAt);
      for (const cat of plan.cats) {
        for (const cue of [...cat.sounds, ...cat.voices]) {
          expect(cue.at).toBeGreaterThanOrEqual(cat.enterAt);
          expect(cue.at).toBeLessThanOrEqual(cat.exitAt);
        }
      }
    }
  });

  it('is the same parade again from the same random numbers', () => {
    expect(planCatParade(ROOMS.phone!, seeded(77))).toEqual(planCatParade(ROOMS.phone!, seeded(77)));
    expect(planCatParade(ROOMS.phone!, seeded(77))).not.toEqual(planCatParade(ROOMS.phone!, seeded(78)));
    // Held still, as a test holds it: a parade all the same.
    expect(planCatParade(ROOMS.phone!, () => 0.5)).not.toBeNull();
  });

  it('stays away when the sheet has no room for nine cats', () => {
    // A sheet folded down to a narrow tab.
    expect(planCatParade(catRoom({ width: 400, height: 800 }, { top: 700, left: 150, right: 250 }), seeded(4))).toBeNull();
    // A phone on its side: the sheet takes most of the height. The floor is still far enough down for small cats.
    const flat = planCatParade(catRoom({ width: 800, height: 360 }, { top: 150, left: 10, right: 790 }), seeded(4));
    expect(flat?.size ?? 0).toBeLessThanOrEqual(150 * 0.22 + 1);
  });
});
