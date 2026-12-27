/**
 * The tutorial's pages with tiles on them (tutorial.ts): the words fade in, the cat's paw shows what to do, and then it is
 * the player's turn to do the same. One tile for a tap and for a hold, five in a row for the slides (owner, 2026-12-27).
 * The tiles answer as the squares of the board do, to a finger, a mouse and the keys.
 */
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, desiredStateForHold, desiredStateForTap, type CellState } from '../game/state';
import { DIFFICULTY_PRESETS } from '../game/types';
import { clamp } from '../math';
import { planHintPaw, planSlidePaw, playHintPaw } from './hint-paw';
import { TOUCH_LONG_PRESS_MS } from './press';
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
/** From one touch of the paw to the next on a single tile. */
const TAP_EVERY = 1900;
const HOLD_EVERY = 2500;
/** How long the paw holds a tile, longer than a player must so that it can be seen. */
const PAW_HOLDS = 1000;
/** From the moment the paw has gone to "Your Turn". */
const TURN_AFTER = 700;

type After = (ms: number, run: () => void) => number;

/** What a player's hand does to the tiles: a stroke begins on one, may go on to others, and ends. */
interface Strokes {
  /** It is the player's turn. */
  ready(): boolean;
  begin(tile: number): void;
  mark(tile: number): void;
  end(): void;
}

export interface TilePageOptions {
  /** One, or a row to slide along. */
  tiles: 1 | 5;
  /** The tiles answer to a hold in place of a tap. */
  hold: boolean;
  /** One paragraph each. */
  lines: readonly string[];
}

