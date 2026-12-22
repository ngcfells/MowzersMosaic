/**
 * The paw-print stamp (rubber stamp win, variant `paw-print`): the round Solved stamp lands as it always does, then a
 * cat's arm comes down from the top of the screen and presses an inked paw print beside it. The arm goes back the way
 * it came, and the print stays up as long as the stamp does.
 *
 * The planner is pure (the view and a random source in, places and timings out) so it can be tested. Like the stamp
 * itself, everything is sized to the screen. Reduced motion never gets here: the app skips the win effects.
 */
import type { AudioEngine, SoundCue, VoiceCue } from '../audio/engine';
import { catArmSvg, pickCatCoat, type CatCoat } from './cat-arm';
import { CREW_BADGES } from './pets';
import { animate } from './scenes';
import {
  clamp,
  easeInCubic,
  easeOutCubic,
  lerp,
  mountSweepActor,
  ramp,
  type Point,
  type Size,
  type SweepActor,
} from './sweep';

type Random = () => number;

/** The stamp's own animation (`stamp-press` in effects.css) runs this long, and fades over its last tenth. */
export const STAMP_MS = 5000;

/** Milliseconds from the moment the stamp starts to drop. The stamp has landed and settled by 420. */
export const PAW_STAMP_TIMELINE = {
  /** The arm comes in, the paw held just short of the paper. */
  reach: [760, 1240],
  /** It comes down on the paper, and rocks a little while it is held there, to ink every toe. */
  press: 1340,
  lift: 1640,
  leave: [1680, 2080],
  /** The print fades with the stamp. */
  fade: [STAMP_MS * 0.9, STAMP_MS],
} as const;

/** The paw comes down on the paper in this long. */
const PRESS_MS = 90;
/** The paw (pad and toes) is this share of the arm's thickness across, and its middle this far back from the tip. */
const PAW_ACROSS = 0.84;
const PAW_MIDDLE = 0.49;
/** The print against the stamp: this share of the stamp across. */
const PRINT_SHARE = 0.44;
/** The print is drawn 140 x 126, toes up. */
const PRINT_ASPECT = 126 / 140;
/** How far the held paw rocks, in degrees about the shoulder. */
const ROCK = 0.5;

/** Across the round stamp: `clamp(180px, 30vmin, 320px)` in effects.css. */
export function stampSize(view: Size): number {
  return clamp(Math.min(view.width, view.height) * 0.3, 180, 320);
}

export interface PawStampPlan {
  /** Which side of the stamp the print goes: left (-1) or right (1). The arm comes from above on that side. */
  side: 1 | -1;
  /** The middle of the Solved stamp, in percent of the view, as the stamp is placed. */
  stamp: Point;
  /** The print: its middle, how far across it is, and how far it is turned (its toes point the way the arm does). */
  print: Point & { size: number; turn: number };
  /** The arm that presses it. Its shoulder never comes on screen. */
  arm: SweepActor;
  coat: CatCoat;
  pressAt: number;
  /** When the arm is out of sight again, and when the print has faded. */
  goneAt: number;
  endAt: number;
  sounds: SoundCue[];
  voices: VoiceCue[];
}

