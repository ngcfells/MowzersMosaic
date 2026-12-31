/** What the pages of the tutorial share (tutorial-tiles.ts, tutorial-board.ts): their pace, the comic bursts, the check marks and the player's strokes. */
import { CELL_CLEAR, CELL_FILLED, type CellState } from '../game/state';
import { clamp, lerp } from '../math';
import { byId } from './dom';
import { BOARD_DRAG_TOLERANCE, TOUCH_LONG_PRESS_MS } from './press';

export const STATE_NAMES: Record<CellState, string> = { 0: 'Unknown', 1: 'Filled', 2: 'Clear' };

/** In ms from the start of the page: the first line of words, and from one line to the next. */
export const FIRST_LINE_AT = 900;
export const LINE_EVERY = 1600;
/** From the last line to the paw, so that it can be read. */
export const PAW_AFTER = 2200;
/** From Show me again to the paw: the words are there already. */
export const PAW_AGAIN_AT = 500;
/** How long the paw holds a tile, longer than a player must so that it can be seen. */
export const PAW_HOLDS = 1000;
/** From the moment the paw has gone to "Your Turn". */
export const TURN_AFTER = 700;

/** Reads the words of a page to a screen reader as they come: nobody has pressed anything then, and the focus stays where it is. */
export function tellReader(text: string): void {
  const says = byId('tutorial-says');
  // The same words again are read again.
  says.textContent = says.textContent === text ? `${text}\u00a0` : text;
}

/** Shows a tile in this state. */
export function paintTile(tile: HTMLElement, state: CellState): void {
  tile.classList.toggle('is-filled', state === CELL_FILLED);
  tile.classList.toggle('is-clear', state === CELL_CLEAR);
}

/** The little jump of a tile that the paw has touched. */
export function jumpTile(tile: HTMLElement): void {
  tile.classList.remove('paw-tapped');
  void tile.offsetWidth;
  tile.classList.add('paw-tapped');
}

/** How long it takes to read this, in ms: about 180 words a minute, slower than most people read (owner, 2026-12-27). */
export const readingTime = (text: string): number => text.trim().split(/\s+/).length * 330;

export type After = (ms: number, run: () => void) => number;

/** What a player's hand does to the tiles: a stroke begins on one, may go on to others, and ends. */
export interface Strokes {
  /** It is the player's turn. */
  ready(): boolean;
  /** `hold`: a press and hold, in place of a tap. */
  begin(tile: number, hold: boolean): void;
  mark(tile: number): void;
  end(): void;
}

export class Timers {
  private readonly ids = new Set<number>();

  readonly after: After = (ms, run) => {
    const timer = window.setTimeout(run, ms);
    this.ids.add(timer);
    return timer;
  };

  stop(): void {
    for (const timer of this.ids) clearTimeout(timer);
    this.ids.clear();
  }
}

/**
 * What a burst says, in the owner's words (2026-12-27): one motion is one word, "touch+slide!". Of two motions the first is there
 * alone, "touch-hold", and "... slide!" comes as the paw begins to slide.
 */
const burstHtml = (hold: boolean, slides: boolean): string => {
  if (!slides) return hold ? 'touch-<br>hold!' : 'touch!';
  return hold ? 'touch-hold<span class="tutorial-burst-slide">... slide!</span>' : 'touch+slide!';
};

/** Where a burst goes by itself: right over the tile that the paw touches first, between these two sides. */
export function aboveTouch(tile: DOMRect, sides: DOMRect): (width: number, height: number) => { left: number; top: number } {
  return (width, height) => ({
    left: clamp((tile.left + tile.right - width) / 2, sides.left, Math.max(sides.left, sides.right - width)),
    top: Math.max(2, tile.top - height),
  });
}

type Place = (width: number, height: number) => { left: number; top: number };

/** A burst out of a comic strip that says what the paw does. `place` gives its corner on the screen for its size. */
export const comicBurst = (layer: HTMLElement, hold: boolean, slides: boolean, place: Place): HTMLElement => burstOf(layer, burstHtml(hold, slides), slides, place);

