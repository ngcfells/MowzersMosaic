/**
 * The helping paw. When "Show me" marks a hint's squares, a cat's paw reaches in from the edge of the board and shows what
 * happens (TAF's idea, 2026-12-23): first it tap-taps the clues the hint comes from, then it goes over the squares that are
 * filled, and then over those that are cleared. It leaves the board after each of the three, and a pass with nothing to
 * tap is left out. Each square changes as the paw comes down on it.
 *
 * It is the arm of the new-puzzle shuffle (cat-arm.ts), with a motion of its own. The paw is drawn inside a box laid over
 * the board's frame and clipped to it, so it comes out from under the frame's nearer side, runs along the row of the square
 * it taps and can never reach the words or buttons around the board. It takes no taps: the board underneath answers as if
 * it were not there.
 */

import { CAT_COATS, catArmSvg, type CatCoat } from './cat-arm';
import {
  type Box,
  type SweepActor,
  clamp,
  easeInCubic,
  easeOutCubic,
  lerp,
  mountSweepActor,
  ramp,
} from './sweep';

/** One pass over a single square, in milliseconds from the moment the paw starts: in, a press on it, and out. */
export const HINT_PAW_TIMELINE = {
  reachEnd: 320,
  press: [320, 470],
  leave: [510, 770],
  duration: 770,
} as const;
/** From one square to the next: slow enough to follow, and quicker for many, so that no pass is long (owner, 2026-12-23). */
const STEP_MS = [130, 280] as const;
const ALL_STEPS_MS = 1700;
/** The second tap of a tap-tap comes this long after the first. */
const AGAIN_MS = 200;
/** After a tap-tap the paw draws back beside the clue and rests there, so that it can be read before anything changes. */
export const REST_MS = 650;
/** The paw is gone for this long between two passes. */
export const PAUSE_MS = 380;

/** The paw's box against one square of a Large board: the paw itself is a little narrower than its box. */
const PAW_PER_BOARD = 0.115;
/** How far from the end of the arm the middle of the paw is, as a share of the arm's thickness. */
const PAW_MIDDLE = 0.5;

export interface HintPawOptions {
  /** The squares to tap, on screen. */
  cells: readonly Box[];
  /** Two for a tap-tap. */
  presses?: 1 | 2;
  /** The whole board, on screen: the paw is sized against it. */
  board: Box;
  /** The board's frame on screen (its viewport). The paw comes out from under its edge and stays inside it. */
  table: Box;
  /** The board's scene scale (`sceneScale` of its columns): 1 on a Large board. */
  scale: number;
  coat?: CatCoat;
}

export interface PawTap {
  /** Which of `cells`. */
  cell: number;
  /** Where the middle of the paw comes down, on screen: the middle of the square. */
  x: number;
  y: number;
  /** When it comes down, in ms from the start. */
  at: number;
}

export interface HintPawPlan {
  /** The box the paw is drawn in and clipped to, on screen: the board's frame. */
  clip: Box;
  /** The side of the frame it comes from: the one nearer the squares. */
  side: 'left' | 'right';
  /** The height of the arm's picture, in pixels. */
  thickness: number;
  /** In the order they are tapped. */
  taps: PawTap[];
  duration: number;
  /** The arm, placed inside `clip` on the row of the first tap. */
  actor: SweepActor;
  /** How far down from there it is, over time: it changes rows between taps. */
  rows: { at: number; down: number }[];
}

/**
 * Plans one pass. Squares out of view (a zoomed board scrolled away from them) are left out, since a paw patting somewhere
 * else would only mislead. Null when none is in view.
 */
