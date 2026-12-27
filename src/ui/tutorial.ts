/**
 * The Quick Interactive Tutorial of How to play: pages over the whole screen, with Previous, Show me again and Next.
 * The pages are filled one at a time, each when the owner is happy with the one before it (owner, 2026-12-27).
 */
import { byId } from './dom';

export interface TutorialPage {
  /** Draws the page into an empty stage and plays it. What it gives back is called when the page goes: stop timers there. */
  show(stage: HTMLElement): (() => void) | void;
}

/** null: a page that has nothing on it yet. Add a page with one more entry. */
const PAGES: readonly (TutorialPage | null)[] = [null, null, null, null, null];

export class Tutorial {
  private readonly dialog = byId<HTMLDialogElement>('tutorial-dialog');
  private readonly step = byId<HTMLParagraphElement>('tutorial-step');
  private readonly stage = byId<HTMLDivElement>('tutorial-stage');
  private readonly previous = byId<HTMLButtonElement>('tutorial-previous');
  private readonly again = byId<HTMLButtonElement>('tutorial-again');
  private readonly next = byId<HTMLButtonElement>('tutorial-next');
  private index = 0;
  private leave: (() => void) | void = undefined;

  constructor(open: (dialog: HTMLDialogElement) => void) {
    byId('tutorial-button').addEventListener('click', () => {
      open(this.dialog);
      this.show(0);
    });
    this.previous.addEventListener('click', () => this.show(this.index - 1));
    this.again.addEventListener('click', () => this.show(this.index));
    this.next.addEventListener('click', () => this.show(this.index + 1));
    this.dialog.addEventListener('close', () => this.clear());
  }

  private clear(): void {
    this.leave?.();
    this.leave = undefined;
    this.stage.replaceChildren();
  }

  /** Shows a page from its beginning, also the one that is there now. */
  private show(index: number): void {
    const page = PAGES[index];
    if (page === undefined) return;
    this.clear();
    this.index = index;
    this.step.textContent = `Page ${index + 1} of ${PAGES.length}`;
    this.previous.disabled = index === 0;
    this.again.disabled = page === null;
    this.next.disabled = index === PAGES.length - 1;
    // A button that has just gone gray gives the focus to the one that goes the other way.
    if (document.activeElement === document.body || (document.activeElement as HTMLButtonElement | null)?.disabled) {
      (this.next.disabled ? this.previous : this.next).focus({ preventScroll: true });
    }
    if (page) this.leave = page.show(this.stage);
    else {
      const note = document.createElement('p');
      note.className = 'tutorial-empty';
      note.textContent = 'This page is still being made.';
      this.stage.append(note);
    }
  }
}
