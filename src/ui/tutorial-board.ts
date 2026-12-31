/**
 * The pages of the tutorial with a board (owner, 2026-12-27). The lessons solve one Training Seed together: on each page the cat shows
 * a step (tutorial-steps.ts), and then the player does it. After the last one another Training Seed can be played (`PRACTICE`): there
 * all of the board is the player's, and the cat helps with the next step when nothing has been marked for a while.
 */
import { CELL_FILLED, CELL_UNKNOWN, clueStatus, desiredStateForHold, desiredStateForTap, type CellState, type GameState } from '../game/state';
import { playStrokes } from './cat-strokes';
import { byId } from './dom';
import { planHintPaw, playHintPaw } from './hint-paw';
import { sceneScale } from './scenes';
import type { PlayingPage, TutorialGame, TutorialPage } from './tutorial';
import { FIRST_LINE_AT, PAW_AGAIN_AT, PAW_HOLDS, STATE_NAMES, TURN_AFTER, Timers, aboveTouch, besideHand, burstOf, checkMark, comicBurst, jumpTile, listenForStrokes, paintTile, readingTime, tellReader } from './tutorial-kit';
import { ALONE_FOR, MISTAKE_FOR, helpAfter, helpCatAfter, lessonCatAfter, nextLineAfter } from './tutorial-pace';
import { LESSON_BOARD, TRAINING_BOARDS, type TrainingBoard } from './tutorial-seeds';
import { ABOUT_CLUES, HEIGHT, LESSONS, WIDTH, areaOf, boardAfter, firstWrong, gameOf, isHold, nextStep, rightState, strokesOf, type Step } from './tutorial-steps';

/** The last text on what clues are stays this much longer than it takes to read (owner, 2026-12-28); then the page is done. */
const LAST_TEXT_LONGER = 2500;
/** From the start of a lesson to its text. */
const LESSON_LINE_AT = 400;
/** From "Oops!" to the paw on Undo, from one tap of the paw to the next, from the last tap to the end of "Oops!", and how long that fades. */
const UNDO_PAW_AT = 1000;
/** The paw comes in slowly, so that one sees what it is headed for (owner, 2026-12-30). */
const UNDO_REACH = 1200;
const UNDO_EVERY = 900;
const UNDO_READ = 900;
const OOPS_FADES = 500;

const cluesOf = ({ clues }: TrainingBoard): string[] => [...clues.replaceAll(' ', '')];

/** `live`: the squares that can be pressed. */
function boardHtml(board: TrainingBoard, live: ReadonlySet<number>): string {
  const cell = (clue: string, square: number) => {
    const inside = `<span class="cell-clue">${clue === '.' ? '' : clue}</span>`;
    return live.has(square) ? `<button class="cell" type="button" data-square="${square}">${inside}</button>` : `<div class="cell" aria-hidden="true">${inside}</div>`;
  };
  const cells = cluesOf(board).map(cell);
  const rows = Array.from({ length: HEIGHT }, (_, row) => `<div class="board-row">${cells.slice(row * WIDTH, (row + 1) * WIDTH).join('')}</div>`).join('');
  return `<div class="tutorial-board board" role="group" aria-label="The board" style="--cols: ${WIDTH}">${rows}</div>`;
}

const pageHtml = (board: TrainingBoard, live: ReadonlySet<number>): string => `
  ${boardHtml(board, live)}
  <div class="tutorial-words">
    <div class="tutorial-lines"></div>
    <div class="tutorial-turn tutorial-fade" role="status"></div>
  </div>`;

const everySquare = Array.from({ length: WIDTH * HEIGHT }, (_, square) => square);

