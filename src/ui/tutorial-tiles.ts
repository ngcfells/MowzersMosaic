/**
 * The tutorial's pages with tiles on them (tutorial.ts). Each has two parts, one in each half of the page: the words fade in
 * under the tiles, the cat's paw shows what to do, and then it is the player's turn to do the same. The second part comes when
 * the first is done, and the first stays there to play with, so that the two can be compared (owner, 2026-12-27).
 * The tiles answer as the squares of the board do, to every kind of press, so that a player who does something else than
 * the page asks sees what it does in the game. Only what the page asks counts for the page.
 */
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, desiredStateForHold, desiredStateForTap, type CellState } from '../game/state';
import { DIFFICULTY_PRESETS } from '../game/types';
import { clamp } from '../math';
import { planHintPaw, planSlidePaw, playHintPaw } from './hint-paw';
import { sceneScale } from './scenes';
import type { TutorialGame, TutorialPage } from './tutorial';
import { FIRST_LINE_AT, LINE_EVERY, PAW_AFTER, PAW_AGAIN_AT, PAW_HOLDS, STATE_NAMES, TURN_AFTER, Timers, aboveTouch, besideHand, checkMark, comicBurst, jumpTile, listenForStrokes, paintTile, tellReader, type Strokes } from './tutorial-kit';

/** The Small board: a tile is as big as one of its squares would be here. */
const SMALL = DIFFICULTY_PRESETS.find(({ id }) => id === 'small')!;
/** From one touch of the paw to the next on a single tile. */
const TAP_EVERY = 1900;
const HOLD_EVERY = 2500;
/** From the last thing done in the upper half to the part in the lower one: the big check mark is seen first. */
const NEXT_PART_AFTER = 1300;

/**
 * The cat's three slides: from the left to the right, from the middle to the left and then to the right, and from the right to
 * the left, so that the player sees that any way works (owner, 2026-12-27).
 */
const SLIDE_WAYS = [[0, 4], [2, 0, 4], [4, 0]] as const;

export interface TilePart {
  /** The page is about a press and hold, in place of a tap. */
  hold: boolean;
  /** What a screen reader calls this half of the page. */
  name: string;
  /** One paragraph each. */
  lines: readonly string[];
  /** What the player is to do, under "Your Turn". It stays when that is done, to tell the two halves apart. */
  ask: string;
  /** For a player who does it the other half's way again and again (owner, 2026-12-28). */
  tip?: string;
}

/** A part is done when the player has done what it asks this often: a tile once round its three states, a slide once (TAF, 2027-01-02). */
const TILE_TIMES = 3;
const SLIDE_TIMES = 1;
/** After this many strokes of the other kind, one after another, the part's tip comes. */
const TIP_AFTER = 2;

const partHtml = (count: number, { name, lines }: TilePart): string => `
  <section class="tutorial-part" role="group" aria-label="${name}">
    <p class="tutorial-state" role="status"></p>
    <div class="tutorial-tile">${'<button class="cell" type="button"></button>'.repeat(count)}</div>
    <div class="tutorial-words">
      <div class="tutorial-lines">${lines.map((line) => `<p class="tutorial-fade">${line}</p>`).join('')}</div>
      <div class="tutorial-turn tutorial-fade" role="status"></div>
    </div>
    <p class="tutorial-praise sr-only" role="status"></p>
  </section>`;

