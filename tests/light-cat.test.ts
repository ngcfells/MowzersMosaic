import { describe, expect, it } from 'vitest';
import { HOLIDAY_WIN_MS } from '../src/seasons/winter-2026/christmas';
import {
  BULB,
  FLICKER_MS,
  LIGHT_ROWS,
  LIGHT_SWING_MS,
  STRAND_DROP_MS,
  planLights,
  planLightsCat,
  strandBulbAt,
  strandLean,
  stringY,
  type LightsCatPlan,
} from '../src/seasons/winter-2026/light-cat';
import { ORNAMENT_COLORS } from '../src/seasons/winter-2026/ornaments';
import {
  APEX_TILT,
  END_MS,
  LEAP_SQUASH,
  catRoom,
  pawReach,
  type CatPoint,
  type CatRoom,
} from '../src/ui/sheet-cat';

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** A phone and a desktop with the win sheet open, a tablet, a small phone, and a preview with no sheet. */
const ROOMS: Record<string, CatRoom> = {
  phone: catRoom({ width: 400, height: 800 }, { top: 528, left: 8, right: 392 }),
  desktop: catRoom({ width: 1280, height: 800 }, { top: 500, left: 250, right: 1030 }),
  tablet: catRoom({ width: 820, height: 1180 }, { top: 880, left: 25, right: 795 }),
  small: catRoom({ width: 360, height: 640 }, { top: 330, left: 7, right: 353 }),
  preview: catRoom({ width: 400, height: 800 }, null),
};

interface Run {
  room: CatRoom;
  plan: LightsCatPlan;
}

/** Every cat run of 150 seeds in each room. */
function runs(pin?: Parameters<typeof planLightsCat>[4]): Run[] {
  const all: Run[] = [];
  for (const room of Object.values(ROOMS)) {
    for (let seed = 1; seed <= 150; seed += 1) {
      const plan = planLightsCat(room.view, room, seeded(seed * 7919), HOLIDAY_WIN_MS, pin);
      expect(plan, `seed ${seed}`).not.toBeNull();
      if (plan) all.push({ room, plan });
    }
  }
  return all;
}