/** What a page with a board has: its squares, the words under it, the cat, and the player's strokes. */
abstract class BoardPage implements PlayingPage {
  protected readonly squares: HTMLElement[];
  protected readonly board: HTMLElement;
  protected readonly lines: HTMLElement;
  protected readonly turn: HTMLElement;
  protected readonly layer = document.createElement('div');
  protected readonly marks = document.createElement('div');
  /** While one clue stands out: the tiles that are gray and out of focus, which take no marks. */
  protected readonly faded = new Set<number>();
  /** The tiles as they are on the screen: the cat changes only their look. */
  private readonly shown: CellState[] = [];
  /** The words and the cat. */
  protected readonly showing = new Timers();
  /** The player. */
  protected readonly playing = new Timers();
  protected playersTurn = false;
  private endWin: (() => void) | undefined;
  private gone = false;

  constructor(protected readonly sheet: HTMLElement, protected readonly puzzle: TrainingBoard, protected readonly game: GameState, protected readonly app: TutorialGame) {
    sheet.classList.add('has-board');
    [this.board, this.lines, this.turn] = ['.tutorial-board', '.tutorial-lines', '.tutorial-turn'].map((name) => sheet.querySelector<HTMLElement>(name)!) as [HTMLElement, HTMLElement, HTMLElement];
    this.squares = [...this.board.querySelectorAll<HTMLElement>('.cell')];
    this.layer.className = 'cat-helper-layer';
    this.marks.className = 'tutorial-marks';
    for (const layer of [this.layer, this.marks]) layer.setAttribute('aria-hidden', 'true');
    sheet.append(this.layer, this.marks);
    this.paintAll();
  }

  abstract again(): void;
  protected abstract skipCat(): void;

  skip(): void {
    if (this.endWin) this.endWin();
    else if (!this.playersTurn) this.skipCat();
  }

  stop(): void {
    this.gone = true;
    this.showing.stop();
    this.playing.stop();
    this.endWin?.();
  }

  protected paint(square: number, state: CellState): void {
    paintTile(this.squares[square]!, state);
    this.shown[square] = state;
    for (const near of areaOf(square).squares) this.showClue(near);
  }

  /** As in the game (owner, 2026-12-28): a clue turns gray when its area is done, and red when it cannot be met. By what is on the screen, so also for the cat. */
  private showClue(square: number): void {
    const tile = this.squares[square]!;
    const clue = this.game.puzzle.clues[square]!;
    const area = areaOf(square).squares.map((near) => this.shown[near] ?? CELL_UNKNOWN);
    const count = (state: CellState) => area.filter((each) => each === state).length;
    const status = clue < 0 ? 'none' : clueStatus(clue, count(CELL_FILLED), count(CELL_UNKNOWN));
    tile.classList.toggle('clue-met', status === 'met');
    tile.classList.toggle('clue-warning', status === 'warning');
    if (tile.tagName !== 'BUTTON') return;
    const says = { none: '', open: `, clue ${clue}`, met: `, clue ${clue}, met`, warning: `, clue ${clue}, cannot be met` }[status];
    tile.setAttribute('aria-label', `Row ${Math.floor(square / WIDTH) + 1}, column ${(square % WIDTH) + 1}, ${STATE_NAMES[this.shown[square] ?? CELL_UNKNOWN].toLowerCase()}${says}`);
  }

  protected paintAll(): void {
    for (const square of everySquare) this.paint(square, this.game.cells[square]!);
  }

  /** Only this clue and its area are plain to see, the rest is gray and out of focus; without one, all of the board is as ever. */
  protected focus(clue?: number): void {
    const area = new Set(clue === undefined ? [] : areaOf(clue).squares);
    this.board.classList.remove('is-flashing');
    this.board.classList.toggle('is-focused', clue !== undefined);
    this.board.setAttribute('aria-label', clue === undefined ? 'The board' : `The board. The clue ${cluesOf(this.puzzle)[clue]} and the tiles around it stand out`);
    this.faded.clear();
    for (const [square, tile] of this.squares.entries()) {
      const faded = clue !== undefined && !area.has(square);
      if (faded) this.faded.add(square);
      if (tile.tagName === 'BUTTON') tile.setAttribute('aria-disabled', String(faded));
      tile.classList.toggle('is-area', area.has(square));
      tile.classList.toggle('is-the-clue', square === clue);
    }
  }

