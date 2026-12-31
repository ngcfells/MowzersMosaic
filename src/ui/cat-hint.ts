/**
 * A simple hint, shown as the tutorial shows a move (owner, 2026-12-28): the paw tap-taps the clue, which wiggles and glows; the paw
 * leaves, and all but the area of the clue is gray and out of focus; and the cat marks the tiles. The board does not move: three buttons lie over Hint, Check and the time meanwhile. "More..." has the
 * explanation in words (the hint panel in app.ts), which a hint that compares two clues opens at once.
 */
import type { HintText } from '../game/hint';
import { CELL_CLEAR, CELL_FILLED, type CellState, type GameState } from '../game/state';
import type { CatCoat } from './cat-arm';
import { playStrokes } from './cat-strokes';
import { byId } from './dom';
import { clearFade, fadeAllBut } from './hint-fade';
import { HINT_PAW_TIMELINE, planHintPaw, playHintPaw } from './hint-paw';
import { REMIND_TIMES } from './hint-remind';
import { sceneScale } from './scenes';
import { Timers, jumpTile } from './tutorial-kit';
import { strokesOf } from './tutorial-steps';

/** From the press on Hint to the paw that points at the clue. */
const POINT_AFTER = 700;
/** From the moment the area stands out to the cat that marks it: time to look at it. */
const CAT_AFTER = 1600;
/** From the end of a hint, or the last thing the player did, to the shine over Close; then from each button to the next. */
const SHINE_AFTER = 5000;

export interface CatHintDeps {
  game(): GameState | null;
  tile(square: number): HTMLElement | null;
  showTile(tile: HTMLElement): void;
  still(): boolean;
  coat(): CatCoat;
  sound(state: CellState): void;
  announce(message: string): void;
  /** Marks the tiles, as the cat sets off. False when there was nothing to mark. */
  mark(hint: HintText): boolean;
  /** The cat starts anew, with the tiles marked already. */
  onAgain(): void;
  /** The cat has shown all of it, or was cut short. */
  onShown(): void;
  /** More: `marked` says whether the marks are on the board. */
  onMore(hint: HintText, marked: boolean): void;
}

/** One clue and its area settle it, with nothing to compare or to try. */
export const isSimple = ({ kind }: HintText): boolean => kind === 'met' || kind === 'saturated';

export class CatHint {
  private readonly bar = byId<HTMLDivElement>('hint-bar');
  private readonly toolbar = this.bar.parentElement!;
  private readonly againButton = byId<HTMLButtonElement>('hint-again-button');
  private readonly board = byId<HTMLDivElement>('board');
  private readonly viewport = this.board.parentElement!;
  private readonly timers = new Timers();
  private hint: HintText | null = null;
  private marked = false;
  /** The clue and its area. */
  private area: ReadonlySet<number> = new Set();
  /** The cat is on its way, or at it. */
  private playing = false;
  private stopPaws: () => void = () => undefined;
  /** The shine that goes over a button now. */
  private gleam: HTMLElement | null = null;

  constructor(private readonly deps: CatHintDeps) {
    this.againButton.addEventListener('click', () => this.play());
    byId('hint-more-button').addEventListener('click', () => {
      const { hint, marked } = this;
      if (!hint) return;
      this.end();
      this.deps.onMore(hint, marked);
    });
    byId('hint-done-button').addEventListener('click', () => this.close());
    // The board takes no marks meanwhile. A press outside the area ends the hint, and one inside ends the cat.
    this.viewport.addEventListener('pointerdown', (event) => {
      if (this.hint) event.stopPropagation();
    }, true);
    for (const name of ['click', 'contextmenu'] as const) {
      this.viewport.addEventListener(name, (event) => {
        if (!this.hint) return;
        event.stopPropagation();
        event.preventDefault();
        const tile = event.target instanceof Element ? event.target.closest<HTMLElement>('.cell') : null;
        if (tile && this.area.has(Number(tile.dataset.index))) this.finish();
        else this.close();
      }, true);
    }
    // Any other button ends it too, and does what it says.
    document.addEventListener('click', ({ target }) => {
      if (this.hint && target instanceof Node && !this.bar.contains(target) && !this.viewport.contains(target)) this.close();
    }, true);
    for (const name of ['pointerdown', 'keydown', 'wheel'] as const) {
      document.addEventListener(name, () => {
        if (this.hint && this.marked && !this.playing) this.waitForPlayer();
      }, { capture: true, passive: true });
    }
    document.addEventListener('keydown', (event) => {
      if (!this.hint || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(event.key)) return;
      const elsewhere = !(event.target instanceof Node && this.bar.contains(event.target));
      if (event.key === 'Escape') event.preventDefault();
      if (elsewhere || event.key === 'Escape' || event.ctrlKey || event.metaKey) this.close();
    }, true);
  }

