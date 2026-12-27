/**
 * The Quick Interactive Tutorial of How to play: pages over the whole screen, with Previous, Show me again and Next.
 * The pages are filled one at a time, each when the owner is happy with the one before it (owner, 2026-12-27).
 */
import { byId } from './dom';

export interface TutorialPage {
  html: string;
  /** The page's animation, if it has one: Show me again plays it anew. What it gives back is called when the page goes: stop timers there. */
  play?(stage: HTMLElement): (() => void) | void;
}

const THE_GOAL: TutorialPage = {
  html: `
    <h3>The goal</h3>
    <p>Work out which squares of the board are <strong>filled</strong> and which are <strong>clear</strong>.</p>
    <p>Each number tells you how many filled squares are in the 3 × 3 block around it. The number’s own square counts too.</p>
    <h3>How to win</h3>
    <p>Meet every number on the board: the right count of squares in its block is filled, and all the others in its block are marked clear.</p>
    <p>When the last number is met, any squares left over fill themselves in, and you win!</p>`,
};

/** null: a page that has nothing on it yet. Add a page with one more entry. */
const PAGES: readonly (TutorialPage | null)[] = [THE_GOAL, null, null, null, null];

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
    this.again.disabled = !page?.play;
    this.next.disabled = index === PAGES.length - 1;
    // A button that has just gone gray gives the focus to the one that goes the other way.
    if (document.activeElement === document.body || (document.activeElement as HTMLButtonElement | null)?.disabled) {
      (this.next.disabled ? this.previous : this.next).focus({ preventScroll: true });
    }
    const sheet = document.createElement('div');
    sheet.className = 'tutorial-page';
    sheet.innerHTML = page?.html ?? '<p class="tutorial-empty">This page is still being made.</p>';
    this.stage.append(sheet);
    this.stage.scrollTop = 0;
    this.leave = page?.play?.(sheet);
  }
}
