import { describe, expect, it } from 'vitest';
import { easeInOut } from '../src/ui/shards';
import { HOLIDAY_WIN_MS } from '../src/seasons/winter-2026/christmas';
import {
  BREAK_CHANCE,
  CAT_TEMPERS,
  ORNAMENT_CAT_CHANCE,
  ballAt,
  catRoom,
  ornamentCatComes,
  ornamentLean,
  ornamentRest,
  planOrnamentCat,
  planOrnaments,
  swingMs,
  type CatRoom,
  type Ornament,
  type OrnamentCatPlan,
} from '../src/seasons/winter-2026/ornaments';
import { CAT_FACES } from '../src/ui/pets';
import { WIN_VARIANTS } from '../src/ui/variants';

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
  ornaments: Ornament[];
  plan: OrnamentCatPlan;
}

/** Every cat run of 150 seeds in each room. */
function runs(): Run[] {
  const all: Run[] = [];
  for (const room of Object.values(ROOMS)) {
    for (let seed = 1; seed <= 150; seed += 1) {
      const random = seeded(seed * 7919);
      const ornaments = planOrnaments(room.view, random);
      const plan = planOrnamentCat(ornaments, room, random, HOLIDAY_WIN_MS);
      expect(plan, `seed ${seed}`).not.toBeNull();
      if (plan) all.push({ room, ornaments, plan });
    }
  }
  return all;
}

/** The cat's place at a moment: between the two points of its path on either side of it, as the animation runs. */
function catAt(plan: OrnamentCatPlan, time: number) {
  const next = Math.max(1, plan.path.findIndex((point) => point.at > time));
  const from = plan.path[next - 1]!;
  const to = plan.path[next]!;
  const along = to.at > from.at ? (time - from.at) / (to.at - from.at) : 0;
  return { ...from, x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
}

describe('the ornaments of the holiday win', () => {
  it('hang across the view, come down, and go back up before the effect ends', () => {
    for (const view of [{ width: 360, height: 640 }, { width: 1280, height: 800 }, { width: 2400, height: 1200 }]) {
      const ornaments = planOrnaments(view, seeded(11));
      expect(ornaments.length).toBe(Math.min(13, Math.max(5, Math.round(view.width / 90))));
      for (const ornament of ornaments) {
        expect(ornament.x).toBeGreaterThan(0);
        expect(ornament.x).toBeLessThan(view.width);
        expect(ornament.thread + ornament.size).toBeLessThan(view.height * 0.6);
        const rest = ornamentRest(ornament, HOLIDAY_WIN_MS);
        expect(rest.from).toBeGreaterThan(ornament.start);
        expect(rest.to).toBeGreaterThan(rest.from + 3000);
        expect(rest.to).toBeLessThan(HOLIDAY_WIN_MS);
      }
    }
  });

  it('sway on the curve the browser uses', () => {
    expect(easeInOut(0)).toBeCloseTo(0, 5);
    expect(easeInOut(1)).toBeCloseTo(1, 5);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 5);
    // cubic-bezier(0.42, 0, 0.58, 1) at a quarter of the way.
    expect(easeInOut(0.25)).toBeCloseTo(0.1292, 3);
    expect(easeInOut(0.75)).toBeCloseTo(1 - easeInOut(0.25), 5);
    const ornament = planOrnaments({ width: 400, height: 800 }, seeded(3))[0]!;
    // It starts at one end of its sway, is at the other half way through, and never goes further.
    expect(ornamentLean(ornament, [], 0)).toBeCloseTo(ornament.swing, 5);
    expect(ornamentLean(ornament, [], ornament.period / 2)).toBeCloseTo(-ornament.swing, 3);
    for (let time = 0; time < HOLIDAY_WIN_MS; time += 97) {
      expect(Math.abs(ornamentLean(ornament, [], time))).toBeLessThanOrEqual(ornament.swing + 1e-6);
    }
  });

  it('swing out when pushed, and settle again', () => {
    const ornament = planOrnaments({ width: 400, height: 800 }, seeded(5))[2]!;
    const push = { at: 3000, ornament: 2, push: 20 };
    const own = (time: number) => ornamentLean(ornament, [], time);
    const pushed = (time: number) => ornamentLean(ornament, [push], time) - own(time);
    // Nothing before the paw lands, most of the push a quarter of a swing later, the other way after three quarters.
    expect(pushed(2999)).toBe(0);
    expect(pushed(3000)).toBe(0);
    expect(pushed(3000 + swingMs(ornament) / 4)).toBeGreaterThan(14);
    expect(pushed(3000 + swingMs(ornament) / 4)).toBeLessThan(20);
    expect(pushed(3000 + (swingMs(ornament) * 3) / 4)).toBeLessThan(-8);
    expect(Math.abs(pushed(3000 + 9000))).toBeLessThan(0.1);
    // The ball goes the way it leans: to the right above 0, and a little higher.
    const still = ballAt(ornament, 0);
    expect(still.x).toBe(ornament.x);
    expect(still.y).toBe(ornament.thread + ornament.size / 2);
    expect(ballAt(ornament, 20).x).toBeGreaterThan(still.x);
    expect(ballAt(ornament, -20).x).toBeLessThan(still.x);
    expect(ballAt(ornament, 20).y).toBeLessThan(still.y);
  });
});