  protected setLines(lines: readonly string[]): void {
    this.lines.innerHTML = lines.map((line) => `<p class="tutorial-fade">${line}</p>`).join('');
    this.lines.classList.remove('is-gone');
    this.turn.classList.remove('is-shown');
    this.turn.replaceChildren();
  }

  /** In the place of the lines. */
  protected say(title: string, text = ''): void {
    this.lines.classList.add('is-gone');
    this.turn.innerHTML = `<p class="tutorial-turn-title">${title}</p>${text && `<p>${text}</p>`}`;
    this.turn.classList.add('is-shown');
  }

  protected clearCat(): void {
    this.showing.stop();
    this.layer.replaceChildren();
    this.marks.replaceChildren();
    for (const tile of this.squares) tile.classList.remove('paw-tapped');
    this.paintAll();
  }

  /** The paw does all of the step: with a touch, or with a hold where the tiles become clear. The board is not changed, only its look. */
  protected sendCat(step: Step, then: () => void): void {
    const { app, layer, marks, squares } = this;
    const { after } = this.showing;
    const hold = isHold(step);
    const size = squares[0]!.getBoundingClientRect();
    const { ends } = playStrokes({
      ways: strokesOf(step, this.game.cells),
      boxOf: (square) => squares[square]!.getBoundingClientRect(),
      hold,
      layer,
      still: app.still(),
      after,
      board: { left: 0, top: 0, right: size.width * WIDTH, bottom: size.height * HEIGHT },
      table: this.sheet.parentElement!.getBoundingClientRect(),
      scale: sceneScale(WIDTH),
      coat: app.cat().arm,
      side: 'right',
      onStroke: (way, down, last) => {
        const slides = way.length > 1;
        const start = squares[way[0]!]!.getBoundingClientRect();
        let burst: HTMLElement | undefined;
        after(down, () => {
          burst = comicBurst(marks, hold, slides, aboveTouch(start, this.board.getBoundingClientRect()));
        });
        if (slides) after(down + PAW_HOLDS, () => burst?.classList.add('is-sliding'));
        after(last + 750, () => burst?.classList.add('is-gone'));
        after(last + 1150, () => burst?.remove());
      },
      onTile: (square) => {
        if (!step.cells.includes(square)) return;
        this.paint(square, step.state);
        app.sound(step.state);
        jumpTile(squares[square]!);
      },
    });
    after(ends + TURN_AFTER, then);
  }

  /** A big green check mark by the area of a clue. */
  protected praise(clue: number): void {
    const area = areaOf(clue).squares.map((square) => this.squares[square]!.getBoundingClientRect());
    const [first, last] = [area[0]!, area.at(-1)!];
    const size = 92;
    checkMark(this.marks, true, size, besideHand({ left: first.left, right: last.right - 28, top: first.top }, this.sheet.parentElement!.getBoundingClientRect(), size, true), this.playing.after);
  }

  /** The board is solved: the win animation of the game, over all of the screen, and then `then`. A press ends it. */
  protected win(from: number, then: () => void): void {
    this.playersTurn = false;
    this.focus();
    this.paintAll();
    this.say('You solved it!');
    this.endWin = this.app.win(this.squares, WIDTH, from, () => {
      this.endWin = undefined;
      if (!this.gone) then();
    });
  }

