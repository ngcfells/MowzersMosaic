/**
 * The cat plays the finished board (owner, 2026-12-25), from See the mosaic on the win sheet: either the player's own game,
 * move for move with every undo in it, or a game of its own, reasoned out clue by clue the way the hints are.
 *
 * Whole cats do it (owner, 2026-12-26; it was two paws at first): two to four of them leap from square to square, and a
 * square changes as a cat lands on it. The faster the game, the more cats, so that each has time to be seen in the air.
 * Nothing here changes the game: the app shows a second GameState while this runs.
 */

import { findHintChoices } from '../game/hint';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, GameState, type CellState, type Move } from '../game/state';
import type { Puzzle } from '../game/types';
import { CAT_FACES, catSideSvg, catSitSvg } from './pets';
import { type Box, clamp } from './sweep';

/** What one turn of the cat changes, in order, and the clues it looks at for it. */
export interface PlayStep {
  moves: readonly { index: number; to: CellState }[];
  clues: readonly number[];
}

export interface PlayPace {
  /** From one square to the next. */
  move: number;
  /** Before each step: longer when the cat has a clue to look at. */
  think: number;
}

/** The board as it was before the first remembered move: empty, unless a very long game has lost its first moves. */
export function boardBefore(cells: readonly CellState[], trail: readonly (readonly Move[])[]): CellState[] {
  const board = cells.slice();
  for (let step = trail.length - 1; step >= 0; step -= 1) {
    const moves = trail[step]!;
    for (let at = moves.length - 1; at >= 0; at -= 1) board[moves[at]!.index] = moves[at]!.from;
  }
  return board;
}

export function playerSteps(trail: readonly (readonly Move[])[]): PlayStep[] {
  return trail.map((moves) => ({ moves, clues: [] }));
}

/**
 * The cat's own game, a step at a time as it is asked for: on a hard board a step can take a moment to find. It takes the
 * simplest kind of step there is, and of those the nearest to where it is, as a player works on in one corner.
 */
export function* catSteps(puzzle: Puzzle): Generator<PlayStep, void, void> {
  const game = new GameState(puzzle);
  const right = (index: number): CellState => (puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR);
  const { width } = puzzle;
  let paw = 0;
  const far = (index: number) => Math.hypot((index % width) - (paw % width), Math.floor(index / width) - Math.floor(paw / width));
  while (game.cells.includes(CELL_UNKNOWN)) {
    const choices = findHintChoices(game);
    let next = choices[0];
    for (const hint of choices) if (next && far(hint.cell) < far(next.cell)) next = hint;
    // Clues always lead on; if they ever did not, the rest is marked in reading order.
    const cells = next?.cells ?? game.cells.flatMap((state, index) => (state === CELL_UNKNOWN ? [index] : []));
    const moves = cells.filter((index) => game.cellAt(index) === CELL_UNKNOWN).map((index) => ({ index, to: right(index) }));
    if (moves.length === 0) return;
    for (const { index, to } of moves) game.setCell(index, to, false);
    paw = moves.at(-1)!.index;
    yield { moves, clues: next ? [next.clueIndex, next.partnerIndex ?? -1].filter((index) => index >= 0) : [] };
  }
}

/** Slow enough to follow on a small board, and never much over a minute on a big one. */
export function paceFor(moves: number, thinking: boolean): PlayPace {
  const move = clamp((thinking ? 30_000 : 40_000) / Math.max(1, moves), 45, 230);
  return { move, think: thinking ? clamp(60_000 / Math.max(1, moves), 90, 420) : move * 0.5 };
}

/** How many cats a game at this pace takes. */
export const crewFor = ({ move }: PlayPace): number => (move >= 200 ? 2 : move >= 140 ? 3 : 4);

/** How long a leap lasts: a little less than it takes until the same cat is needed again. */
export const leapFor = (pace: PlayPace): number => clamp(pace.move * STROKE * crewFor(pace) * 0.95, 150, 420);

/** From one square of a stroke to the next, as a share of a move. */
const STROKE = 0.65;
/** The last hops for joy, and the way out. */
const JOY_MS = 760;
const OUT_MS = 420;

export interface CatPlayOptions {
  layer: HTMLElement;
  steps: Iterable<PlayStep>;
  pace: PlayPace;
  /** The coat of the first cat (CAT_FACES); the others have coats of their own. */
  paint: number;
  /** The board's frame on screen: the cats come in over its edges. */
  table: () => Box;
  cell: (index: number) => Box | null;
  scale: number;
  /** Without them (motion reduced) the squares change by themselves. */
  cats: boolean;
  onStep: (step: PlayStep) => void;
  onMove: (index: number, to: CellState) => void;
  onEnd: () => void;
}

/** One cat. It sits up when it is on a square, and leaps on all fours. */
class Leaper {
  private readonly element = document.createElement('span');
  private readonly hop = document.createElement('span');
  private x: number;
  private y: number;
  private landing: ReturnType<typeof setTimeout> | undefined;
  freeAt = 0;

  constructor(
    box: HTMLElement,
    paint: number,
    private readonly size: number,
    readonly side: 1 | -1,
    start: { x: number; y: number },
  ) {
    this.x = start.x;
    this.y = start.y;
    this.element.className = 'cat-play-cat';
    this.element.style.width = `${size.toFixed(1)}px`;
    this.element.style.height = `${(size * 1.28).toFixed(1)}px`;
    this.hop.className = 'cat-play-hop';
    this.hop.innerHTML = `<span class="cat-play-sit">${catSitSvg(paint)}</span><span class="cat-play-leap">${catSideSvg(paint)}</span>`;
    this.element.append(this.hop);
    this.element.style.transform = this.place(this.x, this.y);
    box.append(this.element);
  }

