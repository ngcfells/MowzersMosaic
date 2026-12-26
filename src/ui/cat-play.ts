/**
 * The cat plays the finished board (owner, 2026-12-25), from See the mosaic on the win sheet: either the player's own game,
 * move for move with every undo in it, or a game of its own, reasoned out clue by clue the way the hints are.
 *
 * The player's own moves are a paw's, as in Show me; its own game the cat plays in person (owner, 2026-12-26): one cat, or two
 * on a bigger board, leap from square to square, and a square changes as one lands on it.
 * Nothing here changes the game: the app shows a second GameState while this runs.
 */

import { findHintChoices } from '../game/hint';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, GameState, type CellState, type Move } from '../game/state';
import type { Puzzle } from '../game/types';
import { CAT_COATS, catArmSvg, type CatCoat } from './cat-arm';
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
  // The cats of a game of their own are only one or two: they get more time for a leap.
  const move = clamp(40_000 / Math.max(1, moves), 45, thinking ? 460 : 230);
  return { move, think: thinking ? clamp(60_000 / Math.max(1, moves), 90, 420) : move * 0.5 };
}

/** One cat on a small board, two on the others. */
export const crewFor = ({ move }: PlayPace): number => (move >= 460 ? 1 : 2);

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
  /** Paws, whole cats, or nobody (motion reduced): then the squares change by themselves. */
  who: 'paws' | 'cats' | null;
  /** The coat of the paws. */
  coat: CatCoat | undefined;
  /** The coat of the first cat (CAT_FACES); a second has one of its own. */
  paint: number;
  /** The board's frame on screen: paws and cats come in over its edges. */
  table: () => Box;
  board: () => Box;
  cell: (index: number) => Box | null;
  scale: number;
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

/** A paw from one side of the frame. The one whose turn it is not waits at the edge. */
class Paw {
  private readonly element = document.createElement('span');
  private readonly length: number;
  private at: string;
  private away = true;

  constructor(
    box: HTMLElement,
    private readonly side: 'left' | 'right',
    private readonly thickness: number,
    private readonly tableWidth: number,
    y: number,
    coat: CatCoat,
  ) {
    this.length = Math.round(tableWidth + thickness * 2);
    this.element.className = 'cat-play-paw';
    this.element.dataset.side = side;
    this.element.style.width = `${this.length}px`;
    this.element.style.height = `${thickness}px`;
    this.element.innerHTML = catArmSvg({ thickness, length: this.length, unit: thickness / 100 }, coat);
    this.at = this.place(this.hiddenX(), y);
    this.element.style.transform = this.at;
    box.append(this.element);
  }

  private hiddenX(): number {
    return this.side === 'left' ? -this.thickness : this.tableWidth + this.thickness;
  }

  /** The middle of the paw at a point of the frame. */
  private place(x: number, y: number, size = 1): string {
    const tip = this.thickness * 0.5;
    const left = this.side === 'left' ? x + tip - this.length : x - tip;
    const flip = this.side === 'left' ? 1 : -1;
    return `translate(${left.toFixed(1)}px, ${(y - this.thickness / 2).toFixed(1)}px) scale(${flip * size}, ${size})`;
  }

  /** Over to a square, and down on it at the end. */
  tap(x: number, y: number, ms: number): void {
    this.go(this.place(x, y), ms, this.place(x, y - this.thickness * 0.12, 1.05));
    this.away = false;
  }

  rest(y: number, ms: number): void {
    if (this.away) return;
    this.away = true;
    this.go(this.place(this.hiddenX(), y), ms);
  }

  private go(to: string, ms: number, over?: string): void {
    const from = this.at;
    this.at = to;
    this.element.style.transform = to;
    if (typeof this.element.animate !== 'function') return;
    this.element.animate(
      [{ transform: from }, ...(over ? [{ transform: over, offset: 0.75 }] : []), { transform: to }],
      { duration: Math.max(1, ms), easing: 'ease-in-out' },
    );
  }
}

/** Who plays: `send` starts for a square and says how long until it is touched; `end` leaves, and says how long that takes. */
interface Players {
  send: (cell: Box, table: Box, ms: number) => number;
  end: () => number;
  gone: () => void;
}

