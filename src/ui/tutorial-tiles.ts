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
import { BOARD_DRAG_TOLERANCE, TOUCH_LONG_PRESS_MS } from './press';
import { sceneScale } from './scenes';
import type { TutorialGame, TutorialPage } from './tutorial';

/** The Small board: a tile is as big as one of its squares would be here. */
const SMALL = DIFFICULTY_PRESETS.find(({ id }) => id === 'small')!;
const STATE_NAMES: Record<CellState, string> = { 0: 'Unknown', 1: 'Filled', 2: 'Clear' };

/** In ms from the start of the page: the first line of words, and from one line to the next. */
const FIRST_LINE_AT = 900;
const LINE_EVERY = 1600;
/** From the last line to the paw, so that it can be read. */
const PAW_AFTER = 2200;
/** From Show me again to the paw: the words are there already. */
const PAW_AGAIN_AT = 500;
/** From one touch of the paw to the next on a single tile. */
const TAP_EVERY = 1900;
const HOLD_EVERY = 2500;
/** How long the paw holds a tile, longer than a player must so that it can be seen. */
const PAW_HOLDS = 1000;
/** From the moment the paw has gone to "Your Turn". */
const TURN_AFTER = 700;
/** From the last thing done in the upper half to the part in the lower one: the big check mark is seen first. */
const NEXT_PART_AFTER = 1300;

/**
 * The cat's three slides: from the left to the right, from the middle to the left and then to the right, and from the right to
 * the left, so that the player sees that any way works (owner, 2026-12-27).
 */
const SLIDE_WAYS = [[0, 4], [2, 0, 4], [4, 0]] as const;

type After = (ms: number, run: () => void) => number;

/** What a player's hand does to the tiles: a stroke begins on one, may go on to others, and ends. */
interface Strokes {
  /** It is the player's turn. */
  ready(): boolean;
  /** `hold`: a press and hold, in place of a tap. */
  begin(tile: number, hold: boolean): void;
  mark(tile: number): void;
  end(): void;
}

export interface TilePart {
  /** The page is about a press and hold, in place of a tap. */
  hold: boolean;
  /** What a screen reader calls this half of the page. */
  name: string;
  /** One paragraph each. */
  lines: readonly string[];
  /** What the player is to do, under "Your Turn". It stays when that is done, to tell the two halves apart. */
  ask: string;
}

/** A part is done when the player has done what it asks this often: once round the three states. */
const TIMES = 3;

