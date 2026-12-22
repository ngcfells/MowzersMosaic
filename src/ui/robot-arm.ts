/**
 * The robot arm for the new-puzzle shuffle.
 *
 * A tracked robot base rolls in from off screen, then a two-link articulated arm
 * unfolds, clamps three tiles one at a time, carries them to the far corner and
 * stacks them in a neat pile before retracting and driving away. The arm moves in
 * quick linear steps with held pauses and snapping jaws, so it reads as a machine
 * rather than a soft limb.
 *
 * Variants: it stacks the tiles in a pile, sets them down side by side in a line, or lifts
 * them high and lets them drop off the board. The robot comes in a few paint colours.
 *
 * The planner is pure (the stage and a random source in, timings and poses out) so
 * it can be tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { crewBadge } from './pets';
import { scaleOf, smallTrim, animate, tileCopy, type SceneStage } from './scenes';
import { clamp, lerp } from './sweep';
import type { ShuffleVariant } from './variants';

export type RobotVariant = ShuffleVariant<'robot'>;

/** Paint jobs: the metal and the warning bands. The first is the original. */
const ROBOT_PAINTS = [
  { metal: '#c3c8cd', hazard: '#e08a2e' },
  { metal: '#e6b93f', hazard: '#2f3338' },
  { metal: '#7fb0c9', hazard: '#f1e3b4' },
  { metal: '#c9705f', hazard: '#f3ead8' },
] as const;

const ROBOT_PICK_COUNT = 3;

const BASE_FIRST = 190;
const BASE_PAUSE = 70;
const BASE_SECOND = 250;
const BASE_SETTLE = 90;

const FIRST_HOVER = 430;
const HOVER_MOVE = 330;
const HOVER_PAUSE = 90;
const OPEN_MS = 110;
const OPEN_PAUSE = 60;
const DESCEND_MS = 190;
const DESCEND_PAUSE = 70;
const CLOSE_MS = 120;
const CLOSE_PAUSE = 70;
const LIFT_MS = 210;
const LIFT_PAUSE = 50;
const TRAVEL_MS = 370;
const TRAVEL_PAUSE = 60;
const LOWER_MS = 200;
const LOWER_PAUSE = 70;
const RELEASE_MS = 120;
const RELEASE_PAUSE = 60;
const RISE_MS = 180;
const RISE_PAUSE = 40;
const RETRACT_CLOSE_MS = 120;
const RETRACT_CLOSE_PAUSE = 40;
const RETRACT_MS = 600;
const RETRACT_PAUSE = 60;
const BASE_EXIT_MS = 320;
const END_HOLD_MS = 130;

const STACK_ROTATIONS = [-4, 3, -1] as const;
const PICK_LAYOUTS = [
  { x: 0.3, y: 0.34 },
  { x: 0.58, y: 0.64 },
  { x: 0.66, y: 0.28 },
] as const;

export interface RobotStackSlot {
  x: number;
  y: number;
  rotation: number;
}

export interface RobotPick {
  /** Index into the stage tiles. */
  tile: number;
  /** The tile's centre and width when the arm picks it up. */
  x: number;
  y: number;
  size: number;
  /** Where the arm puts it in the pile. */
  stack: RobotStackSlot;
  /** When the gripper is open above the tile, ready to go down. */
  hoverAt: number;
  hoverY: number;
  /** When the jaws close on the tile. */
  grabAt: number;
  /** When the lift starts, with the tile clamped. */
  pickupAt: number;
  /** When the tile reaches its place in the pile. */
  placeAt: number;
  /** When the jaws start to open on the pile. */
  dropAt: number;
  /** When the jaws are fully open above the pile. */
  openAt: number;
}

export interface RobotBaseKey {
  at: number;
  x: number;
}

export interface RobotKey {
  at: number;
  x: number;
  y: number;
  /** 0 is closed, 1 is open. */
  open: number;
}

