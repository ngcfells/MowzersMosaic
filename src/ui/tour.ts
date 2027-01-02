import { byId } from './dom';
import { writeNamed, type Way } from './named';

/** What the guided tour needs from the app around it. */
export interface TourDeps {
  /** Where the names in its texts lead. */
  wayTo: Way;
  /** Runs as the tour opens: close the menu, and show the screen as it is in play, with every button. */
  beforeStart(): void;
  /** The tour is over: the screen as it was. */
  afterEnd(): void;
  /** The page behind the tour, made inert while it is open. */
  appShell(): HTMLElement | null;
  /** The menu button: focus returns there when the tour closes. */
  menuButton(): HTMLElement;
  /** Where focus goes when the return spot is gone or hidden. */
  fallbackFocus(): HTMLElement;
  /** Reads a short line to screen readers. */
  announce(message: string): void;
}

/** The guided tour: a spotlight and a card that walk through the main controls. */
export class Tour {
  private readonly menuEntry = byId<HTMLButtonElement>('tour-button');
  private readonly overlay = byId<HTMLDivElement>('tour');
  private readonly spotlight = byId<HTMLDivElement>('tour-spotlight');
  private readonly card = byId<HTMLElement>('tour-card');
  private readonly step = byId<HTMLParagraphElement>('tour-step');
  private readonly title = byId<HTMLHeadingElement>('tour-title');
  private readonly text = byId<HTMLParagraphElement>('tour-text');
  private readonly arrow = byId<HTMLSpanElement>('tour-arrow');
  private readonly back = byId<HTMLButtonElement>('tour-back');
  private readonly next = byId<HTMLButtonElement>('tour-next');
  private readonly close = byId<HTMLButtonElement>('tour-close');
  private steps: Array<{ selector?: string; title: string; text: string; strong?: string; aside?: string }> = [];
  private index = 0;
  private returnFocus: HTMLElement | null = null;
  private readonly onKey = (event: KeyboardEvent): void => {
    // Not while a page that a link here led to is open over it.
    if (this.overlay.hidden || document.querySelector('dialog:modal')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.end();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [this.close, ...this.text.querySelectorAll<HTMLElement>('.named-link'), this.back, this.next].filter(
      (each) => !each.matches(':disabled') && each.getClientRects().length > 0,
    );
    if (focusable.length === 0) return;
    const current = document.activeElement;
    const index = focusable.indexOf(current as HTMLElement);
    const next = event.shiftKey
      ? focusable[index <= 0 ? focusable.length - 1 : index - 1]
      : focusable[index < 0 || index === focusable.length - 1 ? 0 : index + 1];
    event.preventDefault();
    event.stopPropagation();
    next?.focus();
  };
  private readonly onViewportChange = (): void => {
    if (this.overlay.hidden) return;
    const step = this.steps[this.index];
    const target = step?.selector
      ? document.querySelector<HTMLElement>(step.selector)
      : null;
    if (target) this.position(target);
    else this.centerCard();
  };

  start(returnFocus: HTMLElement = this.deps.menuButton()): void {
    if (!this.overlay.hidden) return;
    this.deps.beforeStart();

    // The top bar from left to right, the board, and then what is under it (owner, 2026-12-28).
    const candidates: Array<{ selector: string; title: string; text: string; strong?: string; aside?: string }> = [
      {
        selector: '.brand',
        title: 'Game icon and title',
        text: 'About Mowzer’s Mosaic, Exit Game, View Credits.',
      },
      {
        selector: '#difficulty-button',
        title: 'Size and difficulty',
        text: 'Open this to choose a size, from Small to Custom, and a difficulty, from Relaxing to Insane.',
      },
      {
        selector: '#music-header-button',
        title: 'Music',
        text: 'Press to turn the music off, again to turn all sound off, and once more to turn everything back on. Crossed-out notes mean no music, and a crossed-out speaker means no sound at all.',
        strong: 'Press and hold for next track. While the music is off: Press and hold for sound menu.',
      },
      {
        selector: '#daily-header-button',
        title: 'Daily mosaic',
        text: 'Open the same 10 × 16 board that everyone gets each day. Your game makes the board from the date, so a new daily never needs an update or a download.',
      },
      {
        selector: '#help-button',
        title: 'Game Information',
        text: 'How to play, as an interactive tutorial or as text, what the game has to offer, and keyboard shortcuts.',
      },
      {
        selector: '#settings-button',
        title: 'Settings',
        text: 'Change text size, colors, sound, motion, and the optional features.',
      },
      {
        selector: '#menu-button',
        title: 'Menu',
        text: 'Restart or choose a puzzle, open the puzzle packs, see your high scores, stats and mosaics, share the puzzle, read the credits, or hide the top bar.',
      },
      {
        selector: '#board',
        title: 'Puzzle board',
        text: 'This is the puzzle board area. Number ‘clues’ tell you how many tiles in their area need to be filled.',
      },
      {
        selector: '#hint-button',
        title: 'Hint',
        text: 'Stuck? The cats can show you a move. Use it as often as you like. (With high scores on, each hint adds a minute to your timer.)',
      },
      {
        selector: '#check-button',
        title: 'Check',
        text: 'Shows your first wrong tile, if there is one, and can put that tile right. (With high scores on, each check adds a minute.)',
      },
      {
        selector: '#board-info-button',
        title: 'About this puzzle',
        text: 'The difficulty, and how many clues are met so far. Press here to see more information about the current puzzle.',
      },
      {
        selector: '#game-timer',
        title: 'Timer',
        text: 'It shows your time on this puzzle, and pauses any time you are off the puzzle page. To turn the timer off, turn off [High scores] in *Settings*.',
        aside: 'Press to activate Paws Pause',
      },
      {
        selector: '.history-group',
        title: 'Undo/Redo and Bookmark',
        text: 'Undo/Redo a mark. Set a bookmark to come back to, or restart the puzzle from the beginning.',
      },
      {
        selector: '#new-puzzle-button',
        title: 'New puzzle',
        text: 'Start a fresh board at the same size and difficulty.',
      },
    ];
    this.steps = [
      {
        title: 'A quick tour',
        text: 'This tour will explain the buttons and options on the puzzle screen.',
      },
      ...candidates.filter(({ selector }) => {
        const element = document.querySelector<HTMLElement>(selector);
        if (!element) return false;
        const style = window.getComputedStyle(element);
        return (
          !element.hidden &&
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          element.getClientRects().length > 0
        );
      }),
    ];
    this.index = 0;
    this.returnFocus = returnFocus;
    this.deps.appShell()?.setAttribute('inert', '');
    this.overlay.hidden = false;
    window.addEventListener('resize', this.onViewportChange);
    window.addEventListener('scroll', this.onViewportChange, true);
    document.addEventListener('keydown', this.onKey, true);
    this.goToStep(0);
  }

  private goToStep(index: number): void {
    if (index < 0 || index >= this.steps.length) return;
    this.index = index;
    const step = this.steps[index];
    if (!step) return;
    this.step.textContent = `Step ${index + 1} of ${this.steps.length}`;
    this.title.textContent = step.title;
    writeNamed(this.text, step.text, this.deps.wayTo);
    if (step.strong) {
      const strong = document.createElement('strong');
      strong.textContent = step.strong;
      this.text.append(document.createElement('br'), strong);
    }
    if (step.aside) {
      const aside = document.createElement('em');
      aside.textContent = step.aside;
      this.text.append(document.createElement('br'), aside);
    }
    this.back.disabled = index === 0;
    this.next.textContent = index === this.steps.length - 1 ? 'Finish' : 'Next';
    const target = step.selector
      ? document.querySelector<HTMLElement>(step.selector)
      : null;
    if (target) {
      this.overlay.classList.add('has-target');
      this.spotlight.hidden = false;
      this.arrow.hidden = false;
      const rect = target.getBoundingClientRect();
      if (
        rect.top < 0 ||
        rect.bottom > window.innerHeight ||
        rect.left < 0 ||
        rect.right > window.innerWidth
      ) {
        target.scrollIntoView({ block: 'center', inline: 'center' });
      }
      window.requestAnimationFrame(() => this.position(target));
    } else {
      this.overlay.classList.remove('has-target');
      this.spotlight.hidden = true;
      this.arrow.hidden = true;
      window.requestAnimationFrame(() => this.centerCard());
    }
    this.next.focus({ preventScroll: true });
  }

  private position(target: HTMLElement): void {
    if (this.overlay.hidden) return;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const padding = 6;
    this.spotlight.style.left = `${rect.left - padding}px`;
    this.spotlight.style.top = `${rect.top - padding}px`;
    this.spotlight.style.width = `${rect.width + padding * 2}px`;
    this.spotlight.style.height = `${rect.height + padding * 2}px`;

    const width = this.card.offsetWidth;
    const height = this.card.offsetHeight;
    const margin = 12;
    const gap = 16;
    const below = rect.bottom + gap + height <= window.innerHeight - margin;
    const above = rect.top - gap - height >= margin;
    const placeBelow = below || !above;
    let top = placeBelow ? rect.bottom + gap : rect.top - gap - height;
    top = Math.min(
      Math.max(top, margin),
      Math.max(margin, window.innerHeight - height - margin),
    );
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.min(
      Math.max(left, margin),
      Math.max(margin, window.innerWidth - width - margin),
    );
    this.card.style.left = `${left}px`;
    this.card.style.top = `${top}px`;
    this.arrow.hidden = false;
    this.arrow.classList.toggle('is-up', placeBelow);
    this.arrow.classList.toggle('is-down', !placeBelow);
    const arrowX = Math.min(
      Math.max(rect.left + rect.width / 2 - left, 24),
      width - 24,
    );
    this.arrow.style.left = `${arrowX}px`;
  }

  private centerCard(): void {
    const width = this.card.offsetWidth;
    const height = this.card.offsetHeight;
    this.card.style.left = `${Math.max(12, (window.innerWidth - width) / 2)}px`;
    this.card.style.top = `${Math.max(12, (window.innerHeight - height) / 2)}px`;
  }

  end(): void {
    if (this.overlay.hidden) return;
    this.overlay.hidden = true;
    this.overlay.classList.remove('has-target');
    this.spotlight.hidden = true;
    this.arrow.hidden = true;
    this.deps.appShell()?.removeAttribute('inert');
    window.removeEventListener('resize', this.onViewportChange);
    window.removeEventListener('scroll', this.onViewportChange, true);
    document.removeEventListener('keydown', this.onKey, true);
    this.deps.afterEnd();
    const focus = this.returnFocus;
    this.returnFocus = null;
    const fallback = this.deps.fallbackFocus();
    if (focus && focus.isConnected && focus.getClientRects().length > 0) {
      focus.focus({ preventScroll: true });
    } else {
      fallback.focus({ preventScroll: true });
    }
    this.deps.announce('Tour closed.');
  }

  constructor(private readonly deps: TourDeps) {
    // The tour starts from Game Information: close that page first, and what it was opened from, so the tour shows the screen itself.
    this.menuEntry.addEventListener('click', () => {
      for (const page of document.querySelectorAll<HTMLDialogElement>('#help-dialog, #rules-dialog, #settings-dialog')) page.close();
      this.start(this.deps.menuButton());
    });
    this.close.addEventListener('click', () => this.end());
    this.back.addEventListener('click', () => this.goToStep(this.index - 1));
    this.next.addEventListener('click', () => {
      if (this.index >= this.steps.length - 1) this.end();
      else this.goToStep(this.index + 1);
    });
  }
}
