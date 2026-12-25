/**
 * The cat plays the finished board (owner, 2026-12-25), from See the mosaic on the win sheet: either the player's own game,
 * move for move with every undo in it, or a game of its own, reasoned out clue by clue the way the hints are.
 *
 * Two paws do it, one from each side of the board's frame, so that neither covers more than half of a row. The one whose
 * turn it is not waits at the edge. Nothing here changes the game: the app shows a second GameState while this runs.
 */

import { findHintChoices } from '../game/hint';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, GameState, type CellState, type Move } from '../game/state';
import type { Puzzle } from '../game/types';
import { CAT_COATS, catArmSvg, type CatCoat } from './cat-arm';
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

export interface CatPlayOptions {
  layer: HTMLElement;
  steps: Iterable<PlayStep>;
  pace: PlayPace;
  coat: CatCoat | undefined;
  /** The board's frame on screen: the paws come out from under its edges and stay inside it. */
  table: () => Box;
  board: () => Box;
  cell: (index: number) => Box | null;
  scale: number;
  /** Without it (motion reduced) the squares change by themselves. */
  paws: boolean;
  onStep: (step: PlayStep) => void;
  onMove: (index: number, to: CellState) => void;
  onEnd: () => void;
}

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

/** Plays the steps. The function returned stops it at once; `onEnd` is called either way, once. */
export function playCat(options: CatPlayOptions): () => void {
  const { layer, pace, onStep, onMove, onEnd } = options;
  const steps = options.steps[Symbol.iterator]();
  const board = options.board();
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
  const thickness = clamp((board.right - board.left) * 0.115 * options.scale, 26, 84 * Math.max(1, options.scale));
  const make = (side: 'left' | 'right') =>
    new Paw(box, side, thickness, frame.right - frame.left, (frame.bottom - frame.top) / 2, options.coat ?? CAT_COATS[0]!);
  const paws = options.paws ? { left: make('left'), right: make('right') } : null;
  if (paws) layer.append(box);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    box.remove();
    onEnd();
  };
  const after = (ms: number, run: () => void) => {
    timer = setTimeout(run, ms);
  };
  const move = (step: PlayStep, at: number) => {
    const next = step.moves[at];
    if (!next) {
      think();
      return;
    }
    // A stroke of the finger is one step: the paw runs along it.
    const ms = at === 0 ? pace.move : pace.move * 0.65;
    const cell = paws && options.cell(next.index);
    if (paws && cell) {
      // Read anew each time: the window may have changed size.
      const table = options.table();
      lay(table);
      const x = (cell.left + cell.right) / 2 - table.left;
      const y = (cell.top + cell.bottom) / 2 - table.top;
      const left = x < (table.right - table.left) / 2;
      (left ? paws.left : paws.right).tap(x, y, ms * 0.8);
      (left ? paws.right : paws.left).rest(y, 240);
    }
    after(ms * 0.8, () => {
      onMove(next.index, next.to);
      after(ms * 0.2, () => move(step, at + 1));
    });
  };
  const think = () => {
    const { value, done } = steps.next();
    if (done || !value) {
      const middle = (frame.bottom - frame.top) / 2;
      paws?.left.rest(middle, 260);
      paws?.right.rest(middle, 260);
      after(300, finish);
      return;
    }
    onStep(value);
    after(pace.think, () => move(value, 0));
  };
  think();
  return finish;
}
