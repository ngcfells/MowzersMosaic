/**
 * The steps of the tutorial's boards: which clue comes next, what its area becomes, and the words for it. The first five are the
 * owner's own; the others are what the game's hint would show (owner, 2026-12-27). A step is worked out from the board as it is,
 * so it fits whatever the player has done alone.
 */
import { correctionStep, findHintChoices, type HintText } from '../game/hint';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, GameState, type CellState } from '../game/state';
import { LESSON_BOARD, type TrainingBoard } from './tutorial-seeds';

/** All of the tutorial's boards are 6 by 6. */
export const WIDTH = 6;
export const HEIGHT = 6;

/** A board of the tutorial for the game's own rules and hints. */
export function gameOf({ clues, solution }: TrainingBoard, cells?: readonly CellState[]): GameState {
  const squares = (text: string) => [...text.replaceAll(' ', '')];
  const numbers = squares(clues).map((clue) => (clue === '.' ? -1 : Number(clue)));
  return new GameState(
    {
      width: WIDTH,
      height: HEIGHT,
      clues: numbers,
      solution: squares(solution).map((square) => (square === '#' ? 1 : 0)),
      seed: 0,
      difficulty: 'custom',
      clueRatio: numbers.filter((clue) => clue >= 0).length / numbers.length,
      generatedAt: 0,
    },
    cells && [...cells],
  );
}

/** What a square is in the solution. */
export const rightState = ({ puzzle }: GameState, square: number): CellState => (puzzle.solution[square] === 1 ? CELL_FILLED : CELL_CLEAR);

/** The first square that is marked wrong, or -1. */
export const firstWrong = (game: GameState): number => game.cells.findIndex((state, square) => state !== CELL_UNKNOWN && state !== rightState(game, square));

/** How many squares a board has across and down; the tutorial's own unless it is said. */
export interface Grid {
  width: number;
  height: number;
}
const GRID: Grid = { width: WIDTH, height: HEIGHT };

/** The squares of a clue's area, row by row, and how many are in one row of it. */
export function areaOf(clue: number, { width, height } = GRID): { squares: number[]; across: number } {
  const [x, y] = [clue % width, Math.floor(clue / width)];
  const columns = [x - 1, x, x + 1].filter((column) => column >= 0 && column < width);
  const rows = [y - 1, y, y + 1].filter((row) => row >= 0 && row < height);
  return { squares: rows.flatMap((row) => columns.map((column) => row * width + column)), across: columns.length };
}

export interface Step {
  /** The square of its clue: that and its area are plain to see. */
  clue: number;
  /** What `cells` become. */
  state: CellState;
  /** The squares that change, in board order. */
  cells: readonly number[];
  /** A wrong mark that is put right. */
  correction?: true;
  lines: readonly string[];
  /** What the player is to do, under "Your Turn". */
  ask: string;
}

const beside = (one: number, other: number, { width }: Grid): boolean => Math.abs((one % width) - (other % width)) + Math.abs(Math.floor(one / width) - Math.floor(other / width)) === 1;

/** Over all of an area: around the outside like the hand of a clock, and into the middle last (owner, 2026-12-27). */
function roundOf(clue: number, grid: Grid): { outside: number[]; middle: number[] } {
  const { squares, across } = areaOf(clue, grid);
  const down = squares.length / across;
  const outside: number[] = [];
  for (let column = 0; column < across; column += 1) outside.push(column);
  for (let row = 1; row < down; row += 1) outside.push(row * across + across - 1);
  for (let column = across - 2; column >= 0; column -= 1) outside.push((down - 1) * across + column);
  for (let row = down - 2; row > 0; row -= 1) outside.push(row * across);
  return { outside: outside.map((place) => squares[place]!), middle: squares.filter((_, place) => !outside.includes(place)) };
}

