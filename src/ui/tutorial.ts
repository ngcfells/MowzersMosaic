/**
 * The Quick Interactive Tutorial of Game Information: pages over the whole screen, with Previous, Show me again and Next.
 * The pages are filled one at a time, each when the owner is happy with the one before it (owner, 2026-12-27).
 */
import type { CellState } from '../game/state';
import { Watcher, type BackWatcher } from './back-button';
import { byId } from './dom';
import type { HelperCat } from './helper-cat';
import { BOARD_PAGES, PRACTICE } from './tutorial-board';
import { NEXT_WAYS } from './tutorial-end';
import { tellReader } from './tutorial-kit';
import { tilePage } from './tutorial-tiles';
import { WELCOME } from './tutorial-welcome';

/** Where the last page leads: out of the tutorial, or to a page over it. */
export type WayOn = 'tour' | 'puzzle' | 'choose' | 'about' | 'credits';

/** What the pages need from the game. */
export interface TutorialGame {
  open(dialog: HTMLDialogElement): void;
  /** The player's helping cat. */
  cat(): HelperCat;
  /** Motion is reduced: no paw, and no cat that leaps. */
  still(): boolean;
  /** The sound of a square that takes this state. */
  sound(state: CellState): void;
  /**
   * The game's win animation over the whole screen, for a board that was just solved with the square `from`. `done` comes once, when it is
   * over. What it gives back ends it at once.
   */
  win(cells: readonly HTMLElement[], width: number, from: number, done: () => void): () => void;
  goOn(way: WayOn): void;
  /** Back from page 1, before the tutorial closes: shows the very first page again for who came from it. */
  backToStart(): void;
  /** The tutorial has closed, whatever way. */
  closed(): void;
}

export interface TutorialPage {
  html: string;
  /** The player has something to do on this page: Next is plain until it is done, and then takes its color and bold type. */
  task?: true;
  /** The page has a button of its own, and none at the bottom. `done` goes on to the next page. */
  ownButton?: true;
  /** In place of "Page 3 of 9": it is not one of the pages that follow each other. */
  title?: string;
  /** It counts as one page with the one before it. */
  samePage?: true;
  /** What the button in the place of Next says when it leads back to the page before, as the page does by itself when it is done. */
  exit?: string;
  /** The page's animation, if it has one. `done`: the player has done what the page asks. */
  play?(sheet: HTMLElement, game: TutorialGame, done: () => void): PlayingPage;
}

export interface PlayingPage {
  /** Show me again was pressed: only the cat comes, the words stay (owner, 2026-12-27). */
  again?(): void;
  /** The player pressed here while the cat was showing: it goes at once, and that press is the player's already (owner, 2026-12-27). */
  skip?(target: Element): void;
  /** Previous takes the player's last move back. False when there is none: then it goes to the page before. */
  undo?(): boolean;
  /** The page goes: stop timers here. */
  stop(): void;
}

const TOUCHES = tilePage(1, [
  {
    hold: false,
    name: 'Touch',
    lines: ['This is a tile.', 'This tile is “unknown” right now.', 'We need to change this tile to “filled” or “clear”.'],
    ask: 'Touch the tile.',
    tip: 'Try lifting your finger a little more quickly.',
  },
  {
    hold: true,
    name: 'Touch-hold',
    lines: ['Touch-hold to jump to the next type.'],
    ask: 'Touch-hold the tile.',
    tip: 'Keep your finger on the tile until the color changes.',
  },
]);

const SLIDES = tilePage(5, [
  {
    hold: false,
    name: 'Touch+slide',
    lines: ['You can mark many tiles at once by <span class="tutorial-term">“touch+slide”!</span>'],
    ask: 'Touch any tile, then slide to all the others.',
    tip: 'Try moving a little more quickly from touch to slide.',
  },
  {
    hold: true,
    name: 'Touch-hold... slide',
    lines: ['You can mark many tiles at once by <span class="tutorial-term">“touch-hold... slide”!</span>'],
    ask: 'Touch-hold any tile, then slide to all the others.',
    tip: 'Pause a moment after touch to change the color before you slide.',
  },
]);

/** From the last thing done on a page to the next page, which comes by itself (owner, 2026-12-27). */
const NEXT_PAGE_AFTER = 1000;