export function planHintPaw(options: HintPawOptions): HintPawPlan | null {
  const { cells, presses = 1, board, table, scale } = options;
  const t = HINT_PAW_TIMELINE;
  if (!(table.right > table.left && table.bottom > table.top)) return null;
  const spots = cells
    .map(({ left, right, top, bottom }, cell) => ({ cell, x: (left + right) / 2, y: (top + bottom) / 2, height: bottom - top }))
    .filter(({ x, y }) => x >= table.left && x <= table.right && y >= table.top && y <= table.bottom);
  if (spots.length === 0) return null;

  const middle = spots.reduce((sum, { x }) => sum + x, 0) / spots.length;
  const side = middle - table.left <= table.right - middle ? 'left' : 'right';
  // Row by row from the top: out along the first, back along the next.
  const rowOf = ({ y, height }: { y: number; height: number }) => Math.round(y / Math.max(1, height));
  const rowsUsed = [...new Set(spots.map(rowOf))].sort((a, b) => a - b);
  const out = side === 'left' ? 1 : -1;
  spots.sort((a, b) => {
    const [rowA, rowB] = [rowOf(a), rowOf(b)];
    if (rowA !== rowB) return rowA - rowB;
    return (a.x - b.x) * out * (rowsUsed.indexOf(rowA) % 2 === 0 ? 1 : -1);
  });

  const pressMs = t.press[1] - t.press[0];
  const held = pressMs + (presses - 1) * AGAIN_MS;
  const step = clamp(ALL_STEPS_MS / spots.length, STEP_MS[0], STEP_MS[1]) + (presses - 1) * (AGAIN_MS + REST_MS * 0.6);
  // With many squares the paw brushes over them: the press is short, and most of the time it is on its way.
  const down = spots.length > 1 ? (presses === 2 ? step * 0.72 : Math.min(held, step * 0.55)) : held;
  const taps = spots.map(({ cell, x, y }, index): PawTap => ({ cell, x, y, at: t.reachEnd + index * step + pressMs / 2 }));
  const landed = taps.map((_, index) => t.reachEnd + index * step);
  const leave = landed.at(-1)! + held + (t.leave[0] - t.press[1]) + (presses - 1) * REST_MS;
  const duration = leave + (t.leave[1] - t.leave[0]);

  const thickness = clamp((board.right - board.left) * PAW_PER_BOARD * scale, 26 * scale, 84 * scale);
  // From the frame's edge to the middle of each square, and on to where the end of the arm must be.
  const reaches = taps.map(({ x }) => (side === 'left' ? x - table.left : table.right - x) + thickness * PAW_MIDDLE);
  const length = Math.round(Math.max(...reaches) + thickness * 0.9 + 40);
  const hidden = -(thickness * 0.2 + 14);
  const first = taps[0]!;
  // It comes in a touch off its line and straightens as it lands, like an arm, not a piston.
  const tilt = (first.y - (table.top + table.bottom) / 2 <= 0 ? 1 : -1) * 4;
  const coat = options.coat ?? CAT_COATS[0]!;

  /** Which tap it is at or on its way from, and how far it is to the next one. */
  const between = (local: number): { index: number; share: number } => {
    let index = 0;
    while (index < landed.length - 1 && local >= landed[index + 1]!) index += 1;
    if (index === landed.length - 1) return { index, share: 0 };
    return { index, share: ramp(local, landed[index]! + down, landed[index + 1]!) };
  };
  const smooth = (share: number) => share * share * (3 - 2 * share);

  const actor: SweepActor = {
    kind: 'cat-arm',
    start: 0,
    duration,
    length,
    thickness,
    edge: { x: side === 'left' ? 0 : table.right - table.left, y: first.y - table.top },
    heading: side === 'left' ? 0 : 180,
    mirror: false,
    refSpeed: 600,
    halfWidth: (distance: number) => (distance >= length - thickness * 1.05 ? thickness * 0.46 : thickness * 0.33),
    pose: (local: number) => {
      const inOut = easeOutCubic(ramp(local, 0, t.reachEnd)) * (1 - easeInCubic(ramp(local, leave, duration)));
      const { index, share } = between(local);
      const reach = lerp(reaches[index]!, reaches[index + 1] ?? reaches[index]!, smooth(share));
      const since = local - landed[index]!;
      const again = presses === 2 && since > AGAIN_MS ? since - AGAIN_MS : since;
      const span = Math.min(pressMs, spots.length > 1 && presses === 1 ? down : pressMs);
      const pressing = local > landed[0]! && again > 0 && again < span;
      const back = presses === 2 ? smooth(ramp(since, held, held + 170)) * (1 - smooth(share)) * thickness * 1.05 : 0;
      const press = pressing ? Math.sin(Math.PI * (again / span)) * thickness * 0.1 : 0;
      return {
        pivot: lerp(hidden, reach - back, inOut) + press - length,
        swing: tilt * (1 - inOut),
        contact: pressing,
      };
    },
    svg: () => catArmSvg({ thickness, length, unit: thickness / 100 }, coat),
  };
  return {
    clip: { left: table.left, top: table.top, right: table.right, bottom: table.bottom },
    side,
    thickness,
    taps,
    duration,
    actor,
    rows: taps.flatMap(({ y }, index) => [
      { at: landed[index]!, down: y - first.y },
      { at: index === taps.length - 1 ? duration : landed[index]! + down, down: y - first.y },
    ]),
  };
}

