import { afterEach, describe, expect, it, vi } from 'vitest';
import { CAT_FACES } from '../src/ui/pets';
import {
  APEX_TILT,
  BREAK_CHANCE,
  CAT_TEMPERS,
  LEAP_SQUASH,
  SHEET_CAT_CHANCE,
  catAct,
  catComes,
  catGround,
  catPinOf,
  catRoom,
  catWalk,
  pawReach,
  pickCat,
  readCatPin,
  type CatMark,
  type CatPoint,
  type CatRoom,
  type CatWalk,
} from '../src/ui/sheet-cat';

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

const ROOMS: Record<string, CatRoom> = {
  phone: catRoom({ width: 400, height: 800 }, { top: 528, left: 8, right: 392 }),
  desktop: catRoom({ width: 1280, height: 800 }, { top: 500, left: 250, right: 1030 }),
  tablet: catRoom({ width: 820, height: 1180 }, { top: 880, left: 25, right: 795 }),
  preview: catRoom({ width: 400, height: 800 }, null),
};

/** A cat of this seed, standing in a room. */
function walkIn(room: CatRoom, seed: number, pin?: Parameters<typeof pickCat>[1]): CatWalk {
  const ground = catGround(room);
  if (!ground) throw new Error('no room for a cat');
  return catWalk(room, ground, pickCat(seeded(seed), pin));
}

/** The cat's place at a moment: between the two points of its path on either side of it, as the animation runs. */
function catAt(path: readonly CatPoint[], time: number): CatPoint {
  const next = Math.max(1, path.findIndex((point) => point.at > time));
  const from = path[next - 1]!;
  const to = path[next]!;
  const along = to.at > from.at ? (time - from.at) / (to.at - from.at) : 0;
  return { ...from, x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
}

function inOrder(path: readonly CatPoint[]): void {
  for (let index = 1; index < path.length; index += 1) {
    expect(path[index]!.at).toBeGreaterThanOrEqual(path[index - 1]!.at);
  }
}

describe('who the sheet cat is', () => {
  it('comes to one win in four', () => {
    expect(SHEET_CAT_CHANCE).toBe(0.25);
  });

  it('is rolled from five numbers, whatever is pinned', () => {
    for (const pin of [undefined, null, { temper: 'wild' as const, coat: 3, breaks: true }]) {
      let draws = 0;
      const random = seeded(11);
      pickCat(() => {
        draws += 1;
        return random();
      }, pin);
      expect(draws).toBe(5);
    }
  });

  it('has one of seven coats and three tempers, a door and a pace of its own', () => {
    const tempers = new Set<string>();
    const coats = new Set<number>();
    const doors = new Set<number>();
    for (let seed = 1; seed <= 400; seed += 1) {
      const cat = pickCat(seeded(seed * 7919));
      expect(CAT_TEMPERS).toContain(cat.temper);
      expect(Number.isInteger(cat.paint)).toBe(true);
      expect(cat.paint).toBeGreaterThanOrEqual(0);
      expect(cat.paint).toBeLessThan(CAT_FACES.length);
      expect(cat.pep).toBeGreaterThanOrEqual(0.9);
      expect(cat.pep).toBeLessThanOrEqual(1.15);
      // The gentle one breaks nothing.
      if (cat.temper === 'gentle') expect(cat.rough).toBe(false);
      tempers.add(cat.temper);
      coats.add(cat.paint);
      doors.add(cat.door);
    }
    expect([...tempers].sort()).toEqual([...CAT_TEMPERS].sort());
    expect(coats.size).toBe(CAT_FACES.length);
    expect([...doors].sort()).toEqual([-1, 1]);
    expect(pickCat(seeded(5))).toEqual(pickCat(seeded(5)));
  });

  it('is rough about as often as its temper says', () => {
    const rough: Record<string, number> = { gentle: 0, playful: 0, wild: 0 };
    const seen: Record<string, number> = { gentle: 0, playful: 0, wild: 0 };
    for (let seed = 1; seed <= 3000; seed += 1) {
      const cat = pickCat(seeded(seed * 104729));
      seen[cat.temper]! += 1;
      if (cat.rough) rough[cat.temper]! += 1;
    }
    for (const temper of CAT_TEMPERS) {
      expect(seen[temper]).toBeGreaterThan(700);
      expect(Math.abs(rough[temper]! / seen[temper]! - BREAK_CHANCE[temper])).toBeLessThan(0.06);
    }
  });

  it('can be fixed by hand: its temper, its coat, and whether it breaks things', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const rolled = pickCat(seeded(seed));
      const pinned = pickCat(seeded(seed), { temper: 'wild', coat: 5, breaks: true });
      expect(pinned).toEqual({ ...rolled, temper: 'wild', paint: 5, rough: true });
      expect(pickCat(seeded(seed), { breaks: false }).rough).toBe(false);
      // Asked only to break something: never a gentle cat, which cannot.
      const breaker = pickCat(seeded(seed), { breaks: true });
      expect(breaker.temper).toBe(rolled.temper === 'gentle' ? 'playful' : rolled.temper);
      expect(breaker.rough).toBe(true);
      // A gentle cat stays gentle, whatever it is asked.
      expect(pickCat(seeded(seed), { temper: 'gentle', breaks: true }).rough).toBe(false);
      // A coat out of range wraps round; one that is no number is rolled.
      expect(pickCat(seeded(seed), { coat: CAT_FACES.length + 1 }).paint).toBe(1);
      expect(pickCat(seeded(seed), { coat: -1 }).paint).toBe(CAT_FACES.length - 1);
      expect(pickCat(seeded(seed), { coat: Number.NaN }).paint).toBe(rolled.paint);
    }
  });
});

