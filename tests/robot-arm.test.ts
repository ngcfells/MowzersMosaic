import { describe, expect, it } from 'vitest';
import {
  planRobotScene,
  robotBaseSvg,
  robotPoseAt,
} from '../src/ui/robot-arm';
import type { SceneStage } from '../src/ui/scenes';

function makeStage(columns = 8, rows = 8): SceneStage {
  const size = 42;
  const left = 60;
  const top = 100;
  const tiles: SceneStage['tiles'] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      tiles.push({
        x: left + size * (column + 0.5),
        y: top + size * (row + 0.5),
        size,
      });
    }
  }
  return {
    table: { left: 20, top: 60, right: 480, bottom: 440 },
    board: { left: left - 4, top: top - 4, right: left + columns * size + 4, bottom: top + rows * size + 4 },
    tiles,
    view: { width: 500, height: 700 },
  };
}

/** The shortest turn between two angles in degrees (the player unwraps them the same way). */
const turned = (a: number, b: number): number => Math.abs(a - b - 360 * Math.round((a - b) / 360));

const stage = makeStage();
const plan = planRobotScene(stage, () => 0.2);
const area = stage.board!;

describe('robot arm scene', () => {
  it('drives in from off screen, picks three tiles and stacks them at the far corner', () => {
    expect(plan.side).toBe('left');
    expect(plan.picks).toHaveLength(3);
    expect(new Set(plan.picks.map((pick) => pick.tile)).size).toBe(3);
    expect(plan.duration).toBeGreaterThan(7000);
    expect(plan.duration).toBeLessThan(15_000);

    for (const pick of plan.picks) {
      const tile = stage.tiles[pick.tile];
      expect(tile).toBeDefined();
      expect(pick.x).toBeCloseTo(tile!.x, 5);
      expect(pick.y).toBeCloseTo(tile!.y, 5);
      expect(pick.stack.x).toBeGreaterThan(area.left + (area.right - area.left) * 0.65);
      expect(pick.stack.y).toBeGreaterThan(area.top + (area.bottom - area.top) * 0.65);
      expect(pick.stack.y + pick.size / 2).toBeLessThanOrEqual(area.bottom);
      expect(pick.stack.x + pick.size / 2).toBeLessThanOrEqual(area.right);
    }
    expect(new Set(plan.picks.map((pick) => `${pick.stack.x},${pick.stack.y}`)).size).toBe(3);

    const baseXs = plan.base.keys.map((key) => key.x);
    expect(plan.base.keys[0]?.x).toBeLessThan(0);
    expect(Math.max(...baseXs)).toBeGreaterThan(0);
    expect(plan.base.keys[plan.base.keys.length - 1]?.x).toBeLessThan(0);
  });

  it('hovers, clamps, carries and releases each tile in order', () => {
    for (const pick of plan.picks) {
      expect(pick.hoverAt).toBeLessThan(pick.grabAt);
      expect(pick.grabAt).toBeLessThan(pick.pickupAt);
      expect(pick.pickupAt).toBeLessThan(pick.placeAt);
      expect(pick.placeAt).toBeLessThan(pick.dropAt);
      expect(pick.dropAt).toBeLessThan(pick.openAt);
      expect(pick.openAt).toBeLessThan(plan.duration);

      const hover = robotPoseAt(plan, pick.hoverAt);
      expect(hover.grip.x).toBeCloseTo(pick.x, 1);
      expect(hover.grip.y).toBeCloseTo(pick.hoverY, 1);
      expect(hover.open).toBeGreaterThan(0.99);

      const grab = robotPoseAt(plan, pick.grabAt);
      expect(grab.grip.x).toBeCloseTo(pick.x, 1);
      expect(grab.grip.y).toBeCloseTo(pick.y, 1);
      expect(grab.open).toBeCloseTo(0, 5);

      const pickup = robotPoseAt(plan, pick.pickupAt);
      expect(pickup.grip.x).toBeCloseTo(pick.x, 1);
      expect(pickup.grip.y).toBeCloseTo(pick.y, 1);
      expect(pickup.wrist.y).toBeCloseTo(pick.y - plan.gripOffset, 1);

      const place = robotPoseAt(plan, pick.placeAt);
      expect(place.grip.x).toBeCloseTo(pick.stack.x, 1);
      expect(place.grip.y).toBeCloseTo(pick.stack.y, 1);
      expect(place.open).toBeCloseTo(0, 5);
      for (const pose of [hover, grab, pickup, place]) {
        expect(pose.elbow.x).toBeGreaterThanOrEqual(0);
        expect(pose.elbow.x).toBeLessThanOrEqual(stage.view.width);
        expect(pose.elbow.y).toBeGreaterThanOrEqual(0);
        expect(pose.elbow.y).toBeLessThanOrEqual(stage.view.height);
      }

      const opened = robotPoseAt(plan, pick.openAt);
      expect(opened.grip.x).toBeCloseTo(pick.stack.x, 1);
      expect(opened.grip.y).toBeCloseTo(pick.stack.y, 1);
      expect(opened.open).toBeGreaterThan(0.99);
    }
  });

  it('keeps the arm folded off screen when parked and when it leaves', () => {
    const start = robotPoseAt(plan, 0);
    const end = robotPoseAt(plan, plan.duration);
    expect(start.grip.x).toBeLessThan(0);
    expect(end.grip.x).toBeLessThan(0);
    for (const pose of [start, end, ...plan.picks.map((pick) => robotPoseAt(plan, pick.pickupAt))]) {
      expect(Number.isFinite(pose.elbow.x)).toBe(true);
      expect(Number.isFinite(pose.elbow.y)).toBe(true);
      expect(Number.isFinite(pose.wrist.x)).toBe(true);
      expect(Number.isFinite(pose.upperAngle)).toBe(true);
      expect(Number.isFinite(pose.foreAngle)).toBe(true);
    }
  });

  it('mirrors the drive-in, pickup and pile from the right edge', () => {
    const rightPlan = planRobotScene(stage, () => 0.8);
    expect(rightPlan.side).toBe('right');
    expect(rightPlan.picks).toHaveLength(3);
    expect(rightPlan.base.keys[0]?.x).toBeGreaterThan(stage.view.width);
    expect(rightPlan.base.keys[rightPlan.base.keys.length - 1]?.x).toBeGreaterThan(stage.view.width);
    expect(robotPoseAt(rightPlan, 0).grip.x).toBeGreaterThan(stage.view.width);
    expect(robotPoseAt(rightPlan, rightPlan.duration).grip.x).toBeGreaterThan(stage.view.width);
    for (const pick of rightPlan.picks) {
      expect(pick.stack.x).toBeLessThan(area.left + (area.right - area.left) * 0.35);
      const grab = robotPoseAt(rightPlan, pick.grabAt);
      expect(grab.grip.x).toBeCloseTo(pick.x, 1);
      expect(grab.grip.y).toBeCloseTo(pick.y, 1);
      const place = robotPoseAt(rightPlan, pick.placeAt);
      expect(place.grip.x).toBeCloseTo(pick.stack.x, 1);
      expect(place.grip.y).toBeCloseTo(pick.stack.y, 1);
    }
  });

  it('cues servo whirs and steel clanks in time order', () => {
    expect(plan.sounds.length).toBeGreaterThanOrEqual(plan.picks.length * 2);
    expect(plan.sounds.some((cue) => cue.sound === 'servo')).toBe(true);
    expect(plan.sounds.filter((cue) => cue.sound === 'clank').length).toBeGreaterThanOrEqual(
      plan.picks.length,
    );
    const times = plan.sounds.map((cue) => cue.at);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    for (const cue of plan.sounds) {
      expect(cue.at).toBeGreaterThanOrEqual(0);
      expect(cue.at).toBeLessThanOrEqual(plan.duration);
    }
  });

  it('draws a tracked base with a tower, joints and warning bands', () => {
    const svg = robotBaseSvg();
    expect(svg).toContain('robot-base-svg');
    expect(svg).toContain('robot-body');
    expect(svg).toContain('robot-hazard');
    expect(svg).toContain('robot-joint');
  });

  it('never whips a link round between two frames, whichever side or variant', () => {
    for (const variant of ['stack', 'line', 'toss'] as const) {
      for (const roll of [0.1, 0.2, 0.7, 0.9]) {
        const next = planRobotScene(stage, () => roll, variant);
        let before = robotPoseAt(next, 0);
        for (let time = 24; time <= next.duration; time += 24) {
          const pose = robotPoseAt(next, time);
          expect(turned(pose.upperAngle, before.upperAngle)).toBeLessThan(18);
          expect(turned(pose.foreAngle, before.foreAngle)).toBeLessThan(40);
          before = pose;
        }
      }
    }
  });
});