function catAt(plan: LightsCatPlan, time: number): CatPoint {
  const next = Math.max(1, plan.path.findIndex((point) => point.at > time));
  const from = plan.path[next - 1]!;
  const to = plan.path[next]!;
  const along = to.at > from.at ? (time - from.at) / (to.at - from.at) : 0;
  return { ...from, x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
}

describe('the strings of lights of the holiday win', () => {
  it('hang in two sagging strings across the top of the view', () => {
    for (const view of [{ width: 360, height: 640 }, { width: 400, height: 800 }, { width: 1280, height: 800 }, { width: 2560, height: 1440 }]) {
      const lights = planLights(view);
      const rows = [0, 1].map((row) => lights.filter((light) => light.row === row));
      // The more room, the more bulbs, within bounds; as many on one string as on the other.
      expect(rows[0]!.length).toBe(rows[1]!.length);
      expect(rows[0]!.length).toBeGreaterThanOrEqual(9);
      expect(rows[0]!.length).toBeLessThanOrEqual(31);
      for (const [row, string] of rows.entries()) {
        expect(string[0]!.x).toBe(0);
        expect(string[string.length - 1]!.x).toBeCloseTo(view.width, 6);
        for (const [index, light] of string.entries()) {
          expect(light.y).toBeCloseTo(stringY(view, row, light.x), 9);
          // Between its hooks a string sags, by a little: never as far down as the middle of the view.
          expect(light.y).toBeGreaterThanOrEqual(view.height * LIGHT_ROWS[row]! - 1e-9);
          expect(light.y).toBeLessThanOrEqual(view.height * (LIGHT_ROWS[row]! + 0.06) + 1e-9);
          expect(ORNAMENT_COLORS).toContain(light.color);
          if (index > 0) expect(light.x).toBeGreaterThan(string[index - 1]!.x);
          // On within the first two seconds, and twinkling from then or a little after.
          expect(light.on).toBeGreaterThanOrEqual(200);
          expect(light.on).toBeLessThanOrEqual(1700 + 1e-9);
          expect(light.twinkleAt).toBeGreaterThanOrEqual(light.on);
        }
      }
      // The first string lights from the left, the second from the right.
      expect(rows[0]![0]!.on).toBeLessThan(rows[0]![rows[0]!.length - 1]!.on);
      expect(rows[1]![0]!.on).toBeGreaterThan(rows[1]![rows[1]!.length - 1]!.on);
      // Three spans: at its hooks a string is at its highest, and half way between two of them at its lowest.
      expect(stringY(view, 0, 0)).toBeCloseTo(view.height * 0.04, 9);
      expect(stringY(view, 1, view.width / 3)).toBeCloseTo(view.height * 0.2, 6);
      expect(stringY(view, 1, view.width / 2)).toBeCloseTo(view.height * 0.26, 6);
    }
    expect(planLights({ width: 2560, height: 1440 }).length).toBeGreaterThan(planLights({ width: 400, height: 800 }).length);
  });
});

describe('the cat that comes to the lights', () => {
  it('finds a loose end hanging over the sheet, a leap above it', () => {
    const counts = new Set<number>();
    for (const { plan, room } of runs()) {
      const { strand } = plan;
      const count = strand.colors.length;
      counts.add(count);
      // It hangs from the lower string, over the sheet, clear of both ends of it.
      expect(strand.top).toBeCloseTo(stringY(room.view, 1, strand.x), 9);
      expect(strand.x).toBeGreaterThan(room.left + plan.size * 0.5);
      expect(strand.x).toBeLessThan(room.right - plan.size * 0.5);
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(18);
      expect(strand.gap).toBeGreaterThan(BULB.height * 0.9);
      expect(strand.gap).toBeLessThan(60);
      for (const color of strand.colors) expect(ORNAMENT_COLORS).toContain(color);
      // Its last bulb is above the cat's head as it stands, and within a leap.
      const low = strandBulbAt(plan, count - 1, strand.dropAt + STRAND_DROP_MS);
      expect(low.x).toBeCloseTo(strand.x, 9);
      expect(room.floor - low.y).toBeGreaterThan(plan.size * 0.6);
      expect(room.floor - low.y).toBeLessThan(plan.size * 1.2);
      // It comes down as the cat arrives, and is still before the first bat.
      expect(strand.dropAt).toBeGreaterThanOrEqual(250);
      expect(strand.dropAt).toBeLessThan(plan.enterAt);
      expect(plan.flickers[0]!).toBeGreaterThanOrEqual(strand.dropAt + STRAND_DROP_MS + 200);
      expect(strand.period).toBeGreaterThanOrEqual(700);
      expect(strand.period).toBeLessThanOrEqual(1500);
    }
    // Longer where the sheet is further below the string.
    expect(counts.size).toBeGreaterThan(3);
  });

  it('is in and out again within the win effect, and stays on the sheet', () => {
    const tempers = new Set<string>();
    for (const { plan, room } of runs()) {
      tempers.add(plan.temper);
      expect(plan.duration).toBe(HOLIDAY_WIN_MS);
      expect(plan.enterAt).toBeGreaterThan(0);
      expect(plan.exitAt).toBeLessThanOrEqual(HOLIDAY_WIN_MS - END_MS + 1e-6);
      expect(plan.path[0]!.at).toBe(plan.enterAt);
      expect(plan.path[plan.path.length - 1]!.at).toBe(plan.exitAt);
      for (let index = 1; index < plan.path.length; index += 1) {
        expect(plan.path[index]!.at).toBeGreaterThanOrEqual(plan.path[index - 1]!.at);
      }
      for (const point of [plan.path[0]!, plan.path[plan.path.length - 1]!]) {
        const offSide = point.x + plan.size / 2 <= 0 || point.x - plan.size / 2 >= room.view.width;
        const below = point.y - plan.size * 0.6 >= room.view.height;
        expect(offSide || below).toBe(true);
      }
      for (const point of plan.path) {
        if (point.x >= room.left && point.x <= room.right) expect(point.y).toBeLessThanOrEqual(room.floor + 1e-6);
      }
      for (const cue of [...plan.sounds, ...plan.voices]) {
        expect(cue.at).toBeGreaterThanOrEqual(plan.enterAt);
        expect(cue.at).toBeLessThanOrEqual(plan.exitAt);
      }
      expect(plan.mood).toBe('pleased');
      expect(plan.hold).toBeNull();
      expect(plan.path.some((point) => point.pose === 'startled')).toBe(false);
    }
    expect(tempers.size).toBe(3);
  });

  it('has its paw on the last bulb at each bat, and the lights flicker', () => {
    for (const { plan, room } of runs()) {
      const count = plan.strand.colors.length;
      expect(plan.flickers.length).toBeGreaterThan(0);
      expect(plan.flickers.length).toBeLessThanOrEqual(2);
      expect(plan.bats).toEqual(plan.flickers);
      expect(plan.flickers.length).toBe(plan.knocks.length + (plan.carried ? 1 : 0));
      for (const [index, at] of plan.flickers.entries()) {
        // The strand hangs still when it is batted: the swing from the bat before has died away.
        if (index > 0) expect(at - plan.flickers[index - 1]!).toBeGreaterThanOrEqual(LIGHT_SWING_MS - 1e-6);
        const still = { strand: plan.strand, knocks: plan.knocks.filter((knock) => knock.at < at), carried: null };
        const bulb = strandBulbAt(still, count - 1, at);
        expect(bulb.x).toBeCloseTo(plan.strand.x, 6);
        const cat = catAt(plan, at);
        expect(cat.pose).toBe('side');
        const reach = pawReach(plan.size, BULB.width / 2, APEX_TILT, LEAP_SQUASH);
        expect((bulb.x - cat.x) * cat.facing).toBeCloseTo(reach.ahead, 2);
        expect(cat.y - bulb.y).toBeCloseTo(reach.up, 2);
        expect(room.floor - cat.y).toBeGreaterThan(plan.size * 0.4);
        expect(plan.sounds).toContainEqual({ at, sound: 'jingle' });
        // The flicker is over well before the lights go out.
        expect(at + FLICKER_MS).toBeLessThan(HOLIDAY_WIN_MS - 100);
      }
      for (const knock of plan.knocks) {
        expect(plan.flickers).toContain(knock.at);
        // Knocked the way the cat faces.
        expect(Math.sign(knock.swing)).toBe(catAt(plan, knock.at).facing);
        expect(Math.abs(knock.swing)).toBeGreaterThan(5);
        expect(Math.abs(knock.swing)).toBeLessThan(19);
      }
    }
  });

  it('sets the strand swinging, and the swing dies away', () => {
    const { plan } = runs().find((run) => run.plan.knocks.length > 0 && !run.plan.carried)!;
    const { strand } = plan;
    const knock = plan.knocks[0]!;
    const one = [knock];
    expect(strandLean(strand, one, knock.at)).toBe(0);
    expect(strandLean(strand, one, knock.at - 10)).toBe(0);
    expect(strandLean(strand, one, knock.at + LIGHT_SWING_MS)).toBe(0);
    // Out the way it was hit first, and back through.
    expect(Math.sign(strandLean(strand, one, knock.at + strand.period * 0.25))).toBe(Math.sign(knock.swing));
    expect(Math.sign(strandLean(strand, one, knock.at + strand.period * 0.75))).toBe(-Math.sign(knock.swing));
    for (let since = 0; since <= LIGHT_SWING_MS; since += 20) {
      expect(Math.abs(strandLean(strand, one, knock.at + since))).toBeLessThan(Math.abs(knock.swing));
    }
    // It swings from where it hangs, all in a line, and each bulb stays its own distance from there.
    const count = strand.colors.length;
    for (let since = 0; since <= LIGHT_SWING_MS; since += 100) {
      const time = knock.at + since;
      const still = { strand, knocks: one, carried: null };
      for (let bulb = 0; bulb < count; bulb += 1) {
        const at = strandBulbAt(still, bulb, time);
        expect(Math.hypot(at.x - strand.x, at.y - strand.top)).toBeCloseTo(strand.gap * (bulb + 1), 6);
      }
      const low = strandBulbAt(still, count - 1, time);
      expect(Math.sign(low.x - strand.x) * Math.sign(strandLean(strand, one, time) || 1)).toBeGreaterThanOrEqual(0);
    }
  });

  it('sits down pleased when it has only batted them, and purrs', () => {
    let kind = 0;
    for (const { plan } of runs()) {
      if (plan.carried) continue;
      kind += 1;
      expect(plan.path.some((point) => point.pose === 'sit')).toBe(true);
      expect(plan.voices.some((cue) => cue.voice === 'purr')).toBe(true);
      expect(plan.sounds.some((cue) => cue.sound === 'pop')).toBe(false);
      expect(plan.knocks.length).toBe(plan.flickers.length);
    }
    expect(kind).toBeGreaterThan(300);
  });

  it('or pulls the strand down and walks off with it round its tail; a gentle cat never does', () => {
    let carried = 0;
    const all = runs();
    for (const { plan, room } of all) {
      const carry = plan.carried;
      if (!carry) continue;
      carried += 1;
      expect(plan.temper).not.toBe('gentle');
      const count = plan.strand.colors.length;
      // It comes away at the last bat: a wild cat's first, a playful one's second. The plug pops, and nobody purrs.
      expect(carry.freeAt).toBe(plan.flickers[plan.flickers.length - 1]);
      expect(plan.flickers.length).toBe(plan.temper === 'wild' ? 1 : 2);
      expect(plan.sounds).toContainEqual({ at: carry.freeAt + 40, sound: 'pop' });
      expect(plan.voices.some((cue) => cue.voice === 'purr')).toBe(false);
      expect(plan.path.some((point) => point.pose === 'sit')).toBe(false);
      // It falls from where it hung.
      for (let bulb = 0; bulb < count; bulb += 1) {
        const hung = strandBulbAt({ strand: plan.strand, knocks: plan.knocks, carried: null }, bulb, carry.freeAt);
        expect(strandBulbAt(plan, bulb, carry.freeAt).x).toBeCloseTo(hung.x, 6);
        expect(strandBulbAt(plan, bulb, carry.freeAt).y).toBeCloseTo(hung.y, 6);
      }
      // The cat walks on the way it was facing, and the loop catches as its tail goes over the fallen lights.
      const way = catAt(plan, carry.freeAt).facing;
      const gone = plan.path[plan.path.length - 1]!;
      expect(Math.sign(gone.x - plan.strand.x)).toBe(way);
      expect(carry.hookAt).toBeGreaterThan(carry.freeAt + 200);
      expect(carry.hookAt).toBeLessThan(plan.exitAt);
      // From then on the top bulb is on its tail, behind it and above the sheet, for as long as the cat is in sight.
      for (let time = carry.hookAt + 200; time <= plan.exitAt; time += 80) {
        const cat = catAt(plan, time);
        const lead = strandBulbAt(plan, 0, time);
        expect((cat.x - lead.x) * cat.facing).toBeGreaterThan(plan.size * 0.2);
        expect((cat.x - lead.x) * cat.facing).toBeLessThan(plan.size * 0.65);
        expect(cat.y - lead.y).toBeGreaterThan(plan.size * 0.15);
        expect(cat.y - lead.y).toBeLessThan(plan.size * 0.6);
      }
      for (const [step, bulbs] of carry.trail.entries()) {
        const time = carry.freeAt + step * carry.step;
        expect(bulbs.length).toBe(count);
        for (const [bulb, point] of bulbs.entries()) {
          expect(Number.isFinite(point.x) && Number.isFinite(point.y)).toBe(true);
          // Nothing falls through the sheet.
          if (point.x >= room.left && point.x <= room.right && !(bulb === 0 && time >= carry.hookAt)) {
            expect(point.y).toBeLessThanOrEqual(room.floor - BULB.height / 2 + 1e-6);
          }
          // Once the loop is tight the string holds: no bulb further from the one before it than the string allows.
          if (bulb > 0 && time >= carry.hookAt + 200) {
            const lead = bulbs[bulb - 1]!;
            expect(Math.hypot(point.x - lead.x, point.y - lead.y)).toBeLessThanOrEqual(plan.strand.gap * 1.35);
          }
        }
      }
      // All of it is dragged out of sight before the lights are taken down.
      expect(carry.goneAt).toBeGreaterThan(plan.exitAt);
      expect(carry.goneAt).toBeLessThanOrEqual(HOLIDAY_WIN_MS - 150);
      const last = carry.trail[carry.trail.length - 1]!;
      expect(carry.freeAt + (carry.trail.length - 1) * carry.step).toBe(carry.goneAt);
      for (const point of last) {
        const out =
          point.x <= -BULB.width || point.x >= room.view.width + BULB.width || point.y >= room.view.height + BULB.height;
        expect(out).toBe(true);
      }
    }
    expect(carried).toBeGreaterThan(all.length * 0.15);
    expect(carried).toBeLessThan(all.length * 0.5);
  }, 20_000);

  it('can be told to carry them off, or to leave them be', () => {
    for (const { plan } of runs({ temper: 'wild', breaks: true })) {
      expect(plan.temper).toBe('wild');
      expect(plan.carried).not.toBeNull();
      expect(plan.knocks).toEqual([]);
    }
    for (const { plan } of runs({ breaks: false })) expect(plan.carried).toBeNull();
    for (const { plan } of runs({ temper: 'gentle', breaks: true, coat: 6 })) {
      expect(plan.carried).toBeNull();
      expect(plan.paint).toBe(6);
    }
  });

  it('is the same cat again from the same random numbers', () => {
    const room = ROOMS.phone!;
    const plan = (seed: number) => planLightsCat(room.view, room, seeded(seed), HOLIDAY_WIN_MS);
    expect(plan(77)).toEqual(plan(77));
    expect(plan(77)).not.toEqual(plan(78));
  });

  it('stays away when there is no room for it', () => {
    // A phone on its side: the sheet takes most of the height.
    const flat = { width: 800, height: 360 };
    expect(planLightsCat(flat, catRoom(flat, { top: 150, left: 10, right: 790 }), seeded(4), HOLIDAY_WIN_MS)).toBeNull();
    // A sheet folded down to a narrow tab.
    const view = { width: 400, height: 800 };
    expect(planLightsCat(view, catRoom(view, { top: 700, left: 150, right: 250 }), seeded(4), HOLIDAY_WIN_MS)).toBeNull();
  });
});