export interface RobotScenePlan {
  variant: RobotVariant;
  /** Index into the paint jobs. */
  paint: number;
  duration: number;
  side: 'left' | 'right';
  /** The shoulder position once the base has parked. */
  shoulder: { x: number; y: number };
  base: {
    startX: number;
    parkedX: number;
    endX: number;
    y: number;
    width: number;
    height: number;
    keys: RobotBaseKey[];
  };
  tileSize: number;
  gripOffset: number;
  thickness: number;
  foreThickness: number;
  upperLength: number;
  foreLength: number;
  keys: RobotKey[];
  picks: RobotPick[];
  sounds: SoundCue[];
}

export interface RobotPose {
  /** Centre of the tile being held (or the point the gripper is aiming for). */
  grip: { x: number; y: number };
  wrist: { x: number; y: number };
  elbow: { x: number; y: number };
  /** Link angles in degrees, as CSS rotate values. */
  upperAngle: number;
  foreAngle: number;
  /** 0 is closed, 1 is open. */
  open: number;
}

/** A tracked base with a tower, warning bands and a shoulder joint at (80, 14). */
export function robotBaseSvg(): string {
  return (
    '<svg class="robot-base-svg" viewBox="0 0 160 112" aria-hidden="true" focusable="false">' +
    '<rect class="robot-joint" x="14" y="76" width="132" height="28" rx="14"/>' +
    '<rect class="robot-panel" x="27" y="83" width="106" height="14" rx="7"/>' +
    '<circle class="robot-body" cx="43" cy="90" r="12"/>' +
    '<circle class="robot-hub" cx="43" cy="90" r="5.5"/>' +
    '<circle class="robot-body" cx="117" cy="90" r="12"/>' +
    '<circle class="robot-hub" cx="117" cy="90" r="5.5"/>' +
    '<circle class="robot-joint" cx="43" cy="90" r="2.4"/>' +
    '<circle class="robot-joint" cx="117" cy="90" r="2.4"/>' +
    '<path class="robot-body" d="M62 28 L98 28 L106 80 L54 80 Z"/>' +
    '<rect class="robot-panel" x="70" y="36" width="20" height="28" rx="5"/>' +
    // The maker's mark, on the motor under the shoulder.
    crewBadge(80, 47, 10, 'cat') +
    '<path class="robot-hazard" d="M57 62 L103 62 L104.5 70 L55.5 70 Z"/>' +
    '<path class="robot-hazard" d="M30 78 L39 78 L35 86 L26 86 Z"/>' +
    '<path class="robot-hazard" d="M120 78 L129 78 L125 86 L116 86 Z"/>' +
    '<circle class="robot-joint" cx="80" cy="14" r="15"/>' +
    '<circle class="robot-body" cx="80" cy="14" r="9"/>' +
    '<circle class="robot-hub" cx="80" cy="14" r="4.5"/>' +
    '<circle class="robot-joint" cx="68" cy="46" r="2.2"/>' +
    '<circle class="robot-joint" cx="92" cy="46" r="2.2"/>' +
    '<circle class="robot-joint" cx="68" cy="56" r="2.2"/>' +
    '<circle class="robot-joint" cx="92" cy="56" r="2.2"/>' +
    '</svg>'
  );
}

function pointAt(plan: RobotScenePlan, time: number): { grip: { x: number; y: number }; open: number } {
  const keys = plan.keys;
  if (keys.length === 0) return { grip: { x: 0, y: 0 }, open: 0 };
  const first = keys[0]!;
  if (time <= first.at) return { grip: { x: first.x, y: first.y }, open: first.open };
  for (let index = 1; index < keys.length; index += 1) {
    const previous = keys[index - 1]!;
    const next = keys[index]!;
    if (time > next.at) continue;
    const span = next.at - previous.at;
    const amount = span <= 0 ? 1 : clamp((time - previous.at) / span, 0, 1);
    return {
      grip: {
        x: lerp(previous.x, next.x, amount),
        y: lerp(previous.y, next.y, amount),
      },
      open: lerp(previous.open, next.open, amount),
    };
  }
  const last = keys[keys.length - 1]!;
  return { grip: { x: last.x, y: last.y }, open: last.open };
}

