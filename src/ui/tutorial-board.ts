/**
 * The tutorial's pages with a board on them (tutorial.ts), from page 4 on (owner, 2026-12-27): what the clues are, what the area
 * of a clue is, and then one clue after the other: the cat shows its area done, and the player does the same.
 * The board is one of the Training Seeds of docs/training-seeds.md, the owner's choice. Its clues are written out, so that it is
 * there at once and the board maker stays in its worker; tests/training-board.test.ts makes the board from the seed and
 * compares them, and holds the lessons against its solution.
 */
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, desiredStateForHold, desiredStateForTap, type CellState } from '../game/state';
import { planHintPaw, planPathPaw, playHintPaw } from './hint-paw';
import { sceneScale } from './scenes';
import type { TutorialGame, TutorialPage } from './tutorial';
import { FIRST_LINE_AT, LINE_EVERY, PAW_AGAIN_AT, PAW_HOLDS, STATE_NAMES, TURN_AFTER, Timers, aboveTouch, checkMark, comicBurst, jumpTile, listenForStrokes, paintTile, readingTime } from './tutorial-kit';

export const TRAINING_BOARD = {
  seed: '6x6#a9ee10ef6e7292e61f82a788d08a6a',
  width: 6,
  height: 6,
  /** Row by row; a dot is a square without a number. */
  clues: ['454..0', '......', '.7.54.', '4.9...', '..8...', '3..66.'],
};
const { width: WIDTH, height: HEIGHT } = TRAINING_BOARD;
const CLUES = [...TRAINING_BOARD.clues.join('')];

/** The squares of a clue's area, row by row, and how many are in one row of it. */
export function areaOf(clue: number): { squares: number[]; across: number } {
  const [x, y] = [clue % WIDTH, Math.floor(clue / WIDTH)];
  const columns = [x - 1, x, x + 1].filter((column) => column >= 0 && column < WIDTH);
  const rows = [y - 1, y, y + 1].filter((row) => row >= 0 && row < HEIGHT);
  return { squares: rows.flatMap((row) => columns.map((column) => row * WIDTH + column)), across: columns.length };
}

/**
 * The way of the paw over the tiles of an area that are still to be done (owner, 2026-12-27): one touch and one slide, around the
 * outside like the hand of a clock, and into the middle last. The places are those of `areaOf`. It begins after a tile that is
 * done already, so that nothing on the way is skipped.
 */
export function wayOver(count: number, across: number, isDone: (index: number) => boolean): number[] {
  const down = count / across;
  const outside: number[] = [];
  for (let column = 0; column < across; column += 1) outside.push(column);
  for (let row = 1; row < down; row += 1) outside.push(row * across + across - 1);
  for (let column = across - 2; column >= 0; column -= 1) outside.push((down - 1) * across + column);
  for (let row = down - 2; row > 0; row -= 1) outside.push(row * across);
  const start = Math.max(0, outside.findIndex((index, place) => !isDone(index) && isDone(outside.at(place - 1)!)));
  const middle = Array.from({ length: count }, (_, index) => index).filter((index) => !outside.includes(index));
  return [...outside.slice(start), ...outside.slice(0, start), ...middle].filter((index) => !isDone(index));
}

export interface Lesson {
  /** The square of its clue. */
  clue: number;
  /** What all of the area becomes: every clue of the lessons is all or nothing. */
  state: CellState;
  lines: readonly string[];
  /** What the player is to do, under "Your Turn". */
  ask: string;
}

const at = (row: number, column: number): number => (row - 1) * WIDTH + column - 1;

