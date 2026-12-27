/**
 * The Quick Interactive Tutorial of How to play: pages over the whole screen, with Previous, Show me again and Next.
 * The pages are filled one at a time, each when the owner is happy with the one before it (owner, 2026-12-27).
 */
import type { CellState } from '../game/state';
import { byId } from './dom';
import type { HelperCat } from './helper-cat';
import { TRAINING_PAGE } from './tutorial-board';
import { tilePage } from './tutorial-tiles';
import { WELCOME } from './tutorial-welcome';

/** What the pages need from the game. */
export interface TutorialGame {
  open(dialog: HTMLDialogElement): void;
  /** The player's helping cat. */
  cat(): HelperCat;
  /** Motion is reduced: no paw, and no cat that leaps. */
  still(): boolean;
  /** The sound of a square that takes this state. */
  sound(state: CellState): void;
}

export interface TutorialPage {
  html: string;
  /** The player has something to do on this page: Next is plain until it is done, and then takes its color and bold type. */
  task?: true;
  /** The page has a button of its own, and none at the bottom. `done` goes on to the next page. */
  ownButton?: true;
  /**
   * The page's animation, if it has one. `again`: Show me again was pressed, so the words are there from the start and only
   * the cat comes (owner, 2026-12-27). What it gives back is called when the page goes: stop timers there.
   */
  play?(sheet: HTMLElement, game: TutorialGame, done: () => void, again: boolean): () => void;
}

const TAP_A_TILE = tilePage({
  tiles: 1,
  hold: false,
  lines: ['This is a tile.', 'It is unknown right now.', 'We need to change it to “filled” or “clear”.'],
  ask: 'Tap the tile. Do it 3 times.',
});

const HOLD_A_TILE = tilePage({
  tiles: 1,
  hold: true,
  lines: ['Touch and hold to jump to the next type.'],
  ask: 'Tap and hold the tile. Do it 3 times.',
});

const SLIDE = tilePage({
  tiles: 5,
  hold: false,
  lines: ['You can mark many tiles at once by “touch-slide”!'],
  ask: 'Touch any tile, then slide to all the others. Do it 3 times.',
});

const HOLD_AND_SLIDE = tilePage({
  tiles: 5,
  hold: true,
  lines: ['You can mark many tiles at once by “touch-hold and slide”!'],
  ask: 'Tap and hold any tile, then slide to all the others. Do it 3 times.',
});

/** null: a page that has nothing on it yet. Add a page with one more entry. */
const PAGES: readonly (TutorialPage | null)[] = [WELCOME, TAP_A_TILE, HOLD_A_TILE, SLIDE, HOLD_AND_SLIDE, TRAINING_PAGE];

/** What an entry of the browser's history says when it is a page of the tutorial. */
interface PageEntry {
  tutorialPage: number;
}

const entryPage = (state: unknown): number | undefined => (state as PageEntry | null)?.tutorialPage;

/**
 * Every page is an entry in the browser's history, so that the back button of a phone goes to the page before, as Previous
 * does (owner, 2026-12-27). Back on the first page leaves the tutorial.
 */
export class Tutorial {
  private readonly dialog = byId<HTMLDialogElement>('tutorial-dialog');
  private readonly step = byId<HTMLParagraphElement>('tutorial-step');
  private readonly stage = byId<HTMLDivElement>('tutorial-stage');
  private readonly actions = this.dialog.querySelector<HTMLElement>('.tutorial-actions')!;
  private readonly previous = byId<HTMLButtonElement>('tutorial-previous');
  private readonly again = byId<HTMLButtonElement>('tutorial-again');
  private readonly next = byId<HTMLButtonElement>('tutorial-next');
  private index = 0;
  /** On its way to the page before: a second press must not go back twice. */
  private goingBack = false;
  /** The dialogs under the tutorial. The back button would close one of them in place of going back. */
  private under: HTMLDialogElement[] = [];
  private leave: (() => void) | undefined;
  /** The pages whose task is done since the tutorial was opened. */
  private readonly completed = new Set<number>();

  constructor(private readonly game: TutorialGame) {
    byId('tutorial-button').addEventListener('click', () => {
      this.completed.clear();
      this.under = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].filter((dialog) => !dialog.hasAttribute('closedby'));
      for (const dialog of this.under) dialog.setAttribute('closedby', 'none');
      this.game.open(this.dialog);
      this.goTo(0);
    });
    this.previous.addEventListener('click', () => this.back());
    this.again.addEventListener('click', () => this.show(this.index, true));
    this.next.addEventListener('click', () => this.goTo(this.index + 1));
    // The dialog has closedby="none", which leaves the back button to the history, and Escape to us.
    this.dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      this.dialog.close();
    });
    // A browser that does not know closedby asks here first when the back button is pressed.
    this.dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.back();
    });
    window.addEventListener('popstate', ({ state }) => {
      this.goingBack = false;
      if (!this.dialog.open) return;
      const page = entryPage(state);
      if (page === undefined) this.dialog.close();
      else this.show(page);
    });
    this.dialog.addEventListener('close', () => {
      this.clear();
      for (const dialog of this.under) dialog.removeAttribute('closedby');
      this.under = [];
      this.dropEntries();
    });
    // Loaded anew in the middle of the tutorial: it is closed now.
    this.dropEntries();
  }

  /** Takes the pages out of the way of the back button, when the tutorial is closed. */
  private dropEntries(): void {
    const page = entryPage(window.history.state);
    if (page !== undefined) window.history.go(-(page + 1));
  }

  private goTo(index: number): void {
    if (PAGES[index] === undefined) return;
    window.history.pushState({ tutorialPage: index } satisfies PageEntry, '');
    this.show(index);
  }

  private back(): void {
    if (this.goingBack) return;
    this.goingBack = true;
    window.history.back();
  }

  private clear(): void {
    this.leave?.();
    this.leave = undefined;
    this.stage.replaceChildren();
  }

  /** Shows a page from its beginning, also the one that is there now. */
  private show(index: number, again = false): void {
    const page = PAGES[index];
    if (page === undefined) return;
    this.clear();
    this.index = index;
    this.step.textContent = `Page ${index + 1} of ${PAGES.length}`;
    // The focus was on a button that goes: at the bottom, or on the page before.
    const moveFocus = document.activeElement === document.body || this.actions.contains(document.activeElement);
    this.actions.hidden = Boolean(page?.ownButton);
    this.again.disabled = !page?.play;
    this.next.disabled = index === PAGES.length - 1;
    this.next.classList.remove('is-done');
    this.next.classList.toggle('is-waiting', Boolean(page?.task) && !this.completed.has(index));
    const sheet = document.createElement('div');
    sheet.className = 'tutorial-page';
    sheet.innerHTML = page?.html ?? '<p class="tutorial-empty">This page is still being made.</p>';
    this.stage.append(sheet);
    this.stage.scrollTop = 0;
    if (page?.ownButton) {
      if (moveFocus) sheet.querySelector('button')?.focus({ preventScroll: true });
    } else if (document.activeElement === document.body || (document.activeElement as HTMLButtonElement | null)?.disabled) {
      // A button that has just gone gray gives the focus to the one that goes the other way.
      (this.next.disabled ? this.previous : this.next).focus({ preventScroll: true });
    }
    this.leave = page?.play?.(sheet, this.game, () => {
      if (page.ownButton) {
        this.goTo(index + 1);
        return;
      }
      this.completed.add(index);
      if (!this.next.classList.contains('is-waiting')) return;
      this.next.classList.remove('is-waiting');
      this.next.classList.add('is-done');
    }, again);
  }
}