  /** The player's strokes on `live`, a block of the board. `locked`: this tile takes no mark now. `marked`: a tile has changed. `ended`: a stroke is over. */
  protected listen(live: readonly number[], across: number, { locked, began, marked, ended }: { locked?: (square: number) => boolean; began?: () => void; marked?: () => void; ended: (last: number) => void }): void {
    let target: CellState = CELL_UNKNOWN;
    let last = 0;
    /** The stroke began on a locked tile: it does nothing, wherever it goes. */
    let idle = false;
    const mark = (index: number) => {
      const square = live[index]!;
      if (idle || locked?.(square)) return;
      last = square;
      if (!this.game.setCell(last, target)) return;
      this.paint(last, target);
      this.app.sound(target);
      marked?.();
    };
    listenForStrokes(this.board, live.map((square) => this.squares[square]!), {
      ready: () => this.playersTurn,
      begin: (index, held) => {
        idle = Boolean(locked?.(live[index]!));
        if (idle) return;
        began?.();
        this.game.beginBatch();
        target = (held ? desiredStateForHold : desiredStateForTap)(this.game.cells[live[index]!]!);
        mark(index);
      },
      mark,
      end: () => {
        if (idle) return;
        this.game.endBatch();
        if (this.playersTurn) ended(last);
      },
    }, this.playing.after, across);
  }
}

/** What clues are, one text after another, on the lesson board as it is at the start. There is nothing to mark here, and no cat. */
class CluesPage extends BoardPage {
  /** Which text is the last one there; -1 is none yet. */
  private told = -1;
  /** The next page is on its way. */
  private leaving = false;

  constructor(sheet: HTMLElement, app: TutorialGame, private readonly done: () => void) {
    super(sheet, LESSON_BOARD, gameOf(LESSON_BOARD), app);
    this.begin(FIRST_LINE_AT);
  }

  private begin(wait: number): void {
    this.showing.stop();
    this.told = -1;
    this.leaving = false;
    this.setLines(ABOUT_CLUES);
    this.focus();
    this.board.classList.add('is-flashing');
    this.showing.after(wait, () => this.tell());
  }

  again(): void {
    this.begin(PAW_AGAIN_AT);
  }

  /** The next text, and the one after it when there was time to read this one. After the last one the next page comes (owner, 2026-12-28). */
  private tell(): void {
    this.showing.stop();
    this.told += 1;
    const line = this.lines.children[this.told]!;
    line.classList.add('is-shown');
    tellReader(line.textContent);
    if (this.told > 0) this.focus(LESSONS[0]!.clue);
    const time = readingTime(line.textContent);
    if (this.told < ABOUT_CLUES.length - 1) this.showing.after(time, () => this.tell());
    else this.showing.after(time + LAST_TEXT_LONGER, () => this.leave());
  }

  /** A press brings the next text at once, and after the last one the next page. */
  protected skipCat(): void {
    if (this.told < ABOUT_CLUES.length - 1) {
      this.tell();
      return;
    }
    this.leave();
  }

  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.showing.stop();
    this.done();
  }
}

/** One step of the lesson board: the words, the cat, and then the same by the player. */
class LessonPage extends BoardPage {
  /** The area is done: a check mark only when it was undone in between. */
  private complete = false;

  constructor(sheet: HTMLElement, private readonly step: Step, private readonly nr: number, app: TutorialGame, private readonly done: () => void) {
    super(sheet, LESSON_BOARD, gameOf(LESSON_BOARD, boardAfter(nr)), app);
    const { squares, across } = areaOf(step.clue);
    this.listen(squares, across, { ended: (last) => this.check(last) });
    this.reset();
    this.setLines(step.lines);
    this.focus(step.clue);
    this.showing.after(LESSON_LINE_AT, () => this.tell(0));
  }

  /** The board as the lessons before have left it. */
  private reset(): void {
    for (const [square, state] of boardAfter(this.nr).entries()) this.game.setCell(square, state);
    this.playersTurn = this.complete = false;
    this.clearCat();
  }

  /** The words are there already, and only the cat comes. */
  again(): void {
    this.playing.stop();
    this.reset();
    this.setLines(this.step.lines);
    for (const line of this.lines.children) line.classList.add('is-shown');
    this.showing.after(PAW_AGAIN_AT, () => this.sendCat(this.step, () => this.giveTurn()));
  }