/** `count`: one tile, or a row to slide along. */
export function tilePage(count: 1 | 5, parts: readonly [TilePart, TilePart]): TutorialPage {
  return {
    task: true,
    html: parts.map((part) => partHtml(count, part)).join(''),
    play(sheet, game, done) {
      sheet.classList.add('is-tile');
      const stage = sheet.parentElement!;
      const gap = 2;
      const fit = () => {
        const size = Math.min(
          (stage.clientWidth - gap * (SMALL.width + 1)) / SMALL.width,
          (stage.clientHeight - gap * (SMALL.height + 1)) / SMALL.height,
        );
        sheet.style.setProperty('--cell', `${clamp(Math.floor(size), 24, 128)}px`);
      };
      fit();
      // The phone is turned in the middle of a page.
      const turned = new ResizeObserver(fit);
      turned.observe(stage);

      const waits = new Timers();
      const [first, second] = [...sheet.querySelectorAll<HTMLElement>('.tutorial-part')].map((box, index) => new Part(box, parts[index]!, stage, sheet, game)) as [Part, Part];
      first.whenDone = second.whenDone = () => {
        if (second.begun) {
          if (first.finished && second.finished) done();
          return;
        }
        waits.after(NEXT_PART_AFTER, () => {
          second.box.scrollIntoView({ block: 'nearest' });
          second.show(false);
        });
      };
      first.show(false);
      return {
        // The part that the player is at; when both are done, the one and then the other, and both are to be done anew.
        again() {
          waits.stop();
          if (!second.begun) first.show(true);
          else if (first.finished && !second.finished) second.show(true);
          else first.show(true, () => second.show(true));
        },
        // The tiles of the half that is the player's already are there to play with: that leaves the cat in the other one alone.
        skip(target) {
          const cats = [first, second].find((part) => part.showsCat);
          if (cats && ![first, second].some((part) => part.answers(target))) cats.skip();
        },
        stop() {
          turned.disconnect();
          for (const each of [waits, first, second]) each.stop();
        },
      };
    },
  };
}

/** One half of a page: its tiles, its words, the cat that shows it and what the player does there. */
class Part {
  /** Called once, when the player has done it. */
  whenDone: () => void = () => {};
  begun = false;
  /** The player has done it since it was last shown. */
  finished = false;
  /** From the first word to "Your Turn". */
  showsCat = false;
  private readonly count: number;
  private readonly tiles: HTMLButtonElement[];
  private readonly row: HTMLElement;
  private readonly word: HTMLElement;
  private readonly lines: HTMLElement;
  private readonly turn: HTMLElement;
  private readonly states: CellState[];
  private readonly layer = document.createElement('div');
  private readonly marks = document.createElement('div');
  /** What the cat does, which Show me again begins anew, and what the player does. */
  private readonly showing = new Timers();
  private readonly playing = new Timers();
  private playersTurn = false;
  private onTurn: (() => void) | undefined;
  /** The word over the tiles makes room for a burst while the cat slides. */
  private wordless = false;
  private times = 0;
  private readonly enough: number;
  /** Strokes of the other kind since the last right one. */
  private wrongWay = 0;

  constructor(readonly box: HTMLElement, private readonly part: TilePart, private readonly stage: HTMLElement, sheet: HTMLElement, private readonly game: TutorialGame) {
    const find = (name: string) => box.querySelector<HTMLElement>(name)!;
    [this.row, this.word, this.lines, this.turn] = [find('.tutorial-tile'), find('.tutorial-state'), find('.tutorial-lines'), find('.tutorial-turn')];
    this.tiles = [...this.row.querySelectorAll<HTMLButtonElement>('.cell')];
    this.count = this.tiles.length;
    this.enough = this.count > 1 ? SLIDE_TIMES : TILE_TIMES;
    this.states = this.tiles.map(() => CELL_UNKNOWN);
    this.layer.className = 'cat-helper-layer';
    this.marks.className = 'tutorial-marks';
    for (const layer of [this.layer, this.marks]) layer.setAttribute('aria-hidden', 'true');
    sheet.append(this.layer, this.marks);
    listenForStrokes(this.row, this.tiles, this.strokes(find('.tutorial-praise')), this.playing.after);
  }

  stop(): void {
    this.showing.stop();
    this.playing.stop();
  }

  private mark(index: number, state: CellState): void {
    const { count } = this;
    const tile = this.tiles[index]!;
    this.states[index] = state;
    paintTile(tile, state);
    tile.setAttribute('aria-label', `Tile${count === 1 ? '' : ` ${index + 1}`}, ${STATE_NAMES[state].toLowerCase()}`);
    this.nameTiles();
  }

  /** A row that is mixed has no name, until all its tiles are of one kind again (owner, 2026-12-27). */
  private nameTiles(): void {
    const [state] = this.states as [CellState];
    const name = !this.wordless && this.states.every((each) => each === state) ? STATE_NAMES[state] : '';
    if (this.word.textContent !== name) this.word.textContent = name;
  }