describe('the cat pinned on the page (window.mowzerCat)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is no pin at all when nothing is there', () => {
    expect(catPinOf(undefined)).toBeNull();
    expect(catPinOf(null)).toBeNull();
    expect(catPinOf(Number.NaN)).toBeNull();
    expect(catPinOf('wild')).toBeNull();
    expect(catPinOf(() => true)).toBeNull();
  });

  it('keeps the cat away with false or 0, and brings it with true or a number above 0', () => {
    expect(catPinOf(false)).toEqual({ comes: false });
    expect(catPinOf(0)).toEqual({ comes: false });
    expect(catPinOf(-1)).toEqual({ comes: false });
    expect(catPinOf(true)).toEqual({});
    expect(catPinOf(1)).toEqual({});
    expect(catPinOf(0.25)).toEqual({});
  });

  it('takes a temper, a coat, a break and a parade from an object', () => {
    expect(catPinOf({})).toEqual({});
    expect(catPinOf({ temper: 'wild', coat: 3, breaks: true })).toEqual({ temper: 'wild', coat: 3, breaks: true });
    expect(catPinOf({ comes: false, temper: 'gentle' })).toEqual({ comes: false, temper: 'gentle' });
    expect(catPinOf({ breaks: false })).toEqual({ breaks: false });
    expect(catPinOf({ parade: true })).toEqual({ parade: true });
    for (const temper of CAT_TEMPERS) expect(catPinOf({ temper })).toEqual({ temper });
  });

  it('leaves out what makes no sense, so that it is rolled as usual', () => {
    expect(
      catPinOf({ comes: 'yes', temper: 'grumpy', coat: 'ginger', breaks: 1, parade: 'please', tail: 'long' }),
    ).toEqual({});
    expect(catPinOf({ coat: Number.NaN })).toEqual({});
    expect(catPinOf({ coat: Number.POSITIVE_INFINITY })).toEqual({});
    expect(catPinOf({ parade: false })).toEqual({});
    expect(catPinOf([])).toEqual({});
  });

  it('gives a cat that pickCat can always draw, whatever coat is asked for', () => {
    for (const coat of [-9, -1, 0, 3, 6, 7, 2.6, 1000]) {
      const pin = catPinOf({ coat });
      for (let seed = 1; seed <= 20; seed += 1) {
        const cat = pickCat(seeded(seed), pin);
        expect(Number.isInteger(cat.paint)).toBe(true);
        expect(cat.paint).toBeGreaterThanOrEqual(0);
        expect(cat.paint).toBeLessThan(CAT_FACES.length);
      }
    }
  });

  it('settles whether the cat comes, whatever the dice rolled', () => {
    for (const rolled of [true, false]) {
      // No pin: as rolled.
      expect(catComes(rolled)).toBe(rolled);
      expect(catComes(rolled, null)).toBe(rolled);
      expect(catComes(rolled, catPinOf(undefined))).toBe(rolled);
      // Pinned: it comes, unless the pin keeps it away.
      expect(catComes(rolled, catPinOf(true))).toBe(true);
      expect(catComes(rolled, catPinOf({ temper: 'gentle' }))).toBe(true);
      expect(catComes(rolled, catPinOf({ comes: true }))).toBe(true);
      expect(catComes(rolled, catPinOf(false))).toBe(false);
      expect(catComes(rolled, catPinOf(0))).toBe(false);
      expect(catComes(rolled, catPinOf({ comes: false, parade: true }))).toBe(false);
    }
  });

  it('is read from the window, and is nothing where there is no window', () => {
    expect(typeof window).toBe('undefined');
    expect(readCatPin()).toBeNull();
    vi.stubGlobal('window', {});
    expect(readCatPin()).toBeNull();
    vi.stubGlobal('window', { mowzerCat: false });
    expect(readCatPin()).toEqual({ comes: false });
    vi.stubGlobal('window', { mowzerCat: 1 });
    expect(readCatPin()).toEqual({});
    vi.stubGlobal('window', { mowzerCat: { temper: 'playful', breaks: true, parade: true } });
    expect(readCatPin()).toEqual({ temper: 'playful', breaks: true, parade: true });
  });
});

