/**
 * A way to look through every animation by number, for the review of them. ON for
 * now: set TOUR_ON to false when the review is over, and the icon opens About again.
 *
 * While it is on, the icon in the top corner plays the next animation over the board in play,
 * which is put back as it was. A label over the game's name gives the animation's number, so it
 * can be talked about; it has buttons for the one before, playing it again, and closing.
 *
 * To take it out for good: delete this file, its test and the `animation-tour` rules in layout.css, and
 * in app.ts everything marked "Animation tour" (the icon then opens About again).
 */
import type { Puzzle } from '../game/types';
import { SHUFFLE_EFFECT_LABELS, WIN_EFFECT_LABELS } from './settings';
import { SHUFFLE_VARIANTS, WIN_VARIANTS } from './variants';

export type TourStop =
  | { when: 'new puzzle'; kind: keyof typeof SHUFFLE_VARIANTS | 'snicker'; variant: string; title: string }
  | { when: 'win'; kind: keyof typeof WIN_VARIANTS; variant: string; title: string };

const inOrder: readonly TourStop[] = [
  ...(Object.keys(SHUFFLE_VARIANTS) as (keyof typeof SHUFFLE_VARIANTS)[]).flatMap((kind) =>
    SHUFFLE_VARIANTS[kind].map((variant) => ({
      when: 'new puzzle' as const,
      kind,
      variant,
      title: SHUFFLE_EFFECT_LABELS[kind],
    })),
  ),
  { when: 'new puzzle', kind: 'snicker', variant: 'snicker', title: 'Laughing mice' },
  ...(Object.keys(WIN_VARIANTS) as (keyof typeof WIN_VARIANTS)[]).flatMap((kind) =>
    WIN_VARIANTS[kind].map((variant) => ({
      when: 'win' as const,
      kind,
      variant,
      title: WIN_EFFECT_LABELS[kind],
    })),
  ),
];

/**
 * Animations added since the review began go last, so the numbers given out so far still hold: the sneaky paw, then
 * the paw-print stamp.
 */
const isLate = (stop: TourStop) =>
  (stop.kind === 'paws' && stop.variant === 'sneak') || (stop.kind === 'stamp' && stop.variant === 'paw-print');

/** Every animation, in the order of variants.ts; its number is its place here, from 1. */
export const TOUR: readonly TourStop[] = [
  ...inOrder.filter((stop) => !isLate(stop)),
  ...inOrder.filter(isLate),
];

const PAW = ['.........', '...#.#...', '.#.#.#.#.', '.#.....#.', '...###...', '..#####..', '..#####..', '.........'];

/** A picture for the win effects that show one, so the board in play is not given away. */
export const TOUR_PICTURE: Puzzle = {
  width: 9,
  height: 8,
  clues: [],
  solution: [...PAW.join('')].map((square) => (square === '#' ? 1 : 0)),
  seed: 0,
  difficulty: 'large',
  clueRatio: 0,
  generatedAt: 0,
  pictureName: 'Paw print',
};

const PLACE_KEY = 'mosaic-plus-animation-tour';

/** The switch: true gives the corner icon to the tour, false lets it open About. */
const TOUR_ON: boolean = true;

/** Tests choose either one, whatever the switch says, with window.mowzerTour. */
export function tourIsOn(): boolean {
  return (window as { mowzerTour?: boolean }).mowzerTour ?? TOUR_ON;
}

interface TourHooks {
  /** Plays a stop, and returns why not when it cannot. */
  play: (stop: TourStop) => string | null;
  stop: () => void;
}

export function startAnimationTour(icon: HTMLElement, name: HTMLElement, hooks: TourHooks): void {
  const label = document.createElement('div');
  label.className = 'animation-tour';
  label.hidden = true;
  label.setAttribute('role', 'group');
  label.setAttribute('aria-label', 'Animation tour');
  const button = (text: string, title: string, action: () => void) => {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = text;
    if (title) element.setAttribute('aria-label', title);
    element.addEventListener('click', action);
    label.append(element);
    return element;
  };

  let place = 0;
  try {
    const saved = Number(localStorage.getItem(PLACE_KEY));
    if (Number.isInteger(saved) && saved > 0 && saved < TOUR.length) place = saved;
  } catch {
    // Private browsing: the tour starts from the first one.
  }

  const go = (to: number) => {
    const next = (to + TOUR.length) % TOUR.length;
    const stop = TOUR[next]!;
    const refusal = hooks.play(stop);
    if (refusal === null) {
      place = next;
      try {
        localStorage.setItem(PLACE_KEY, String(place));
      } catch {
        // Not remembered, that is all.
      }
    }
    const shown = TOUR[place]!;
    const title = document.createElement('strong');
    title.textContent = `#${place + 1} ${shown.title}`;
    const detail = document.createElement('span');
    detail.textContent = refusal ?? `${shown.variant.replace(/-/g, ' ')} · ${shown.when} · ${TOUR.length} in all`;
    again.replaceChildren(title, detail);
    label.hidden = false;
    const box = name.getBoundingClientRect();
    label.style.left = `${Math.max(0, box.left - 4).toFixed(0)}px`;
    label.style.top = `${Math.max(0, box.top - 4).toFixed(0)}px`;
  };

  button('‹', 'Previous animation', () => go(place - 1));
  const again = button('', '', () => go(place));
  again.className = 'animation-tour-title';
  again.title = 'Play it again';
  button('×', 'Close the animation tour', () => {
    label.hidden = true;
    hooks.stop();
  });

  icon.setAttribute('aria-label', 'Next animation');
  icon.removeAttribute('aria-haspopup');
  // The first press plays where the tour was left; each one after that moves on.
  icon.addEventListener('click', () => go(label.hidden ? place : place + 1));
  document.body.append(label);
}
