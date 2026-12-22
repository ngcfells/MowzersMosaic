import { describe, expect, it } from 'vitest';
import { clamp } from '../src/math';
import {
  CONFETTI_CAT_MS,
  FIREWORK_CAT_MS,
  FLAT_MS,
  WOBBLE_MS,
  balloonAt,
  catDice,
  confettiAt,
  confettiShift,
  cubicBezier,
  planBalloonCat,
  planConfettiCat,
  planFireworkCat,
  wobbleAt,
  type FallingPiece,
  type FireworkBurst,
  type RisingBalloon,
} from '../src/ui/cat-visits';
import { easeInOut } from '../src/ui/ornaments';
import {
  APEX_TILT,
  END_MS,
  LEAP_SQUASH,
  SHEET_CAT_CHANCE,
  catRoom,
  pawReach,
  type CatPoint,
  type CatRoom,
  type SheetCatAct,
} from '../src/ui/sheet-cat';
import { WIN_VARIANTS } from '../src/ui/variants';

type Random = () => number;

function seeded(seed: number): Random {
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
/** A phone on its side: the sheet takes most of the height, and there is no room for a cat. */
const NO_ROOM = catRoom({ width: 800, height: 360 }, { top: 150, left: 10, right: 790 });
const SEEDS = 120;

/** The balloons, the paper and the rockets as celebrations.ts makes them. */
function balloonsOf(view: CatRoom['view'], random: Random, mixed = false): RisingBalloon[] {
  const count = mixed ? 16 : 12;
  return Array.from({ length: count }, (_, index) => {
    const size = mixed ? (index % 4 === 0 ? 84 + random() * 36 : 22 + random() * 18) : 32 + random() * 30;
    const left = ((index + 0.15 + random() * 0.7) / count) * view.width;
    const drift = (random() - 0.5) * 90;
    const delay = random() * (mixed ? 2200 : 450);
    const duration = (mixed ? 3000 : 2300) + random() * 1100;
    return { left, size, delay, duration, rise: view.height + size * 2, drift };
  });
}

function confettiOf(view: CatRoom['view'], random: Random, streamers = false): FallingPiece[] {
  const pieces = streamers ? 20 : 28;
  const fall = view.height + 70;
  return Array.from({ length: pieces }, (_, index) => {
    const round = random() < 0.25;
    const width = 8 + random() * 6;
    const across = (index + random()) / pieces;
    const delay = random() * 1.6;
    const duration = clamp(fall / (110 + random() * 90), 4.4, 9);
    const sway = 2 + random() * 1.6;
    const drift = (random() - 0.5) * 140;
    const swing = 10 + random() * 16;
    const tall = streamers ? 80 + random() * 70 : round ? width : width * (1.3 + random() * 0.5);
    return {
      left: across * view.width,
      top: streamers ? -160 : -30,
      width: streamers ? 22 : width,
      height: tall,
      delay: delay * 1000,
      duration: duration * 1000,
      fall,
      drift,
      sway: swing,
      swayMs: sway * 1000,
      streamer: streamers,
    };
  });
}

function burstsOf(view: CatRoom['view'], random: Random, finale = false): FireworkBurst[] {
  return Array.from({ length: finale ? 10 : 4 }, (_, index) => {
    const x = 12 + random() * 76;
    const delay = index * (finale ? 0.24 : 0.5) + random() * 0.2;
    return { at: (delay + 0.8) * 1000, x: (x / 100) * view.width };
  });
}

/** The cat's place at a moment: between the two points of its path on either side of it, as the animation runs. */
function catAt(plan: SheetCatAct, time: number): CatPoint {
  const next = Math.max(1, plan.path.findIndex((point) => point.at > time));
  const from = plan.path[next - 1]!;
  const to = plan.path[next]!;
  const along = to.at > from.at ? (time - from.at) / (to.at - from.at) : 0;
  return { ...from, x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
}

/** What every visit must keep to: in from out of sight, on the sheet, and out of sight again before the end. */
function keepsToTheSheet(plan: SheetCatAct & { duration: number }, room: CatRoom): void {
  expect(plan.enterAt).toBeGreaterThan(0);
  expect(plan.exitAt).toBeLessThanOrEqual(plan.duration - END_MS + 1e-6);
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
    // Over the sheet it is on it or in the air, never through it.
    if (point.x >= room.left && point.x <= room.right) expect(point.y).toBeLessThanOrEqual(room.floor + 1e-6);
  }
  for (const run of plan.runs) {
    for (const point of plan.path) {
      if (point.at >= run.from && point.at <= run.to) expect(point.y).toBeCloseTo(room.floor, 5);
    }
  }
  // The jump off the sheet is a jump, not a blink.
  const leaving = plan.sounds.filter((cue) => cue.sound === 'swish').pop()!;
  expect(plan.exitAt - leaving.at).toBeGreaterThanOrEqual(250 - 1e-6);
  for (const cue of [...plan.sounds, ...plan.voices]) {
    expect(cue.at).toBeGreaterThanOrEqual(plan.enterAt);
    expect(cue.at).toBeLessThanOrEqual(plan.exitAt);
  }
  expect(plan.hold).toBeNull();
  // Pleased, it sits and purrs; startled, its fur is on end and it does neither.
  const purrs = plan.voices.some((cue) => cue.voice === 'purr');
  const sits = plan.path.some((point) => point.pose === 'sit');
  const bristles = plan.path.some((point) => point.pose === 'startled');
  expect(purrs).toBe(plan.mood === 'pleased');
  expect(sits).toBe(plan.mood === 'pleased');
  expect(bristles).toBe(plan.mood === 'startled');
}

describe('whether a cat comes to a win', () => {
  it('comes to about one in four, on two numbers from the effect', () => {
    const random = seeded(2026);
    let draws = 0;
    let came = 0;
    for (let win = 0; win < 4000; win += 1) {
      const before = draws;
      const dice = catDice(() => {
        draws += 1;
        return random();
      });
      expect(draws - before).toBe(2);
      if (dice) came += 1;
    }
    expect(SHEET_CAT_CHANCE).toBe(0.25);
    expect(came / 4000).toBeGreaterThan(0.22);
    expect(came / 4000).toBeLessThan(0.28);
  });

  it('never comes when the random source is held still, as a test holds it to pin a variant', () => {
    for (let step = 0; step <= 1000; step += 1) expect(catDice(() => step / 1001)).toBeNull();
    // What tests/helpers.ts pinWin holds Math.random at, for every variant of every win.
    for (const variants of Object.values(WIN_VARIANTS)) {
      for (let index = 0; index < variants.length; index += 1) {
        expect(catDice(() => (index + 0.5) / variants.length)).toBeNull();
      }
    }
  });

  it('comes or stays away when it is pinned, whatever the dice say', () => {
    expect(catDice(() => 0.5, {})).not.toBeNull();
    expect(catDice(() => 0.5, { comes: true })).not.toBeNull();
    expect(catDice(() => 0.5, { temper: 'wild' })).not.toBeNull();
    for (let seed = 1; seed <= 200; seed += 1) {
      expect(catDice(seeded(seed), { comes: false })).toBeNull();
      expect(catDice(seeded(seed), { comes: true })).not.toBeNull();
    }
  });

  it('brings its own dice: the same cat from the same numbers', () => {
    const roll = (first: number, second: number) => {
      const numbers = [first, second];
      const dice = catDice(() => numbers.shift() ?? 0);
      return dice ? [dice(), dice(), dice()] : null;
    };
    expect(roll(0.4, 0.1)).not.toBeNull();
    expect(roll(0.4, 0.1)).toEqual(roll(0.4, 0.2));
    expect(roll(0.4, 0.1)).not.toEqual(roll(0.41, 0.1));
    expect(roll(0.4, 0.25)).toBeNull();
    expect(roll(0.1, 0.1)).toBeNull();
    for (const value of roll(0.4, 0.1)!) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('the curves the browser draws with', () => {
  it('are the same curves here', () => {
    const line = cubicBezier(0, 0, 1, 1);
    const ease = cubicBezier(0.42, 0, 0.58, 1);
    const rise = cubicBezier(0.3, 0, 0.62, 1);
    for (let step = 0; step <= 20; step += 1) {
      const progress = step / 20;
      expect(line(progress)).toBeCloseTo(progress, 5);
      expect(ease(progress)).toBeCloseTo(easeInOut(progress), 5);
      // Ease in and out is the same from either end.
      expect(ease(progress) + ease(1 - progress)).toBeCloseTo(1, 5);
      if (step > 0) expect(rise(progress)).toBeGreaterThan(rise((step - 1) / 20));
    }
    expect(rise(0)).toBeCloseTo(0, 5);
    expect(rise(1)).toBeCloseTo(1, 5);
    // Slow away from the ground, as a balloon is.
    expect(rise(0.2)).toBeLessThan(0.2);
    expect(rise(-1)).toBeCloseTo(0, 5);
    expect(rise(2)).toBeCloseTo(1, 5);
  });
});

describe('the cat among the rising balloons', () => {
  interface Run {
    room: CatRoom;
    balloons: RisingBalloon[];
    plan: NonNullable<ReturnType<typeof planBalloonCat>>;
  }
  function runs(pin?: Parameters<typeof planBalloonCat>[3]): { all: Run[]; tried: number } {
    const all: Run[] = [];
    let tried = 0;
    for (const room of Object.values(ROOMS)) {
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        const random = seeded(seed * 7919);
        const balloons = balloonsOf(room.view, random, seed % 3 === 0);
        const plan = planBalloonCat(balloons, room, random, pin);
        tried += 1;
        if (plan) all.push({ room, balloons, plan });
      }
    }
    return { all, tried };
  }

  it('knows where a balloon is as it rises', () => {
    const view = { width: 400, height: 800 };
    const balloon: RisingBalloon = { left: 100, size: 40, delay: 300, duration: 2000, rise: 880, drift: -30 };
    // Just under the view before it starts; risen and drifted all the way at the end.
    expect(balloonAt(balloon, view, 0)).toEqual(balloonAt(balloon, view, 300));
    expect(balloonAt(balloon, view, 300).x).toBeCloseTo(120, 6);
    expect(balloonAt(balloon, view, 300).y).toBeCloseTo(800 + 40 * 0.516, 6);
    expect(balloonAt(balloon, view, 2300).x).toBeCloseTo(90, 3);
    expect(balloonAt(balloon, view, 2300).y).toBeCloseTo(800 - 880 + 40 * 0.516, 3);
    // Always upwards.
    for (let time = 350; time <= 2300; time += 50) {
      expect(balloonAt(balloon, view, time).y).toBeLessThan(balloonAt(balloon, view, time - 50).y);
    }
  });

  it('comes to most bunches, pats what goes by, and is gone again in time', () => {
    const { all, tried } = runs();
    expect(all.length / tried).toBeGreaterThan(0.6);
    const tempers = new Set<string>();
    for (const { plan, room, balloons } of all) {
      keepsToTheSheet(plan, room);
      tempers.add(plan.temper);
      expect(plan.pats.length + (plan.popped ? 1 : 0)).toBeGreaterThan(0);
      expect(plan.pats.length).toBeLessThanOrEqual(3);
      expect(plan.bats.length).toBe(plan.pats.length + (plan.popped ? 1 : 0));
      // No balloon twice.
      const touched = [...plan.pats.map((pat) => pat.balloon), ...(plan.popped ? [plan.popped.balloon] : [])];
      expect(new Set(touched).size).toBe(touched.length);
      // The visit outlasts the bunch a little, and no more.
      const last = Math.max(...balloons.map((balloon) => balloon.delay + balloon.duration));
      expect(plan.duration).toBeGreaterThanOrEqual(5200);
      expect(plan.duration).toBeLessThanOrEqual(7000);
      expect(plan.duration).toBeLessThanOrEqual(Math.max(5200, last + 1400) + 1e-6);
    }
    expect(tempers.size).toBe(3);
  });

  it('has its paw on the balloon at each pat, while the balloon is plain to see', () => {
    for (const { plan, room, balloons } of runs().all) {
      const hits = [...plan.pats.map((pat) => ({ ...pat, pop: false })), ...(plan.popped ? [{ ...plan.popped, push: 0, pop: true }] : [])];
      for (const hit of hits) {
        const balloon = balloons[hit.balloon]!;
        expect(hit.at).toBeGreaterThanOrEqual(balloon.delay + balloon.duration * 0.1);
        expect(hit.at).toBeLessThanOrEqual(balloon.delay + balloon.duration * 0.8 + 1);
        const skin = balloonAt(balloon, room.view, hit.at);
        const cat = catAt(plan, hit.at);
        expect(cat.pose).toBe('side');
        const reach = pawReach(plan.size, balloon.size / 2, APEX_TILT, LEAP_SQUASH);
        expect((skin.x - cat.x) * cat.facing).toBeCloseTo(reach.ahead, 2);
        expect(cat.y - skin.y).toBeCloseTo(reach.up, 2);
        // In the air for it, and no higher than a cat can leap.
        expect(room.floor - cat.y).toBeGreaterThan(0);
        expect(room.floor - cat.y).toBeLessThanOrEqual(plan.size * 2 + 1e-6);
        if (hit.pop) continue;
        // Knocked the way the cat faces, and it squeaks.
        expect(Math.sign(hit.push)).toBe(cat.facing);
        expect(Math.abs(hit.push)).toBeLessThan(balloon.size);
        expect(plan.sounds).toContainEqual({ at: hit.at, sound: 'squeak' });
      }
    }
  });

  it('pops one now and then, and bolts with its fur on end; a gentle cat never does', () => {
    const { all } = runs();
    let pops = 0;
    for (const { plan, room, balloons } of all) {
      const popped = plan.popped;
      expect(plan.mood).toBe(popped ? 'startled' : 'pleased');
      if (!popped) continue;
      pops += 1;
      expect(plan.temper).not.toBe('gentle');
      expect(popped.where).toEqual(balloonAt(balloons[popped.balloon]!, room.view, popped.at));
      expect(plan.sounds).toContainEqual({ at: popped.at, sound: 'pop' });
      expect(plan.voices.some((cue) => cue.voice === 'cat' && cue.at === popped.at)).toBe(true);
      // Nothing more after the bang: it was the last thing it touched, and it is fur on end at once.
      for (const pat of plan.pats) expect(pat.at).toBeLessThan(popped.at);
      expect(catAt(plan, popped.at + 40).pose).toBe('startled');
      // Away from where the balloon was.
      const landed = plan.path.find((point) => point.at > popped.at && point.pose === 'side')!;
      const gone = plan.path[plan.path.length - 1]!;
      expect(Math.sign(gone.x - landed.x)).toBe(landed.x >= popped.where.x ? 1 : -1);
      // A few scraps of rubber, fallen and faded before the visit is over.
      expect(popped.scraps.length).toBeGreaterThanOrEqual(6);
      expect(popped.scraps.length).toBeLessThanOrEqual(8);
      for (const scrap of popped.scraps) {
        expect(scrap.size).toBeGreaterThanOrEqual(6);
        expect(scrap.size).toBeLessThanOrEqual(22);
        expect(popped.at + scrap.ms).toBeLessThan(plan.duration);
      }
    }
    expect(pops).toBeGreaterThan(all.length * 0.15);
    expect(pops).toBeLessThan(all.length * 0.6);
  });

  it('can be told to pop one, or to pop none', () => {
    const rough = runs({ temper: 'wild', breaks: true });
    expect(rough.all.length).toBeGreaterThan(rough.tried * 0.6);
    for (const { plan } of rough.all) {
      expect(plan.temper).toBe('wild');
      expect(plan.popped).not.toBeNull();
      expect(plan.pats).toEqual([]);
    }
    const kind = runs({ breaks: false });
    for (const { plan } of kind.all) expect(plan.popped).toBeNull();
    const coat = runs({ coat: 4 });
    for (const { plan } of coat.all) expect(plan.paint).toBe(4);
  });

  it('is the same visit again from the same random numbers', () => {
    const room = ROOMS.desktop!;
    const plan = (seed: number) => {
      const random = seeded(seed);
      return planBalloonCat(balloonsOf(room.view, random), room, random);
    };
    expect(plan(77)).toEqual(plan(77));
    expect(plan(77)).not.toEqual(plan(78));
  });

  it('stays away when there is no room for it, or no balloon within reach', () => {
    const view = ROOMS.desktop!.view;
    const balloons = balloonsOf(view, seeded(4));
    expect(planBalloonCat(balloonsOf(NO_ROOM.view, seeded(4)), NO_ROOM, seeded(4))).toBeNull();
    expect(planBalloonCat([], ROOMS.desktop!, seeded(4))).toBeNull();
    // Every balloon rising beyond the end of the sheet.
    const wide = balloons.map((balloon) => ({ ...balloon, left: 1100 + balloon.left * 0.1 }));
    expect(planBalloonCat(wide, ROOMS.desktop!, seeded(4))).toBeNull();
    // Every balloon gone before the cat is up.
    const early = balloons.map((balloon) => ({ ...balloon, delay: 0, duration: 600 }));
    expect(planBalloonCat(early, ROOMS.desktop!, seeded(4))).toBeNull();
  });

  it('sets a patted balloon wobbling, and the wobble dies away', () => {
    expect(wobbleAt(30, 0)).toBe(0);
    expect(wobbleAt(30, -5)).toBe(0);
    expect(wobbleAt(30, WOBBLE_MS)).toBe(0);
    expect(wobbleAt(30, WOBBLE_MS + 500)).toBe(0);
    // Out the way it was hit first, then back through.
    expect(wobbleAt(30, 200)).toBeGreaterThan(5);
    expect(wobbleAt(-30, 200)).toBeLessThan(-5);
    expect(wobbleAt(30, 900)).toBeLessThan(0);
    let widest = 0;
    for (let since = 0; since <= WOBBLE_MS; since += 10) {
      expect(Math.abs(wobbleAt(30, since))).toBeLessThan(30);
      if (since > 700) expect(Math.abs(wobbleAt(30, since))).toBeLessThan(widest);
      widest = Math.max(widest, Math.abs(wobbleAt(30, since)));
    }
  });
});

describe('the cat at the fireworks', () => {
  interface Run {
    room: CatRoom;
    bursts: FireworkBurst[];
    plan: NonNullable<ReturnType<typeof planFireworkCat>>;
  }
  function runs(pin?: Parameters<typeof planFireworkCat>[3]): { all: Run[]; tried: number } {
    const all: Run[] = [];
    let tried = 0;
    for (const room of Object.values(ROOMS)) {
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        const random = seeded(seed * 7919);
        const bursts = burstsOf(room.view, random, seed % 3 === 0);
        const plan = planFireworkCat(bursts, room, random, pin);
        tried += 1;
        if (plan) all.push({ room, bursts, plan });
      }
    }
    return { all, tried };
  }

  it('is on the sheet for every show, and off it again in time', () => {
    const { all, tried } = runs();
    expect(all.length).toBe(tried);
    const tempers = new Set<string>();
    for (const { plan, room, bursts } of all) {
      expect(plan.duration).toBe(FIREWORK_CAT_MS);
      keepsToTheSheet(plan, room);
      tempers.add(plan.temper);
      // It hears the bangs it is there for, in order, and never the same one twice.
      expect(plan.bangs.length).toBeGreaterThan(0);
      const times = bursts.map((burst) => burst.at);
      for (const [index, bang] of plan.bangs.entries()) {
        expect(times).toContain(bang);
        if (index > 0) expect(bang - plan.bangs[index - 1]!).toBeGreaterThanOrEqual(150);
      }
      // A cat that sits it out is there until the last rocket has gone up.
      if (plan.boltAt === null) expect(Math.max(...times)).toBeLessThan(plan.exitAt);
      expect(plan.bats).toEqual([]);
    }
    expect(tempers.size).toBe(3);
  });

  it('sits and watches, and lays its ears flat at every bang', () => {
    for (const { plan, room } of runs().all) {
      const first = plan.bangs[0]!;
      const sat = plan.path.find((point) => point.pose === 'watch')!;
      expect(sat.at).toBeLessThan(first);
      expect(catAt(plan, first - 20).pose).toBe('watch');
      const heard = plan.boltAt === null ? plan.bangs : plan.bangs.filter((bang) => bang < plan.boltAt!);
      for (const bang of heard) {
        const cat = catAt(plan, bang + 40);
        expect(cat.pose).toBe('flat');
        // A flinch, on the spot.
        expect(cat.squash).toBeLessThan(0.95);
        expect(cat.y).toBeCloseTo(room.floor, 6);
        expect(cat.x).toBeCloseTo(sat.x, 6);
        expect(plan.flinches.some((flinch) => flinch.from <= bang && bang < flinch.to)).toBe(true);
      }
      // Ears flat from the bang, and for a while after the last of a run of them; up again between whiles.
      let before = sat.at;
      for (const flinch of plan.flinches) {
        expect(flinch.from).toBeGreaterThan(before);
        expect(flinch.to).toBeGreaterThan(flinch.from);
        expect(plan.bangs).toContain(flinch.from);
        expect(catAt(plan, flinch.from - 10).pose).toBe('watch');
        expect(catAt(plan, (flinch.from + flinch.to) / 2).pose).toBe('flat');
        if (flinch.to !== plan.boltAt) {
          expect(flinch.to - FLAT_MS).toBeGreaterThanOrEqual(flinch.from - 1e-6);
          expect(plan.bangs.some((bang) => Math.abs(bang + FLAT_MS - flinch.to) < 1e-6)).toBe(true);
          expect(catAt(plan, flinch.to + 10).pose).toBe('watch');
        }
        before = flinch.to;
      }
    }
  });

  it('sits it out and purrs, or has had enough and bolts; a gentle cat always sits it out', () => {
    const { all } = runs();
    let bolts = 0;
    for (const { plan, bursts } of all) {
      expect(plan.mood).toBe(plan.boltAt === null ? 'pleased' : 'startled');
      if (plan.boltAt === null) {
        // Not until the show is over.
        const purr = plan.voices.find((cue) => cue.voice === 'purr')!;
        expect(purr.at).toBeGreaterThan(plan.bangs[plan.bangs.length - 1]! + FLAT_MS);
        continue;
      }
      bolts += 1;
      const boltAt = plan.boltAt;
      expect(plan.temper).not.toBe('gentle');
      expect(plan.bangs[plan.bangs.length - 1]).toBe(boltAt);
      // The second bang it hears, or the third; the only one when there is only one.
      expect(plan.bangs.length).toBeLessThanOrEqual(3);
      if (plan.bangs.length === 1) expect(bursts.filter((burst) => burst.at > boltAt + 150)).toEqual([]);
      expect(plan.voices.some((cue) => cue.voice === 'cat' && cue.at === boltAt + 30)).toBe(true);
      expect(catAt(plan, boltAt + 100).pose).toBe('startled');
      // Away from the bang.
      const where = bursts.find((burst) => burst.at === boltAt)!.x;
      const sat = plan.path.find((point) => point.pose === 'watch')!;
      const gone = plan.path[plan.path.length - 1]!;
      expect(Math.sign(gone.x - sat.x)).toBe(sat.x >= where ? 1 : -1);
    }
    expect(bolts).toBeGreaterThan(all.length * 0.2);
    expect(bolts).toBeLessThan(all.length * 0.6);
  });

  it('can be told to bolt, or to stay', () => {
    for (const { plan } of runs({ breaks: true }).all) expect(plan.boltAt).not.toBeNull();
    for (const { plan } of runs({ breaks: false }).all) expect(plan.boltAt).toBeNull();
    for (const { plan } of runs({ temper: 'gentle', breaks: true }).all) expect(plan.boltAt).toBeNull();
  });

  it('is the same visit again from the same random numbers', () => {
    const room = ROOMS.phone!;
    const plan = (seed: number) => {
      const random = seeded(seed);
      return planFireworkCat(burstsOf(room.view, random), room, random);
    };
    expect(plan(77)).toEqual(plan(77));
    expect(plan(77)).not.toEqual(plan(78));
  });

  it('stays away when there is no room for it, or the show is over before it could sit down', () => {
    expect(planFireworkCat(burstsOf(NO_ROOM.view, seeded(4)), NO_ROOM, seeded(4))).toBeNull();
    expect(planFireworkCat([], ROOMS.phone!, seeded(4))).toBeNull();
    expect(planFireworkCat([{ at: 300, x: 100 }], ROOMS.phone!, seeded(4))).toBeNull();
    // Nor for a bang so late that it could not get away after it.
    expect(planFireworkCat([{ at: FIREWORK_CAT_MS - 500, x: 100 }], ROOMS.phone!, seeded(4))).toBeNull();
  });
});

describe('the cat among the confetti', () => {
  interface Run {
    room: CatRoom;
    pieces: FallingPiece[];
    plan: NonNullable<ReturnType<typeof planConfettiCat>>;
  }
  function runs(pin?: Parameters<typeof planConfettiCat>[3]): { all: Run[]; tried: number } {
    const all: Run[] = [];
    let tried = 0;
    for (const room of Object.values(ROOMS)) {
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        const random = seeded(seed * 7919);
        const pieces = confettiOf(room.view, random, seed % 2 === 0);
        const plan = planConfettiCat(pieces, room, random, pin);
        tried += 1;
        if (plan) all.push({ room, pieces, plan });
      }
    }
    return { all, tried };
  }

  it('knows where a piece of paper is as it falls', () => {
    const piece: FallingPiece = {
      left: 200,
      top: -30,
      width: 10,
      height: 16,
      delay: 500,
      duration: 5000,
      fall: 870,
      drift: 60,
      sway: 20,
      swayMs: 2000,
      streamer: false,
    };
    // Before it starts it waits above the view, at one end of its sway.
    expect(confettiShift(piece, 0).x).toBe(0);
    expect(confettiShift(piece, 0).y).toBe(0);
    expect(confettiShift(piece, 0).sway).toBeCloseTo(-20, 6);
    expect(confettiAt(piece, 500).x).toBeCloseTo(200 + 5 - 20, 6);
    expect(confettiAt(piece, 500).y).toBeCloseTo(-30 + 8, 6);
    // Half way down: half the fall and half the drift; a sway and a quarter gone, so in the middle of its sway.
    const half = confettiShift(piece, 3000);
    expect(half.x).toBeCloseTo(30, 6);
    expect(half.y).toBeCloseTo(435, 6);
    expect(confettiShift(piece, 1500).sway).toBeCloseTo(0, 3);
    expect(confettiShift(piece, 2500).sway).toBeCloseTo(20, 3);
    expect(confettiShift(piece, 3500).sway).toBeCloseTo(0, 3);
    expect(confettiShift(piece, 4500).sway).toBeCloseTo(-20, 3);
    // At the end it has fallen and drifted all the way.
    expect(confettiShift(piece, 5500).y).toBeCloseTo(870, 6);
    expect(confettiShift(piece, 9000).x).toBeCloseTo(60, 6);
    for (let time = 0; time <= 6000; time += 100) {
      expect(Math.abs(confettiShift(piece, time).sway)).toBeLessThanOrEqual(20 + 1e-9);
    }
    // The cat goes for the lower end of a streamer.
    const streamer = { ...piece, top: -160, width: 22, height: 100, streamer: true };
    expect(confettiAt(streamer, 500).x).toBeCloseTo(200 + 11 - 20, 6);
    expect(confettiAt(streamer, 500).y).toBeCloseTo(-160 + 85, 6);
  });

  it('comes to every fall of paper, swats pieces out of the air, and is gone again in time', () => {
    const { all, tried } = runs();
    expect(all.length).toBe(tried);
    const tempers = new Set<string>();
    const counts = new Set<number>();
    for (const { plan, room } of all) {
      expect(plan.duration).toBe(CONFETTI_CAT_MS);
      keepsToTheSheet(plan, room);
      expect(plan.mood).toBe('pleased');
      tempers.add(plan.temper);
      counts.add(plan.swats.length);
      expect(plan.swats.length).toBeGreaterThan(0);
      expect(plan.swats.length).toBeLessThanOrEqual(plan.temper === 'gentle' ? 2 : 3);
      expect(plan.bats).toEqual(plan.swats.map((swat) => swat.at));
      // No piece twice.
      expect(new Set(plan.swats.map((swat) => swat.piece)).size).toBe(plan.swats.length);
      // A wild cat smacks; the others pat without a sound.
      const smacks = plan.voices.filter((cue) => cue.voice === 'smack').map((cue) => cue.at);
      expect(smacks).toEqual(plan.temper === 'wild' ? plan.swats.map((swat) => swat.at) : []);
    }
    expect(tempers.size).toBe(3);
    expect(counts.size).toBeGreaterThan(1);
  });

  it('has its paw on the paper at each swat, and sends it flying the way it faces', () => {
    for (const { plan, room, pieces } of runs().all) {
      for (const swat of plan.swats) {
        const piece = pieces[swat.piece]!;
        // While it is plain to see: neither fading in nor fading out.
        expect(swat.at).toBeGreaterThanOrEqual(piece.delay + piece.duration * 0.06);
        expect(swat.at).toBeLessThanOrEqual(piece.delay + piece.duration * 0.82 + 1);
        const paper = confettiAt(piece, swat.at);
        const cat = catAt(plan, swat.at);
        expect(cat.pose).toBe('side');
        const reach = pawReach(plan.size, piece.streamer ? 10 : Math.max(piece.width, piece.height) / 2, APEX_TILT, LEAP_SQUASH);
        expect((paper.x - cat.x) * cat.facing).toBeCloseTo(reach.ahead, 2);
        expect(cat.y - paper.y).toBeCloseTo(reach.up, 2);
        expect(room.floor - cat.y).toBeGreaterThan(0);
        expect(room.floor - cat.y).toBeLessThanOrEqual(plan.size * 1.6 + 1e-6);
        // It flies on from where it had got to.
        const shift = confettiShift(piece, swat.at);
        expect(swat.from).toEqual({ x: shift.x, y: shift.y });
        expect(Math.sign(swat.fly.x)).toBe(cat.facing);
        expect(Math.sign(swat.spin)).toBe(cat.facing);
        expect(Math.abs(swat.fly.x)).toBeGreaterThan(plan.size * 0.5);
        expect(swat.fly.y).toBeGreaterThan(0);
        expect(swat.ms).toBeGreaterThanOrEqual(520);
        expect(swat.at + swat.ms).toBeLessThan(plan.duration);
      }
    }
  });

  it('is the same visit again from the same random numbers', () => {
    const room = ROOMS.tablet!;
    const plan = (seed: number) => {
      const random = seeded(seed);
      return planConfettiCat(confettiOf(room.view, random), room, random);
    };
    expect(plan(77)).toEqual(plan(77));
    expect(plan(77)).not.toEqual(plan(78));
    for (const { plan: pinned } of runs({ temper: 'gentle', coat: 2 }).all) {
      expect(pinned.temper).toBe('gentle');
      expect(pinned.paint).toBe(2);
    }
  });

  it('stays away when there is no room for it, or no paper within reach', () => {
    const view = ROOMS.desktop!.view;
    const pieces = confettiOf(view, seeded(4));
    expect(planConfettiCat(confettiOf(NO_ROOM.view, seeded(4)), NO_ROOM, seeded(4))).toBeNull();
    expect(planConfettiCat([], ROOMS.desktop!, seeded(4))).toBeNull();
    // Every piece falling beyond the end of the sheet.
    const wide = pieces.map((piece) => ({ ...piece, left: 1150 + piece.left * 0.05, drift: 0 }));
    expect(planConfettiCat(wide, ROOMS.desktop!, seeded(4))).toBeNull();
  });
});
