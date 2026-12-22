/**
 * The idle nap. When a board in play has not been touched for three minutes, the helper cat pads in from
 * under the edge of the board's frame, turns round and curls up asleep in the room the board leaves free
 * beside it (under it, where the spare room is there). At the next tap or key it stretches and walks out
 * the way it came.
 *
 * It never lies, walks or stretches over a square: the planner only uses free room inside the frame, and
 * where there is none (a board zoomed in, or one that fills its frame both ways) no cat comes. It is
 * drawn on a layer that takes no taps, so the tap that wakes it marks its square as usual.
 *
 * Three parts: `NapWatch` keeps the time (no page needed), `planCatNap` finds the place (no page needed),
 * and `playCatNap` draws the cat.
 */

import { catSideSvg } from './pets';
import { catAsleepSvg } from './quiet-cats';
import { type Box, type Size, clamp, lerp } from './sweep';

/** How long a board must be left alone before the cat comes. */
export const NAP_IDLE_MS = 180_000;

/* ------------------------------------------------------------------ the wait */

export interface NapWatchDeps {
  /** How long the player must be away, in ms. Asked each time the wait starts. */
  idleMs(): number;
  /** True when a cat may come now: an unsolved board in play, nothing open over it, motion allowed. */
  canNap(): boolean;
  /** Brings the cat in. False when there is nowhere for it to lie. */
  start(): boolean;
  /** The player is back: the sleeping cat stretches and leaves. */
  wake(): void;
  /** The board has changed under it: any cat is taken away at once. */
  clear(): void;
}

/**
 * Counts the quiet time. Every tap or key is a `poke`: it wakes the cat if one is asleep and starts the
 * wait again. When the wait runs out and a cat may come, one does; when it may not (a dialog is open, the
 * board is solved, there is no room), the wait simply starts again.
 */
export class NapWatch {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private asleep = false;

  constructor(private readonly deps: NapWatchDeps) {}

  /** True from the moment the cat is sent for until the player comes back. */
  get napping(): boolean {
    return this.asleep;
  }

  /** The player did something. Never stops what they did: it only keeps the time. */
  poke(): void {
    if (this.asleep) {
      this.asleep = false;
      this.deps.wake();
    }
    this.arm();
  }

  /** The board changed under the cat (a new board, a new size): away with it at once, and wait again. */
  reset(): void {
    this.asleep = false;
    this.deps.clear();
    this.arm();
  }

  /** Stops waiting, and takes any cat away. */
  stop(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.asleep = false;
    this.deps.clear();
  }

  private arm(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    const wait = this.deps.idleMs();
    this.timer = setTimeout(() => this.due(), Number.isFinite(wait) && wait > 0 ? wait : NAP_IDLE_MS);
  }

  private due(): void {
    this.timer = null;
    if (this.deps.canNap() && this.deps.start()) {
      this.asleep = true;
      return;
    }
    this.arm();
  }
}

/* ----------------------------------------------------------------- the place */

/** The cat against a Large board: two squares long. Its pictures are 100 x 60. */
const NAP_PER_BOARD = 0.2;
const NAP_ASPECT = 0.6;
/** The smallest cat worth drawing, in pixels across: 24 high. */
export const NAP_LEAST = 40;
/** Kept clear of the frame's own edge, and of the board. */
const NAP_INSET = 4;
const NAP_GAP = 3;
/** How much longer than its picture the cat is at the top of its stretch. */
export const NAP_STRETCH = 1.14;
/** Walking speeds, in cat lengths a second: padding in, and trotting off. */
const NAP_PACE = 1.5;
const NAP_TROT = 2.6;

/** The parts of the cat's coming and going that do not depend on the distance, in ms. */
export const NAP_TIMELINE = {
  /** Turning round on the spot. */
  turn: 240,
  /** Lying down: the walking cat gives way to the sleeping one. */
  settle: 420,
  /** Getting up with a long stretch. */
  stretch: 560,
  /** One swing of the legs and back, walking in and trotting out. */
  stride: 440,
  trot: 300,
} as const;