  far(x: number, y: number): number {
    return Math.hypot(x - this.x, y - this.y);
  }

  /** Its feet at a point of the frame. */
  private place(x: number, y: number): string {
    return `translate(${(x - this.size / 2).toFixed(1)}px, ${(y - this.size * 1.28).toFixed(1)}px)`;
  }

  leap(x: number, y: number, ms: number): void {
    const from = this.place(this.x, this.y);
    const to = this.place(x, y);
    const high = clamp(this.far(x, y) * 0.3, this.size * 0.45, this.size * 1.5);
    if (Math.abs(x - this.x) > 1) this.element.classList.toggle('is-facing-left', x < this.x);
    this.x = x;
    this.y = y;
    this.element.style.transform = to;
    // The one nearer to us is in front.
    this.element.style.zIndex = String(Math.max(1, Math.round(y)));
    this.element.classList.add('is-leaping');
    clearTimeout(this.landing);
    this.landing = setTimeout(() => this.element.classList.remove('is-leaping'), ms * 0.88);
    if (typeof this.element.animate !== 'function') return;
    this.element.animate([{ transform: from }, { transform: to }], { duration: ms, easing: 'linear' });
    this.hop.animate(
      [
        { transform: 'none', easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' },
        { transform: `translateY(${(-high).toFixed(1)}px)`, offset: 0.45, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
        { transform: 'none' },
      ],
      { duration: ms },
    );
    // It lands with a squash.
    this.hop.animate([{ scale: '1.16 0.8' }, { scale: '0.96 1.05', offset: 0.6 }, { scale: '1 1' }], { duration: 200, delay: ms, easing: 'ease-out' });
  }

  /** Two hops where it sits. */
  cheer(after: number): void {
    if (typeof this.hop.animate !== 'function') return;
    this.hop.animate(
      [{ transform: 'none', scale: '1.1 0.86' }, { transform: `translateY(${(-this.size * 0.5).toFixed(1)}px)`, scale: '0.96 1.06', offset: 0.5 }, { transform: 'none', scale: '1.1 0.86' }],
      { duration: (JOY_MS - 100) / 2, delay: after, iterations: 2, easing: 'ease-in-out' },
    );
  }

  leave(edge: number): void {
    this.leap(this.side === 1 ? edge + this.size : -this.size, this.y, OUT_MS);
  }

  gone(): void {
    clearTimeout(this.landing);
  }
}

/** Plays the steps. The function returned stops it at once; `onEnd` is called either way, once. */
export function playCat(options: CatPlayOptions): () => void {
  const { layer, pace, onStep, onMove, onEnd } = options;
  const steps = options.steps[Symbol.iterator]();
  const frame = options.table();
  const box = document.createElement('div');
  box.className = 'cat-play';
  const lay = (table: Box) => {
    box.style.left = `${table.left.toFixed(1)}px`;
    box.style.top = `${table.top.toFixed(1)}px`;
    box.style.width = `${(table.right - table.left).toFixed(1)}px`;
    box.style.height = `${(table.bottom - table.top).toFixed(1)}px`;
  };
  lay(frame);
  const wide = frame.right - frame.left;
  const square = options.cell(0);
  const size = clamp((square ? square.right - square.left : 40) * 1.35, 34, 88 * Math.max(1, options.scale));
  const cats = options.cats
    ? Array.from({ length: crewFor(pace) }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        // Three coats on each time, which goes round all seven.
        return new Leaper(box, (options.paint + index * 3) % CAT_FACES.length, size, side, { x: side === 1 ? wide + size : -size, y: (frame.bottom - frame.top) * (0.4 + index * 0.15) });
      })
    : [];
  const air = cats.length > 0 ? leapFor(pace) : 0;
  if (cats.length > 0) layer.append(box);

  const timers = new Set<ReturnType<typeof setTimeout>>();
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    for (const timer of timers) clearTimeout(timer);
    for (const cat of cats) cat.gone();
    box.remove();
    onEnd();
  };
  const after = (ms: number, run: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      run();
    }, ms);
    timers.add(timer);
  };
  /** The nearest cat with time for it goes. On a very big board there may be none: the square then changes by itself. */
  const send = (index: number) => {
    const cell = options.cell(index);
    if (!cell) return;
    const now = performance.now();
    // Read anew each time: the window may have changed size.
    const table = options.table();
    lay(table);
    const x = (cell.left + cell.right) / 2 - table.left;
    // On the upper half of the square, so that its new look shows under the paws.
    const y = cell.top + (cell.bottom - cell.top) * 0.55 - table.top;
    const cat = cats.filter(({ freeAt }) => freeAt <= now).sort((a, b) => a.far(x, y) - b.far(x, y))[0];
    if (!cat) return;
    cat.freeAt = now + air;
    cat.leap(x, y, air);
  };
  const move = (step: PlayStep, at: number) => {
    const next = step.moves[at];
    if (!next) {
      think();
      return;
    }
    if (cats.length > 0) send(next.index);
    after(air, () => onMove(next.index, next.to));
    // A stroke of the finger is one step: the cats run along it.
    after(at === step.moves.length - 1 ? pace.move : pace.move * STROKE, () => move(step, at + 1));
  };
  const think = () => {
    const { value, done } = steps.next();
    if (done || !value) {
      if (cats.length === 0) {
        after(300, finish);
        return;
      }
      after(air + 80, () => {
        for (const [index, cat] of cats.entries()) cat.cheer(index * 60);
      });
      after(air + 80 + JOY_MS, () => {
        const table = options.table();
        for (const cat of cats) cat.leave(table.right - table.left);
      });
      after(air + 80 + JOY_MS + OUT_MS, finish);
      return;
    }
    onStep(value);
    after(pace.think, () => move(value, 0));
  };
  think();
  return finish;
}
