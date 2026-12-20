import { describe, expect, it } from 'vitest';
import { treeRow } from '../src/ui/reef';
import {
  ROCK,
  SNAP_MS,
  WORM_PAINTS,
  glowFrames,
  planWormRock,
  planWormSpots,
  rockSvg,
  starFlight,
  starfishFrames,
  starfishSvg,
  twinkleFrames,
  wormFrames,
  wormSvg,
  type WormMove,
  type WormPose,
  type WormRockPlan,
} from '../src/ui/worm-rock';

const DURATION = 8000;
const TOSSED = 2050;
const LANDS = 3950;

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** The scene as the win plays it: the starfish leaves a paw to the left of the rock. */
function plan(seed: number): WormRockPlan {
  const star = starFlight({ x: 2, y: 234 }, TOSSED, LANDS);
  return planWormRock(seeded(seed), { star, lands: LANDS, duration: DURATION });
}

/** The pose a worm holds at a moment, or null while it is between two poses. */
function poseAt(moves: readonly WormMove[], time: number): WormPose | null {
  let pose: WormPose | null = 'in';
  for (const move of moves) {
    if (time >= move.to) pose = move.pose;
    else if (time > move.from) pose = null;
  }
  return pose;
}

function offsets(frames: readonly Keyframe[]): number[] {
  return frames.map((frame) => Number(frame.offset));
}

function expectOrdered(frames: readonly Keyframe[]): void {
  const all = offsets(frames);
  expect(all[0]).toBe(0);
  expect(all[all.length - 1]).toBe(1);
  for (let index = 1; index < all.length; index += 1) {
    expect(all[index]).toBeGreaterThanOrEqual(all[index - 1]!);
    expect(all[index]).toBeLessThanOrEqual(1);
  }
}

const SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);