export interface NapOptions {
  /** The whole board, on screen. */
  board: Box;
  /** The board's frame on screen (its viewport). The cat stays inside it. */
  table: Box;
  /** The window. */
  view: Size;
  /** The board's scene scale (`sceneScale` of its columns): 1 on a Large board. */
  scale: number;
  random?: () => number;
}

export interface NapPlan {
  /** The box the cat is drawn in and clipped to, on screen: the board's frame. */
  clip: Box;
  /** Where it sleeps: at the board's side, or under it. */
  spot: 'beside' | 'below';
  /** The side of the frame it comes in from, and leaves by. */
  from: 'left' | 'right';
  /** The size of its picture, in pixels. */
  width: number;
  height: number;
  /** Where it sleeps, on screen. */
  bed: Box;
  /** Where the left edge of its picture is before it comes in: out of sight past the frame's edge. */
  startLeft: number;
  /** Everything it ever covers, walking, stretching and asleep. No square is inside it. */
  lane: Box;
  /** How long it takes to pad in, and to trot out again, in ms. */
  walkMs: number;
  leaveMs: number;
}

/**
 * Finds the cat a place to sleep and a way to it, or null when the board leaves no room. The place is on
 * the floor of the frame, at the board's side when there is room there (as on a wide screen) and under
 * the board otherwise (as on a phone held upright); the way in runs along the same strip of floor, from
 * the frame's edge.
 */
export function planCatNap(options: NapOptions): NapPlan | null {
  const { board, table, view, scale } = options;
  const random = options.random ?? Math.random;
  // The room it may use: the inside of the frame, as far as that is on screen.
  const room: Box = {
    left: Math.max(table.left, 0) + NAP_INSET,
    top: Math.max(table.top, 0) + NAP_INSET,
    right: Math.min(table.right, view.width) - NAP_INSET,
    bottom: Math.min(table.bottom, view.height) - NAP_INSET,
  };
  const boardWidth = board.right - board.left;
  const wide = room.right - room.left;
  const tall = room.bottom - room.top;
  if (!(boardWidth > 0 && wide > 0 && tall > 0 && scale > 0)) return null;
  // A board zoomed in past its frame is scrolled about, with scroll bars along the frame: no cat there.
  if (
    board.left < table.left - 1 ||
    board.top < table.top - 1 ||
    board.right > table.right + 1 ||
    board.bottom > table.bottom + 1
  ) {
    return null;
  }

  // Its proper size goes with the squares. Where the room is tighter it is a smaller cat, which is
  // better than no cat, down to the smallest that still reads as one.
  const wanted = clamp(boardWidth * NAP_PER_BOARD * scale, 44 * scale, 120 * scale);

  // At the board's side: the wider gap, or either when the board is in the middle.
  const gaps = { left: board.left - NAP_GAP - room.left, right: room.right - board.right - NAP_GAP };
  const even = Math.abs(gaps.left - gaps.right) < 2;
  const side = even ? (random() < 0.5 ? 'left' : 'right') : gaps.left > gaps.right ? 'left' : 'right';
  const beside = Math.min(wanted, gaps[side] / NAP_STRETCH, tall / NAP_ASPECT);
  // Under the board: the strip between its bottom edge and the frame's floor.
  const below = Math.min(wanted, wide / NAP_STRETCH, (room.bottom - board.bottom - NAP_GAP) / NAP_ASPECT);

  const spot = beside >= below ? 'beside' : 'below';
  const width = Math.max(beside, below);
  if (!(width >= NAP_LEAST)) return null;
  const height = width * NAP_ASPECT;
  // The stretch makes it longer by this much at each end.
  const reach = (width * (NAP_STRETCH - 1)) / 2;

  let from: 'left' | 'right';
  let left: number;
  if (spot === 'beside') {
    from = side;
    const apart = NAP_GAP + width * 0.12;
    left =
      side === 'left'
        ? Math.max(room.left + reach, board.left - apart - width)
        : Math.min(room.right - reach - width, board.right + apart);
  } else {
    from = random() < 0.5 ? 'left' : 'right';
    left = lerp(room.left + reach, room.right - reach - width, 0.15 + 0.7 * random());
  }
  const bed: Box = { left, top: room.bottom - height, right: left + width, bottom: room.bottom };
  const startLeft = from === 'left' ? table.left - width - 2 : table.right + 2;
  const distance = Math.abs(bed.left - startLeft);
  return {
    clip: { left: table.left, top: table.top, right: table.right, bottom: table.bottom },
    spot,
    from,
    width,
    height,
    bed,
    startLeft,
    lane: {
      left: Math.min(startLeft, bed.left - reach),
      top: bed.top,
      right: Math.max(startLeft + width, bed.right + reach),
      bottom: bed.bottom,
    },
    walkMs: Math.round(clamp((distance / (width * NAP_PACE)) * 1000, 800, 3200)),
    leaveMs: Math.round(clamp((distance / (width * NAP_TROT)) * 1000, 500, 1900)),
  };
}