  /** One text more, and the next when there was time to read it. After the last one the cat comes, later with each lesson (owner, 2026-12-28). */
  private tell(nr: number): void {
    const { after } = this.showing;
    const line = this.lines.children[nr]!;
    line.classList.add('is-shown');
    tellReader(line.textContent);
    const text = line.textContent;
    if (nr === this.lines.children.length - 1) after(lessonCatAfter(text, this.nr / (LESSONS.length - 1)), () => this.sendCat(this.step, () => this.giveTurn()));
    else after(nextLineAfter(text), () => this.tell(nr + 1));
  }

  /** The words and the cat go at once, and it is the player's turn. */
  protected skipCat(): void {
    this.giveTurn();
  }

  private giveTurn(): void {
    this.reset();
    this.playersTurn = true;
    this.say('Your Turn', this.step.ask);
  }

  /** It is done when all of the area is right, whatever way it got there. */
  private check(last: number): void {
    const right = areaOf(this.step.clue).squares.every((square) => this.game.cells[square] === boardAfter(this.nr + 1)[square]);
    if (right && !this.complete) {
      if (this.nr === LESSONS.length - 1) {
        this.win(last, this.done);
        return;
      }
      this.praise(this.step.clue);
      this.say('Well done!');
      this.done();
    }
    this.complete = right;
  }
}

/** A whole board for the player. The cat shows the next step only when nothing was marked for a while, and always from the board as it is then. */
class PracticePage extends BoardPage {
  /** What the cat shows, or the player is to do. None while the player goes on alone. */
  private step: Step | undefined;
  /** From the first wrong mark to "Oops!". */
  private readonly mistake = new Timers();
  /** There is a wrong mark, and its time is running or over. */
  private mistaken = false;
  /** A stroke is under way, and "Oops!" waits for its end when its time is over. */
  private stroking = false;
  private overdue = false;
  /** "Oops!" is there, and the cat takes the last moves back. The board takes no marks then. */
  private rescuing = false;
  /** "Oops!" and the undo block, under the board in the place of the words. */
  private readonly oops = document.createElement('div');

  constructor(sheet: HTMLElement, puzzle: TrainingBoard, app: TutorialGame, private readonly done: () => void) {
    super(sheet, puzzle, gameOf(puzzle), app);
    this.oops.className = 'tutorial-oops';
    this.oops.hidden = true;
    this.oops.inert = true;
    this.oops.setAttribute('aria-hidden', 'true');
    sheet.querySelector('.tutorial-words')!.append(this.oops);
    this.listen(everySquare, WIDTH, {
      // The tiles that are gray take no marks, from the moment they begin to fade (owner, 2026-12-29).
      locked: (square) => this.rescuing || this.faded.has(square),
      began: () => {
        this.stroking = true;
        this.takeTurn();
      },
      marked: () => this.watchMarks(),
      ended: (last) => {
        this.stroking = false;
        if (this.overdue) this.rescue();
        else this.check(last);
      },
    });
    this.waitForPlayer('Here is a new puzzle!');
  }

  override stop(): void {
    this.mistake.stop();
    super.stop();
  }

  /**
   * After each mark: is every marked tile what it is in the solution? A mark can be wrong and still fit the clues around it. The
   * player has a while from the first wrong mark to put it right (owner, 2026-12-29).
   */
  private watchMarks(): void {
    if (firstWrong(this.game) < 0) this.forgetMistake();
    else if (!this.mistaken) {
      this.mistaken = true;
      this.mistake.after(MISTAKE_FOR, () => {
        if (this.stroking) this.overdue = true;
        else this.rescue();
      });
    }
  }

  private forgetMistake(): void {
    this.mistake.stop();
    this.mistaken = this.overdue = false;
  }