  start(hint: HintText): void {
    const game = this.deps.game();
    if (!game) return;
    this.close();
    this.hint = hint;
    this.marked = false;
    this.area = new Set([...(game.neighborhoods[hint.clueIndex] ?? []), hint.clueIndex]);
    // Only a board that is zoomed in moves, and only when the area is out of sight.
    for (const square of this.area) {
      const tile = this.deps.tile(square);
      if (tile) this.deps.showTile(tile);
    }
    // As wide as what it covers: on a computer the buttons beside it stay where they are.
    const covered = [...this.toolbar.querySelectorAll(':scope > .help-group, :scope > .play-status')].map((each) => each.getBoundingClientRect());
    this.bar.style.flexBasis = `${Math.max(...covered.map(({ right }) => right)) - Math.min(...covered.map(({ left }) => left))}px`;
    this.bar.style.minHeight = `${Math.max(...covered.map(({ height }) => height))}px`;
    this.bar.hidden = false;
    this.toolbar.classList.add('has-hint-bar');
    this.againButton.focus({ preventScroll: true });
    this.deps.announce(`${hint.title}. ${hint.text}`);
    this.play();
  }

  /** Ends it, with every mark in view that the cat has set off to make. */
  close(): void {
    if (!this.hint) return;
    const { marked } = this;
    const focused = this.bar.contains(document.activeElement);
    this.end();
    if (marked) this.deps.onShown();
    if (focused) byId('hint-button').focus({ preventScroll: true });
  }

  /** From the start, also for Show me again (owner, 2026-12-28): all of the board is plain, and the paw comes to point at the clue. */
  private play(): void {
    const { hint } = this;
    if (!hint) return;
    this.stopCat();
    clearFade(this.board);
    this.deps.tile(hint.clueIndex)?.classList.remove('hint-lit');
    this.playing = true;
    if (this.marked) {
      this.deps.onAgain();
      this.look(true);
    }
    this.timers.after(POINT_AFTER, () => this.point(hint));
  }

  /** "Look at this clue" (owner, 2026-12-28): two taps on it, as in the hint in words; it wiggles, and has a ring while the paw is there. */
  private point(hint: HintText): void {
    const { deps } = this;
    const game = deps.game();
    const clue = deps.tile(hint.clueIndex);
    const plan = game && clue && !deps.still()
      ? planHintPaw({
          cells: [clue.getBoundingClientRect()],
          presses: 2,
          board: this.board.getBoundingClientRect(),
          table: this.viewport.getBoundingClientRect(),
          scale: sceneScale(game.puzzle.width),
          coat: deps.coat(),
        })
      : null;
    if (!plan) {
      this.showArea(hint);
      return;
    }
    this.stopPaws = playHintPaw(byId('cat-helper-layer'), plan);
    const { at } = plan.taps[0]!;
    const leaves = plan.duration - (HINT_PAW_TIMELINE.duration - HINT_PAW_TIMELINE.leave[0]);
    this.timers.after(at, () => {
      clue!.classList.add('hint-lit', 'paw-clue');
      // One from the other: the area never comes before the taps.
      this.timers.after(leaves - at, () => this.showArea(hint));
    });
  }

  /** The paw leaves: the clue keeps its glow, and all but its area fades. */
  private showArea(hint: HintText): void {
    this.light(hint);
    this.timers.after(CAT_AFTER, () => this.sendCat());
  }

  private light(hint: HintText): void {
    const clue = this.deps.tile(hint.clueIndex);
    clue?.classList.remove('paw-clue');
    clue?.classList.add('hint-lit');
    fadeAllBut(this.board, this.area);
  }