/** The shortest way over all of `todo`, from a square to one beside it, that stays on `free`. */
function shortestWay(todo: readonly number[], free: ReadonlySet<number>, grid: Grid): number[] {
  const all = 2 ** todo.length - 1;
  const bit = (square: number) => (todo.includes(square) ? 2 ** todo.indexOf(square) : 0);
  let ways = todo.map((square) => ({ way: [square], done: bit(square) }));
  const seen = new Set<string>();
  while (ways.length) {
    const found = ways.find(({ done }) => done === all);
    if (found) return found.way;
    ways = ways.flatMap(({ way, done }) =>
      [...free].filter((square) => beside(square, way.at(-1)!, grid)).flatMap((square) => {
        const next = { way: [...way, square], done: done | bit(square) };
        const key = `${square} ${next.done}`;
        if (seen.has(key)) return [];
        seen.add(key);
        return [next];
      }),
    );
  }
  return [...todo];
}

/**
 * The strokes of the paw for a step: one touch and one slide wherever that can be (owner, 2026-12-27). It may go over a square that
 * has the state already, never over one that must stay as it is; what cannot be reached that way gets a stroke of its own.
 */
export function strokesOf(step: Pick<Step, 'clue' | 'state' | 'cells'>, states: readonly CellState[], grid = GRID): number[][] {
  const { outside, middle } = roundOf(step.clue, grid);
  const isTodo = (square: number) => step.cells.includes(square);
  // It begins after a square that is done already, so that nothing on the way is skipped.
  const start = Math.max(0, outside.findIndex((square, place) => isTodo(square) && !isTodo(outside.at(place - 1)!)));
  const round = [...outside.slice(start), ...outside.slice(0, start), ...middle].filter(isTodo);
  if (round.length === step.cells.length && round.slice(1).every((square, place) => beside(square, round[place]!, grid))) return [round];

  const free = new Set([...step.cells, ...areaOf(step.clue, grid).squares.filter((square) => states[square] === step.state)]);
  const strokes: number[][] = [];
  let left = [...step.cells];
  while (left.length) {
    const reached = new Set([left[0]!]);
    for (const from of reached) for (const square of free) if (beside(from, square, grid)) reached.add(square);
    strokes.push(shortestWay(left.filter((square) => reached.has(square)), reached, grid));
    left = left.filter((square) => !reached.has(square));
  }
  return strokes;
}

/** Does the paw hold for this step, or touch? As the game's taps and holds change a square. */
export const isHold = ({ state, correction }: Step): boolean => (correction ? state === CELL_FILLED : state === CELL_CLEAR);

/** "1 tile is", "3 tiles are". */
const tilesAre = (count: number): string => (count === 1 ? '1 tile in its area is' : `${count} tiles in its area are`);

/** "The ‘unknown’ tile", "The 3 ‘unknown’ tiles": named each time, never "it", "both" or "they" (owner, 2026-12-27). */
const theUnknown = (count: number): string => (count === 1 ? 'The ‘unknown’ tile' : `The ${count} ‘unknown’ tiles`);
const fill = (count: number): string => (count === 1 ? 'Fill the ‘unknown’ tile.' : `Fill the ${count} ‘unknown’ tiles. Touch, or touch+slide.`);
const clear = (count: number): string => (count === 1 ? 'Clear the ‘unknown’ tile. Touch-hold.' : `Clear the ${count} ‘unknown’ tiles. Touch-hold, or touch-hold... slide.`);

function wordsFor(game: GameState, hint: HintText): Pick<Step, 'lines' | 'ask'> {
  const clue = game.puzzle.clues[hint.clueIndex]!;
  const { filled, total } = game.clueInfo(hint.clueIndex);
  const count = hint.cells.length;
  const all = count === total;
  const one = count === 1;
  if (hint.value === 1) {
    const why = all
      ? clue === 9
        ? 'That means all 9 of the tiles in its area must be ‘filled’.'
        : `There are only ${total} tiles in its area, so all ${total} tiles must be ‘filled’.`
      : `${filled ? `${tilesAre(filled)} ‘filled’ already, and only` : 'Only'} ${filled ? `${count} ${one ? 'tile is' : 'tiles are'}` : tilesAre(count)} still ‘unknown’. ${theUnknown(count)} must be ‘filled’.`;
    return { lines: [`This clue is ‘${clue}’. ${why}`], ask: fill(count) };
  }
  const rest = `${theUnknown(count)} must be ‘clear’.`;
  const why = clue
    ? `${tilesAre(clue)} ‘filled’ already, and that is all this clue needs. ${rest}`
    : `That means none of the tiles in its area should be ‘filled’. ${rest}`;
  return { lines: [`This clue is ‘${clue}’. ${why}`], ask: clear(count) };
}