/** In the order of the pages. What the ones before have settled is on the board already. */
export const LESSONS: readonly Lesson[] = [
  {
    clue: at(4, 3),
    state: CELL_FILLED,
    lines: ['This clue is ‘9’. That means all 9 of the tiles in its area must be ‘filled’.'],
    ask: 'Fill all 9 tiles. Touch them, or touch+slide.',
  },
  {
    clue: at(1, 6),
    state: CELL_CLEAR,
    lines: ['This clue is ‘0’. That means none of the tiles in its area should be ‘filled’. All of them must be ‘clear’.'],
    ask: 'Clear all 4 tiles. Touch-hold them, or touch-hold... slide.',
  },
  {
    clue: at(1, 1),
    state: CELL_FILLED,
    lines: ['This clue is ‘4’. It is in a corner, so there are only 4 tiles in its area. All 4 must be ‘filled’.'],
    ask: 'Fill all 4 tiles. Touch them, or touch+slide.',
  },
  {
    clue: at(6, 5),
    state: CELL_FILLED,
    lines: ['This clue is ‘6’. It is on an edge, so there are only 6 tiles in its area. All 6 must be ‘filled’.', 'One of them is ‘filled’ already.'],
    ask: 'Fill the other 5 tiles. Touch them, or touch+slide.',
  },
  {
    clue: at(6, 4),
    state: CELL_FILLED,
    lines: ['Here is the other ‘6’ on the edge. 5 of the 6 tiles in its area are ‘filled’ already.'],
    ask: 'Fill the last tile.',
  },
];

/** The board when the first `count` lessons are done. */
export function boardAfter(count: number): CellState[] {
  const states = CLUES.map((): CellState => CELL_UNKNOWN);
  for (const { clue, state } of LESSONS.slice(0, count)) for (const square of areaOf(clue).squares) states[square] = state;
  return states;
}

interface BoardLook {
  /** The board of a lesson: how many are done before it. */
  done?: number;
  /** All numbers are lit and come and go slowly. */
  flashing?: true;
  /** Only this clue and its area are plain to see; the rest is gray and out of focus. */
  clue?: number;
  /** The area is there to press. */
  live?: true;
}

function boardHtml({ done = 0, flashing, clue, live }: BoardLook): string {
  const states = boardAfter(done);
  const area = new Set(clue === undefined ? [] : areaOf(clue).squares);
  const cell = (index: number) => {
    const number = CLUES[index] === '.' ? '' : CLUES[index]!;
    const state = states[index]!;
    const look = `cell${state === CELL_FILLED ? ' is-filled' : state === CELL_CLEAR ? ' is-clear' : ''}${area.has(index) ? ' is-area' : ''}${index === clue ? ' is-the-clue' : ''}`;
    const inside = `<span class="cell-clue">${number}</span>`;
    return live && area.has(index)
      ? `<button class="${look}" type="button" data-square="${index}">${inside}</button>`
      : `<div class="${look}"${live ? ' aria-hidden="true"' : ''}>${inside}</div>`;
  };
  const label = clue === undefined ? `A board of ${WIDTH} by ${HEIGHT} tiles with numbers on it` : `The board. The clue ${CLUES[clue]} and the tiles around it stand out`;
  const rows = Array.from({ length: HEIGHT }, (_, row) => `<div class="board-row">${Array.from({ length: WIDTH }, (_, column) => cell(row * WIDTH + column)).join('')}</div>`).join('');
  return `<div class="tutorial-board board${flashing ? ' is-flashing' : ''}${clue === undefined ? '' : ' is-focused'}" role="${live ? 'group' : 'img'}" aria-label="${label}" style="--cols: ${WIDTH}">${rows}</div>`;
}

const pageHtml = (look: BoardLook, lines: readonly string[]): string => `
  ${boardHtml(look)}
  <div class="tutorial-words">
    <div class="tutorial-lines">${lines.map((line) => `<p class="tutorial-fade">${line}</p>`).join('')}</div>
    <div class="tutorial-turn tutorial-fade" role="status"></div>
  </div>`;

function showLines(sheet: HTMLElement, { after }: Timers, again: boolean): number {
  const lines = [...sheet.querySelectorAll('.tutorial-lines p')];
  for (const [index, line] of lines.entries()) {
    if (again) line.classList.add('is-shown');
    else after(FIRST_LINE_AT + index * LINE_EVERY, () => line.classList.add('is-shown'));
  }
  // The cat waits until all of it can have been read (owner, 2026-12-27).
  return again ? PAW_AGAIN_AT : FIRST_LINE_AT + readingTime(lines.map((line) => line.textContent).join(' '));
}

