/**
 * The tutorial's pages with tiles on them (tutorial.ts): the words fade in, the cat's paw shows what to do, and then it is
 * the player's turn to do the same. One tile for a tap and for a hold, five in a row for the slides (owner, 2026-12-27).
 * The tiles answer as the squares of the board do, to every kind of press, so that a player who does something else than
 * the page asks sees what it does in the game. Only what the page asks counts for the page.
 */
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, desiredStateForHold, desiredStateForTap, type CellState } from '../game/state';
import { DIFFICULTY_PRESETS } from '../game/types';
import { clamp } from '../math';
import { planHintPaw, planSlidePaw, playHintPaw } from './hint-paw';
import { BOARD_DRAG_TOLERANCE, TOUCH_LONG_PRESS_MS } from './press';
import { sceneScale } from './scenes';
import type { TutorialPage } from './tutorial';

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

export interface TilePageOptions {
  /** One, or a row to slide along. */
  tiles: 1 | 5;
  /** The page is about a press and hold, in place of a tap. */
  hold: boolean;
  /** One paragraph each. */
  lines: readonly string[];
  /** What the player is to do, under "Your Turn". */
  ask: string;
}

/** The page is done when the player has done what it asks this often: once round the three states. */
const TIMES = 3;

export function tilePage({ tiles: count, hold, lines, ask }: TilePageOptions): TutorialPage {
  /** Once round, from unknown. */
  const round: readonly CellState[] = hold ? [CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN] : [CELL_FILLED, CELL_CLEAR, CELL_UNKNOWN];
  return {
    task: true,
    html: `
      <div class="tutorial-lines">${lines.map((line) => `<p class="tutorial-fade">${line}</p>`).join('')}</div>
      <p class="tutorial-state" role="status"></p>
      <div class="tutorial-tile" role="group" aria-label="${count === 1 ? 'Tile' : 'Tiles'}">${'<button class="cell" type="button" aria-disabled="true"></button>'.repeat(count)}</div>
      <div class="tutorial-turn tutorial-fade" role="status"></div>
      <p class="tutorial-praise sr-only" role="status"></p>`,
    play(sheet, game, done, again) {
      sheet.classList.add('is-tile');
      const stage = sheet.parentElement!;
      const row = sheet.querySelector<HTMLElement>('.tutorial-tile')!;
      const tiles = [...row.querySelectorAll<HTMLButtonElement>('.cell')];
      const word = sheet.querySelector<HTMLElement>('.tutorial-state')!;
      const turn = sheet.querySelector<HTMLElement>('.tutorial-turn')!;
      const gap = 2;
      const size = Math.min(
        (stage.clientWidth - gap * (SMALL.width + 1)) / SMALL.width,
        (stage.clientHeight - gap * (SMALL.height + 1)) / SMALL.height,
      );
      sheet.style.setProperty('--cell', `${clamp(Math.floor(size), 24, 128)}px`);

      const states: CellState[] = tiles.map(() => CELL_UNKNOWN);
      const show = (index: number, state: CellState) => {
        const tile = tiles[index]!;
        states[index] = state;
        tile.classList.toggle('is-filled', state === CELL_FILLED);
        tile.classList.toggle('is-clear', state === CELL_CLEAR);
        tile.setAttribute('aria-label', `Tile${count === 1 ? '' : ` ${index + 1}`}, ${STATE_NAMES[state].toLowerCase()}`);
        // A row that is mixed has no name, until all its tiles are of one kind again (owner, 2026-12-27).
        const name = states.every((each) => each === state) ? STATE_NAMES[state] : '';
        if (word.textContent !== name) word.textContent = name;
      };
      for (const index of tiles.keys()) show(index, CELL_UNKNOWN);

      const timers = new Set<number>();
      const after: After = (ms, run) => {
        const timer = window.setTimeout(run, ms);
        timers.add(timer);
        return timer;
      };
      for (const [index, line] of [...sheet.querySelectorAll('.tutorial-lines p')].entries()) {
        if (again) line.classList.replace('tutorial-fade', 'is-shown');
        else after(FIRST_LINE_AT + index * LINE_EVERY, () => line.classList.add('is-shown'));
      }

      const layer = document.createElement('div');
      layer.className = 'cat-helper-layer';
      layer.setAttribute('aria-hidden', 'true');
      const marks = document.createElement('div');
      marks.className = 'tutorial-marks';
      marks.setAttribute('aria-hidden', 'true');
      sheet.append(layer, marks);
      let playersTurn = false;
      after(again ? PAW_AGAIN_AT : FIRST_LINE_AT + (lines.length - 1) * LINE_EVERY + PAW_AFTER, () => {
        const squares = tiles.map((tile) => tile.getBoundingClientRect());
        const paw = {
          board: { left: 0, top: 0, right: squares[0]!.width * SMALL.width, bottom: squares[0]!.height * SMALL.height },
          table: stage.getBoundingClientRect(),
          scale: sceneScale(SMALL.width),
          coat: game.cat().arm,
          // The words are at the left of a phone on its side.
          side: 'right' as const,
        };
        const every = hold ? HOLD_EVERY : TAP_EVERY;
        const plan =
          count === 1
            ? planHintPaw({ ...paw, cells: round.map(() => squares[0]!), every, hold: hold ? PAW_HOLDS : undefined })
            : planSlidePaw({ ...paw, cells: squares, ways: SLIDE_WAYS, hold: hold ? PAW_HOLDS : 0 });
        // Scrolled out of view, or motion reduced: the tiles change at the same pace without the paw.
        if (plan && !game.still()) playHintPaw(layer, plan);
        for (const [turnNr, state] of round.entries()) {
          // In words what the paw does, from the moment it is down until it is done.
          const taps = plan?.taps.slice(turnNr * count, (turnNr + 1) * count) ?? [];
          const first = taps[0]?.at ?? turnNr * every;
          const last = taps.at(-1)?.at ?? first;
          const down = Math.max(0, first - (hold ? PAW_HOLDS * 0.65 : 60));
          after(down, () => {
            const burst = comicBurst(marks, hold ? 'tap+hold' : 'tap', count > 1 ? '...slide!' : '!', row.getBoundingClientRect(), stage.getBoundingClientRect());
            if (count > 1) after(hold ? PAW_HOLDS : 150, () => burst.classList.add('is-sliding'));
            after(last - down + (hold && count === 1 ? 600 : 750), () => burst.classList.add('is-gone'));
            after(last - down + 1150, () => burst.remove());
          });
          for (const index of tiles.keys()) {
            after(taps.find(({ cell }) => cell === turnNr * count + index)?.at ?? first, () => {
              show(index, state);
              game.sound(state);
              const tile = tiles[index]!;
              tile.classList.remove('paw-tapped');
              void tile.offsetWidth;
              tile.classList.add('paw-tapped');
            });
          }
        }
        after((plan?.duration ?? round.length * every) + TURN_AFTER, () => {
          playersTurn = true;
          for (const tile of tiles) tile.setAttribute('aria-disabled', 'false');
          turn.innerHTML = `<p class="tutorial-turn-title">Your Turn</p><p>${ask}</p>`;
          turn.classList.add('is-shown');
        });
      });

      // The player's strokes. What the page asks is one press of its kind on the tile, or one along the whole row.
      const praise = sheet.querySelector<HTMLElement>('.tutorial-praise')!;
      let target: CellState = CELL_UNKNOWN;
      let held = false;
      let times = 0;
      const touched = new Set<number>();
      const strokes: Strokes = {
        ready: () => playersTurn,
        begin(index, isHold) {
          touched.clear();
          held = isHold;
          target = (isHold ? desiredStateForHold : desiredStateForTap)(states[index]!);
          this.mark(index);
        },
        mark(index) {
          touched.add(index);
          if (states[index] === target) return;
          show(index, target);
          game.sound(target);
        },
        end() {
          if (held !== hold || touched.size < count) return;
          times += 1;
          const all = times === TIMES;
          checkMark(marks, all, row.getBoundingClientRect(), stage.getBoundingClientRect(), after);
          praise.textContent = all ? 'Well done!' : `Correct, ${times} of ${TIMES}`;
          if (!all) return;
          times = 0;
          done();
        },
      };
      listenForStrokes(row, tiles, strokes, after);
      return () => {
        for (const timer of timers) clearTimeout(timer);
      };
    },
  };
}