/** What to do next on this board: a wrong mark first, then the clue that settles the most tiles. undefined: nothing is left. */
export function nextStep(game: GameState): Step | undefined {
  const wrong = firstWrong(game);
  if (wrong >= 0) {
    const { clueIndex } = correctionStep(game, wrong);
    const state = rightState(game, wrong);
    const name = state === CELL_FILLED ? 'filled' : 'clear';
    const why = clueIndex >= 0 ? `This clue is ‘${game.puzzle.clues[clueIndex]}’. The marks in its area do not fit this clue: one` : 'One';
    return {
      clue: clueIndex >= 0 ? clueIndex : wrong,
      state,
      cells: [wrong],
      correction: true,
      lines: [`${why} tile here is not right. That tile should be ‘${name}’.`],
      ask: state === CELL_FILLED ? 'Touch-hold that tile to make it ‘filled’.' : 'Touch that tile to make it ‘clear’.',
    };
  }
  const [hint] = findHintChoices(game).filter(({ kind }) => kind === 'met' || kind === 'saturated').sort((one, other) => other.proved - one.proved || one.clueIndex - other.clueIndex);
  return hint && { clue: hint.clueIndex, state: hint.value === 1 ? CELL_FILLED : CELL_CLEAR, cells: hint.cells, ...wordsFor(game, hint) };
}

const at = (row: number, column: number): number => (row - 1) * WIDTH + column - 1;

/** What clues are, on a page before the lessons (owner, 2026-12-28): with the first text all numbers glow, and with the next only the first lesson's clue. */
export const ABOUT_CLUES: readonly string[] = ['These numbers are ‘clues’. They tell you how many tiles in their area should be ‘filled’.', 'Their area includes the surrounding tiles and the tile the clue is on.'];

/** The owner's own lessons: each is all or nothing. */
const FIRST: readonly Omit<Step, 'cells'>[] = [
  {
    clue: at(4, 3),
    state: CELL_FILLED,
    lines: ['This clue is ‘9’. That means all 9 of the tiles in its area must be ‘filled’.'],
    ask: fill(9),
  },
  {
    clue: at(1, 6),
    state: CELL_CLEAR,
    lines: ['This clue is ‘0’. That means none of the tiles in its area should be ‘filled’. The 4 ‘unknown’ tiles must be ‘clear’.'],
    ask: clear(4),
  },
  {
    clue: at(1, 1),
    state: CELL_FILLED,
    lines: ['This clue is ‘4’ and is in a corner, so there are only 4 tiles in its area. The 4 ‘unknown’ tiles must be ‘filled’.'],
    ask: fill(4),
  },
  {
    clue: at(6, 5),
    state: CELL_FILLED,
    lines: ['This clue is ‘6’ and is on an edge, so there are only 6 tiles in its area. All 6 tiles must be ‘filled’.', '1 tile is ‘filled’ already. The 5 ‘unknown’ tiles must be ‘filled’ too.'],
    ask: fill(5),
  },
  {
    clue: at(6, 4),
    state: CELL_FILLED,
    lines: ['Here is another ‘6’ on the edge. 5 of the 6 tiles in its area are ‘filled’ already. The ‘unknown’ tile must be ‘filled’ too.'],
    ask: fill(1),
  },
];

/** From the first tile of the lesson board to the last one, in the order of the pages, and the board before each and after the last. */
function solveLessonBoard(): { lessons: Step[]; boards: CellState[][] } {
  const game = gameOf(LESSON_BOARD);
  const boards = [[...game.cells]];
  const lessons: Step[] = [];
  const add = (step: Step) => {
    lessons.push(step);
    for (const square of step.cells) game.setCell(square, step.state);
    boards.push([...game.cells]);
  };
  for (const step of FIRST) add({ ...step, cells: areaOf(step.clue).squares.filter((square) => game.cells[square] !== step.state) });
  for (let step = nextStep(game); step; step = nextStep(game)) add(step);
  return { lessons, boards };
}

const { lessons, boards } = solveLessonBoard();
export const LESSONS: readonly Step[] = lessons;
/** The board when the first `count` lessons are done. */
export const boardAfter = (count: number): readonly CellState[] => boards[count]!;