  /** "Oops!", and the paw taps the undo of the game until no tile is wrong. Then the puzzle goes on from there (owner, 2026-12-29). */
  private rescue(): void {
    const { game, app, oops, layer } = this;
    const { after } = this.showing;
    this.forgetMistake();
    this.stroking = false;
    this.clearCat();
    this.playersTurn = false;
    this.rescuing = true;
    let moves = 0;
    while (firstWrong(game) >= 0 && game.undo()) moves += 1;
    for (let move = 0; move < moves; move += 1) game.redo();

    this.lines.classList.add('is-gone');
    this.turn.classList.remove('is-shown');
    // The game's own block, with the player's bookmark icon.
    const block = byId('undo-button').closest('.history-group')!.cloneNode(true) as HTMLElement;
    for (const words of block.querySelectorAll('.sr-only')) words.remove();
    for (const each of block.querySelectorAll('[id]')) each.removeAttribute('id');
    const [undo, ...others] = block.querySelectorAll('button') as unknown as [HTMLButtonElement, ...HTMLButtonElement[]];
    undo.disabled = false;
    for (const other of others) other.disabled = true;
    oops.replaceChildren(block);
    oops.hidden = false;
    oops.scrollIntoView({ block: 'nearest' });
    void oops.offsetWidth;
    oops.classList.add('is-shown');
    const burst = burstOf(this.marks, 'Oops!', true, (width, height) => {
      const { left, right } = this.board.getBoundingClientRect();
      return { left: (left + right - width) / 2, top: block.getBoundingClientRect().top - height - 2 };
    }, 'is-oops');
    tellReader('Oops! A tile is not right. Undo takes the last moves back.');

    after(UNDO_PAW_AT, () => {
      const button = undo.getBoundingClientRect();
      const size = this.squares[0]!.getBoundingClientRect();
      const plan = planHintPaw({
        cells: Array.from({ length: moves }, () => button),
        every: UNDO_EVERY,
        reach: UNDO_REACH,
        board: { left: 0, top: 0, right: size.width * WIDTH, bottom: size.height * HEIGHT },
        table: this.sheet.parentElement!.parentElement!.getBoundingClientRect(),
        scale: sceneScale(WIDTH),
        coat: app.cat().arm,
        side: 'right',
      });
      if (plan && !app.still()) playHintPaw(layer, plan);
      const times = Array.from({ length: moves }, (_, move) => plan?.taps[move]?.at ?? UNDO_REACH + move * UNDO_EVERY);
      for (const time of times) {
        after(time, () => {
          const changed = game.undo() ?? [];
          for (const { index } of changed) {
            this.paint(index, game.cells[index]!);
            jumpTile(this.squares[index]!);
          }
          if (changed[0]) app.sound(game.cells[changed[0].index]!);
          undo.classList.add('is-pressed');
        });
        after(time + 220, () => undo.classList.remove('is-pressed'));
      }
      const over = Math.max(times.at(-1)! + UNDO_READ, plan?.duration ?? 0);
      after(over, () => {
        burst.classList.add('is-gone');
        oops.classList.remove('is-shown');
      });
      after(over + OOPS_FADES, () => {
        this.endRescue();
        this.goOn();
      });
    });
  }

  private endRescue(): void {
    this.rescuing = false;
    this.oops.classList.remove('is-shown');
    this.oops.hidden = true;
    this.clearCat();
  }

  /** The step that was there before "Oops!", or the player goes on alone. */
  private goOn(): void {
    const { step } = this;
    if (step && !this.isDone(step)) {
      this.playersTurn = true;
      this.say('Your Turn', step.ask);
    } else this.waitForPlayer('Your Turn');
  }

  private isDone(step: Step): boolean {
    return step.cells.every((square) => this.game.cells[square] === rightState(this.game, square));
  }

  /**
   * A finger that was down already when the clue lit up is a touch, a hold or a slide only now: it is the player's turn all the same.
   * Without this the cat was sent away, the move was not looked at, and the page stood still (owner, 2026-12-28).
   */
  private takeTurn(): void {
    if (this.playersTurn) this.showing.stop();
    else if (this.step) this.skipCat();
  }