  private sendCat(): void {
    const { deps, hint } = this;
    const game = deps.game();
    if (!hint || !game) return;
    if (!this.marked) this.marked = deps.mark(hint);
    if (!this.marked) {
      this.close();
      return;
    }
    this.look(true);
    const state = hint.value === 1 ? CELL_FILLED : CELL_CLEAR;
    const table = this.viewport.getBoundingClientRect();
    const boxOf = (square: number) => deps.tile(square)!.getBoundingClientRect();
    const clue = boxOf(hint.clueIndex);
    const { ends, stop } = playStrokes({
      ways: strokesOf({ clue: hint.clueIndex, state, cells: hint.cells }, game.cells, game.puzzle),
      boxOf,
      hold: state === CELL_CLEAR,
      board: this.board.getBoundingClientRect(),
      table,
      scale: sceneScale(game.puzzle.width),
      coat: deps.coat(),
      side: (clue.left + clue.right) / 2 < (table.left + table.right) / 2 ? 'left' : 'right',
      layer: byId('cat-helper-layer'),
      still: deps.still(),
      after: this.timers.after,
      onTile: (square) => {
        if (!hint.cells.includes(square)) return;
        const tile = deps.tile(square)!;
        tile.classList.remove('paw-waits');
        deps.sound(state);
        if (!deps.still()) jumpTile(tile);
      },
    });
    this.stopPaws = stop;
    this.timers.after(ends, () => this.finish());
  }

  /** The cat has gone; what it has shown stays in view until the player closes it. */
  private finish(): void {
    const { hint } = this;
    if (!hint || !this.playing || !this.marked) return;
    this.stopCat();
    // Shown again, and cut short while the paw was at the clue.
    if (!this.board.querySelector(':scope > .hint-fade')) this.light(hint);
    this.deps.onShown();
    if (this.hint) this.waitForPlayer();
  }

  /** Nothing pressed after a hint (owner, 2026-12-30): a shine over Close, then More, then Show me again, and so on. */
  private waitForPlayer(): void {
    this.stopShine();
    if (this.deps.still()) return;
    const buttons = ['hint-done-button', 'hint-more-button', 'hint-again-button'];
    const next = (turn: number): void => {
      this.timers.after(SHINE_AFTER, () => {
        this.shine(byId(buttons[turn % buttons.length]!));
        next(turn + 1);
      });
    };
    next(0);
  }

  private shine(button: HTMLElement): void {
    this.gleam?.remove();
    const gleam = document.createElement('span');
    gleam.className = 'hint-remind-shine';
    gleam.setAttribute('aria-hidden', 'true');
    gleam.innerHTML = '<i></i>';
    button.append(gleam);
    this.gleam = gleam;
    gleam.firstElementChild!.animate(
      [{ transform: 'translateX(-110%)' }, { transform: 'translateX(210%)' }],
      { duration: REMIND_TIMES.shine, easing: 'ease-in-out', fill: 'both' },
    ).onfinish = () => gleam.remove();
  }

  /** Only once the cat has gone: the timers are its own too. */
  private stopShine(): void {
    this.timers.stop();
    this.gleam?.remove();
    this.gleam = null;
  }

  private stopCat(): void {
    this.stopShine();
    this.stopPaws();
    this.stopPaws = () => undefined;
    this.playing = false;
    for (const tile of this.board.querySelectorAll('.paw-clue')) tile.classList.remove('paw-clue');
    this.look(false);
  }

  /** The tiles are marked already, and look as they did until the paw is on them. */
  private look(waits: boolean): void {
    for (const square of this.hint?.cells ?? []) {
      const tile = this.deps.tile(square);
      tile?.classList.remove('paw-tapped');
      tile?.classList.toggle('paw-waits', waits);
    }
  }

  private end(): void {
    this.stopCat();
    for (const tile of this.board.querySelectorAll('.hint-lit')) tile.classList.remove('hint-lit');
    clearFade(this.board);
    this.bar.hidden = true;
    this.toolbar.classList.remove('has-hint-bar');
    this.hint = null;
    this.marked = false;
  }
}