export function tilePage({ tiles: count, hold, lines }: TilePageOptions): TutorialPage {
  const nextState = hold ? desiredStateForHold : desiredStateForTap;
  /** Once round, from unknown. */
  const round: readonly CellState[] = hold ? [CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN] : [CELL_FILLED, CELL_CLEAR, CELL_UNKNOWN];
  return {
    task: true,
    html: `
      <div class="tutorial-lines">${lines.map((line) => `<p class="tutorial-fade">${line}</p>`).join('')}</div>
      <p class="tutorial-state" role="status"></p>
      <div class="tutorial-tile" role="group" aria-label="${count === 1 ? 'Tile' : 'Tiles'}">${'<button class="cell" type="button" aria-disabled="true"></button>'.repeat(count)}</div>
      <p class="tutorial-turn tutorial-fade" role="status"></p>`,
    play(sheet, game, done) {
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
        if (word.textContent !== STATE_NAMES[state]) word.textContent = STATE_NAMES[state];
      };
      for (const index of tiles.keys()) show(index, CELL_UNKNOWN);

      const timers = new Set<number>();
      const after: After = (ms, run) => {
        const timer = window.setTimeout(run, ms);
        timers.add(timer);
        return timer;
      };
      for (const [index, line] of [...sheet.querySelectorAll('.tutorial-lines p')].entries()) {
        after(FIRST_LINE_AT + index * LINE_EVERY, () => line.classList.add('is-shown'));
      }

      const layer = document.createElement('div');
      layer.className = 'cat-helper-layer';
      layer.setAttribute('aria-hidden', 'true');
      sheet.append(layer);
      let playersTurn = false;
      after(FIRST_LINE_AT + (lines.length - 1) * LINE_EVERY + PAW_AFTER, () => {
        const squares = tiles.map((tile) => tile.getBoundingClientRect());
        const paw = {
          board: { left: 0, top: 0, right: squares[0]!.width * SMALL.width, bottom: squares[0]!.height * SMALL.height },
          table: stage.getBoundingClientRect(),
          scale: sceneScale(SMALL.width),
          coat: game.coat(),
          // The words are at the left of a phone on its side.
          side: 'right' as const,
        };
        const every = hold ? HOLD_EVERY : TAP_EVERY;
        const plan =
          count === 1
            ? planHintPaw({ ...paw, cells: round.map(() => squares[0]!), every, hold: hold ? PAW_HOLDS : undefined })
            : planSlidePaw({ ...paw, cells: squares, times: round.length, hold: hold ? PAW_HOLDS : 0 });
        // Scrolled out of view, or motion reduced: the tiles change at the same pace without the paw.
        if (plan && !game.still()) playHintPaw(layer, plan);
        for (const [turnNr, state] of round.entries()) {
          for (const index of tiles.keys()) {
            after(plan?.taps[turnNr * count + index]?.at ?? turnNr * every, () => {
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
          turn.textContent = 'Your Turn';
          turn.classList.add('is-shown');
        });
      });

      // The player's strokes. The page is done when all the tiles have been once round, in the paw's order.
      let target: CellState = CELL_UNKNOWN;
      let reached = 0;
      let slid = count === 1;
      const touched = new Set<number>();
      const strokes: Strokes = {
        ready: () => playersTurn,
        begin(index) {
          touched.clear();
          target = nextState(states[index]!);
          this.mark(index);
        },
        mark(index) {
          touched.add(index);
          if (states[index] === target) return;
          show(index, target);
          game.sound(target);
        },
        end() {
          // A row is for sliding: tapping its tiles one by one is not it.
          if (touched.size > 1) slid = true;
          if (!slid || states.some((state) => state !== round[reached])) return;
          slid = count === 1;
          reached = (reached + 1) % round.length;
          if (reached === 0) done();
        },
      };
      listenForStrokes(row, tiles, hold, strokes, after);
      return () => {
        for (const timer of timers) clearTimeout(timer);
      };
    },
  };
}

/**
 * Presses as the board takes them: a tap, or a finger that stays for a hold, and straight on into the next tiles, which
 * all get what the first one got. With a mouse the left button taps and the right one holds. With the keys Space or Enter
 * taps and X holds, and the arrows take a key that is held on along the row.
 */
function listenForStrokes(row: HTMLElement, tiles: readonly HTMLElement[], hold: boolean, strokes: Strokes, after: After): void {
  let live: { id: number; first: number; last: number; begun: boolean } | null = null;
  let timer = 0;
  let key: string | null = null;

  /** The tile under a point. A finger may stray a tile's height from the row. */
  const tileAt = (x: number, y: number): number => {
    const boxes = tiles.map((tile) => tile.getBoundingClientRect());
    const reach = boxes[0]!.height;
    if (y < boxes[0]!.top - reach || y > boxes[0]!.bottom + reach) return -1;
    return boxes.findIndex(({ left, right }) => x >= left && x <= right);
  };
  const begin = () => {
    if (!live) return;
    live.begun = true;
    strokes.begin(live.first);
  };

  row.addEventListener('contextmenu', (event) => event.preventDefault());
  row.addEventListener('pointerdown', (event) => {
    if (!strokes.ready() || live) return;
    const mouse = event.pointerType === 'mouse';
    if (mouse && event.button !== (hold ? 2 : 0)) return;
    const index = tiles.findIndex((tile) => tile === event.target);
    if (index < 0) return;
    live = { id: event.pointerId, first: index, last: index, begun: false };
    try {
      row.setPointerCapture(event.pointerId);
    } catch {
      // A pointer can end before it is captured.
    }
    if (!hold) return;
    if (mouse) {
      begin();
      return;
    }
    timer = after(TOUCH_LONG_PRESS_MS, () => {
      navigator.vibrate?.(12);
      begin();
    });
  });
  row.addEventListener('pointermove', (event) => {
    if (live?.id !== event.pointerId) return;
    const index = tileAt(event.clientX, event.clientY);
    if (index < 0 || index === live.last) return;
    if (!live.begun) {
      if (hold) {
        // Off before the hold: on the board that is the other slide.
        clearTimeout(timer);
        live = null;
        return;
      }
      begin();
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
    if (!live.begun && !hold && event.type === 'pointerup') begin();
    const { begun } = live;
    live = null;
    if (begun) strokes.end();
  };
  row.addEventListener('pointerup', letGo);
  row.addEventListener('pointercancel', letGo);
  // A screen reader clicks without a pointer.
  row.addEventListener('click', (event) => {
    const index = tiles.findIndex((tile) => tile === event.target);
    if (event.detail !== 0 || hold || index < 0 || !strokes.ready()) return;
    strokes.begin(index);
    strokes.end();
  });

  const marks = hold ? ['x'] : [' ', 'enter'];
  row.addEventListener('keydown', (event) => {
    const index = tiles.findIndex((tile) => tile === event.target);
    if (index < 0 || event.ctrlKey || event.metaKey || event.altKey) return;
    const pressed = event.key.toLowerCase();
    if (marks.includes(pressed)) {
      event.preventDefault();
      if (event.repeat || key || !strokes.ready()) return;
      key = pressed;
      strokes.begin(index);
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
