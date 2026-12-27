/**
 * A way to look through every animation by number. Part of Developer View (developer-view.ts); without it the icon
 * opens About.
 *
 * While it is on, the icon in the top corner plays the next animation over the board in play,
 * which is put back as it was. A label over the game's name gives the animation's number, so it
 * can be talked about; it has buttons for the one before, playing it again, and closing, a field
 * to type a number in, and a list of all of them to scroll through (owner, 2026-12-25).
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
 * Animations added since the review began go last, in the order they were added, so the numbers given out so far still
 * hold. A new one goes at the end of this list: one variant, or a whole kind.
 */
const ADDED_LATER = ['paws:sneak', 'stamp:paw-print', 'drums', 'kwanzaa', 'snowballs', 'winter', 'dreidels', 'hanukkah', 'yulelog', 'yule', 'lanterns', 'ramadan', 'cupid', 'valentine', 'crossing', 'presidents', 'gold', 'patrick', 'eggs', 'easter', 'lions', 'chinese-new-year', 'beach', 'summer', 'second-line', 'juneteenth', 'maypole', 'midsummer', 'rockets', 'independence', 'boxes', 'cat-day', 'leaf-pile', 'fall', 'trick-or-treat', 'halloween', 'marigolds', 'muertos', 'rangoli', 'diwali', 'clearing', 'thanksgiving', 'winter:under-the-sea', 'hanukkah:under-the-sea', 'kwanzaa:under-the-sea', 'chinese-new-year:under-the-sea', 'valentine:under-the-sea', 'presidents:under-the-sea', 'patrick:under-the-sea', 'easter:under-the-sea', 'ramadan:under-the-sea', 'floats', 'mardi-gras', 'leaping', 'nowruz', 'powder', 'holi', 'water-fight', 'songkran', 'pinata', 'cinco', 'dragon-boats', 'dragon-boat', 'wishes', 'tanabata', 'river-lanterns', 'obon', 'moon-rabbits', 'mid-autumn', 'krathongs', 'loy-krathong', 'riddles', 'lantern-festival', 'lucia-lights', 'lucia', 'blossom-wind', 'hanami', 'beans', 'setsubun', 'juneteenth:park-party', 'midsummer:cookout', 'rockets:kitten-wagon', 'pride-march', 'pride', 'space-saga', 'fourth', 'space-saga:cat-tree-walker', 'space-saga:eel-duel', 'space-saga:manta-squadron', 'fourth:urchin-moon', 'party', 'new-year', 'penjors', 'galungan', 'luck', 'friday-13', 'presents', 'birthday', 'remembrance', 'memorial', 'yellow-ribbon', 'veterans', 'to-the-rescue', 'responders', 'bouquets', 'mothers', 'paper-planes', 'fathers', 'at-work', 'labor', 'pranks', 'april', 'parting', 'passover', 'growing', 'earth-day', 'vesak-lights', 'vesak', 'sweet-year', 'rosh-hashanah', 'sharing', 'eid-al-adha', 'garba', 'navratri', 'songpyeon', 'chuseok', 'star-road', 'tres-reyes', 'crackers', 'boxing-day', 'holiday:fleas-navipaws', 'long-pole', 'festivus'];
const laterPlace = (stop: TourStop) => {
  // A variant that is named itself goes by that, and not with its kind.
  const own = ADDED_LATER.indexOf(`${stop.kind}:${stop.variant}`);
  return own >= 0 ? own : ADDED_LATER.indexOf(stop.kind);
};