/** The arm's joint positions and gripper openness at one moment. */
export function robotPoseAt(plan: RobotScenePlan, time: number): RobotPose {
  const { grip, open } = pointAt(plan, clamp(time, 0, plan.duration));
  const shoulder = plan.shoulder;
  const wristTarget = { x: grip.x, y: grip.y - plan.gripOffset };
  const dx = wristTarget.x - shoulder.x;
  const dy = wristTarget.y - shoulder.y;
  const rawDistance = Math.hypot(dx, dy);
  const minReach = Math.max(1, Math.abs(plan.upperLength - plan.foreLength) + 0.5);
  const maxReach = Math.max(minReach + 1, plan.upperLength + plan.foreLength - 0.5);
  const distance = clamp(rawDistance, minReach, maxReach);
  const direction = rawDistance > 0.001 ? Math.atan2(dy, dx) : plan.side === 'left' ? Math.PI : 0;
  const cosElbow = clamp(
    (plan.upperLength ** 2 + distance ** 2 - plan.foreLength ** 2) /
      (2 * plan.upperLength * distance),
    -1,
    1,
  );
  const bend = Math.acos(cosElbow);
  const upperRadians = direction + (plan.side === 'left' ? -bend : bend);
  const elbow = {
    x: shoulder.x + plan.upperLength * Math.cos(upperRadians),
    y: shoulder.y + plan.upperLength * Math.sin(upperRadians),
  };
  const reached = {
    x: shoulder.x + Math.cos(direction) * distance,
    y: shoulder.y + Math.sin(direction) * distance,
  };
  const foreRadians = Math.atan2(reached.y - elbow.y, reached.x - elbow.x);
  const wrist = {
    x: elbow.x + plan.foreLength * Math.cos(foreRadians),
    y: elbow.y + plan.foreLength * Math.sin(foreRadians),
  };
  const degrees = 180 / Math.PI;
  return {
    grip,
    wrist,
    elbow,
    upperAngle: upperRadians * degrees,
    foreAngle: foreRadians * degrees,
    open,
  };
}