  /** Show me again: the step that is there once more, or the next one at once. */
  again(): void {
    if (this.rescuing) return;
    this.playing.stop();
    if (firstWrong(this.game) >= 0) {
      this.rescue();
      return;
    }
    this.clearCat();
    if (this.step) this.setLines(this.step.lines);
    this.help(true);
  }

  /** Previous: one move back, which is a touch or a whole slide (owner, 2026-12-27). */
  undo(): boolean {
    this.game.endBatch();
    if (this.game.isComplete() || !this.game.undo()) return false;
    this.playing.stop();
    this.stroking = false;
    this.endRescue();
    this.waitForPlayer('Your Turn');
    this.forgetMistake();
    this.watchMarks();
    return true;
  }

  /** How much of the board is marked: the more, the longer the player has to find a move alone. */
  private get share(): number {
    return this.game.cells.filter((state) => state !== CELL_UNKNOWN).length / this.game.cells.length;
  }

  private waitForPlayer(title: string, atLeast = 0): void {
    this.step = undefined;
    this.playersTurn = true;
    this.focus();
    this.say(title, 'Do you see the next move?');
    this.showing.after(Math.max(atLeast, helpAfter(this.share)), () => this.help(false));
  }

  private help(quick: boolean): void {
    // A wrong mark is taken back first: "Oops!" is on its way.
    if (firstWrong(this.game) >= 0) return;
    const step = nextStep(this.game);
    if (!step) return;
    this.step = step;
    this.playersTurn = false;
    this.focus(step.clue);
    this.setLines(step.lines);
    tellReader(step.lines.join(' '));
    const { after } = this.showing;
    after(50, () => {
      for (const line of this.lines.children) line.classList.add('is-shown');
    });
    after(quick ? PAW_AGAIN_AT : helpCatAfter(step.lines.join(' '), this.share), () => this.sendCat(step, () => this.skipCat()));
  }

  protected skipCat(): void {
    if (this.rescuing) return;
    this.clearCat();
    this.playersTurn = true;
    this.say('Your Turn', this.step!.ask);
  }

  private check(last: number): void {
    const { game, step } = this;
    if (game.isComplete()) {
      this.showing.stop();
      game.fillUnknown();
      this.win(last, this.done);
    } else if (!step) this.waitForPlayer('Your Turn', ALONE_FOR);
    else if (firstWrong(game) < 0 && this.isDone(step)) {
      this.praise(step.clue);
      this.waitForPlayer('Well done!');
    }
  }
}

const CLUES_PAGE: TutorialPage = {
  task: true,
  html: pageHtml(LESSON_BOARD, new Set()),
  play: (sheet, app, done) => new CluesPage(sheet, app, done),
};

/** What clues are, then the lesson of the 9, and the others, which solve the rest of the board and count as one page (owner, 2026-12-28). */
export const BOARD_PAGES: readonly TutorialPage[] = [CLUES_PAGE, ...LESSONS.map((step, nr) => ({
  task: true as const,
  ...(nr > 1 && { samePage: true as const }),
  html: pageHtml(LESSON_BOARD, new Set(areaOf(step.clue).squares)),
  play: (sheet: HTMLElement, app: TutorialGame, done: () => void) => new LessonPage(sheet, step, nr, app, done),
}))];

/** The boards that are still to come, each once before one comes again. */
let boardsLeft: TrainingBoard[] = [];

/** Another Training Seed, from the last page of the tutorial and back to it. */
export const PRACTICE: TutorialPage = {
  title: 'Another tutorial puzzle',
  exit: 'Exit puzzle',
  html: '',
  play(sheet, app, done) {
    if (!boardsLeft.length) boardsLeft = TRAINING_BOARDS.filter((board) => board !== LESSON_BOARD);
    const [puzzle] = boardsLeft.splice(Math.floor(Math.random() * boardsLeft.length), 1) as [TrainingBoard];
    sheet.innerHTML = pageHtml(puzzle, new Set(everySquare));
    return new PracticePage(sheet, puzzle, app, done);
  },
};