/** A page to read: the board does not answer. It is done when there was time to read it. */
function readPage(look: BoardLook, ...lines: string[]): TutorialPage {
  return {
    html: pageHtml(look, lines),
    play(sheet, _game, done) {
      sheet.classList.add('has-board');
      const timers = new Timers();
      timers.after(showLines(sheet, timers, false), done);
      return { stop: () => timers.stop() };
    },
  };
}

function lessonPage(lesson: Lesson, nr: number): TutorialPage {
  return {
    task: true,
    html: pageHtml({ done: nr, clue: lesson.clue, live: true }, lesson.lines),
    play(sheet, game, done) {
      sheet.classList.add('has-board');
      const page = new LessonPage(sheet, lesson, boardAfter(nr), game, done);
      page.show(false);
      return { again: () => page.show(true), skip: () => page.skip(), stop: () => page.stop() };
    },
  };
}

class LessonPage {
  private readonly squares: readonly number[];
  private readonly across: number;
  private readonly tiles: HTMLButtonElement[];
  private readonly states: CellState[];
  private readonly layer = document.createElement('div');
  private readonly marks = document.createElement('div');
  private readonly board: HTMLElement;
  private readonly lines: HTMLElement;
  private readonly turn: HTMLElement;
  private readonly showing = new Timers();
  private readonly playing = new Timers();
  private playersTurn = false;
  /** The area is done: a check mark only when it was undone in between. */
  private complete = false;

  constructor(private readonly sheet: HTMLElement, private readonly lesson: Lesson, private readonly before: readonly CellState[], private readonly game: TutorialGame, private readonly done: () => void) {
    ({ squares: this.squares, across: this.across } = areaOf(lesson.clue));
    [this.board, this.lines, this.turn] = ['.tutorial-board', '.tutorial-lines', '.tutorial-turn'].map((name) => sheet.querySelector<HTMLElement>(name)!) as [HTMLElement, HTMLElement, HTMLElement];
    this.tiles = [...this.board.querySelectorAll<HTMLButtonElement>('button')];
    this.states = this.squares.map((square) => before[square]!);
    this.layer.className = 'cat-helper-layer';
    this.marks.className = 'tutorial-marks';
    for (const layer of [this.layer, this.marks]) layer.setAttribute('aria-hidden', 'true');
    sheet.append(this.layer, this.marks);
    this.listen();
  }

  stop(): void {
    this.showing.stop();
    this.playing.stop();
  }

  private mark(index: number, state: CellState): void {
    this.states[index] = state;
    const [tile, square] = [this.tiles[index]!, this.squares[index]!];
    paintTile(tile, state);
    const clue = CLUES[square] === '.' ? '' : `, clue ${CLUES[square]}`;
    tile.setAttribute('aria-label', `Row ${Math.floor(square / WIDTH) + 1}, column ${(square % WIDTH) + 1}, ${STATE_NAMES[state].toLowerCase()}${clue}`);
  }

  /** The area as the lessons before have left it. */
  private reset(): void {
    for (const [index, square] of this.squares.entries()) this.mark(index, this.before[square]!);
  }

  /** From its beginning. `again`: the words are there already, and only the cat comes. */
  show(again: boolean): void {
    this.stop();
    this.layer.replaceChildren();
    this.marks.replaceChildren();
    this.playersTurn = false;
    this.complete = false;
    this.lines.classList.remove('is-gone');
    this.turn.classList.remove('is-shown');
    this.turn.replaceChildren();
    this.reset();
    this.showing.after(showLines(this.sheet, this.showing, again), () => this.sendCat());
  }

  /** The words and the cat go at once, and it is the player's turn. */
  skip(): void {
    if (this.playersTurn) return;
    this.showing.stop();
    this.layer.replaceChildren();
    this.marks.replaceChildren();
    for (const tile of this.tiles) tile.classList.remove('paw-tapped');
    this.giveTurn();
  }