  /**
   * From its beginning: the words, the cat, "Your Turn". `again`: Show me again was pressed, so the words are there from the
   * start and only the cat comes (owner, 2026-12-27). `then` is called when it is the player's turn.
   */
  show(again: boolean, then?: () => void): void {
    const { showing, tiles } = this;
    this.stop();
    this.layer.replaceChildren();
    this.marks.replaceChildren();
    this.begun = this.showsCat = true;
    this.playersTurn = this.finished = false;
    this.onTurn = then;
    this.wordless = false;
    this.times = this.wrongWay = 0;
    this.box.classList.add('is-begun');
    this.lines.classList.remove('is-gone');
    this.turn.classList.remove('is-shown');
    this.turn.replaceChildren();
    for (const index of tiles.keys()) this.mark(index, CELL_UNKNOWN);
    const lines = [...this.lines.children];
    tellReader(lines.map((line) => line.textContent).join(' '));
    for (const [index, line] of lines.entries()) {
      if (again) line.classList.add('is-shown');
      else showing.after(FIRST_LINE_AT + index * LINE_EVERY, () => line.classList.add('is-shown'));
    }
    showing.after(again ? PAW_AGAIN_AT : FIRST_LINE_AT + (lines.length - 1) * LINE_EVERY + PAW_AFTER, () => this.sendCat());
  }

  /** Is it the player's, and one of its tiles? */
  answers(target: Element): boolean {
    return this.playersTurn && this.row.contains(target);
  }

  /** The words and the cat go at once, the tiles are as they were, and it is the player's turn. */
  skip(): void {
    this.showing.stop();
    this.layer.replaceChildren();
    this.marks.replaceChildren();
    this.wordless = false;
    for (const [index, tile] of this.tiles.entries()) {
      tile.classList.remove('paw-tapped');
      this.mark(index, CELL_UNKNOWN);
    }
    this.giveTurn();
  }

  private giveTurn(): void {
    this.showsCat = false;
    this.playersTurn = true;
    // It takes the place of the lines.
    this.lines.classList.add('is-gone');
    this.turn.innerHTML = `<p class="tutorial-turn-title">Your Turn</p><p>${this.part.ask}${this.enough > 1 ? ` Do it ${this.enough} times.` : ''}</p>`;
    this.turn.classList.add('is-shown');
    this.onTurn?.();
  }

  private sendCat(): void {
    const { count, game, marks, showing, stage, tiles } = this;
    const { hold } = this.part;
    const { after } = showing;
    /** Once round, from unknown. */
    const round: readonly CellState[] = hold ? [CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN] : [CELL_FILLED, CELL_CLEAR, CELL_UNKNOWN];
    const squares = tiles.map((tile) => tile.getBoundingClientRect());
    const paw = {
      board: { left: 0, top: 0, right: squares[0]!.width * SMALL.width, bottom: squares[0]!.height * SMALL.height },
      table: stage.getBoundingClientRect(),
      scale: sceneScale(SMALL.width),
      coat: game.cat().arm,
      side: 'right' as const,
    };
    const every = hold ? HOLD_EVERY : TAP_EVERY;
    const plan =
      count === 1
        ? planHintPaw({ ...paw, cells: round.map(() => squares[0]!), every, hold: hold ? PAW_HOLDS : undefined })
        : planSlidePaw({ ...paw, cells: squares, ways: SLIDE_WAYS, hold: hold ? PAW_HOLDS : 0 });
    // Scrolled out of view, or motion reduced: the tiles change at the same pace without the paw.
    if (plan && !game.still()) playHintPaw(this.layer, plan);
    for (const [turnNr, state] of round.entries()) {
      // In words what the paw does, from the moment it is down until it is done.
      const taps = plan?.taps.slice(turnNr * count, (turnNr + 1) * count) ?? [];
      // The tiles are not always reached from the left to the right.
      const times = taps.map(({ at }) => at);
      const first = taps.length ? Math.min(...times) : turnNr * every;
      const last = taps.length ? Math.max(...times) : first;
      const down = Math.max(0, first - (hold ? PAW_HOLDS * 0.65 : 60));
      const slides = count > 1;
      const start = taps[0]?.cell ?? 0;
      let burst: HTMLElement | undefined;
      // All from the start of the cat, not one from another: they stay in order on a phone that falters.
      after(down, () => {
        burst = comicBurst(marks, hold, slides, slides ? aboveTouch(squares[start % count]!, this.box.getBoundingClientRect()) : this.besideTile);
        if (slides) {
          // It is where the word is: that comes back, with the new name, when the burst has gone.
          this.wordless = true;
          this.nameTiles();
        }
      });
      if (slides) {
        after(down + PAW_HOLDS, () => burst?.classList.add('is-sliding'));
        after(last + 650, () => {
          this.wordless = false;
          this.nameTiles();
        });
      }
      after(last + (slides ? 300 : hold ? 600 : 750), () => burst?.classList.add('is-gone'));
      after(last + (slides ? 650 : 1150), () => burst?.remove());
      for (const index of tiles.keys()) {
        after(taps.find(({ cell }) => cell === turnNr * count + index)?.at ?? first, () => {
          this.mark(index, state);
          game.sound(state);
          jumpTile(tiles[index]!);
        });
      }
    }
    after((plan?.duration ?? round.length * every) + TURN_AFTER, () => this.giveTurn());
  }

