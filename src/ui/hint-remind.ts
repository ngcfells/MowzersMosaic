/**
 * The reminders of the Hint button (owner, 2026-12-29). A board left alone points at the button, a step each minute:
 *   1  a slow shine goes over the button;
 *   2  a cat's head comes up from behind it, and goes down again;
 *   3  the head brings a toy mouse and drops it at the foot of the button, where it stays;
 *   4  the mouse winds up, races round the button, and is off the screen;
 *   5  the cat comes out and goes to sleep on the button's top edge;
 *   6 and on: the shine again, and the paws of the sleeping cat wiggle.
 * The next tap or key ends it. Nothing more is to be added here (owner): the many other things that a cat does belong to the pause.
 *
 * `RemindWatch` keeps the time and `planMouseRun` finds the mouse's way (no page needed for either); `HintReminder` draws.
 */
import { catHeadSvg, catSideSvg } from './pets';
import { catAsleepSvg } from './quiet-cats';
import { type Box, type Size, clamp } from './sweep';
import { TOY_MOUSE, WIND_UP_MOUSE, dreamPaws } from './toy-mouse';

/** From one step to the next. */
export const REMIND_STEP_MS = 60_000;

/* ------------------------------------------------------------------ the wait */

export interface RemindWatchDeps {
  /** How long a step is, in ms. Asked each time a wait starts. */
  stepMs(): number;
  /** True when the button may be pointed at now. */
  allowed(): boolean;
  /** The step that has come: 1, 2, 3... */
  step(count: number): void;
  /** The player is back: what is there leaves. */
  wake(): void;
  /** The page has changed under it: all of it is taken away at once. */
  clear(): void;
}

export class RemindWatch {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private count = 0;

  constructor(private readonly deps: RemindWatchDeps) {}

  /** The player did something. */
  poke(): void {
    if (this.count > 0) this.deps.wake();
    this.count = 0;
    this.arm();
  }

  reset(): void {
    this.count = 0;
    this.deps.clear();
    this.arm();
  }

  private arm(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    const wait = this.deps.stepMs();
    this.timer = setTimeout(() => this.due(), Number.isFinite(wait) && wait > 0 ? wait : REMIND_STEP_MS);
  }

  private due(): void {
    if (!this.deps.allowed()) {
      // Something is open over the board, or it is solved: the minutes count from the start again.
      this.reset();
      return;
    }
    this.count += 1;
    this.deps.step(this.count);
    this.arm();
  }
}

/* ------------------------------------------------------------------- the way */

/** Where the middle of the mouse is, how it is turned, and when, from 0 to 1. */
export interface MouseStep {
  x: number;
  y: number;
  turn: number;
  at: number;
}

/**
 * Round the inside of the button's edge with its wheels to the edge, `laps` times, from the foot of the button, where it
 * stands at `x`, back to the same place. At the same speed all the way.
 */
export function planMouseRun(button: Box, mouse: Size, x: number, laps: number): MouseStep[] {
  const [across, up] = [mouse.width / 2, mouse.height / 2];
  const stops: [x: number, y: number, turn: number][] = [[x, button.bottom - up, 0]];
  for (let lap = 0; lap < laps; lap += 1) {
    const turned = -360 * lap;
    stops.push(
      [button.right - across, button.bottom - up, turned],
      [button.right - up, button.bottom - across, turned - 90],
      [button.right - up, button.top + across, turned - 90],
      [button.right - across, button.top + up, turned - 180],
      [button.left + across, button.top + up, turned - 180],
      [button.left + up, button.top + across, turned - 270],
      [button.left + up, button.bottom - across, turned - 270],
      [button.left + across, button.bottom - up, turned - 360],
    );
  }
  stops.push([x, button.bottom - up, -360 * laps]);
  const far = [0];
  for (let index = 1; index < stops.length; index += 1) {
    const [one, other] = [stops[index - 1]!, stops[index]!];
    far.push(far[index - 1]! + Math.hypot(other[0] - one[0], other[1] - one[1]));
  }
  const all = far[far.length - 1]! || 1;
  return stops.map(([left, top, turn], index) => ({ x: left, y: top, turn, at: far[index]! / all }));
}

/* --------------------------------------------------------------- the pictures */

export interface RemindPlace {
  /** The button, on screen. */
  button: Box;
  /** The top of the frame round it: the cat comes up from behind this. */
  edge: number;
  view: Size;
}

const SOFT = 'cubic-bezier(0.4, 0, 0.3, 1)';
/** The slow shine, and the parts of the visits of the cat and the mouse, in ms. */
export const REMIND_TIMES = { shine: 2600, rise: 1100, stay: 1900, sink: 900, wind: 1300, race: 2200, lie: 500, leave: 650 } as const;

