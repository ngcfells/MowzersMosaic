/**
 * The helping paw. When "Show me" marks a hint's squares, a cat's paw reaches in from the edge of the
 * board, taps the square once and is gone again, in under half a second.
 *
 * It is the arm of the new-puzzle shuffle (cat-arm.ts), with a motion of its own. The paw is drawn inside
 * a box laid over the board's frame and clipped to it, so it comes out from under the frame's nearer side,
 * runs along the hinted square's own row and can never reach the words or buttons around the board. It
 * takes no taps: the board underneath answers as if it were not there.
 */

import { CAT_COATS, catArmSvg, type CatCoat } from './cat-arm';
import {
  type Box,
  type Point,
  type SweepActor,
  clamp,
  easeInCubic,
  easeOutCubic,
  lerp,
  mountSweepActor,
  ramp,
} from './sweep';

/** One tap, in milliseconds from the moment the paw starts: in, a press on the square, and out. */
export const HINT_PAW_TIMELINE = {
  reachEnd: 170,
  press: [170, 260],
  leave: [290, 470],
  duration: 470,
} as const;

/** The paw's box against one square of a Large board: the paw itself is a little narrower than its box. */
const PAW_PER_BOARD = 0.115;
/** How far from the end of the arm the middle of the paw is, as a share of the arm's thickness. */
const PAW_MIDDLE = 0.5;

export interface HintPawOptions {
  /** The hinted square, on screen. */
  cell: Box;
  /** The whole board, on screen: the paw is sized against it. */
  board: Box;
  /** The board's frame on screen (its viewport). The paw comes out from under its edge and stays inside it. */
  table: Box;
  /** The board's scene scale (`sceneScale` of its columns): 1 on a Large board. */
  scale: number;
  coat?: CatCoat;
}

export interface HintPawPlan {
  /** The box the paw is drawn in and clipped to, on screen: the board's frame. */
  clip: Box;
  /** The side of the frame it comes from: the one nearer the square. */
  side: 'left' | 'right';
  /** The height of the arm's picture, in pixels. */
  thickness: number;
  /** Where the middle of the paw comes down, on screen: the middle of the square. */
  tap: Point;
  /** When it comes down, in ms from the start. */
  tapAt: number;
  duration: number;
  /** The arm, placed inside `clip`. */
  actor: SweepActor;
}

/**
 * Plans one tap. Null when the square is not in view (a zoomed board scrolled away from it), since a paw
 * patting somewhere else would only mislead.
 */
export function planHintPaw(options: HintPawOptions): HintPawPlan | null {
  const { cell, board, table, scale } = options;
  const t = HINT_PAW_TIMELINE;
  const x = (cell.left + cell.right) / 2;
  const y = (cell.top + cell.bottom) / 2;
  if (!(table.right > table.left && table.bottom > table.top)) return null;
  if (x < table.left || x > table.right || y < table.top || y > table.bottom) return null;

  const side = x - table.left <= table.right - x ? 'left' : 'right';
  const thickness = clamp((board.right - board.left) * PAW_PER_BOARD * scale, 26 * scale, 84 * scale);
  // From the frame's edge to the middle of the square, and on to where the end of the arm must be.
  const reach = (side === 'left' ? x - table.left : table.right - x) + thickness * PAW_MIDDLE;
  const length = Math.round(reach + thickness * 0.9 + 40);
  const hidden = -(thickness * 0.2 + 14);
  // It comes in a touch off its line and straightens as it lands, like an arm, not a piston.
  const tilt = (y - (table.top + table.bottom) / 2 <= 0 ? 1 : -1) * 4;
  const coat = options.coat ?? CAT_COATS[0]!;

  const actor: SweepActor = {
    kind: 'cat-arm',
    start: 0,
    duration: t.duration,
    length,
    thickness,
    edge: { x: side === 'left' ? 0 : table.right - table.left, y: y - table.top },
    heading: side === 'left' ? 0 : 180,
    mirror: false,
    refSpeed: 600,
    halfWidth: (distance: number) => (distance >= length - thickness * 1.05 ? thickness * 0.46 : thickness * 0.33),
    pose: (local: number) => {
      const out = easeOutCubic(ramp(local, 0, t.reachEnd)) * (1 - easeInCubic(ramp(local, t.leave[0], t.leave[1])));
      const pressing = local > t.press[0] && local < t.press[1];
      const press = pressing ? Math.sin(Math.PI * ramp(local, t.press[0], t.press[1])) * thickness * 0.1 : 0;
      return {
        pivot: lerp(hidden, reach, out) + press - length,
        swing: tilt * (1 - out),
        contact: pressing,
      };
    },
    svg: () => catArmSvg({ thickness, length, unit: thickness / 100 }, coat),
  };
  return {
    clip: { left: table.left, top: table.top, right: table.right, bottom: table.bottom },
    side,
    thickness,
    tap: { x, y },
    tapAt: (t.press[0] + t.press[1]) / 2,
    duration: t.duration,
    actor,
  };
}

/**
 * Shows the tap on `layer` (a layer fixed over the whole screen that takes no pointer events). The paw
 * takes itself away when it has gone, whatever the player does meanwhile; the function returned takes it
 * away at once.
 */
export function playHintPaw(layer: HTMLElement, plan: HintPawPlan): () => void {
  const box = document.createElement('div');
  box.className = 'hint-paw';
  box.dataset.side = plan.side;
  box.style.left = `${plan.clip.left.toFixed(1)}px`;
  box.style.top = `${plan.clip.top.toFixed(1)}px`;
  box.style.width = `${(plan.clip.right - plan.clip.left).toFixed(1)}px`;
  box.style.height = `${(plan.clip.bottom - plan.clip.top).toFixed(1)}px`;
  mountSweepActor(box, plan.actor);
  layer.append(box);
  const remove = () => {
    clearTimeout(timer);
    box.remove();
  };
  const timer = setTimeout(remove, plan.duration + 80);
  return remove;
}