  /** Where a burst goes for a single tile: at its left, for the paw comes from our right and over the tile is its name. */
  private readonly besideTile = (width: number, height: number): { left: number; top: number } => {
    const [tile, room] = [this.row, this.box].map((each) => each.getBoundingClientRect()) as [DOMRect, DOMRect];
    return { left: Math.max(room.left, tile.left - 4 - width), top: (tile.top + tile.bottom - height) / 2 };
  };

  /** It stays until the player has done it right once. */
  private didOtherWay(): void {
    this.wrongWay += 1;
    const { tip } = this.part;
    if (!tip || this.finished || this.wrongWay < TIP_AFTER || this.turn.querySelector('.tutorial-tip')) return;
    this.turn.insertAdjacentHTML('beforeend', `<p class="tutorial-tip">${tip}</p>`);
    // With very large text it is under the edge of the screen.
    this.turn.lastElementChild!.scrollIntoView({ block: 'nearest' });
  }

  /** The player's strokes. What the part asks is one press of its kind on the tile, or one along the whole row. */
  private strokes(praise: HTMLElement): Strokes {
    const { hold, ask } = this.part;
    let target: CellState = CELL_UNKNOWN;
    let held = false;
    const touched = new Set<number>();
    const mark = (index: number) => {
      touched.add(index);
      if (this.states[index] === target) return;
      this.mark(index, target);
      this.game.sound(target);
    };
    return {
      ready: () => this.playersTurn,
      begin: (index, isHold) => {
        touched.clear();
        held = isHold;
        target = (isHold ? desiredStateForHold : desiredStateForTap)(this.states[index]!);
        mark(index);
      },
      mark,
      end: () => {
        // Show me again can come in the middle of a stroke.
        if (!this.playersTurn) return;
        // A tile of a row that is touched alone is no slide, and no mistake.
        if (held !== hold && (this.count === 1 || touched.size > 1)) this.didOtherWay();
        if (held !== hold || touched.size < this.count) return;
        this.wrongWay = 0;
        this.turn.querySelector('.tutorial-tip')?.remove();
        this.times += 1;
        const all = this.times === this.enough;
        // On a small screen a very big one would cover the words, and the end of a row.
        const size = all ? (this.count > 1 || this.box.getBoundingClientRect().height < 240 ? 60 : 92) : 48;
        checkMark(this.marks, all, size, besideHand(this.row.getBoundingClientRect(), this.stage.getBoundingClientRect(), size), this.playing.after);
        praise.textContent = all ? 'Well done!' : `Correct, ${this.times} of ${this.enough}`;
        if (!all) return;
        this.times = 0;
        this.turn.innerHTML = `<p>${ask}</p>`;
        if (this.finished) return;
        this.finished = true;
        this.whenDone();
      },
    };
  }
}