export class HintReminder {
  private readonly pieces = new Map<string, HTMLElement>();
  private running: Animation[] = [];
  private timers: ReturnType<typeof setTimeout>[] = [];
  private paint = 0;

  /** `layer` lies over the whole screen and takes no taps. `nextCat` gives the coat of the cat of this wait. */
  constructor(
    private readonly layer: HTMLElement,
    private readonly place: () => RemindPlace | null,
    private readonly nextCat: () => number,
  ) {}

  step(count: number): void {
    const place = this.place();
    if (!place) return;
    if (count === 1 || count > 5) this.shine(place);
    if (count === 2) this.paint = this.nextCat();
    if (count === 2 || count === 3) this.head(place, count === 3);
    if (count === 4) this.race(place);
    if (count === 5) this.sleep(place);
    if (count > 5) this.wiggle();
  }

  /** The player is back: the mouse and the shine fade, and the cat goes down behind the button. */
  wake(): void {
    const { leave } = REMIND_TIMES;
    this.stopTimers();
    for (const name of ['shine', 'mouse']) this.play(this.pieces.get(name) ?? null, [{ opacity: 0 }], 200);
    const cat = this.pieces.get('cat');
    if (cat) cat.dataset.state = 'leaving';
    this.play(cat?.firstElementChild ?? null, [{ translate: '0 105%' }], leave, 0, 1, SOFT);
    this.later(leave + 30, () => this.clear());
  }

  clear(): void {
    this.stopTimers();
    for (const animation of this.running) animation.cancel();
    this.running = [];
    for (const piece of this.pieces.values()) piece.remove();
    this.pieces.clear();
  }

  private stopTimers(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers = [];
  }

  private later(ms: number, then: () => void): void {
    this.timers.push(setTimeout(then, ms));
  }

  private readonly play = (target: Element | null, frames: Keyframe[], duration: number, delay = 0, iterations = 1, easing = 'linear'): void => {
    if (target) this.running.push(target.animate(frames, { duration, delay, iterations, easing, fill: iterations === 1 ? 'both' : 'none' }));
  };

  private piece(name: 'shine' | 'cat' | 'mouse', box: Box, inside: string): HTMLElement {
    this.drop(name);
    const element = document.createElement('div');
    element.className = `hint-remind-${name}`;
    Object.assign(element.style, {
      left: `${box.left.toFixed(1)}px`,
      top: `${box.top.toFixed(1)}px`,
      width: `${(box.right - box.left).toFixed(1)}px`,
      height: `${(box.bottom - box.top).toFixed(1)}px`,
    });
    element.innerHTML = inside;
    this.layer.append(element);
    this.pieces.set(name, element);
    return element;
  }

  private drop(name: string): void {
    this.pieces.get(name)?.remove();
    this.pieces.delete(name);
  }

  private shine({ button }: RemindPlace): void {
    const { shine } = REMIND_TIMES;
    const gleam = this.piece('shine', button, '<i></i>').firstElementChild;
    this.play(gleam, [{ transform: 'translateX(-110%)' }, { transform: 'translateX(210%)' }], shine, 0, 1, 'ease-in-out');
    this.later(shine + 50, () => this.drop('shine'));
  }

  /** The box behind the button's top edge, `width` by `height`: what is in it shows only above the edge. */
  private behind({ button, edge }: RemindPlace, width: number, height: number): Box {
    const left = Math.max(2, (button.left + button.right - width) / 2);
    return { left, top: edge - height, right: left + width, bottom: edge };
  }

  private mouseSize({ button }: RemindPlace): Size {
    const width = clamp((button.right - button.left) * 0.32, 22, 30);
    return { width, height: (width * 26) / 48 };
  }