/** The same with other words. */
export function burstOf(layer: HTMLElement, html: string, long: boolean, place: Place, kind = ''): HTMLElement {
  for (const old of layer.querySelectorAll('.tutorial-burst')) old.remove();
  const burst = document.createElement('div');
  // The star is drawn to the size that the words have now: a class that changes it must be there already.
  burst.className = `tutorial-burst${long ? ' is-long' : ''} ${kind}`;
  burst.innerHTML = `<span>${html}</span>`;
  layer.append(burst);
  const [width, height] = [burst.offsetWidth, burst.offsetHeight];
  const spikes = 26;
  const points = Array.from({ length: spikes }, (_, index) => {
    const angle = (index / spikes) * 2 * Math.PI;
    // Every other point is in; the ones that are out are not all as long.
    const reach = index % 2 === 1 ? 0.76 : index % 4 === 0 ? 0.98 : 0.9;
    return `${(width / 2 + (width / 2) * reach * Math.cos(angle)).toFixed(1)},${(height / 2 + (height / 2) * reach * Math.sin(angle)).toFixed(1)}`;
  });
  burst.insertAdjacentHTML('afterbegin', `<svg width="${width}" height="${height}"><polygon points="${points.join(' ')}"/></svg>`);
  const { left, top } = place(width, height);
  burst.style.left = `${left.toFixed(1)}px`;
  burst.style.top = `${top.toFixed(1)}px`;
  return burst;
}

/**
 * Where a check mark of this size goes for the tiles between these sides: up and to the right of them, for the finger and the hand under
 * it hide what is beside or below (owner, 2026-12-28). Where the right has no room, `other` says whether it goes to the left of them.
 */
export function besideHand(tiles: { left: number; right: number; top: number }, room: DOMRect, size: number, other = false): { left: number; top: number } {
  const most = room.right - size - 6;
  const right = tiles.right + 28;
  return {
    left: other && right > most && tiles.left - size > room.left ? tiles.left - size : Math.min(right, most),
    top: Math.max(room.top + 4, tiles.top + 12 - size),
  };
}

/** A green check mark for what was just done well; a big one when it was the last of the set. */
export function checkMark(layer: HTMLElement, big: boolean, size: number, { left, top }: { left: number; top: number }, after: After): void {
  for (const old of layer.querySelectorAll('.tutorial-check')) old.remove();
  const check = document.createElement('div');
  check.className = `tutorial-check${big ? ' is-big' : ''}`;
  check.innerHTML = `<svg viewBox="0 0 48 48" width="${size}" height="${size}"><circle cx="24" cy="24" r="21.5"/><path d="M13.5 25 L21 32.5 L35 17"/></svg>`;
  check.style.left = `${left.toFixed(1)}px`;
  check.style.top = `${top.toFixed(1)}px`;
  layer.append(check);
  after(big ? 1900 : 1000, () => check.remove());
}

/**
 * Presses as the board takes them: a tap, or a finger that stays for a hold, and straight on into the next tiles, which
 * all get what the first one got. With a mouse the left button taps and the right one holds. With the keys Space or Enter
 * taps and X holds, and the arrows take a key that is held on to the next tile. `across`: how many tiles are in a row; `tiles` is all
 * of the row, or a block of a board.
 */