const partHtml = (count: number, { name, lines }: TilePart): string => `
  <section class="tutorial-part" role="group" aria-label="${name}">
    <p class="tutorial-state" role="status"></p>
    <div class="tutorial-tile">${'<button class="cell" type="button" aria-disabled="true"></button>'.repeat(count)}</div>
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
      let both = false;
      first.whenDone = () => {
        waits.after(NEXT_PART_AFTER, () => {
          second.box.scrollIntoView({ block: 'nearest' });
          second.show(false);
        });
      };
      second.whenDone = () => {
        both = true;
        done();
      };
      first.show(false);
      return {
        // The part that the player is at; when both are done, the one and then the other.
        again() {
          if (both) first.show(true, () => second.show(true));
          else (second.begun ? second : first).show(true);
        },
        stop() {
          turned.disconnect();
          for (const each of [waits, first, second]) each.stop();
        },
      };
    },
  };
}

class Timers {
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

/** One half of a page: its tiles, its words, the cat that shows it and what the player does there. */
class Part {
  /** Called once, when the player has done it. */
  whenDone: () => void = () => {};
  begun = false;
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
  private times = 0;

  constructor(readonly box: HTMLElement, private readonly part: TilePart, private readonly stage: HTMLElement, sheet: HTMLElement, private readonly game: TutorialGame) {
    const find = (name: string) => box.querySelector<HTMLElement>(name)!;
    [this.row, this.word, this.lines, this.turn] = [find('.tutorial-tile'), find('.tutorial-state'), find('.tutorial-lines'), find('.tutorial-turn')];
    this.tiles = [...this.row.querySelectorAll<HTMLButtonElement>('.cell')];
    this.count = this.tiles.length;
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
    const { count, states } = this;
    const tile = this.tiles[index]!;
    states[index] = state;
    tile.classList.toggle('is-filled', state === CELL_FILLED);
    tile.classList.toggle('is-clear', state === CELL_CLEAR);
    tile.setAttribute('aria-label', `Tile${count === 1 ? '' : ` ${index + 1}`}, ${STATE_NAMES[state].toLowerCase()}`);
    // A row that is mixed has no name, until all its tiles are of one kind again (owner, 2026-12-27).
    const name = states.every((each) => each === state) ? STATE_NAMES[state] : '';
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
    this.begun = true;
    this.playersTurn = false;
    this.times = 0;
    this.box.classList.add('is-begun');
    this.lines.classList.remove('is-gone');
    this.turn.classList.remove('is-shown');
    this.turn.replaceChildren();
    for (const [index, tile] of tiles.entries()) {
      tile.setAttribute('aria-disabled', 'true');
      this.mark(index, CELL_UNKNOWN);
    }
    const lines = [...this.lines.children];
    for (const [index, line] of lines.entries()) {
      if (again) line.classList.add('is-shown');
      else showing.after(FIRST_LINE_AT + index * LINE_EVERY, () => line.classList.add('is-shown'));
    }
    showing.after(again ? PAW_AGAIN_AT : FIRST_LINE_AT + (lines.length - 1) * LINE_EVERY + PAW_AFTER, () => this.sendCat(then));
  }

  private sendCat(then?: () => void): void {
    const { count, game, marks, row, showing, stage, tiles } = this;
    const { hold, ask } = this.part;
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
      after(down, () => {
        const burst = comicBurst(marks, hold ? 'tap+hold' : 'tap', count > 1 ? '...slide!' : '!', row, this.lines, this.box);
        if (count > 1) after(hold ? PAW_HOLDS : 150, () => burst.classList.add('is-sliding'));
        after(last - down + (hold && count === 1 ? 600 : 750), () => burst.classList.add('is-gone'));
        after(last - down + 1150, () => burst.remove());
      });
      for (const index of tiles.keys()) {
        after(taps.find(({ cell }) => cell === turnNr * count + index)?.at ?? first, () => {
          this.mark(index, state);
          game.sound(state);
          const tile = tiles[index]!;
          tile.classList.remove('paw-tapped');
          void tile.offsetWidth;
          tile.classList.add('paw-tapped');
        });
      }
    }
    after((plan?.duration ?? round.length * every) + TURN_AFTER, () => {
      this.playersTurn = true;
      for (const tile of tiles) tile.setAttribute('aria-disabled', 'false');
      // It takes the place of the lines.
      this.lines.classList.add('is-gone');
      this.turn.innerHTML = `<p class="tutorial-turn-title">Your Turn</p><p>${ask} Do it ${TIMES} times.</p>`;
      this.turn.classList.add('is-shown');
      then?.();
    });
  }

  /** The player's strokes. What the part asks is one press of its kind on the tile, or one along the whole row. */
  private strokes(praise: HTMLElement): Strokes {
    const { hold, ask } = this.part;
    let target: CellState = CELL_UNKNOWN;
    let held = false;
    let finished = false;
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
        if (!this.playersTurn || held !== hold || touched.size < this.count) return;
        this.times += 1;
        const all = this.times === TIMES;
        checkMark(this.marks, all, this.row.getBoundingClientRect(), this.box.getBoundingClientRect(), this.playing.after);
        praise.textContent = all ? 'Well done!' : `Correct, ${this.times} of ${TIMES}`;
        if (!all) return;
        this.times = 0;
        this.turn.innerHTML = `<p>${ask}</p>`;
        if (finished) return;
        finished = true;
        this.whenDone();
      },
    };
  }
}

/**
 * A burst out of a comic strip that says what the paw does. `then` waits for the slide, if there is one. The paw comes from our
 * right and the words are under the tiles, so it goes to the left of them; under the words where a row leaves no room.
 */
function comicBurst(layer: HTMLElement, first: string, then: string, row: HTMLElement, lines: HTMLElement, part: HTMLElement): HTMLElement {
  const [tiles, words, room] = [row, lines, part].map((each) => each.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
  for (const old of layer.querySelectorAll('.tutorial-burst')) old.remove();
  const burst = document.createElement('div');
  burst.className = 'tutorial-burst';
  burst.innerHTML = `<span>${first}<span class="${then === '!' ? '' : 'tutorial-burst-slide'}">${then}</span></span>`;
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
  const beside = tiles.left - 6 - width;
  const fits = beside >= room.left;
  const left = fits ? beside : clamp((tiles.left + tiles.right - width) / 2, room.left, Math.max(room.left, room.right - width));
  const top = fits ? (tiles.top + tiles.bottom - height) / 2 : words.bottom + 4;
  burst.style.left = `${left.toFixed(1)}px`;
  burst.style.top = `${top.toFixed(1)}px`;
  return burst;
}

/** A green check mark beside what was just done well; a big one when it was the last of the set. */
function checkMark(layer: HTMLElement, big: boolean, tiles: DOMRect, room: DOMRect, after: After): void {
  for (const old of layer.querySelectorAll('.tutorial-check')) old.remove();
  // On a small screen a very big one would cover the words.
  const size = big ? (room.height < 240 ? 60 : 92) : 48;
  const check = document.createElement('div');
  check.className = `tutorial-check${big ? ' is-big' : ''}`;
  check.innerHTML = `<svg viewBox="0 0 48 48" width="${size}" height="${size}"><circle cx="24" cy="24" r="21.5"/><path d="M13.5 25 L21 32.5 L35 17"/></svg>`;
  // At the right of the tiles; over their end where a row leaves no room.
  check.style.left = `${Math.min(tiles.right + 10, room.right - size - 6).toFixed(1)}px`;
  check.style.top = `${((tiles.top + tiles.bottom - size) / 2).toFixed(1)}px`;
  layer.append(check);
  after(big ? 1900 : 1000, () => check.remove());
}

/**
 * Presses as the board takes them: a tap, or a finger that stays for a hold, and straight on into the next tiles, which
 * all get what the first one got. With a mouse the left button taps and the right one holds. With the keys Space or Enter
 * taps and X holds, and the arrows take a key that is held on along the row.
 */
function listenForStrokes(row: HTMLElement, tiles: readonly HTMLElement[], strokes: Strokes, after: After): void {
  let live: { id: number; first: number; last: number; x: number; y: number; begun: boolean } | null = null;
  let timer = 0;
  let key: string | null = null;

  /** The tile under a point. A finger may stray a tile's height from the row. */
  const tileAt = (x: number, y: number): number => {
    const boxes = tiles.map((tile) => tile.getBoundingClientRect());
    const reach = boxes[0]!.height;
    if (y < boxes[0]!.top - reach || y > boxes[0]!.bottom + reach) return -1;
    return boxes.findIndex(({ left, right }) => x >= left && x <= right);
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
    live = { id: event.pointerId, first: index, last: index, x: event.clientX, y: event.clientY, begun: false };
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
    const index = tileAt(event.clientX, event.clientY);
    if (index < 0 || index === live.last) return;
    if (!live.begun) {
      // On to the next tile before it was a hold: the slide of a tap.
      if (Math.hypot(event.clientX - live.x, event.clientY - live.y) <= BOARD_DRAG_TOLERANCE) return;
      begin(false);
    }
    // A quick finger skips tiles: those between are taken too.
    const step = Math.sign(index - live.last);
    while (live.last !== index) {
      live.last += step;
      strokes.mark(live.last);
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
    const to = index + (pressed === 'arrowright' ? 1 : pressed === 'arrowleft' ? -1 : 0);
    if (to === index || !tiles[to]) return;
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