/** Every animation, in the order of variants.ts; its number is its place here, from 1. */
export const TOUR: readonly TourStop[] = [
  ...inOrder.filter((stop) => laterPlace(stop) < 0),
  ...inOrder.filter((stop) => laterPlace(stop) >= 0).sort((a, b) => laterPlace(a) - laterPlace(b)),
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

const variantName = (stop: TourStop) => stop.variant.replace(/-/g, ' ');

/** The place of a typed number (with or without its #), or null when there is no such animation. */
export function placeOf(typed: string): number | null {
  const number = /^\s*#?\s*(\d{1,4})\s*$/.exec(typed)?.[1];
  const place = Number(number) - 1;
  return number && TOUR[place] ? place : null;
}

const PLACE_KEY = 'mosaic-plus-animation-tour';

/** A stop that has to be fetched first: what to say meanwhile, and then null when it is here, or why it is not. */
export interface TourWait {
  text: string;
  ready: Promise<string | null>;
}

interface TourHooks {
  /** Plays a stop, and returns why not when it cannot, or what it waits for. */
  play: (stop: TourStop) => string | TourWait | null;
  /** Plays a date's daily special (src/daily), typed as 2/27 or 02-27, month first; a year before it (2027-02-27) gives that date's holiday that moves. */
  playDay: (month: number, date: number, year?: number) => string | TourWait | null;
  stop: () => void;
}

export interface AnimationTour {
  /** The icon was pressed: plays the next one. */
  next: () => void;
  close: () => void;
}

export function createAnimationTour(name: HTMLElement, hooks: TourHooks): AnimationTour {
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

  let turns = 0;
  const go = (to: number) => {
    turns += 1;
    const next = (to + TOUR.length) % TOUR.length;
    const stop = TOUR[next]!;
    const answer = hooks.play(stop);
    const waits = typeof answer === 'object' && answer !== null;
    // One that waits for its season is passed all the same, or the tour could never get by it (TAF, 2026-12-23).
    if (answer === null || waits) {
      place = next;
      try {
        localStorage.setItem(PLACE_KEY, String(place));
      } catch {
        // Not remembered, that is all.
      }
    }
    show(waits ? answer.text : answer);
    if (!waits) return;
    const turn = ++turns;
    void answer.ready.then((problem) => {
      // Someone who went on, or closed the tour, is not called back.
      if (turn !== turns || label.hidden) return;
      if (problem === null) go(next);
      else show(problem);
    });
  };

  const show = (refusal: string | null) => {
    const shown = TOUR[place]!;
    const title = document.createElement('strong');
    title.textContent = `#${place + 1} ${shown.title}`;
    const detail = document.createElement('span');
    detail.textContent = refusal ?? `${variantName(shown)} · ${shown.when} · ${TOUR.length} in all`;
    again.replaceChildren(title, detail);
    list.value = String(place);
    label.hidden = false;
    const box = name.getBoundingClientRect();
    label.style.left = `${Math.max(0, box.left - 4).toFixed(0)}px`;
    label.style.top = `${Math.max(0, box.top - 4).toFixed(0)}px`;
  };

  button('‹', 'Previous animation', () => go(place - 1));
  const again = button('', '', () => go(place));
  again.className = 'animation-tour-title';
  again.title = 'Play it again';

  const form = document.createElement('form');
  const field = document.createElement('input');
  field.type = 'text';
  field.inputMode = 'numeric';
  field.enterKeyHint = 'go';
  field.autocomplete = 'off';
  field.maxLength = 10;
  field.placeholder = 'No.';
  field.title = 'A number, or a date such as 2/27 for that day’s daily special';
  field.setAttribute('aria-label', `Go to animation number, 1 to ${TOUR.length}, or a date such as 2/27`);
  form.append(field);
  const goDay = (month: number, date: number, year?: number) => {
    const turn = ++turns;
    const answer = hooks.playDay(month, date, year);
    const waits = typeof answer === 'object' && answer !== null;
    const title = document.createElement('strong');
    title.textContent = `Daily ${year ? `${year}/` : ''}${month}/${date}`;
    const detail = document.createElement('span');
    detail.textContent = waits ? answer.text : (answer ?? 'New puzzle, then win');
    again.replaceChildren(title, detail);
    if (!waits) return;
    void answer.ready.then((problem) => {
      if (turn !== turns || label.hidden) return;
      if (problem === null) goDay(month, date, year);
      else detail.textContent = problem;
    });
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const [, year, month, date] = /^\s*(?:(\d{4})[-/.])?(\d{1,2})[-/.](\d{1,2})\s*$/.exec(field.value) ?? [];
    if (month && date) {
      field.value = '';
      field.blur();
      goDay(Number(month), Number(date), year ? Number(year) : undefined);
      return;
    }
    const to = placeOf(field.value);
    if (to === null) {
      show(`Type a number from 1 to ${TOUR.length}.`);
      field.select();
      return;
    }
    // The keyboard of a phone goes away, so that the animation can be seen.
    field.value = '';
    field.blur();
    go(to);
  });

  const list = document.createElement('select');
  list.title = 'All animations';
  list.setAttribute('aria-label', 'All animations');
  list.append(...TOUR.map((stop, index) => new Option(`${index + 1} · ${stop.title} · ${variantName(stop)}`, String(index))));
  list.addEventListener('change', () => {
    const to = Number(list.value);
    list.blur();
    go(to);
  });
  label.append(form, list);

  const close = () => {
    if (label.hidden) return;
    label.hidden = true;
    hooks.stop();
  };
  button('×', 'Close the animation tour', close);

  document.body.append(label);
  // The first press plays where the tour was left; each one after that moves on.
  return { next: () => go(label.hidden ? place : place + 1), close };
}