describe('where the sheet cat stands', () => {
  it('is sized to the screen, and kept on the sheet', () => {
    const sizes: number[] = [];
    for (const room of Object.values(ROOMS)) {
      const ground = catGround(room)!;
      expect(ground).not.toBeNull();
      expect(ground.size).toBeGreaterThanOrEqual(56);
      expect(ground.size).toBeLessThanOrEqual(170);
      expect(ground.size).toBeLessThanOrEqual(room.floor * 0.3 + 1e-6);
      expect(ground.tall).toBeCloseTo(ground.size * 0.6, 6);
      expect(ground.lo - ground.size / 2).toBeGreaterThanOrEqual(room.left - 1e-6);
      expect(ground.hi + ground.size / 2).toBeLessThanOrEqual(room.right + 1e-6);
      sizes.push(Math.round(ground.size));
    }
    // Bigger on a desktop than on a phone.
    expect(catGround(ROOMS.desktop!)!.size).toBeGreaterThan(catGround(ROOMS.phone!)!.size);
    expect(new Set(sizes).size).toBeGreaterThan(1);
  });

  it('has no place where there is no room', () => {
    // A phone on its side: the sheet takes most of the height.
    expect(catGround(catRoom({ width: 800, height: 360 }, { top: 150, left: 10, right: 790 }))).toBeNull();
    // A sheet folded down to a narrow tab.
    expect(catGround(catRoom({ width: 400, height: 800 }, { top: 700, left: 150, right: 250 }))).toBeNull();
  });

  it('holds its raised paw ahead of it and above the ground', () => {
    for (const size of [60, 104, 170]) {
      for (const radius of [8, 20, 40]) {
        const reach = pawReach(size, radius, APEX_TILT, LEAP_SQUASH);
        expect(reach.ahead).toBeGreaterThan(radius);
        expect(reach.up).toBeGreaterThan(0);
        expect(Math.hypot(reach.ahead, reach.up)).toBeLessThan(size * 0.5 + radius * 1.3);
      }
    }
  });
});