/* ------------------------------------------------------------------- the cat */

export interface NapCat {
  /** The player is back: it stretches, walks out the way it came, and takes itself away. */
  wake(): void;
  /** Takes it away at once. */
  remove(): void;
}

type Frame = Keyframe & { offset: number };

function run(
  element: Element,
  frames: Keyframe[],
  duration: number,
  options: { delay?: number; iterations?: number; fill?: FillMode } = {},
): Animation | null {
  if (typeof element.animate !== 'function') return null;
  return element.animate(frames, {
    duration: Math.max(1, duration),
    delay: Math.max(0, options.delay ?? 0),
    iterations: Math.max(1, options.iterations ?? 1),
    fill: options.fill ?? 'both',
    easing: 'linear',
  });
}

/**
 * Brings the cat in on `layer` (a layer fixed over the whole screen that takes no pointer events). Its
 * box carries `data-state`: "arriving" while it walks in and lies down, "asleep", then "leaving".
 */
export function playCatNap(layer: HTMLElement, plan: NapPlan, paint: number): NapCat {
  const t = NAP_TIMELINE;
  const box = document.createElement('div');
  box.className = 'cat-nap';
  box.dataset.spot = plan.spot;
  box.dataset.from = plan.from;
  box.dataset.state = 'arriving';
  box.style.left = `${plan.clip.left.toFixed(1)}px`;
  box.style.top = `${plan.clip.top.toFixed(1)}px`;
  box.style.width = `${(plan.clip.right - plan.clip.left).toFixed(1)}px`;
  box.style.height = `${(plan.clip.bottom - plan.clip.top).toFixed(1)}px`;

  // Inside the box everything is measured from the frame's corner.
  const top = plan.bed.top - plan.clip.top;
  const away = plan.startLeft - plan.clip.left;
  const home = plan.bed.left - plan.clip.left;
  /** Which way the side-on cat looks: its picture faces right. It sleeps with its head to the left. */
  const inward = plan.from === 'left' ? 1 : -1;
  const outward = -inward;
  const pose = (x: number, facing: number, long = 1, high = 1) =>
    `translateX(${x.toFixed(1)}px) scale(${(facing * long).toFixed(3)}, ${high.toFixed(3)})`;

  const part = (className: string, svg: string) => {
    const element = document.createElement('div');
    element.className = className;
    element.style.top = `${top.toFixed(1)}px`;
    element.style.width = `${plan.width.toFixed(1)}px`;
    element.style.height = `${plan.height.toFixed(1)}px`;
    element.innerHTML = svg;
    return element;
  };
  const walker = part('cat-nap-walker', catSideSvg(paint));
  // Where it stands when nothing is moving it: at its bed, looking left.
  walker.style.transform = pose(home, -1);
  const sleeper = part('cat-nap-sleeper', catAsleepSvg(paint));
  sleeper.style.left = `${home.toFixed(1)}px`;
  box.append(walker, sleeper);
  layer.append(box);

  let state: 'arriving' | 'asleep' | 'leaving' | 'gone' = 'arriving';
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running: Animation[] = [];
  const started = Date.now();
  const keep = (animation: Animation | null) => {
    if (animation) running.push(animation);
  };
  const halt = () => {
    for (const animation of running) animation.cancel();
    running = [];
  };
  /** The legs swing, the diagonal pairs together, for as long as it walks. */
  const swingLegs = (delay: number, duration: number, stride: number) => {
    for (const [index, leg] of [...walker.querySelectorAll('.pet-leg')].entries()) {
      const swing = index === 0 || index === 3 ? 24 : -24;
      const frames = [-swing, swing, -swing].map((turn) => ({ rotate: `${turn}deg`, easing: 'ease-in-out' }));
      keep(run(leg, frames, stride, { delay, iterations: Math.round(duration / stride), fill: 'none' }));
    }
  };

  // In: walk to the bed, turn round if it came in looking right, and lie down.
  const turnIn = inward === 1 ? t.turn : 0;
  const arrive = plan.walkMs + turnIn + t.settle;
  const walked = plan.walkMs / arrive;
  const turned = (plan.walkMs + turnIn) / arrive;
  const walkIn: Frame[] = [
    { offset: 0, transform: pose(away, inward), opacity: 1 },
    { offset: walked, transform: pose(home, inward), opacity: 1 },
  ];
  if (turnIn > 0) walkIn.push({ offset: turned, transform: pose(home, -1), opacity: 1 });
  walkIn.push({ offset: 1, transform: pose(home, -1, 1.04, 0.8), opacity: 0 });
  keep(run(walker, walkIn, arrive));
  keep(
    run(
      sleeper,
      [
        { offset: 0, transform: 'scale(1.04, 0.86)', opacity: 0 },
        { offset: turned, transform: 'scale(1.04, 0.86)', opacity: 0 },
        { offset: 1, transform: 'scale(1, 1)', opacity: 1 },
      ],
      arrive,
    ),
  );
  swingLegs(0, plan.walkMs, t.stride);
  timer = setTimeout(() => {
    timer = null;
    state = 'asleep';
    box.dataset.state = state;
    halt();
  }, arrive + 20);

  const remove = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    halt();
    state = 'gone';
    box.remove();
  };

  const wake = () => {
    if (state === 'leaving' || state === 'gone') return;
    const slept = state === 'asleep';
    const walkedFor = Date.now() - started;
    if (timer !== null) clearTimeout(timer);
    halt();
    state = 'leaving';
    box.dataset.state = state;

    // Where it is and which way it looks: still on its way in, or at its bed looking left.
    const onTheWay = !slept && walkedFor < plan.walkMs;
    const at = onTheWay ? lerp(away, home, clamp(walkedFor / plan.walkMs, 0, 1)) : home;
    const facing = onTheWay ? inward : -1;
    const stretch = slept ? t.stretch : 0;
    const turnOut = facing === outward ? 0 : t.turn;
    const far = Math.abs(home - away);
    const walkOut = Math.max(250, far > 0 ? (plan.leaveMs * Math.abs(at - away)) / far : 0);
    const leave = stretch + turnOut + walkOut;

    const frames: Frame[] = [];
    if (slept) {
      // Up from its bed, then long and low, then back on its paws.
      frames.push(
        { offset: 0, transform: pose(at, facing, 1.04, 0.8), opacity: 0, easing: 'ease-out' },
        { offset: (stretch * 0.22) / leave, transform: pose(at, facing), opacity: 1, easing: 'ease-in-out' },
        {
          offset: (stretch * 0.6) / leave,
          transform: pose(at, facing, NAP_STRETCH, 0.88),
          opacity: 1,
          easing: 'ease-in-out',
        },
        { offset: stretch / leave, transform: pose(at, facing), opacity: 1 },
      );
      keep(run(sleeper, [{ opacity: 1 }, { opacity: 0 }], stretch * 0.22));
    } else {
      frames.push({ offset: 0, transform: pose(at, facing), opacity: 1 });
    }
    if (turnOut > 0) frames.push({ offset: (stretch + turnOut) / leave, transform: pose(at, outward), opacity: 1 });
    frames.push({ offset: 1, transform: pose(away, outward), opacity: 1 });
    keep(run(walker, frames, leave));
    swingLegs(stretch + turnOut, walkOut, t.trot);
    timer = setTimeout(remove, leave + 80);
  };

  return { wake, remove };
}