/** null: a page that has nothing on it yet. Add a page with one more entry. */
const PAGES: readonly (TutorialPage | null)[] = [WELCOME, TOUCHES, SLIDES, ...BOARD_PAGES, NEXT_WAYS, PRACTICE];
/** The number that the player sees for the page at `index`. */
const numberOf = (index: number): number => PAGES.slice(0, index + 1).filter((page) => !page?.title && !page?.samePage).length;

/** What an entry of the browser's history says when it is a page of the tutorial. */
interface PageEntry {
  tutorialPage: number;
}

const entryPage = (state: unknown): number | undefined => (state as PageEntry | null)?.tutorialPage;

/**
 * The back button of a phone goes to the page before, as Previous does (owner, 2026-12-27); only in another tutorial puzzle Previous
 * takes back a move first, and the back button leaves at once. Back on page 1 leaves the
 * tutorial, to the very first page for who came from it (owner, 2026-12-28). A CloseWatcher does that: one at a time, a new one after each step back, because a browser closes watchers together
 * that came without a press of the player, and pages come by themselves too. Where there is none, every page is an entry in the browser's history; an
 * installed game with entries there may not close its own window any more, and then Exit game would not work.
 */
export class Tutorial {
  private readonly dialog = byId<HTMLDialogElement>('tutorial-dialog');
  private readonly step = byId<HTMLParagraphElement>('tutorial-step');
  private readonly stage = byId<HTMLDivElement>('tutorial-stage');
  private readonly actions = this.dialog.querySelector<HTMLElement>('.tutorial-actions')!;
  private readonly previous = byId<HTMLButtonElement>('tutorial-previous');
  private readonly again = byId<HTMLButtonElement>('tutorial-again');
  private readonly next = byId<HTMLButtonElement>('tutorial-next');
  private readonly closeButton = byId<HTMLButtonElement>('tutorial-close');
  private index = 0;
  /** On its way to the page before: a second press must not go back twice. */
  private goingBack = false;
  /** The dialogs under the tutorial. The back button would close one of them in place of going back. */
  private under: HTMLDialogElement[] = [];
  private playing: PlayingPage | undefined;
  private watcher: BackWatcher | undefined;
  /** On its way to the next page by itself. */
  private advance = 0;