  private giveTurn(): void {
    this.reset();
    this.playersTurn = true;
    this.lines.classList.add('is-gone');
    this.turn.innerHTML = `<p class="tutorial-turn-title">Your Turn</p><p>${this.lesson.ask}</p>`;
    this.turn.classList.add('is-shown');
  }


  /** The paw does all of the area in one motion: with a touch, or with a hold where the tiles become clear. */
  private sendCat(): void {
    const { across, game, layer, marks, squares, tiles } = this;
    const { after } = this.showing;
    const { state } = this.lesson;
    const hold = state === CELL_CLEAR;
    const boxes = tiles.map((tile) => tile.getBoundingClientRect());
    const size = boxes[0]!;
    const way = wayOver(squares.length, across, (index) => this.states[index] === state);
    const cells = way.map((index) => boxes[index]!);
    const slides = cells.length > 1;
    const paw = {
      cells,
      board: { left: 0, top: 0, right: size.width * WIDTH, bottom: size.height * HEIGHT },
      table: this.sheet.parentElement!.getBoundingClientRect(),
      scale: sceneScale(WIDTH),
      coat: game.cat().arm,
      side: 'right' as const,
    };
    const plan = slides ? planPathPaw({ ...paw, hold: hold ? PAW_HOLDS : 0 }) : planHintPaw({ ...paw, every: 1200 });
    if (plan && !game.still()) playHintPaw(layer, plan);
    const times = way.map((_, place) => plan?.taps.find(({ cell }) => cell === place)?.at ?? place * 160);
    const [first, last] = [Math.min(...times), Math.max(...times)];
    const down = Math.max(0, first - (hold ? PAW_HOLDS * 0.65 : 60));
    let burst: HTMLElement | undefined;
    // All from the start of the cat, not one from another: they stay in order on a phone that falters.
    after(down, () => {
      burst = comicBurst(marks, hold, slides, aboveTouch(cells[0]!, this.board.getBoundingClientRect()));
    });
    if (slides) after(down + PAW_HOLDS, () => burst?.classList.add('is-sliding'));
    after(last + 750, () => burst?.classList.add('is-gone'));
    after(last + 1150, () => burst?.remove());
    for (const [place, index] of way.entries()) {
      after(times[place]!, () => {
        this.mark(index, state);
        game.sound(state);
        jumpTile(tiles[index]!);
      });
    }
    after((plan?.duration ?? 1400) + TURN_AFTER, () => this.giveTurn());
  }

  /** The tiles of the area answer as in the game. It is done when all of them are right, whatever way they got there. */
  private listen(): void {
    let target: CellState = CELL_UNKNOWN;
    const mark = (index: number) => {
      if (this.states[index] === target) return;
      this.mark(index, target);
      this.game.sound(target);
    };
    listenForStrokes(this.board, this.tiles, {
      ready: () => this.playersTurn,
      begin: (index, isHold) => {
        target = (isHold ? desiredStateForHold : desiredStateForTap)(this.states[index]!);
        mark(index);
      },
      mark,
      end: () => {
        if (!this.playersTurn) return;
        const right = this.states.every((state) => state === this.lesson.state);
        if (right && !this.complete) {
          const [first, last] = [this.tiles[0]!, this.tiles.at(-1)!].map((tile) => tile.getBoundingClientRect()) as [DOMRect, DOMRect];
          const size = 92;
          checkMark(this.marks, true, size, { left: (first.left + last.right - size) / 2, top: (first.top + last.bottom - size) / 2 }, this.playing.after);
          this.turn.innerHTML = '<p class="tutorial-turn-title">Well done!</p>';
          this.done();
        }
        this.complete = right;
      },
    }, this.playing.after, this.across);
  }
}

const NINE = LESSONS[0]!.clue;

export const BOARD_PAGES: readonly TutorialPage[] = [
  readPage({ flashing: true }, 'These numbers are ‘clues’. They tell you how many tiles in their area should be ‘filled’.'),
  readPage({ clue: NINE }, 'Each clue tells you how many tiles should be filled in its area.'),
  ...LESSONS.map(lessonPage),
];