/** Plan the base drive-in, the three pick-and-place cycles and the exit. */
export function planRobotScene(
  stage: SceneStage,
  random: () => number = Math.random,
  variant: RobotVariant = 'stack',
): RobotScenePlan {
  const area = stage.board ?? stage.table;
  const width = Math.max(1, area.right - area.left);
  const height = Math.max(1, area.bottom - area.top);
  const view = stage.view;
  const side: 'left' | 'right' = random() < 0.5 ? 'left' : 'right';
  const tileSize = stage.tiles[0]?.size ?? 40;

  const scale = scaleOf(stage);
  // Its hand is made for a tile; the machine itself is trimmed on the smallest boards like the other actors.
  const machine = tileSize * smallTrim(scale);
  const baseWidth = clamp(machine * 2.7, 86 * scale, 134 * scale);
  const baseHeight = baseWidth * (112 / 160);
  const thickness = clamp(machine * 0.72, 18 * scale, 30 * scale);
  const foreThickness = clamp(thickness * 0.86, 16 * scale, 27 * scale);
  const gripOffset = tileSize * 0.8;
  const hoverHeight = Math.max(tileSize * 1.75, 58 * scale);

  const parkedX =
    side === 'left'
      ? Math.max(baseWidth * 0.5, area.left - baseWidth * 0.15)
      : Math.min(view.width - baseWidth * 0.5, area.right + baseWidth * 0.15);
  const startX = side === 'left' ? -baseWidth : view.width + baseWidth;
  const shoulderY = Math.min(area.bottom + baseHeight * 0.08, view.height - baseHeight * 0.92);
  const shoulder = { x: parkedX, y: shoulderY };

  const stackBaseX =
    side === 'left'
      ? area.right - tileSize * 1.35
      : area.left + tileSize * 1.35;
  const stackBaseY = area.bottom - tileSize * 1.15;
  const inward = side === 'left' ? -1 : 1;
  const stackSlots: RobotStackSlot[] = Array.from({ length: ROBOT_PICK_COUNT }, (_, index) => {
    const rotation = STACK_ROTATIONS[index] ?? 0;
    if (variant === 'line') {
      return { x: stackBaseX + inward * tileSize * 1.25 * index, y: stackBaseY, rotation: 0 };
    }
    if (variant === 'toss') {
      // High over the far side: it lets go there and the tile falls.
      return {
        x: stackBaseX + inward * tileSize * 0.6 * index,
        y: area.top + height * 0.5,
        rotation: rotation * 2,
      };
    }
    return {
      x: stackBaseX + inward * tileSize * 0.14 * index,
      y: stackBaseY - tileSize * 0.22 * index,
      rotation,
    };
  });

  const used = new Set<number>();
  const seeds: { tile: number; stack: RobotStackSlot }[] = [];
  const pickCount = Math.min(ROBOT_PICK_COUNT, stage.tiles.length);
  for (let pickIndex = 0; pickIndex < pickCount; pickIndex += 1) {
    const layout = PICK_LAYOUTS[pickIndex];
    const stack = stackSlots[pickIndex];
    if (!layout || !stack) continue;
    const fractionX = side === 'left' ? layout.x : 1 - layout.x;
    const targetX = area.left + width * fractionX + (random() - 0.5) * width * 0.05;
    const targetY = area.top + height * layout.y + (random() - 0.5) * height * 0.05;
    let best = -1;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const [index, tile] of stage.tiles.entries()) {
      if (used.has(index)) continue;
      const distance = (tile.x - targetX) ** 2 + (tile.y - targetY) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    }
    if (best < 0) break;
    used.add(best);
    seeds.push({ tile: best, stack });
  }

  // Size the links so every reach point is inside the arm's working area.
  const reachPoints: { x: number; y: number }[] = [];
  for (const seed of seeds) {
    const tile = stage.tiles[seed.tile];
    if (!tile) continue;
    reachPoints.push(
      { x: tile.x, y: tile.y },
      { x: tile.x, y: tile.y - hoverHeight },
      { x: seed.stack.x, y: seed.stack.y },
      { x: seed.stack.x, y: seed.stack.y - hoverHeight },
    );
  }
  let maxReach = 0;
  for (const point of reachPoints) {
    const wristY = point.y - gripOffset;
    maxReach = Math.max(maxReach, Math.hypot(point.x - shoulder.x, wristY - shoulder.y));
  }
  // A long upper boom and a shorter forearm keep the elbow above the board and on
  // screen, instead of folding out past the side edge.
  const upperLength = Math.max(maxReach * 0.8, baseWidth * 1.6, 90);
  const foreLength = Math.max(maxReach * 0.27, baseWidth * 0.6, 36);
  const totalReach = upperLength + foreLength;
  const outward = side === 'left' ? -1 : 1;
  const restWrist = {
    x: shoulder.x + outward * totalReach * 0.92,
    y: shoulder.y - thickness * 0.25,
  };
  const restGrip = { x: restWrist.x, y: restWrist.y + gripOffset };

  const baseInEnd = BASE_FIRST + BASE_PAUSE + BASE_SECOND;
  const firstArmAt = baseInEnd + BASE_SETTLE;

  const keys: RobotKey[] = [];
  const sounds: SoundCue[] = [];
  const addKey = (at: number, x: number, y: number, open: number): void => {
    keys.push({ at, x, y, open });
  };

  let time = 0;
  let gripX = restGrip.x;
  let gripY = restGrip.y;
  let open = 0;
  addKey(0, gripX, gripY, open);
  time = firstArmAt;
  addKey(time, gripX, gripY, open);

  const moveTo = (x: number, y: number, duration: number): void => {
    // A straight line past the shoulder would whip the upper arm round in a few frames. When the line
    // comes close, swing the wrist round the shoulder instead (over the top), at an even turning rate.
    const fromX = gripX - shoulder.x;
    const fromY = gripY - gripOffset - shoulder.y;
    const toX = x - shoulder.x;
    const toY = y - gripOffset - shoulder.y;
    const segX = toX - fromX;
    const segY = toY - fromY;
    const segSquared = segX * segX + segY * segY;
    const along = segSquared > 0 ? clamp(-(fromX * segX + fromY * segY) / segSquared, 0, 1) : 0;
    const closest = Math.hypot(fromX + segX * along, fromY + segY * along);
    const nearShoulder = (upperLength - foreLength) * 1.2;
    if (closest < nearShoulder && segSquared > 1) {
      const startAngle = Math.atan2(fromY, fromX);
      let turn = Math.atan2(toY, toX) - startAngle;
      turn -= 2 * Math.PI * Math.round(turn / (2 * Math.PI));
      // Of the two ways round, take the one that passes above the shoulder.
      const midSine = Math.sin(startAngle + turn / 2);
      if (midSine > 0) turn += turn > 0 ? -2 * Math.PI : 2 * Math.PI;
      const startRadius = Math.hypot(fromX, fromY);
      const endRadius = Math.hypot(toX, toY);
      const total = duration;
      const steps = Math.max(4, Math.ceil(total / 45));
      for (let step = 1; step <= steps; step += 1) {
        const amount = step / steps;
        const angle = startAngle + turn * amount;
        const radius = lerp(startRadius, endRadius, amount);
        time += total / steps;
        gripX = step === steps ? x : shoulder.x + Math.cos(angle) * radius;
        gripY = step === steps ? y : shoulder.y + Math.sin(angle) * radius + gripOffset;
        addKey(time, gripX, gripY, open);
      }
      return;
    }
    time += duration;
    gripX = x;
    gripY = y;
    addKey(time, gripX, gripY, open);
  };
  const hold = (duration: number): void => {
    time += duration;
    addKey(time, gripX, gripY, open);
  };
  const setOpen = (nextOpen: number, duration: number): void => {
    time += duration;
    open = nextOpen;
    addKey(time, gripX, gripY, open);
  };

  sounds.push({ at: 30, sound: 'servo' }, { at: baseInEnd, sound: 'clank' });

  const picks: RobotPick[] = [];
  for (const [pickIndex, seed] of seeds.entries()) {
    const tile = stage.tiles[seed.tile];
    if (!tile) continue;
    const stack = seed.stack;
    const hoverY = tile.y - hoverHeight;
    const stackHoverY = stack.y - hoverHeight;

    sounds.push({ at: time + 10, sound: 'servo' });
    moveTo(tile.x, hoverY, pickIndex === 0 ? FIRST_HOVER : HOVER_MOVE);
    if (open < 1) {
      setOpen(1, OPEN_MS);
      hold(OPEN_PAUSE);
    } else {
      hold(HOVER_PAUSE);
    }
    const hoverAt = time;

    moveTo(tile.x, tile.y, DESCEND_MS);
    hold(DESCEND_PAUSE);
    setOpen(0, CLOSE_MS);
    const grabAt = time;
    hold(CLOSE_PAUSE);
    const pickupAt = time;

    moveTo(tile.x, hoverY, LIFT_MS);
    hold(LIFT_PAUSE);
    moveTo(stack.x, stackHoverY, TRAVEL_MS);
    hold(TRAVEL_PAUSE);
    moveTo(stack.x, stack.y, LOWER_MS);
    const placeAt = time;
    hold(LOWER_PAUSE);
    const dropAt = time;
    setOpen(1, RELEASE_MS);
    const openAt = time;
    hold(RELEASE_PAUSE);
    moveTo(stack.x, stackHoverY, RISE_MS);
    hold(RISE_PAUSE);

    picks.push({
      tile: seed.tile,
      x: tile.x,
      y: tile.y,
      size: tile.size,
      stack,
      hoverAt,
      hoverY,
      grabAt,
      pickupAt,
      placeAt,
      dropAt,
      openAt,
    });
    sounds.push(
      { at: grabAt, sound: 'clank' },
      variant === 'toss' ? { at: openAt, sound: 'whoosh' } : { at: placeAt, sound: 'clank' },
    );
  }

  if (open > 0) {
    setOpen(0, RETRACT_CLOSE_MS);
    hold(RETRACT_CLOSE_PAUSE);
  }
  sounds.push({ at: time + 10, sound: 'servo' });
  moveTo(restGrip.x, restGrip.y, RETRACT_MS);
  hold(RETRACT_PAUSE);
  const exitStart = time;
  sounds.push({ at: exitStart + 10, sound: 'servo' });
  const duration = exitStart + BASE_EXIT_MS + END_HOLD_MS;

  const firstStop = {
    at: BASE_FIRST,
    x: lerp(startX, parkedX, 0.6),
  };
  const baseKeys: RobotBaseKey[] = [
    { at: 0, x: startX },
    firstStop,
    { at: BASE_FIRST + BASE_PAUSE, x: firstStop.x },
    { at: baseInEnd, x: parkedX },
    { at: exitStart, x: parkedX },
    { at: exitStart + BASE_EXIT_MS, x: startX },
    { at: duration, x: startX },
  ];
  sounds.sort((a, b) => a.at - b.at);

  return {
    variant,
    paint: Math.min(ROBOT_PAINTS.length - 1, Math.floor(random() * ROBOT_PAINTS.length)),
    duration,
    side,
    shoulder,
    base: {
      startX,
      parkedX,
      endX: startX,
      y: shoulderY,
      width: baseWidth,
      height: baseHeight,
      keys: baseKeys,
    },
    tileSize,
    gripOffset,
    thickness,
    foreThickness,
    upperLength,
    foreLength,
    keys,
    picks,
    sounds,
  };
}