describe('the cat that comes to play with the ornaments', () => {
  it('comes to one ornaments win in four', () => {
    expect(ORNAMENT_CAT_CHANCE).toBe(0.25);
    expect(ornamentCatComes(0)).toBe(true);
    expect(ornamentCatComes(0.2499)).toBe(true);
    expect(ornamentCatComes(0.25)).toBe(false);
    expect(ornamentCatComes(0.99)).toBe(false);
    const random = seeded(2026);
    let came = 0;
    for (let win = 0; win < 4000; win += 1) if (ornamentCatComes(random())) came += 1;
    expect(came / 4000).toBeGreaterThan(0.22);
    expect(came / 4000).toBeLessThan(0.28);
    // A test that pins the ornaments win (tests/helpers.ts pinWin holds Math.random at this) gets no cat.
    const variants = WIN_VARIANTS.holiday;
    expect(ornamentCatComes((variants.indexOf('ornaments') + 0.5) / variants.length)).toBe(false);
  });

  it('has a coat and a temper of its own', () => {
    const tempers = new Set<string>();
    const coats = new Set<number>();
    const sizes = new Set<number>();
    for (const { plan, room } of runs()) {
      expect(CAT_TEMPERS).toContain(plan.temper);
      expect(Number.isInteger(plan.paint)).toBe(true);
      expect(plan.paint).toBeGreaterThanOrEqual(0);
      expect(plan.paint).toBeLessThan(CAT_FACES.length);
      // Sized to the screen, and never too big for the room above the sheet.
      expect(plan.size).toBeGreaterThanOrEqual(56);
      expect(plan.size).toBeLessThanOrEqual(room.floor * 0.3 + 1e-6);
      tempers.add(plan.temper);
      coats.add(plan.paint);
      sizes.add(Math.round(plan.size));
    }
    expect([...tempers].sort()).toEqual([...CAT_TEMPERS].sort());
    expect(coats.size).toBe(CAT_FACES.length);
    expect(sizes.size).toBeGreaterThan(1);
  });

  it('is the same cat again from the same random numbers', () => {
    const room = ROOMS.phone!;
    const plan = (seed: number) => {
      const random = seeded(seed);
      return planOrnamentCat(planOrnaments(room.view, random), room, random, HOLIDAY_WIN_MS);
    };
    expect(plan(77)).toEqual(plan(77));
    expect(plan(77)).not.toEqual(plan(78));
  });

  it('plays as its temper tells it to', () => {
    let wild = 0;
    let smacked = 0;
    for (const { plan, ornaments } of runs()) {
      const hard = Math.max(...plan.pushes.map((push) => Math.abs(push.push)));
      if (plan.temper === 'gentle') {
        // Two soft pats at one ball, and it never hangs on.
        expect(plan.bats).toHaveLength(2);
        expect(new Set(plan.pushes.map((push) => push.ornament)).size).toBe(1);
        expect(hard).toBeLessThanOrEqual(16);
        expect(plan.hold).toBeNull();
      } else if (plan.temper === 'playful') {
        // Several quick pats; only the one that knocks a ball down is hard.
        expect(plan.bats.length).toBeGreaterThanOrEqual(3);
        expect(plan.hold).toBeNull();
        if (!plan.broken) expect(hard).toBeLessThanOrEqual(13);
      } else {
        // It swings on a ball for one swing, out and back, and then smacks another one if there is time left.
        expect(plan.hold).not.toBeNull();
        const hold = plan.hold!;
        expect(hold.to - hold.from).toBeCloseTo(swingMs(ornaments[hold.ornament]!), 5);
        expect(hard).toBeGreaterThanOrEqual(22);
        wild += 1;
        if (plan.bats.length > 0) {
          smacked += 1;
          expect(plan.bats).toHaveLength(1);
          expect(hard).toBeGreaterThanOrEqual(28);
          expect(plan.pushes[plan.pushes.length - 1]!.ornament).not.toBe(hold.ornament);
        } else {
          expect(plan.broken).toBeNull();
        }
      }
      // Its legs go only while it is on the ground between leaps, and every pat is a push on a ball.
      for (const run of plan.runs) expect(run.to).toBeGreaterThan(run.from);
      for (const bat of plan.bats) expect(plan.pushes.some((push) => push.at === bat)).toBe(true);
    }
    expect(wild).toBeGreaterThan(0);
    expect(smacked / wild).toBeGreaterThan(0.9);
  });

  it('breaks an ornament in some runs and not in others, and a gentle cat never does', () => {
    expect(BREAK_CHANCE.gentle).toBe(0);
    const count: Record<string, { broke: number; whole: number }> = {};
    for (const { plan, ornaments, room } of runs()) {
      const tally = (count[plan.temper] ??= { broke: 0, whole: 0 });
      if (plan.broken) tally.broke += 1;
      else tally.whole += 1;
      // It is pleased with itself unless something broke; then it is startled, and never hurt.
      expect(plan.mood).toBe(plan.broken ? 'startled' : 'pleased');
      expect(plan.path.some((point) => point.pose === 'startled')).toBe(Boolean(plan.broken));
      expect(plan.path.some((point) => point.pose === 'sit')).toBe(!plan.broken);
      expect(plan.voices.some((cue) => cue.voice === 'purr')).toBe(!plan.broken);
      const broken = plan.broken;
      if (!broken) continue;
      // The ball that breaks is the one it smacked last, and it falls from where it hung to the sheet.
      const ornament = ornaments[broken.ornament]!;
      const last = plan.pushes[plan.pushes.length - 1]!;
      expect(last.ornament).toBe(broken.ornament);
      expect(last.at).toBe(broken.at);
      expect(Math.abs(last.push)).toBeGreaterThanOrEqual(24);
      expect(broken.landAt).toBeGreaterThan(broken.at + 200);
      expect(broken.from.y).toBeLessThan(broken.to.y);
      expect(broken.to.y).toBeLessThan(room.floor);
      expect(broken.to.y).toBeGreaterThan(room.floor - ornament.size);
      expect(broken.to.x).toBeGreaterThan(room.left);
      expect(broken.to.x).toBeLessThan(room.right);
      // It flies on the way it was hit, unless that is off the end of the sheet: then it comes straight down, more or
      // less. It bursts into a few shards.
      const flew = (broken.to.x - broken.from.x) * Math.sign(last.push);
      const edge = ornament.size / 2 + 4 + 1e-6;
      const atAnEnd = broken.to.x <= room.left + edge || broken.to.x >= room.right - edge;
      if (atAnEnd) expect(flew).toBeGreaterThan(-ornament.size);
      else expect(flew).toBeGreaterThan(plan.size * 0.4);
      expect(broken.shards.length).toBeGreaterThanOrEqual(6);
      expect(broken.shards.length).toBeLessThanOrEqual(8);
      for (const shard of broken.shards) {
        expect(shard.size).toBeGreaterThan(0);
        expect(shard.rise).toBeGreaterThan(0);
      }
      // A small burst and the glass ringing, as it lands.
      expect(plan.sounds.some((cue) => cue.sound === 'pop' && cue.at === broken.landAt)).toBe(true);
    }
    expect(count.gentle!.broke).toBe(0);
    expect(count.gentle!.whole).toBeGreaterThan(0);
    for (const temper of ['playful', 'wild'] as const) {
      const { broke, whole } = count[temper]!;
      expect(broke, temper).toBeGreaterThan(0);
      expect(whole, temper).toBeGreaterThan(0);
      const share = broke / (broke + whole);
      expect(share, temper).toBeGreaterThan(BREAK_CHANCE[temper] - 0.12);
      expect(share, temper).toBeLessThan(BREAK_CHANCE[temper] + 0.12);
    }
  });

  it('is in and out again, and everything it does is over, within the win effect', () => {
    for (const { plan, ornaments, room } of runs()) {
      expect(plan.enterAt).toBeGreaterThan(0);
      expect(plan.exitAt).toBeLessThanOrEqual(HOLIDAY_WIN_MS - 200);
      expect(plan.path[0]!.at).toBe(plan.enterAt);
      expect(plan.path[plan.path.length - 1]!.at).toBe(plan.exitAt);
      for (let index = 1; index < plan.path.length; index += 1) {
        expect(plan.path[index]!.at).toBeGreaterThanOrEqual(plan.path[index - 1]!.at);
      }
      // It comes from out of sight and leaves out of sight: off a side, or below the bottom edge.
      for (const point of [plan.path[0]!, plan.path[plan.path.length - 1]!]) {
        const offSide = point.x + plan.size / 2 <= 0 || point.x - plan.size / 2 >= room.view.width;
        const below = point.y - plan.size * 0.6 >= room.view.height;
        expect(offSide || below).toBe(true);
      }
      // The jump off the sheet is a jump, not a blink.
      const leaving = plan.sounds.filter((cue) => cue.sound === 'swish').pop()!;
      expect(plan.exitAt - leaving.at).toBeGreaterThanOrEqual(250);
      for (const cue of [...plan.sounds, ...plan.voices]) {
        expect(cue.at).toBeGreaterThanOrEqual(plan.enterAt);
        expect(cue.at).toBeLessThanOrEqual(plan.exitAt);
      }
      // Every pat lands on a ball that is all the way down and not yet on its way up.
      for (const push of plan.pushes) {
        const rest = ornamentRest(ornaments[push.ornament]!, HOLIDAY_WIN_MS);
        expect(push.at).toBeGreaterThanOrEqual(rest.from);
        expect(push.at).toBeLessThanOrEqual(rest.to);
      }
      if (plan.hold) expect(plan.hold.to).toBeLessThan(ornamentRest(ornaments[plan.hold.ornament]!, HOLIDAY_WIN_MS).to);
      if (plan.broken) {
        const lasts = Math.max(...plan.broken.shards.map((shard) => shard.ms));
        expect(plan.broken.landAt + lasts).toBeLessThanOrEqual(HOLIDAY_WIN_MS);
      }
    }
  });

  it('stands on the win sheet and reaches the ball it pats', () => {
    let pats = 0;
    let close = 0;
    for (const { plan, ornaments, room } of runs()) {
      for (const point of plan.path) {
        // Over the sheet it is on it or in the air, never through it.
        if (point.x >= room.left && point.x <= room.right) expect(point.y).toBeLessThanOrEqual(room.floor + 1e-6);
      }
      for (const run of plan.runs) {
        for (const point of plan.path) {
          if (point.at >= run.from && point.at <= run.to) expect(point.y).toBeCloseTo(room.floor, 5);
        }
      }
      // At each pat the ball is in front of its nose and within a paw's reach.
      for (const push of plan.pushes) {
        const ornament = ornaments[push.ornament]!;
        const before = plan.pushes.filter((other) => other.ornament === push.ornament && other.at < push.at);
        const ball = ballAt(ornament, ornamentLean(ornament, before, push.at));
        const cat = catAt(plan, push.at);
        expect(cat.pose).toBe('side');
        expect((ball.x - cat.x) * cat.facing).toBeGreaterThan(0);
        expect(Math.sign(push.push)).toBe(cat.facing);
        expect(ball.y).toBeLessThan(cat.y);
        // Its raised paw is a little over half its length from the ground under it.
        const reach = Math.hypot(ball.x - cat.x, ball.y - cat.y) / plan.size;
        expect(reach).toBeLessThan(0.9);
        pats += 1;
        if (reach < 0.65) close += 1;
      }
      // While it swings on a ball it hangs under it, nose up.
      const hold = plan.hold;
      if (!hold) continue;
      const ornament = ornaments[hold.ornament]!;
      const own = plan.pushes.filter((push) => push.ornament === hold.ornament);
      for (const point of plan.path) {
        if (point.at < hold.from || point.at > hold.to) continue;
        const ball = ballAt(ornament, ornamentLean(ornament, own, point.at));
        expect(point.y).toBeGreaterThan(ball.y);
        expect(Math.hypot(ball.x - point.x, ball.y - point.y)).toBeLessThan(plan.size * 0.75);
        expect(point.tilt).toBeLessThan(0);
      }
    }
    expect(close / pats).toBeGreaterThan(0.9);
  });

  it('stays away when there is no room for it, or no ornament within reach', () => {
    const view = { width: 400, height: 800 };
    const ornaments = planOrnaments(view, seeded(4));
    // A phone on its side: the sheet takes most of the height.
    const flat = { width: 800, height: 360 };
    expect(planOrnamentCat(planOrnaments(flat, seeded(4)), catRoom(flat, { top: 150, left: 10, right: 790 }), seeded(4), HOLIDAY_WIN_MS)).toBeNull();
    // A sheet folded down to a narrow tab.
    expect(planOrnamentCat(ornaments, catRoom(view, { top: 700, left: 150, right: 250 }), seeded(4), HOLIDAY_WIN_MS)).toBeNull();
    // Nothing hanging.
    expect(planOrnamentCat([], ROOMS.phone!, seeded(4), HOLIDAY_WIN_MS)).toBeNull();
    // Every ball hanging lower than the sheet.
    const low = ornaments.map((ornament) => ({ ...ornament, thread: 560 }));
    expect(planOrnamentCat(low, ROOMS.phone!, seeded(4), HOLIDAY_WIN_MS)).toBeNull();
  });

  it('stands on the bottom of the view when there is no sheet', () => {
    const view = { width: 400, height: 800 };
    expect(catRoom(view, null)).toEqual({ view, floor: 800, left: 0, right: 400 });
    const room = catRoom(view, { top: 500, left: -20, right: 1000 });
    expect(room.floor).toBe(501);
    expect(room.left).toBe(0);
    expect(room.right).toBe(400);
  });

  it('says what its temper says as it jumps up: a gentle cat mews softly, a wild one yowls', () => {
    const seen = new Set<string>();
    for (const { plan } of runs()) {
      seen.add(plan.temper);
      const mews = plan.voices.filter((cue) => cue.voice === 'mew');
      const arriving = plan.voices.filter((cue) => cue.voice === 'cat' && cue.at < plan.enterAt + 400);
      if (plan.temper === 'gentle') {
        // One soft mew on the way up, in a grown cat's voice (the kitten's is higher), and never a yowl.
        expect(mews).toHaveLength(1);
        expect(mews[0]!.at).toBe(plan.enterAt + 120);
        expect(mews[0]!.rate).toBeGreaterThanOrEqual(1);
        expect(mews[0]!.rate).toBeLessThanOrEqual(1.25);
        expect(mews[0]!.level).toBeLessThanOrEqual(0.5);
        expect(plan.voices.some((cue) => cue.voice === 'cat')).toBe(false);
      } else {
        expect(mews).toHaveLength(0);
        expect(arriving).toHaveLength(plan.temper === 'wild' ? 1 : 0);
      }
    }
    expect([...seen].sort()).toEqual([...CAT_TEMPERS].sort());
  });
});