describe('the worm rock', () => {
  it('has a handful of worms, big enough to see on a small phone, no two neighbours alike', () => {
    const phone = treeRow({ width: 320, height: 440 }, 250).treeWidth / ROCK.width;
    for (const seed of SEEDS) {
      const spots = planWormSpots(seeded(seed));
      expect(spots.length).toBeGreaterThanOrEqual(9);
      expect(spots.length).toBeLessThanOrEqual(16);
      for (const [index, spot] of spots.entries()) {
        // The pair of plumes is about 32 units wide: more than a dozen pixels at 320 wide.
        expect(32 * spot.size * phone).toBeGreaterThan(13);
        expect(spot.x).toBeGreaterThan(20);
        expect(spot.x).toBeLessThan(ROCK.width - 20);
        // Below the starfish, above the foot of the rock.
        expect(spot.y - 34 * spot.size).toBeGreaterThan(ROCK.starY + 20);
        expect(spot.y).toBeLessThan(ROCK.height - 30);
        expect(spot.paint).toBeLessThan(WORM_PAINTS.length);
        if (index > 0) expect(spot.paint).not.toBe(spots[index - 1]!.paint);
      }
      expect(new Set(spots.map((spot) => spot.paint)).size).toBeGreaterThanOrEqual(6);
    }
  });

  it('keeps each worm\u2019s moves in order, with no two at once', () => {
    for (const seed of SEEDS) {
      for (const moves of plan(seed).moves) {
        expect(moves[0]!.from).toBeGreaterThan(0);
        for (const [index, move] of moves.entries()) {
          expect(move.to).toBeGreaterThan(move.from);
          if (index > 0) expect(move.from).toBeGreaterThanOrEqual(moves[index - 1]!.to);
        }
      }
    }
  });

  it('snaps a worm into its hole far quicker than it comes out', () => {
    for (const seed of SEEDS) {
      for (const moves of plan(seed).moves) {
        for (const [index, move] of moves.entries()) {
          if (move.pose === 'in') {
            expect(move.to - move.from).toBeCloseTo(SNAP_MS, 5);
            continue;
          }
          if (move.pose === 'peek') continue;
          // Coming out is a peep, a wait and an unfurling: the whole of it, against a snap.
          const peep = moves[index - 1]!;
          expect(peep.pose).toBe('peek');
          expect(move.to - peep.from).toBeGreaterThan(SNAP_MS * 6);
          expect(move.to - move.from).toBeGreaterThan(SNAP_MS * 4);
        }
      }
    }
  });

  it('brings the worms out of step with each other', () => {
    for (const seed of SEEDS) {
      const { moves, sways } = plan(seed);
      const starts = moves.map((mine) => mine[0]!.from).sort((a, b) => a - b);
      expect(new Set(starts.map((start) => Math.round(start))).size).toBe(starts.length);
      expect(starts[starts.length - 1]! - starts[0]!).toBeGreaterThan(500);
      // Every worm is open before the starfish leaves the paw, or soon after.
      for (const mine of moves) expect(mine[1]!.to).toBeLessThan(TOSSED + 700);
      expect(new Set(sways.map((sway) => Math.round(sway.period / 20))).size).toBeGreaterThan(sways.length / 2);
      for (const sway of sways) expect(sway.lean).toBeGreaterThan(2);
    }
  });

  it('ducks the worms the starfish passes, then all of them when it lands', () => {
    for (const seed of SEEDS) {
      const { moves } = plan(seed);
      const scared = moves.filter((mine) => mine.some((move) => move.pose === 'in' && move.from < LANDS));
      // Some duck as it goes by and some feed on: a ripple, not the whole rock at once.
      expect(scared.length).toBeGreaterThanOrEqual(3);
      expect(scared.length).toBeLessThan(moves.length);
      const ducks = scared.map((mine) => mine.find((move) => move.pose === 'in')!.from);
      expect(Math.max(...ducks) - Math.min(...ducks)).toBeGreaterThan(300);
      for (const mine of scared) {
        // It was open when the starfish came, and did not stir while the paw still held it.
        const duck = mine.findIndex((move) => move.pose === 'in');
        expect(mine[duck - 1]!.pose).toBe('out');
        expect(mine[duck]!.from).toBeGreaterThanOrEqual(TOSSED);
      }
      // Just before the landing most are out or peeping; just after it every one is in its hole.
      for (const mine of moves) expect(poseAt(mine, LANDS + 320)).toBe('in');
    }
  });

  it('has every worm in bloom at the end, in good time before the rock fades', () => {
    for (const seed of SEEDS) {
      const { moves, blooms, bloomed } = plan(seed);
      expect(blooms).toBeGreaterThan(LANDS);
      expect(bloomed).toBeLessThan(DURATION * 0.95 - 1500);
      const ends = moves.map((mine) => mine[mine.length - 1]!);
      for (const [index, last] of ends.entries()) {
        expect(last.pose).toBe('bloom');
        expect(last.from).toBeGreaterThan(blooms);
        expect(last.to).toBeLessThanOrEqual(bloomed);
        expect(poseAt(moves[index]!, DURATION)).toBe('bloom');
      }
      // Together: the last to open is not long after the first.
      const opened = ends.map((last) => last.to);
      expect(Math.max(...opened) - Math.min(...opened)).toBeLessThan(500);
    }
  });

  it('turns each worm\u2019s moves into keyframes whose offsets never run backwards', () => {
    for (const seed of SEEDS) {
      const { moves, sways } = plan(seed);
      for (const [index, mine] of moves.entries()) {
        const frames = wormFrames(mine, sways[index]!, DURATION);
        expectOrdered(frames);
        expect(String(frames[0]!.transform)).toContain('scale(0.3, 0.5)');
        expect(String(frames[frames.length - 1]!.transform)).toContain('scale(1.14, 1.12)');
        // It sways while it is open, both ways.
        const leans = frames.map((frame) => Number(/skewX\((-?[\d.]+)deg\)/.exec(String(frame.transform))![1]));
        expect(Math.max(...leans)).toBeGreaterThan(2);
        expect(Math.min(...leans)).toBeLessThan(-2);
        // In its hole it stands straight.
        for (const frame of frames) {
          if (String(frame.transform).includes('scale(0.3, 0.5)')) expect(String(frame.transform)).toContain('skewX(0deg)');
        }
      }
    }
  });

  it('keeps the keyframes in order in a scene too short for the moves', () => {
    const { moves, sways } = plan(3);
    for (const [index, mine] of moves.entries()) expectOrdered(wormFrames(mine, sways[index]!, 3000));
    expectOrdered(wormFrames([], sways[0]!, 3000));
  });

  it('times the glow, the glints and the starfish in order as well', () => {
    for (const seed of SEEDS) {
      const { blooms, bloomed, moves } = plan(seed);
      expectOrdered(glowFrames(blooms, bloomed, DURATION));
      for (const mine of moves) expectOrdered(twinkleFrames(mine[mine.length - 1]!.to, DURATION));
    }
    expectOrdered(glowFrames(7900, 8200, DURATION));
    expectOrdered(twinkleFrames(7700, DURATION));
    const flight = starFlight({ x: 60, y: 500 }, TOSSED, LANDS);
    const carried = [
      { at: 200, x: -80, y: 500 },
      { at: 1700, x: 60, y: 500 },
      { at: TOSSED, x: 60, y: 500 },
    ];
    expectOrdered(starfishFrames({ carried, flight, bloomed: 5200, size: 50, duration: DURATION }));
    expectOrdered(starfishFrames({ carried, flight, bloomed: 9000, size: 50, duration: DURATION }));
  });

  it('floats the starfish from the paw to the tip of the rock', () => {
    const from = { x: -6, y: 210 };
    const flight = starFlight(from, TOSSED, LANDS);
    expect(flight[0]).toEqual({ at: TOSSED, ...from });
    expect(flight[flight.length - 1]).toEqual({ at: LANDS, x: ROCK.middle, y: ROCK.starY });
    for (let index = 1; index < flight.length; index += 1) {
      expect(flight[index]!.at).toBeGreaterThanOrEqual(flight[index - 1]!.at);
    }
    // It crosses the face of the rock on its way, where the worms are.
    expect(flight.some((point) => point.x > 60 && point.x < 180 && point.y > 120 && point.y < 230)).toBe(true);
  });

  it('draws two copies with no id in common, and no id left hanging', () => {
    const spots = planWormSpots(seeded(5));
    const ids = (svg: string) => [...svg.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]!);
    const uses = (svg: string) => [...svg.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1]!);
    const first = rockSvg('rock-1', spots) + starfishSvg('star-1');
    const second = rockSvg('rock-2', spots) + starfishSvg('star-2');
    expect(ids(first).length).toBeGreaterThan(8);
    expect(new Set(ids(first)).size).toBe(ids(first).length);
    for (const id of ids(first)) expect(ids(second)).not.toContain(id);
    for (const svg of [first, second]) {
      for (const use of uses(svg)) expect(ids(svg)).toContain(use);
    }
    // A worm's own drawing needs no ids at all, so any number can share a page.
    for (const spot of spots) {
      const worm = wormSvg(spot);
      expect(worm).not.toContain(' id=');
      expect(worm).toContain(WORM_PAINTS[spot.paint]!.main);
      expect(worm).toContain(WORM_PAINTS[spot.paint]!.tip);
    }
  });
});
