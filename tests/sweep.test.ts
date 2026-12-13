import { describe, expect, it } from 'vitest';
import { CAT_ARM_TIMELINE, catArmSvg, planCatArms } from '../src/ui/cat-arm';
import { DOG_TAIL_TIMELINE, dogTailSvg, planDogTail } from '../src/ui/dog-tail';
import {
  SHUFFLE_DIRECTIONS,
  SweepField,
  directionHeading,
  visibleArea,
  type Box,
  type Size,
  type SweepActor,
} from '../src/ui/sweep';

const VIEW: Size = { width: 1280, height: 800 };
const BOARD: Box = { left: 420, top: 160, right: 860, bottom: 600 };

/** Where the arm's tip is, measured into the screen from its entry edge. */
function tipDepth(actor: SweepActor, local: number): number {
  const pose = actor.pose(local);
  return pose.pivot + actor.length * Math.cos((pose.swing * Math.PI) / 180);
}

function times(actor: SweepActor): number[] {
  const list: number[] = [];
  for (let t = 0; t <= actor.duration; t += 20) list.push(t);
  return list;
}

describe('cat arms', () => {
  for (const direction of SHUFFLE_DIRECTIONS) {
    it(`keep their shoulders off screen and start and end hidden (${direction})`, () => {
      const arms = planCatArms({ direction, area: BOARD, view: VIEW, random: () => 0.5 });
      expect(arms.length).toBe(2);
      for (const arm of arms) {
        expect(arm.heading).toBe(directionHeading(direction));
        for (const t of times(arm)) {
          // The shoulder is never inside the screen edge.
          expect(arm.pose(t).pivot).toBeLessThan(-arm.thickness * 0.5);
        }
        expect(tipDepth(arm, 0)).toBeLessThan(0);
        expect(tipDepth(arm, arm.duration)).toBeLessThan(0);
        // At full stretch the paw is over the board.
        const reach = Math.max(...times(arm).map((t) => tipDepth(arm, t)));
        expect(reach).toBeGreaterThan(0);
      }
    });
  }

  it('anchors the arms on the screen edge they come from', () => {
    const left = planCatArms({ direction: 'left', area: BOARD, view: VIEW });
    expect(left.every((arm) => arm.edge.x === 0)).toBe(true);
    const bottom = planCatArms({ direction: 'bottom', area: BOARD, view: VIEW });
    expect(bottom.every((arm) => arm.edge.y === VIEW.height)).toBe(true);
    const right = planCatArms({ direction: 'right', area: BOARD, view: VIEW });
    expect(right.every((arm) => arm.edge.x === VIEW.width)).toBe(true);
  });

  it('swipes twice, and only touches tiles while swiping', () => {
    const [arm] = planCatArms({ direction: 'left', area: BOARD, view: VIEW, random: () => 0.5 });
    if (!arm) throw new Error('no arm');
    let contactRuns = 0;
    let wasDown = false;
    for (let t = 0; t <= arm.duration; t += 4) {
      const down = arm.pose(t).contact;
      if (down && !wasDown) contactRuns += 1;
      wasDown = down;
    }
    expect(contactRuns).toBe(2);
    expect(arm.pose(0).contact).toBe(false);
    expect(arm.pose(CAT_ARM_TIMELINE.reachEnd - 10).contact).toBe(false);
  });

  it('keeps every arm within the shuffle', () => {
    for (const direction of SHUFFLE_DIRECTIONS) {
      for (const arm of planCatArms({ direction, area: BOARD, view: VIEW })) {
        expect(arm.start + arm.duration).toBeLessThanOrEqual(2600 - 100);
      }
    }
  });

  it('knocks tiles in the paw path, in swipe order, and leaves far tiles alone', () => {
    const arms = planCatArms({ direction: 'left', area: BOARD, view: VIEW, random: () => 0.5 });
    const field = new SweepField(arms);
    const [first] = arms;
    if (!first) throw new Error('no arm');
    const lane = first.edge.y;
    // A tile partway along the first arm's lane is hit during one of its swipes.
    const hit = field.touch(BOARD.left + 120, lane, 12);
    expect(hit).not.toBeNull();
    if (hit) {
      expect(hit.at).toBeGreaterThanOrEqual(first.start + CAT_ARM_TIMELINE.swipe1[0]);
      expect(hit.at).toBeLessThanOrEqual(first.start + CAT_ARM_TIMELINE.swipe2[1]);
      expect(Math.hypot(hit.dx, hit.dy)).toBeCloseTo(1, 5);
      expect(hit.strength).toBeGreaterThanOrEqual(0.2);
      expect(hit.strength).toBeLessThanOrEqual(1);
    }
    // Beyond the reach of the arms, nothing is touched.
    expect(field.touch(BOARD.right + 40, lane, 12)).toBeNull();
    expect(field.touch(1000, 20, 12)).toBeNull();
  });

  it('draws the arm without broken numbers', () => {
    const svg = catArmSvg({ thickness: 80, length: 640, unit: 0.8 });
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg).toContain('class="cat-fur"');
  });
});

describe('dog tail', () => {
  it('rises over the bottom edge, wags, and drops out of sight', () => {
    const tail = planDogTail({ side: 'left', area: BOARD, view: VIEW });
    expect(tail.edge.y).toBe(VIEW.height);
    expect(tail.heading).toBe(-90);
    expect(tail.duration).toBe(DOG_TAIL_TIMELINE.duration);
    for (const t of times(tail)) {
      expect(tail.pose(t).pivot).toBeLessThan(-tail.thickness * 0.5);
    }
    expect(tipDepth(tail, 0)).toBeLessThan(0);
    expect(tipDepth(tail, tail.duration)).toBeLessThan(0);
    expect(Math.max(...times(tail).map((t) => tipDepth(tail, t)))).toBeGreaterThan(100);
  });

  it('only knocks tiles while it is up and wagging', () => {
    const tail = planDogTail({ side: 'right', area: BOARD, view: VIEW });
    expect(tail.pose(0).contact).toBe(false);
    expect(tail.pose(tail.duration).contact).toBe(false);
    const mid = Math.round((DOG_TAIL_TIMELINE.wag[0] + DOG_TAIL_TIMELINE.wag[1]) / 2);
    expect(tail.pose(mid).contact).toBe(true);
  });

  it('draws the tail without broken numbers', () => {
    const svg = dogTailSvg({ thickness: 90, length: 500, unit: 0.9 });
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg).toContain('class="dog-tip"');
  });
});

describe('visibleArea', () => {
  it('keeps the part of the board that is on screen', () => {
    const area = visibleArea(
      VIEW,
      { left: -100, top: 100, right: 700, bottom: 900 },
      { left: 0, top: 0, right: 640, bottom: 500 },
    );
    expect(area).toEqual({ left: 0, top: 100, right: 640, bottom: 500 });
  });

  it('falls back to the middle of the screen when the board is scrolled away', () => {
    const area = visibleArea(VIEW, { left: 100, top: 2000, right: 500, bottom: 2400 });
    expect(area.right - area.left).toBeGreaterThan(100);
    expect(area.left).toBeGreaterThan(0);
    expect(area.bottom).toBeLessThanOrEqual(VIEW.height);
  });
});