/** Play the robot scene. Returns the cells it picked up, which the caller hides. */
export function playRobotScene(
  layer: HTMLElement,
  plan: RobotScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  const shoulder = plan.shoulder;
  const tileSize = plan.tileSize;

  const rig = document.createElement('div');
  rig.className = 'robot-rig';
  const paint = ROBOT_PAINTS[plan.paint] ?? ROBOT_PAINTS[0];
  rig.style.setProperty('--robot-metal', paint.metal);
  rig.style.setProperty('--robot-hazard', paint.hazard);
  const palmWidth = tileSize * 1.28;
  const palmHeight = tileSize * 0.3;
  const jawWidth = Math.max(5, tileSize * 0.16);
  const jawLength = tileSize * 1.02;
  rig.style.setProperty('--robot-thickness', `${plan.thickness.toFixed(1)}px`);
  rig.style.setProperty('--robot-fore-thickness', `${plan.foreThickness.toFixed(1)}px`);
  rig.style.setProperty('--robot-palm-width', `${palmWidth.toFixed(1)}px`);
  rig.style.setProperty('--robot-palm-height', `${palmHeight.toFixed(1)}px`);
  rig.style.setProperty('--robot-jaw-width', `${jawWidth.toFixed(1)}px`);
  rig.style.setProperty('--robot-jaw-length', `${jawLength.toFixed(1)}px`);

  const base = document.createElement('span');
  base.className = 'robot-base';
  base.style.width = `${plan.base.width.toFixed(1)}px`;
  base.style.height = `${plan.base.height.toFixed(1)}px`;
  base.style.left = `${(-plan.base.width / 2).toFixed(1)}px`;
  base.style.top = `${(-plan.base.height * (14 / 112)).toFixed(1)}px`;
  base.innerHTML = robotBaseSvg();
  rig.append(base);

  const upper = document.createElement('span');
  upper.className = 'robot-link robot-upper';
  upper.style.width = `${plan.upperLength.toFixed(1)}px`;
  upper.style.height = `${plan.thickness.toFixed(1)}px`;
  rig.append(upper);

  const fore = document.createElement('span');
  fore.className = 'robot-link robot-fore';
  fore.style.width = `${plan.foreLength.toFixed(1)}px`;
  fore.style.height = `${plan.foreThickness.toFixed(1)}px`;
  fore.innerHTML = '<span class="robot-pivot robot-pivot-elbow"></span>';
  rig.append(fore);

  const gripper = document.createElement('span');
  gripper.className = 'robot-gripper';
  gripper.innerHTML =
    '<span class="robot-palm"></span>' +
    '<span class="robot-jaw robot-jaw-left"></span>' +
    '<span class="robot-jaw robot-jaw-right"></span>' +
    '<span class="robot-led"></span>' +
    '<span class="robot-pivot robot-pivot-wrist"></span>';
  rig.append(gripper);

  const shoulderPivot = document.createElement('span');
  shoulderPivot.className = 'robot-pivot robot-pivot-shoulder';
  rig.append(shoulderPivot);
  layer.append(rig);

  const rigFrames: Keyframe[] = plan.base.keys.map((key) => ({
    offset: clamp(key.at / plan.duration, 0, 1),
    transform: `translate(${key.x.toFixed(1)}px, ${shoulder.y.toFixed(1)}px)`,
  }));
  rig.style.transform = String(rigFrames[0]?.transform ?? 'none');
  animate(rig, rigFrames, 0, plan.duration, 'linear');

  const upperFrames: Keyframe[] = [];
  const foreFrames: Keyframe[] = [];
  const gripperFrames: Keyframe[] = [];
  const leftJawFrames: Keyframe[] = [];
  const rightJawFrames: Keyframe[] = [];
  const closedOffset = tileSize * 0.58;
  const openOffset = tileSize * 0.94;
  const sampleStep = 24;
  // Sample on a fixed grid and also exactly at every key, so a corner of the path is never cut.
  const times = new Set<number>();
  for (let sample = 0; sample < plan.duration; sample += sampleStep) times.add(sample);
  for (const key of plan.keys) times.add(clamp(key.at, 0, plan.duration));
  times.add(plan.duration);
  const poses = [...times]
    .sort((a, b) => a - b)
    .map((at) => ({ at, pose: robotPoseAt(plan, at) }));
  // atan2 wraps at 180 degrees; unwrap the angles so a turn never spins the long way round in one frame.
  for (let index = 1; index < poses.length; index += 1) {
    const before = poses[index - 1]!.pose;
    const pose = poses[index]!.pose;
    pose.upperAngle += 360 * Math.round((before.upperAngle - pose.upperAngle) / 360);
    pose.foreAngle += 360 * Math.round((before.foreAngle - pose.foreAngle) / 360);
  }
  const same = (a: RobotPose, b: RobotPose): boolean =>
    Math.abs(a.upperAngle - b.upperAngle) < 0.02 &&
    Math.abs(a.foreAngle - b.foreAngle) < 0.02 &&
    Math.abs(a.wrist.x - b.wrist.x) < 0.05 &&
    Math.abs(a.wrist.y - b.wrist.y) < 0.05 &&
    Math.abs(a.open - b.open) < 0.002;
  for (const [index, entry] of poses.entries()) {
    // A frame in the middle of a held pose adds nothing: the frames either side already agree.
    const before = poses[index - 1]?.pose;
    const after = poses[index + 1]?.pose;
    if (before && after && same(before, entry.pose) && same(entry.pose, after)) continue;
    const { at, pose } = entry;
    const offset = clamp(at / plan.duration, 0, 1);
    const elbowX = pose.elbow.x - shoulder.x;
    const elbowY = pose.elbow.y - shoulder.y;
    const wristX = pose.wrist.x - shoulder.x;
    const wristY = pose.wrist.y - shoulder.y;
    upperFrames.push({
      offset,
      transform: `translate(0px, ${(-plan.thickness / 2).toFixed(1)}px) rotate(${pose.upperAngle.toFixed(2)}deg)`,
    });
    foreFrames.push({
      offset,
      transform: `translate(${elbowX.toFixed(1)}px, ${(elbowY - plan.foreThickness / 2).toFixed(1)}px) rotate(${pose.foreAngle.toFixed(2)}deg)`,
    });
    gripperFrames.push({
      offset,
      transform: `translate(${wristX.toFixed(1)}px, ${wristY.toFixed(1)}px)`,
    });
    const jawOffset = lerp(closedOffset, openOffset, pose.open);
    leftJawFrames.push({ offset, transform: `translateX(${(-jawOffset).toFixed(1)}px)` });
    rightJawFrames.push({ offset, transform: `translateX(${jawOffset.toFixed(1)}px)` });
  }
  animate(upper, upperFrames, 0, plan.duration, 'linear');
  animate(fore, foreFrames, 0, plan.duration, 'linear');
  animate(gripper, gripperFrames, 0, plan.duration, 'linear');
  const leftJaw = gripper.querySelector('.robot-jaw-left');
  const rightJaw = gripper.querySelector('.robot-jaw-right');
  if (leftJaw) animate(leftJaw, leftJawFrames, 0, plan.duration, 'linear');
  if (rightJaw) animate(rightJaw, rightJawFrames, 0, plan.duration, 'linear');

  for (const pick of plan.picks) {
    const tile = stage.tiles[pick.tile];
    const cell = cells[pick.tile];
    if (!tile || !cell) continue;
    const copy = tileCopy(cell, tile);
    copy.classList.add('robot-picked-tile');
    layer.append(copy);
    taken.add(cell);

    const carryMs = Math.max(1, pick.placeAt - pick.pickupAt);
    const samples = Math.max(2, Math.ceil(carryMs / sampleStep));
    const frames: Keyframe[] = [];
    for (let step = 0; step <= samples; step += 1) {
      const amount = step / samples;
      const at = pick.pickupAt + carryMs * amount;
      const pose = robotPoseAt(plan, at);
      const turn = pick.stack.rotation * clamp((amount - 0.55) / 0.45, 0, 1);
      frames.push({
        offset: amount,
        transform: `translate(${(pose.grip.x - tile.x).toFixed(1)}px, ${(pose.grip.y - tile.y).toFixed(1)}px) rotate(${turn.toFixed(1)}deg)`,
      });
    }
    animate(copy, frames, pick.pickupAt, carryMs, 'linear');
    if (plan.variant !== 'toss') continue;
    // Let go: it drops past the bottom of the board, turning as it falls.
    const held = String(frames[frames.length - 1]?.transform ?? 'none');
    const fall = stage.table.bottom - pick.stack.y + tile.size * 1.5;
    const away = plan.side === 'left' ? 1 : -1;
    animate(
      copy,
      [
        { transform: held, opacity: 1 },
        {
          transform: `translate(${(pick.stack.x - tile.x + away * tile.size * 0.6).toFixed(1)}px, ${(pick.stack.y - tile.y + fall).toFixed(1)}px) rotate(${away * 200}deg)`,
          opacity: 0,
        },
      ],
      pick.dropAt + 40,
      760,
      'cubic-bezier(0.5, 0, 0.9, 0.6)',
      1,
      'forwards',
    );
  }

  return taken;
}