/** Two paws, one from each side, so that neither covers more than half of a row. */
function twoPaws(box: HTMLElement, frame: Box, board: Box, scale: number, coat: CatCoat): Players {
  const thickness = clamp((board.right - board.left) * 0.115 * scale, 26, 84 * Math.max(1, scale));
  const middle = (frame.bottom - frame.top) / 2;
  const make = (side: 'left' | 'right') => new Paw(box, side, thickness, frame.right - frame.left, middle, coat);
  const [left, right] = [make('left'), make('right')];
  return {
    send(cell, table, ms) {
      const x = (cell.left + cell.right) / 2 - table.left;
      const y = (cell.top + cell.bottom) / 2 - table.top;
      const mine = x < (table.right - table.left) / 2;
      (mine ? left : right).tap(x, y, ms * 0.8);
      (mine ? right : left).rest(y, 240);
      return ms * 0.8;
    },
    end() {
      left.rest(middle, 260);
      right.rest(middle, 260);
      return 300;
    },
    gone: () => undefined,
  };
}

/** One or two whole cats, in from the sides. */
function leapingCats(box: HTMLElement, frame: Box, square: Box | null, options: CatPlayOptions, after: (ms: number, run: () => void) => void): Players {
  const wide = frame.right - frame.left;
  const size = clamp((square ? square.right - square.left : 40) * 1.35, 34, 88 * Math.max(1, options.scale));
  const air = leapFor(options.pace);
  const cats = Array.from({ length: crewFor(options.pace) }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1;
    return new Leaper(box, (options.paint + index * 3) % CAT_FACES.length, size, side, { x: side === 1 ? wide + size : -size, y: (frame.bottom - frame.top) * (0.4 + index * 0.15) });
  });
  return {
    // The nearest cat with time for it goes. On a very big board there may be none: the square then changes by itself.
    send(cell, table) {
      const now = performance.now();
      const x = (cell.left + cell.right) / 2 - table.left;
      // On the upper half of the square, so that its new look shows under the paws.
      const y = cell.top + (cell.bottom - cell.top) * 0.55 - table.top;
      const cat = cats.filter(({ freeAt }) => freeAt <= now).sort((a, b) => a.far(x, y) - b.far(x, y))[0];
      if (cat) {
        cat.freeAt = now + air;
        cat.leap(x, y, air);
      }
      return air;
    },
    end() {
      after(air + 80, () => {
        for (const [index, cat] of cats.entries()) cat.cheer(index * 60);
      });
      after(air + 80 + JOY_MS, () => {
        const table = options.table();
        for (const cat of cats) cat.leave(table.right - table.left);
      });
      return air + 80 + JOY_MS + OUT_MS;
    },
    gone() {
      for (const cat of cats) cat.gone();
    },
  };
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

  const timers = new Set<ReturnType<typeof setTimeout>>();
  const after = (ms: number, run: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      run();
    }, ms);
    timers.add(timer);
  };
  let players: Players | null = null;
  if (options.who === 'paws') {
    box.classList.add('has-paws');
    players = twoPaws(box, frame, options.board(), options.scale, options.coat ?? CAT_COATS[0]!);
  } else if (options.who === 'cats') players = leapingCats(box, frame, options.cell(0), options, after);
  if (players) layer.append(box);

  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    for (const timer of timers) clearTimeout(timer);
    players?.gone();
    box.remove();
    onEnd();
  };
  const move = (step: PlayStep, at: number) => {
    const next = step.moves[at];
    if (!next) {
      think();
      return;
    }
    // A stroke of the finger is one step: the paw or the cats run along it.
    const ms = at === 0 ? pace.move : pace.move * STROKE;
    const cell = players && options.cell(next.index);
    let touch = 0;
    if (players && cell) {
      // Read anew each time: the window may have changed size.
      const table = options.table();
      lay(table);
      touch = players.send(cell, table, ms);
    }
    after(touch, () => onMove(next.index, next.to));
    after(ms, () => move(step, at + 1));
  };
  const think = () => {
    const { value, done } = steps.next();
    if (done || !value) {
      after(players?.end() ?? 300, finish);
      return;
    }
    onStep(value);
    after(pace.think, () => move(value, 0));
  };
  think();
  return finish;
}