  private head(place: RemindPlace, brings: boolean): void {
    const { rise, stay, sink } = REMIND_TIMES;
    const width = clamp((place.button.right - place.button.left) * 0.5, 34, 48);
    const height = (width * 26) / 30;
    const box = this.behind(place, width, height);
    const cat = this.piece('cat', box, `<div class="hint-remind-inner hint-remind-head">${catHeadSvg(this.paint, 'happy')}</div>`);
    cat.dataset.state = brings ? 'brings' : 'looks';
    const inner = cat.firstElementChild!;
    const total = rise + stay + sink;
    this.play(inner, [{ transform: 'translateY(105%)', easing: SOFT }, { transform: 'none', offset: rise / total }, { transform: 'none', offset: (rise + stay) / total, easing: SOFT }, { transform: 'translateY(105%)' }], total);
    this.later(total + 30, () => this.drop('cat'));
    if (!brings) {
      const turns: Keyframe[] = [{ rotate: '0deg' }, { rotate: '-7deg', offset: 0.3 }, { rotate: '-7deg', offset: 0.45 }, { rotate: '7deg', offset: 0.7 }, { rotate: '7deg', offset: 0.85 }, { rotate: '0deg' }];
      this.play(inner.querySelector('svg'), turns, stay, rise, 1, 'ease-in-out');
      return;
    }

    // In its mouth while it comes up (the key lies behind its chin), and then on its own, in front of the button.
    const mouse = this.mouseSize(place);
    const mouth = height * 0.72;
    const held = document.createElement('div');
    held.className = 'hint-remind-held';
    Object.assign(held.style, { width: `${mouse.width}px`, height: `${mouse.height}px`, left: `${(width - mouse.width) / 2}px`, top: `${mouth}px` });
    held.innerHTML = TOY_MOUSE;
    inner.append(held);
    this.later(rise + 900, () => {
      held.remove();
      const { bottom } = place.button;
      const left = (box.left + box.right - mouse.width) / 2;
      const foot = bottom - mouse.height;
      const toy = this.piece('mouse', { left, top: foot, right: left + mouse.width, bottom }, WIND_UP_MOUSE);
      toy.dataset.state = 'dropped';
      const falls: Keyframe[] = [{ transform: `translateY(${box.top + mouth - foot}px)`, easing: 'ease-in' }, { transform: 'none', offset: 0.55, easing: 'ease-out' }, { transform: 'translateY(-5px) rotate(-6deg)', offset: 0.75, easing: 'ease-in' }, { transform: 'none' }];
      this.play(toy, falls, 620);
    });
  }

  private race(place: RemindPlace): void {
    const toy = this.pieces.get('mouse');
    if (!toy) return;
    toy.dataset.state = 'running';
    const { wind, race } = REMIND_TIMES;
    const size = this.mouseSize(place);
    const x = toy.offsetLeft + size.width / 2;
    const y = place.button.bottom - size.height / 2;
    // The key turns, and the mouse trembles before it is off.
    this.play(toy.querySelector('.wind-key'), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(1)' }], 260, 0, Math.ceil((wind + race) / 260));
    this.play(toy, [{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 130, wind - 650, 5);
    const way = planMouseRun(place.button, size, x, 2);
    this.play(toy, way.map((step) => ({ transform: `translate(${(step.x - x).toFixed(1)}px, ${(step.y - y).toFixed(1)}px) rotate(${step.turn}deg)`, offset: step.at })), race, wind);
    const away = place.view.width - toy.offsetLeft + 12;
    const zoom = clamp(away * 1.3, 450, 1100);
    this.later(wind + race, () => {
      this.play(toy, [{ transform: 'none' }, { transform: `translateX(${away}px)` }], zoom, 0, 1, 'ease-in');
      this.later(zoom + 30, () => this.drop('mouse'));
    });
  }

  private sleep(place: RemindPlace): void {
    const { rise, lie } = REMIND_TIMES;
    const width = clamp(place.button.right - place.button.left, 60, 92);
    const cat = this.piece(
      'cat',
      this.behind(place, width, width * 0.6),
      `<div class="hint-remind-inner"><div class="hint-remind-walker">${catSideSvg(this.paint)}</div><div class="hint-remind-sleeper">${catAsleepSvg(this.paint, ['asleep'])}</div></div>`,
    );
    cat.dataset.state = 'arriving';
    // Up from behind, once round, and down.
    const [round, down] = [rise + 200, rise + 700];
    const total = down + lie;
    const comes: Keyframe[] = [
      { transform: 'translateY(105%)', opacity: 1, easing: SOFT },
      { transform: 'none', opacity: 1, offset: rise / total },
      { transform: 'none', opacity: 1, offset: round / total, easing: 'ease-in-out' },
      { transform: 'scaleX(-1)', opacity: 1, offset: (round + 300) / total },
      { transform: 'scaleX(-1)', opacity: 1, offset: down / total },
      { transform: 'scale(-1.04, 0.8)', opacity: 0 },
    ];
    this.play(cat.querySelector('.hint-remind-walker'), comes, total);
    this.play(cat.querySelector('.hint-remind-sleeper'), [{ transform: 'scale(1.04, 0.86)', opacity: 0 }, { transform: 'scale(1.04, 0.86)', opacity: 0, offset: down / total }, { transform: 'none', opacity: 1 }], total);
    this.later(total, () => {
      cat.dataset.state = 'asleep';
    });
  }

  private wiggle(): void {
    const cat = this.pieces.get('cat');
    if (!cat) return;
    cat.dataset.state = 'dreaming';
    this.later(dreamPaws(cat, this.play), () => {
      cat.dataset.state = 'asleep';
    });
  }
}