/** A burst out of a comic strip under the tiles, that says what the paw does. `then` waits for the slide, if there is one. */
function comicBurst(layer: HTMLElement, first: string, then: string, tiles: DOMRect, stage: DOMRect): HTMLElement {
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
  const left = clamp((tiles.left + tiles.right - width) / 2, stage.left + 4, Math.max(stage.left + 4, stage.right - width - 4));
  const top = clamp(tiles.bottom + 14, stage.top, Math.max(stage.top, stage.bottom - height - 4));
  burst.style.left = `${left.toFixed(1)}px`;
  burst.style.top = `${top.toFixed(1)}px`;
  return burst;
}

/** A green check mark beside what was just done well; a big one when it was the last of the set. */
function checkMark(layer: HTMLElement, big: boolean, tiles: DOMRect, stage: DOMRect, after: After): void {
  for (const old of layer.querySelectorAll('.tutorial-check')) old.remove();
  // The words are beside the tiles on a phone on its side, so the check goes under them there.
  const sideways = window.matchMedia('(max-height: 480px) and (orientation: landscape)').matches;
  const size = big ? (sideways ? 76 : 92) : 48;
  const check = document.createElement('div');
  check.className = `tutorial-check${big ? ' is-big' : ''}`;
  check.innerHTML = `<svg viewBox="0 0 48 48" width="${size}" height="${size}"><circle cx="24" cy="24" r="21.5"/><path d="M13.5 25 L21 32.5 L35 17"/></svg>`;
  // At the right of the tiles; over their end where a row leaves no room.
  const left = sideways ? (tiles.left + tiles.right - size) / 2 : Math.min(tiles.right + 10, stage.right - size - 6);
  const top = sideways ? tiles.bottom + 6 : (tiles.top + tiles.bottom - size) / 2;
  check.style.left = `${left.toFixed(1)}px`;
  check.style.top = `${clamp(top, stage.top, Math.max(stage.top, stage.bottom - size)).toFixed(1)}px`;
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
