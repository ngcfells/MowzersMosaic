import { describe, expect, it } from 'vitest';
import {
  ROBOT_ARM_TIMELINE,
  planRobotArm,
  planRobotStack,
  robotArmPose,
} from '../src/ui/robot-arm';

const area = { left: 100, top: 150, right: 500, bottom: 750 };
const view = { width: 900, height: 900 };
const arm = planRobotArm({ direction: 'left', area, view, random: () => 0.5 });
const tipAt = (ms: number) => arm.pose(ms).pivot + arm.length;

describe('robot arm', () => {
  it('starts off screen, reaches in, and pulls back out of sight', () => {
    expect(arm.kind).toBe('robot-arm');
    expect(tipAt(0)).toBeLessThanOrEqual(0);
    expect(tipAt(ROBOT_ARM_TIMELINE.reachEnd)).toBeGreaterThan(area.left);
    expect(tipAt(ROBOT_ARM_TIMELINE.duration)).toBeLessThan(0);
  });

  it('touches tiles only during its two sweeps', () => {
    expect(arm.pose(ROBOT_ARM_TIMELINE.reachEnd).contact).toBe(false);
    expect(arm.pose(760).contact).toBe(true);
    expect(arm.pose(1000).contact).toBe(false);
    expect(arm.pose(1400).contact).toBe(true);
    expect(arm.pose(ROBOT_ARM_TIMELINE.leave[1]).contact).toBe(false);
  });

  it('sweeps one way and then back', () => {
    const cocked = robotArmPose(ROBOT_ARM_TIMELINE.reachEnd, {
      hiddenPivot: -500,
      fullPivot: 0,
      amplitude: 20,
      sign: 1,
      lunge: 4,
    });
    const afterFirst = robotArmPose(ROBOT_ARM_TIMELINE.sweep1[1], {
      hiddenPivot: -500,
      fullPivot: 0,
      amplitude: 20,
      sign: 1,
      lunge: 4,
    });
    expect(cocked.swing).toBeLessThan(0);
    expect(afterFirst.swing).toBeGreaterThan(0);
  });

  it('draws a steel arm with a claw and warning bands', () => {
    const svg = arm.svg();
    expect(svg).toContain('robot-claw');
    expect(svg).toContain('robot-hazard');
    expect(svg).toContain('robot-body');
  });

  it('stacks three tiles at the corner opposite its entry', () => {
    const fromLeft = planRobotStack('left', area);
    expect(fromLeft.blocks).toHaveLength(3);
    for (const block of fromLeft.blocks) {
      expect(block.x).toBeGreaterThan(area.right - block.size * 4);
      expect(block.delay).toBeLessThan(ROBOT_ARM_TIMELINE.duration);
    }
    const fromRight = planRobotStack('right', area);
    expect(fromRight.blocks[0]?.x).toBeCloseTo(area.left + fromRight.blocks[0]!.size * 1.3, 5);
    expect(fromRight.blocks[2]?.y).toBeLessThan(fromRight.blocks[0]!.y);
  });

  it('enters from whichever edge it is sent from', () => {
    const above = planRobotArm({ direction: 'top', area, view, random: () => 0.5 });
    expect(above.heading).toBe(90);
    expect(above.edge.y).toBe(0);
  });
});