export function listenForStrokes(row: HTMLElement, tiles: readonly HTMLElement[], strokes: Strokes, after: After, across = tiles.length): void {
  /** `x` and `y`: where it began. `at`: where it was last. */
  let live: { id: number; first: number; last: number; x: number; y: number; at: { x: number; y: number }; begun: boolean } | null = null;
  let timer = 0;
  let key: string | null = null;

  /** The tile under a point. From a row that is alone a finger may stray a tile's height. */
  const tileAt = (boxes: readonly DOMRect[], x: number, y: number): number => {
    const reach = across === tiles.length ? boxes[0]!.height : 0;
    return boxes.findIndex(({ left, right, top, bottom }) => x >= left && x <= right && y >= top - reach && y <= bottom + reach);
  };
  const begin = (hold: boolean) => {
    if (!live) return;
    clearTimeout(timer);
    live.begun = true;
    strokes.begin(live.first, hold);
  };

  row.addEventListener('contextmenu', (event) => event.preventDefault());
  row.addEventListener('pointerdown', (event) => {
    if (!strokes.ready() || live) return;
    const mouse = event.pointerType === 'mouse';
    if (mouse && event.button !== 0 && event.button !== 2) return;
    const index = tiles.findIndex((tile) => tile === event.target);
    if (index < 0) return;
    live = { id: event.pointerId, first: index, last: index, x: event.clientX, y: event.clientY, at: { x: event.clientX, y: event.clientY }, begun: false };
    try {
      row.setPointerCapture(event.pointerId);
    } catch {
      // A pointer can end before it is captured.
    }
    if (mouse) {
      // The right button holds at once. The left one waits to see a click or a drag.
      if (event.button === 2) begin(true);
      return;
    }
    timer = after(TOUCH_LONG_PRESS_MS, () => {
      navigator.vibrate?.(12);
      begin(true);
    });
  });
  row.addEventListener('pointermove', (event) => {
    if (live?.id !== event.pointerId) return;
    const boxes = tiles.map((tile) => tile.getBoundingClientRect());
    const [from, to] = [live.at, { x: event.clientX, y: event.clientY }];
    live.at = to;
    // A quick finger skips tiles: those on its way are taken too.
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (boxes[0]!.width / 3)));
    for (let step = 1; step <= steps; step += 1) {
      const index = tileAt(boxes, lerp(from.x, to.x, step / steps), lerp(from.y, to.y, step / steps));
      if (index < 0 || index === live.last) continue;
      if (!live.begun) {
        // On to the next tile before it was a hold: the slide of a tap.
        if (Math.hypot(to.x - live.x, to.y - live.y) <= BOARD_DRAG_TOLERANCE) return;
        begin(false);
      }
      live.last = index;
      strokes.mark(index);
    }
  });
  const letGo = (event: PointerEvent) => {
    if (live?.id !== event.pointerId) return;
    clearTimeout(timer);
    if (!live.begun && event.type === 'pointerup') begin(false);
    const { begun } = live;
    live = null;
    if (begun) strokes.end();
  };
  row.addEventListener('pointerup', letGo);
  row.addEventListener('pointercancel', letGo);
  // A screen reader clicks without a pointer.
  row.addEventListener('click', (event) => {
    const index = tiles.findIndex((tile) => tile === event.target);
    if (event.detail !== 0 || index < 0 || !strokes.ready()) return;
    strokes.begin(index, false);
    strokes.end();
  });

  const marks = [' ', 'enter', 'x'];
  row.addEventListener('keydown', (event) => {
    const index = tiles.findIndex((tile) => tile === event.target);
    if (index < 0 || event.ctrlKey || event.metaKey || event.altKey) return;
    const pressed = event.key.toLowerCase();
    if (marks.includes(pressed)) {
      event.preventDefault();
      if (event.repeat || key || !strokes.ready()) return;
      key = pressed;
      strokes.begin(index, pressed === 'x');
      return;
    }
    const [right, down] = { arrowright: [1, 0], arrowleft: [-1, 0], arrowdown: [0, 1], arrowup: [0, -1] }[pressed] ?? [0, 0];
    const column = (index % across) + right!;
    const to = index + right! + down! * across;
    if (to === index || !tiles[to] || column < 0 || column >= across) return;
    event.preventDefault();
    tiles[to].focus();
    if (key) strokes.mark(to);
  });
  row.addEventListener('keyup', (event) => {
    const pressed = event.key.toLowerCase();
    // Firefox clicks a button when Space comes up.
    if (marks.includes(pressed)) event.preventDefault();
    if (pressed !== key) return;
    key = null;
    strokes.end();
  });
}