/**
 * Shows one pass on `layer` (a layer fixed over the whole screen that takes no pointer events). The paw takes itself away
 * when it has gone, whatever the player does meanwhile; the function returned takes it away at once.
 */
export function playHintPaw(layer: HTMLElement, plan: HintPawPlan): () => void {
  const box = document.createElement('div');
  box.className = 'hint-paw';
  box.dataset.side = plan.side;
  box.style.left = `${plan.clip.left.toFixed(1)}px`;
  box.style.top = `${plan.clip.top.toFixed(1)}px`;
  box.style.width = `${(plan.clip.right - plan.clip.left).toFixed(1)}px`;
  box.style.height = `${(plan.clip.bottom - plan.clip.top).toFixed(1)}px`;
  const rows = document.createElement('div');
  rows.className = 'hint-paw-rows';
  mountSweepActor(rows, plan.actor);
  box.append(rows);
  layer.append(box);
  if (plan.rows.some(({ down }) => down !== 0) && typeof rows.animate === 'function') {
    rows.animate(
      [{ at: 0, down: 0 }, ...plan.rows].map(({ at, down }) => ({ offset: clamp(at / plan.duration, 0, 1), transform: `translateY(${down.toFixed(1)}px)`, easing: 'ease-in-out' })),
      { duration: plan.duration, fill: 'both' },
    );
  }
  const remove = () => {
    clearTimeout(timer);
    box.remove();
  };
  const timer = setTimeout(remove, plan.duration + 80);
  return remove;
}

/** One pass of the paw over some squares of the board. */
export interface PawPass {
  /** The squares, by index. */
  cells: readonly number[];
  presses: 1 | 2;
  /** The paw is on a square now. */
  onTap: (cell: number) => void;
}

/**
 * Plays the passes one after the other. A pass is planned only as it starts, because the board may have moved by then. The
 * function returned stops it all at once. `done` is called at the end either way, once.
 */
export function playPawPasses(
  passes: readonly PawPass[],
  plan: (pass: PawPass) => HintPawPlan | null,
  play: (plan: HintPawPlan) => () => void,
  done: () => void,
): () => void {
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let stopPaw: (() => void) | null = null;
  let over = false;
  const after = (ms: number, run: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      run();
    }, ms);
    timers.add(timer);
  };
  const finish = () => {
    if (over) return;
    over = true;
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    stopPaw?.();
    done();
  };
  const next = (index: number) => {
    const pass = passes[index];
    if (!pass) {
      finish();
      return;
    }
    const planned = plan(pass);
    // Squares that are out of view change without the paw.
    const seen = new Set(planned?.taps.map(({ cell }) => cell));
    for (const [place, cell] of pass.cells.entries()) if (!seen.has(place)) pass.onTap(cell);
    if (!planned) {
      next(index + 1);
      return;
    }
    stopPaw = play(planned);
    for (const { cell, at } of planned.taps) after(at, () => pass.onTap(pass.cells[cell]!));
    after(planned.duration + (index < passes.length - 1 ? PAUSE_MS : 0), () => next(index + 1));
  };
  next(0);
  return finish;
}