describe('how the sheet cat moves', () => {
  it('comes in from out of sight and leaves out of sight', () => {
    for (const room of Object.values(ROOMS)) {
      for (let seed = 1; seed <= 60; seed += 1) {
        const walk = walkIn(room, seed * 31);
        const size = walk.ground.size;
        const enterAt = walk.enter(600);
        expect(enterAt).toBe(600);
        // On the sheet, just inside the end it came over.
        expect(walk.here).toBeGreaterThanOrEqual(walk.ground.lo - 1e-6);
        expect(walk.here).toBeLessThanOrEqual(walk.ground.hi + 1e-6);
        expect(walk.path[walk.path.length - 1]!.y).toBeCloseTo(room.floor, 6);
        const landed = walk.now;
        expect(landed - enterAt).toBeGreaterThan(400);
        walk.leave(walk.settle(4000), 4000);
        const act = catAct(walk, enterAt, 'pleased');
        expect(act.path[0]!.at).toBe(enterAt);
        expect(act.exitAt).toBe(walk.now);
        expect(act.exitAt).toBeLessThanOrEqual(4000 + 1e-6);
        expect(act.temper).toBe(walk.who.temper);
        expect(act.paint).toBe(walk.who.paint);
        expect(act.size).toBe(size);
        inOrder(act.path);
        for (const point of [act.path[0]!, act.path[act.path.length - 1]!]) {
          const offSide = point.x + size / 2 <= 0 || point.x - size / 2 >= room.view.width;
          const below = point.y - size * 0.6 >= room.view.height;
          expect(offSide || below).toBe(true);
        }
        // Pleased: it sat down and purred before it went.
        expect(act.path.some((point) => point.pose === 'sit')).toBe(true);
        expect(act.voices.some((cue) => cue.voice === 'purr')).toBe(true);
        for (let index = 1; index < act.sounds.length; index += 1) {
          expect(act.sounds[index]!.at).toBeGreaterThanOrEqual(act.sounds[index - 1]!.at);
        }
      }
    }
  });

  it('hurries off when there is little time, and still jumps rather than blinks', () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const leaving = (spare: number) => {
        const walk = walkIn(ROOMS.desktop!, seed * 53);
        walk.enter(500);
        walk.goTo((walk.ground.lo + walk.ground.hi) / 2);
        const from = walk.now;
        walk.leave(1, from + spare, true);
        inOrder(walk.path);
        const jump = walk.sounds.filter((cue) => cue.sound === 'swish').pop()!;
        return { took: walk.now - from, jump: walk.now - jump.at };
      };
      const easy = leaving(5000);
      const rushed = leaving(350);
      expect(easy.took).toBeLessThan(5000);
      expect(rushed.took).toBeLessThan(easy.took);
      expect(rushed.jump).toBeGreaterThanOrEqual(250 - 1e-6);
    }
  });

  it('finds the soonest thing within reach, and puts a paw on it', () => {
    let found = 0;
    for (const room of Object.values(ROOMS)) {
      for (let seed = 1; seed <= 80; seed += 1) {
        const walk = walkIn(room, seed * 97);
        const { size, lo, hi } = walk.ground;
        walk.enter(500);
        const dice = seeded(seed);
        // Things falling slowly past the sheet, here and there along it.
        const marks: CatMark[] = Array.from({ length: 5 }, () => {
          const x = lo + (hi - lo) * dice();
          const start = 1400 + dice() * 1500;
          return {
            radius: 8 + dice() * 20,
            from: start,
            to: start + 5000,
            at: (time: number) => ({ x, y: room.floor - size * 2.4 + (time - start) * 0.12 }),
          };
        });
        const most = size * 1.6;
        const chance = walk.chance(marks, most);
        if (!chance) continue;
        found += 1;
        const mark = marks[chance.mark]!;
        expect(chance.at).toBeGreaterThanOrEqual(Math.max(mark.from, walk.now));
        expect(chance.at).toBeLessThanOrEqual(mark.to);
        expect(chance.point).toEqual(mark.at(chance.at));
        // No other mark could have been reached sooner.
        for (const [index, other] of marks.entries()) {
          const alone = walk.chance([other], most);
          if (alone) expect(alone.at, `mark ${index}`).toBeGreaterThanOrEqual(chance.at);
        }
        // A mark that is left out is not chosen.
        const second = walk.chance(marks, most, (index) => index === chance.mark);
        if (second) expect(second.mark).not.toBe(chance.mark);

        const at = walk.bat(chance.point, mark.radius, chance.at, chance.way);
        expect(at).toBeCloseTo(chance.at, 6);
        expect(walk.bats).toContain(at);
        inOrder(walk.path);
        const cat = catAt(walk.path, at);
        expect(cat.facing).toBe(chance.way);
        // The mark is in front of its nose, above the sheet, and its raised paw is on the near side of it.
        const reach = pawReach(size, mark.radius, APEX_TILT, LEAP_SQUASH);
        expect((chance.point.x - cat.x) * cat.facing).toBeCloseTo(reach.ahead, 3);
        expect(cat.y - chance.point.y).toBeCloseTo(reach.up, 3);
        // It left the sheet to get there, and no higher than it was allowed.
        expect(room.floor - cat.y).toBeGreaterThanOrEqual(size * 0.1 - 1e-6);
        expect(room.floor - cat.y).toBeLessThanOrEqual(most + 1e-6);
        // And it is back down on the sheet afterwards.
        expect(walk.path[walk.path.length - 1]!.y).toBeCloseTo(room.floor, 6);
        expect(walk.here).toBeGreaterThanOrEqual(lo - 1e-6);
        expect(walk.here).toBeLessThanOrEqual(hi + 1e-6);
      }
    }
    expect(found).toBeGreaterThan(200);
  });

  it('sees no chance in what is out of reach, or gone before it can be there', () => {
    const room = ROOMS.phone!;
    const walk = walkIn(room, 9);
    const { size, lo, hi } = walk.ground;
    walk.enter(500);
    const middle = (lo + hi) / 2;
    const still = (x: number, y: number, from: number, to: number): CatMark => ({ radius: 12, from, to, at: () => ({ x, y }) });
    // Too high, lying on the sheet, beyond the end of the sheet, and over before the cat has landed.
    expect(walk.chance([still(middle, room.floor - size * 4, 0, 9000)], size * 1.6)).toBeNull();
    expect(walk.chance([still(middle, room.floor - 4, 0, 9000)], size * 1.6)).toBeNull();
    expect(walk.chance([still(room.right + size * 2, room.floor - size, 0, 9000)], size * 1.6)).toBeNull();
    expect(walk.chance([still(middle, room.floor - size, 0, walk.now + 100)], size * 1.6)).toBeNull();
    expect(walk.chance([], size * 1.6)).toBeNull();
    expect(walk.chance([still(middle, room.floor - size, 0, 9000)], size * 1.6)).not.toBeNull();
  });

  it('takes a fright on the sheet: fur on end, a jump, and away from what frightened it', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const walk = walkIn(ROOMS.tablet!, seed * 17);
      walk.enter(500);
      const here = walk.here;
      const at = walk.now + 200;
      expect(walk.startle(at, here - 50)).toBe(1);
      expect(walk.voices.some((cue) => cue.voice === 'cat' && cue.at === at)).toBe(true);
      expect(catAt(walk.path, at + 150).pose).toBe('startled');
      expect(catAt(walk.path, at + 150).y).toBeLessThan(ROOMS.tablet!.floor);
      expect(walk.here).toBe(here);
      expect(walk.path[walk.path.length - 1]!.pose).toBe('side');
      inOrder(walk.path);
      const other = walkIn(ROOMS.tablet!, seed * 17);
      other.enter(500);
      expect(other.startle(other.now, other.here + 50)).toBe(-1);
    }
  });

  it('takes a fright in the air: it forgets the rest of its leap and comes down where it is', () => {
    for (const room of Object.values(ROOMS)) {
      for (let seed = 1; seed <= 40; seed += 1) {
        const walk = walkIn(room, seed * 211);
        const { size, lo, hi } = walk.ground;
        walk.enter(500);
        const point = { x: (lo + hi) / 2, y: room.floor - size * 1.3 };
        const top = walk.bat(point, 20, walk.now + 1500, 1);
        const up = catAt(walk.path, top);
        const way = walk.shock(top, point.x);
        inOrder(walk.path);
        // The cat is on the near side of what it leapt at, so it bolts back the way it came.
        expect(way).toBe(-1);
        expect(walk.voices.some((cue) => cue.voice === 'cat' && cue.at === top)).toBe(true);
        // Nothing of the leap is left after the bang but the fall, fur on end, straight down.
        const after = walk.path.filter((path) => path.at > top);
        expect(after.length).toBeGreaterThan(3);
        for (const path of after.slice(0, -1)) {
          expect(path.pose).toBe('startled');
          expect(path.x).toBeCloseTo(up.x, 6);
        }
        expect(after[0]!.y).toBeCloseTo(up.y, 6);
        const last = after[after.length - 1]!;
        expect(last.pose).toBe('side');
        expect(last.y).toBeCloseTo(room.floor, 6);
        expect(last.at).toBe(walk.now);
        expect(walk.here).toBeCloseTo(up.x, 6);
        // Down within half a second or so.
        expect(walk.now - top).toBeGreaterThan(300);
        expect(walk.now - top).toBeLessThan(700);
      }
    }
  });
});