export function planPawStamp(view: Size, random: Random = Math.random): PawStampPlan {
  const t = PAW_STAMP_TIMELINE;
  const across = stampSize(view);
  const side: 1 | -1 = random() < 0.5 ? -1 : 1;
  // The stamp stands a little to the other side, to leave the print its room.
  const stamp = { x: 50 - side * 7 + (random() - 0.5) * 3, y: 38 + (random() - 0.5) * 6 };
  const middle = { x: (stamp.x / 100) * view.width, y: (stamp.y / 100) * view.height };
  const size = across * PRINT_SHARE;
  const x = clamp(middle.x + side * (across * 0.5 + size * 0.34), size * 0.5 + 6, view.width - size * 0.5 - 6);
  const y = middle.y + across * (0.16 + random() * 0.12);

  // The arm leans in from above on the print's side, so it lies away from the stamp.
  const heading = 90 + side * (12 + random() * 10);
  const way = { x: Math.cos((heading * Math.PI) / 180), y: Math.sin((heading * Math.PI) / 180) };
  const depth = y / way.y;
  const thickness = size / PAW_ACROSS;
  const hidden = -(thickness * 0.2 + 14);
  const down = depth + thickness * PAW_MIDDLE;
  const raised = thickness * 0.16;
  const length = Math.round(down + thickness * 0.9 + 40);
  const coat = pickCatCoat(random());

  const arm: SweepActor = {
    kind: 'cat-arm',
    start: 0,
    duration: t.leave[1],
    length,
    thickness,
    edge: { x: x - way.x * depth, y: 0 },
    heading,
    mirror: false,
    refSpeed: 600,
    halfWidth: () => thickness * 0.46,
    pose: (local) => {
      const reach = easeOutCubic(ramp(local, t.reach[0], t.reach[1]));
      const press = easeInCubic(ramp(local, t.press - PRESS_MS, t.press));
      const leave = easeInCubic(ramp(local, t.leave[0], t.leave[1]));
      const tip = lerp(lerp(hidden, down - raised, reach) + raised * press, hidden, leave);
      const rock = Math.sin(Math.PI * 2 * ramp(local, t.press, t.lift)) * ROCK * (1 - leave);
      return { pivot: tip - length, swing: side * rock, contact: false };
    },
    svg: () => catArmSvg({ thickness, length, unit: thickness / 100 }, coat),
  };

  return {
    side,
    stamp,
    print: { x, y, size, turn: heading + 90 },
    arm,
    coat,
    pressAt: t.press,
    goneAt: t.leave[1],
    endAt: t.fade[1],
    sounds: [
      { at: t.reach[0], sound: 'swish' },
      { at: t.press, sound: 'stamp' },
    ],
    voices: [{ at: t.press, voice: 'smack', rate: 0.9, level: 0.4 }],
  };
}

/** Where the middle of the paw is at a moment: the print goes where this is as the paw comes down. */
export function pawAt(plan: PawStampPlan, time: number): Point {
  const { arm } = plan;
  const pose = arm.pose(clamp(time - arm.start, 0, arm.duration));
  const turn = ((arm.heading + pose.swing) * Math.PI) / 180;
  const heading = (arm.heading * Math.PI) / 180;
  const along = arm.length - arm.thickness * PAW_MIDDLE;
  return {
    x: arm.edge.x + Math.cos(heading) * pose.pivot + Math.cos(turn) * along,
    y: arm.edge.y + Math.sin(heading) * pose.pivot + Math.sin(turn) * along,
  };
}

const PRINT_SVG =
  '<svg viewBox="-70 -62 140 126" aria-hidden="true" focusable="false">' + `${CREW_BADGES.cat.paw}</svg>`;

/**
 * Presses the print. Call it as the stamp starts to drop (when the win sheet opens), so the two keep time. The arm and
 * the print take themselves away when they are done.
 */
export function playPawStamp(
  layer: HTMLElement,
  plan: PawStampPlan,
  audio?: Pick<AudioEngine, 'playEffect' | 'playVoice'>,
): void {
  const t = PAW_STAMP_TIMELINE;
  const { print } = plan;
  const mark = document.createElement('span');
  mark.className = 'paw-print';
  const height = print.size * PRINT_ASPECT;
  mark.style.left = `${(print.x - print.size / 2).toFixed(1)}px`;
  mark.style.top = `${(print.y - height / 2).toFixed(1)}px`;
  mark.style.width = `${print.size.toFixed(1)}px`;
  mark.style.height = `${height.toFixed(1)}px`;
  mark.innerHTML = PRINT_SVG;
  layer.append(mark);
  const turned = (scale: number) => `rotate(${print.turn.toFixed(1)}deg) scale(${scale})`;
  animate(
    mark,
    [
      { offset: 0, opacity: 0, transform: turned(1.06) },
      { offset: (plan.pressAt - 1) / plan.endAt, opacity: 0, transform: turned(1.06) },
      { offset: plan.pressAt / plan.endAt, opacity: 0.92, transform: turned(1) },
      { offset: t.fade[0] / plan.endAt, opacity: 0.92, transform: turned(1) },
      { offset: 1, opacity: 0, transform: turned(1.02) },
    ],
    0,
    plan.endAt,
  );
  const arm = mountSweepActor(layer, plan.arm);
  window.setTimeout(() => arm.remove(), plan.goneAt + 80);
  window.setTimeout(() => mark.remove(), plan.endAt + 80);
  if (!audio) return;
  // Sounds stop with the effect: nothing plays once the layer has been cleared.
  for (const cue of plan.sounds) {
    window.setTimeout(() => {
      if (mark.isConnected) audio.playEffect(cue.sound);
    }, cue.at);
  }
  for (const cue of plan.voices) {
    window.setTimeout(() => {
      if (mark.isConnected) audio.playVoice(cue.voice, cue.rate, cue.level);
    }, cue.at);
  }
}