  constructor(private readonly game: TutorialGame) {
    byId('tutorial-button').addEventListener('click', () => this.start());
    this.previous.addEventListener('click', () => {
      if (!this.playing?.undo?.()) this.back();
    });
    this.again.addEventListener('click', () => {
      clearTimeout(this.advance);
      this.playing?.again?.();
    });
    for (const type of ['pointerdown', 'keydown', 'click'] as const) this.dialog.addEventListener(type, (event) => this.skip(event), true);
    this.next.addEventListener('click', () => (PAGES[this.index]?.exit ? this.back() : this.goTo(this.index + 1)));
    this.closeButton.addEventListener('click', ({ detail }) => {
      // The second press of a quick two is not meant for the last page.
      if (detail < 2) this.leave();
    });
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
      if (page === undefined) this.exitAtStart();
      else this.show(page);
    });
    this.dialog.addEventListener('close', () => {
      // The event comes a moment later: the back button may have opened it again already.
      if (this.dialog.open) return;
      this.tidy();
      this.dropEntries();
      this.game.closed();
    });
    // Loaded anew in the middle of the tutorial: it is closed now.
    this.dropEntries();
  }

  /** From its first page. */
  start(): void {
    this.open(0);
  }

  /** At the page that asks what to do next: the player went on from there and came back. */
  openAtEnd(): void {
    if (!this.dialog.open) this.open(PAGES.indexOf(NEXT_WAYS));
  }

  private tidy(): void {
    this.clear();
    for (const dialog of this.under) dialog.removeAttribute('closedby');
    this.under = [];
    this.watcher?.destroy();
    this.watcher = undefined;
  }

  private open(index: number): void {
    this.tidy();
    this.under = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].filter((dialog) => !dialog.hasAttribute('closedby'));
    for (const dialog of this.under) dialog.setAttribute('closedby', 'none');
    this.game.open(this.dialog);
    this.watch();
    this.goTo(index);
  }

  /** Takes the pages out of the way of the back button, when the tutorial is closed. */
  private dropEntries(): void {
    const page = entryPage(window.history.state);
    if (page !== undefined) window.history.go(-(page + 1));
  }

  private goTo(index: number): void {
    if (PAGES[index] === undefined) return;
    if (!Watcher) window.history.pushState({ tutorialPage: index } satisfies PageEntry, '');
    this.show(index);
  }

  /** The X: to the page that asks what to do next, and from there to the board, not to Game Information (owner, 2026-12-28). */
  private leave(): void {
    const end = PAGES.indexOf(NEXT_WAYS);
    if (this.index === end) {
      const { under } = this;
      this.dialog.close();
      for (const dialog of under) dialog.close();
    } else if (this.index > end) this.back();
    else {
      // Every page is an entry where the back button goes by the history.
      if (!Watcher) for (let page = this.index + 1; page < end; page += 1) window.history.pushState({ tutorialPage: page } satisfies PageEntry, '');
      this.goTo(end);
    }
  }

  private watch(): void {
    if (!Watcher) return;
    this.watcher = new Watcher();
    this.watcher.onclose = () => {
      this.watcher = undefined;
      if (!this.dialog.open) return;
      this.back();
      if (this.dialog.open) this.watch();
    };
  }

  /** Before the page has the press itself, so that a press on a tile counts at once. The buttons around the page are no such press. */
  private skip(event: PointerEvent | KeyboardEvent | MouseEvent): void {
    const target = event.target as Element;
    if (target.closest('button') && !this.stage.contains(target)) return;
    if (event instanceof KeyboardEvent) {
      const marks = [' ', 'enter', 'x'].includes(event.key.toLowerCase()) && !event.ctrlKey && !event.metaKey && !event.altKey;
      if (!marks || !target.closest('.cell')) return;
    } else if (event.type === 'click' && event.detail !== 0) return; // Only a screen reader's: any other had its pointerdown.
    this.playing?.skip?.(target);
  }

  private back(): void {
    if (Watcher) {
      if (this.index === 0) this.exitAtStart();
      else this.show(this.index - 1);
      return;
    }
    if (this.goingBack) return;
    this.goingBack = true;
    window.history.back();
  }

  private exitAtStart(): void {
    this.game.backToStart();
    this.dialog.close();
  }

  private clear(): void {
    clearTimeout(this.advance);
    this.playing?.stop();
    this.playing = undefined;
    this.stage.replaceChildren();
  }

  /** Shows a page from its beginning, also one that was done before: nothing on it is done yet, or it would go on at once. */
  private show(index: number): void {
    const page = PAGES[index];
    if (page === undefined) return;
    this.clear();
    this.index = index;
    this.step.textContent = page?.title ?? `Page ${numberOf(index)} of ${numberOf(PAGES.length - 1)}`;
    this.step.dataset.page = String(index + 1);
    this.closeButton.setAttribute('aria-label', page === NEXT_WAYS ? 'Exit the tutorial' : 'Skip to the last page of the tutorial');
    // The focus was on a button that goes: at the bottom, or on the page before.
    const moveFocus = document.activeElement === document.body || this.actions.contains(document.activeElement);
    this.actions.hidden = Boolean(page?.ownButton);
    this.next.textContent = page?.exit ?? 'Next';
    this.next.classList.toggle('primary', !page?.exit);
    this.next.classList.toggle('secondary', Boolean(page?.exit));
    this.next.classList.remove('is-done');
    this.next.classList.toggle('is-waiting', Boolean(page?.task));
    const sheet = document.createElement('div');
    sheet.className = 'tutorial-page';
    sheet.innerHTML = page?.html ?? '<p class="tutorial-empty">This page is still being made.</p>';
    this.stage.append(sheet);
    this.stage.scrollTop = 0;
    if (page?.ownButton) tellReader([...sheet.querySelectorAll('p')].map((line) => line.textContent).join(' '));
    this.playing = page?.play?.(sheet, this.game, () => {
      if (page.ownButton) {
        this.goTo(index + 1);
        return;
      }
      clearTimeout(this.advance);
      this.advance = window.setTimeout(() => (page.exit ? this.back() : this.goTo(index + 1)), NEXT_PAGE_AFTER);
      if (!this.next.classList.contains('is-waiting')) return;
      this.next.classList.remove('is-waiting');
      this.next.classList.add('is-done');
    });
    this.again.disabled = !this.playing?.again;
    if (page?.ownButton) {
      if (moveFocus) sheet.querySelector('button')?.focus({ preventScroll: true });
    } else if (document.activeElement === document.body || (document.activeElement as HTMLButtonElement | null)?.disabled) {
      this.next.focus({ preventScroll: true });
    }
  }
}
