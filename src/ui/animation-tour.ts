/**
 * A way to look through every animation by number. Part of Developer View (developer-view.ts); without it the icon
 * opens About.
 *
 * While it is on, the icon in the top corner plays the next animation over the board in play,
 * which is put back as it was. A label over the game's name gives the animation's number, so it
 * can be talked about; it has buttons for the one before, playing it again, and closing, a field
 * to type a number in, and a list of all of them to scroll through (owner, 2026-12-25). The daily specials have a list of
 * their own beside it, by month; from one of them the buttons and the icon go day by day (owner, 2026-12-31).
 *
 * To take it out for good: delete this file, its test and the `animation-tour` rules in layout.css, and
 * in app.ts everything marked "Animation tour" (the icon then opens About again).
 */
import { DAY_KEYS, nextDateOf, specialOf } from '../daily';
import { DAYS } from '../daily/days';
import type { Puzzle } from '../game/types';
import { MORE_COATS } from './more-coats';
import { PAUSE_ACTS, type PauseAct } from './pause-cat';
import { CAT_FACES } from './pets';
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
const ADDED_LATER = ['paws:sneak', 'stamp:paw-print', 'drums', 'kwanzaa', 'snowballs', 'winter', 'dreidels', 'hanukkah', 'yulelog', 'yule', 'lanterns', 'ramadan', 'cupid', 'valentine', 'crossing', 'presidents', 'gold', 'patrick', 'eggs', 'easter', 'lions', 'chinese-new-year', 'beach', 'summer', 'second-line', 'juneteenth', 'maypole', 'midsummer', 'rockets', 'independence', 'boxes', 'cat-day', 'leaf-pile', 'fall', 'trick-or-treat', 'halloween', 'marigolds', 'muertos', 'rangoli', 'diwali', 'clearing', 'thanksgiving', 'winter:under-the-sea', 'hanukkah:under-the-sea', 'kwanzaa:under-the-sea', 'chinese-new-year:under-the-sea', 'valentine:under-the-sea', 'presidents:under-the-sea', 'patrick:under-the-sea', 'easter:under-the-sea', 'ramadan:under-the-sea', 'floats', 'mardi-gras', 'leaping', 'nowruz', 'powder', 'holi', 'water-fight', 'songkran', 'pinata', 'cinco', 'dragon-boats', 'dragon-boat', 'wishes', 'tanabata', 'river-lanterns', 'obon', 'moon-rabbits', 'mid-autumn', 'krathongs', 'loy-krathong', 'riddles', 'lantern-festival', 'lucia-lights', 'lucia', 'blossom-wind', 'hanami', 'beans', 'setsubun', 'juneteenth:park-party', 'midsummer:cookout', 'rockets:kitten-wagon', 'pride-march', 'pride', 'space-saga', 'fourth', 'space-saga:cat-tree-walker', 'space-saga:eel-duel', 'space-saga:manta-squadron', 'fourth:urchin-moon', 'party', 'new-year', 'penjors', 'galungan', 'luck', 'friday-13', 'presents', 'birthday', 'remembrance', 'memorial', 'yellow-ribbon', 'veterans', 'to-the-rescue', 'responders', 'bouquets', 'mothers', 'paper-planes', 'fathers', 'at-work', 'labor', 'pranks', 'april', 'parting', 'passover', 'growing', 'earth-day', 'vesak-lights', 'vesak', 'sweet-year', 'rosh-hashanah', 'sharing', 'eid-al-adha', 'garba', 'navratri', 'songpyeon', 'chuseok', 'star-road', 'tres-reyes', 'crackers', 'boxing-day', 'holiday:fleas-navipaws', 'long-pole', 'festivus', 'joust:salute', 'parlor', 'joust:vacuum-salute'];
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
/** The daily special the tour was left at, when it was at one. */
const DAY_KEY = 'mosaic-plus-animation-tour-day';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const isDate = (key: string) => /^\d/.test(key);
/** 01-26 is 1/26. */
const shortDate = (key: string) => key.split('-').map(Number).join('/');

/** The daily special before (-1) or after (1) this one; after the last comes the first. */
export const dayBeside = (key: string, step: number): string => DAY_KEYS[(DAY_KEYS.indexOf(key) + step + DAY_KEYS.length) % DAY_KEYS.length]!;

/** What the cat of Paws Pause does, as the list of the tour calls it, in the order of `PAUSE_ACTS`. */
export const PAUSE_NAMES: Record<PauseAct, string> = {
  yawn: 'Yawns',
  stretch: 'Stretches',
  lick: 'Licks a paw',
  ball: 'Bats a jingle ball',
  stroll: 'Strolls off and back',
  dream: 'Runs in a dream',
  turn: 'Turns round and round',
  peek: 'Peeks with one eye',
  wash: 'Washes its face',
  ribbon: 'Plays with its ribbon',
  blep: 'Shows its tongue',
  flick: 'Flicks its tail',
  glance: 'Looks about',
  shake: 'Shakes its head',
  mouse: 'Misses a toy mouse',
  about: 'Lies down the other way',
};
/** All that it does, one after another. */
const ALL_ACTS = 'all';

const FIRST_NAMES = ['ginger', 'gray tabby', 'black', 'tuxedo', 'cream', 'calico', 'seal point', 'Mowzer', 'brown tabby'];
/** The cats by name, each with its place in `CAT_FACES`, and none twice. */
export const CAT_NAMES: readonly (readonly [place: number, name: string])[] = CAT_FACES.flatMap((coat, place) => {
  if (CAT_FACES.indexOf(coat) !== place) return [];
  const name = FIRST_NAMES[place] ?? Object.entries(MORE_COATS).find(([, one]) => one === coat)![0];
  return [[place, name.charAt(0).toUpperCase() + name.slice(1)] as const];
});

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
  /** Plays the cat of Paws Pause over the board: one thing that it does, or all in turn (null), by the cat of that place or by any. Returns why not when it cannot. */
  playPause: (act: PauseAct | null, coat: number | null) => string | null;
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
  /** The daily special it is at, or null when it is at a number. */
  let day: string | null = null;
  try {
    const saved = localStorage.getItem(DAY_KEY);
    if (saved && DAY_KEYS.includes(saved)) day = saved;
  } catch {
    // The same.
  }
  const atDay = (key: string | null) => {
    day = key;
    try {
      if (key) localStorage.setItem(DAY_KEY, key);
      else localStorage.removeItem(DAY_KEY);
    } catch {
      // Not remembered, that is all.
    }
  };

  /** What the cat of Paws Pause does while the tour is at that, and null while it is not. */
  let pause: PauseAct | typeof ALL_ACTS | null = null;

  let turns = 0;
  const go = (to: number) => {
    turns += 1;
    pause = null;
    const next = (to + TOUR.length) % TOUR.length;
    const stop = TOUR[next]!;
    const answer = hooks.play(stop);
    const waits = typeof answer === 'object' && answer !== null;
    // One that waits for its season is passed all the same, or the tour could never get by it (TAF, 2026-12-23).
    if (answer === null || waits) {
      place = next;
      atDay(null);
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
    if (day) say(`Daily ${isDate(day) ? shortDate(day) : DAYS[day]![0]}`, refusal ?? 'New puzzle, then win');
    else say(`#${place + 1} ${shown.title}`, refusal ?? `${variantName(shown)} · ${shown.when} · ${TOUR.length} in all`);
  };

  const say = (words: string, under: string) => {
    const title = document.createElement('strong');
    title.textContent = words;
    const detail = document.createElement('span');
    detail.textContent = under;
    again.replaceChildren(title, detail);
    list.value = day || pause ? '' : String(place);
    days.value = pause ? '' : (day ?? '');
    pauses.value = pause ?? '';
    label.hidden = false;
    const box = name.getBoundingClientRect();
    label.style.left = `${Math.max(0, box.left - 4).toFixed(0)}px`;
    label.style.top = `${Math.max(0, box.top - 4).toFixed(0)}px`;
  };

  /** Plays the one it is at (0), the one before (-1) or the one after (1): a number, a daily special, or a thing that the pause cat does. */
  const step = (by: number) => {
    const acts = [ALL_ACTS, ...PAUSE_ACTS] as const;
    if (pause) goPause(acts[(acts.indexOf(pause) + by + acts.length) % acts.length]!);
    else if (day) goKey(by ? dayBeside(day, by) : day);
    else go(place + by);
  };
  const goPause = (act: PauseAct | typeof ALL_ACTS) => {
    turns += 1;
    pause = act;
    const refusal = hooks.playPause(act === ALL_ACTS ? null : act, cats.value ? Number(cats.value) : null);
    say(act === ALL_ACTS ? 'All in turn' : PAUSE_NAMES[act], refusal ?? 'Paws Pause');
  };
  const goKey = (key: string) => {
    const [month, date] = key.split('-').map(Number);
    if (isDate(key)) return goDay(month!, date!);
    const when = nextDateOf(key, new Date());
    if (when) goDay(when.getMonth() + 1, when.getDate(), when.getFullYear());
    else {
      atDay(key);
      show('No date is known for it.');
    }
  };

  button('‹', 'Previous animation', () => step(-1));
  const again = button('', '', () => step(0));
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
    pause = null;
    const answer = hooks.playDay(month, date, year);
    const waits = typeof answer === 'object' && answer !== null;
    const key = year ? specialOf(new Date(year, month - 1, date)).key : [month, date].map((part) => String(part).padStart(2, '0')).join('-');
    if ((answer === null || waits) && DAY_KEYS.includes(key)) atDay(key);
    const words = `Daily ${year ? `${year}/` : ''}${month}/${date}`;
    say(words, waits ? answer.text : (answer ?? DAYS[key]?.[0] ?? ''));
    if (!waits) return;
    void answer.ready.then((problem) => {
      if (turn !== turns || label.hidden) return;
      if (problem === null) goDay(month, date, year);
      else say(words, problem);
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

  /** A list to pick from. It says what it is for while the tour is at one of the other list. */
  const picker = (name: string, words: string, pick: (value: string) => void) => {
    const element = document.createElement('select');
    element.title = name;
    element.setAttribute('aria-label', name);
    const first = new Option(words, '');
    first.disabled = true;
    element.append(first);
    element.addEventListener('change', () => {
      const { value } = element;
      element.blur();
      pick(value);
    });
    return element;
  };
  const list = picker('All animations', 'Number', (value) => go(Number(value)));
  const days = picker('Daily animations', 'Daily', (value) => goKey(value));
  const pauses = picker('Paws Pause animations', 'Paws Pause', (value) => goPause(value as PauseAct));
  pauses.append(new Option('All in turn', ALL_ACTS), ...PAUSE_ACTS.map((act) => new Option(PAUSE_NAMES[act], act)));
  const cats = document.createElement('select');
  cats.title = 'The cat of Paws Pause';
  cats.setAttribute('aria-label', 'The cat of Paws Pause');
  cats.append(new Option('Any cat', ''), ...CAT_NAMES.map(([at, name]) => new Option(name, String(at))));
  // Another cat does what the last one did.
  cats.addEventListener('change', () => {
    cats.blur();
    goPause(pause ?? ALL_ACTS);
  });
  const group = (name: string, options: HTMLOptionElement[]) => {
    const element = document.createElement('optgroup');
    element.label = name;
    element.append(...options);
    return element;
  };
  const daily = (key: string) => new Option(isDate(key) ? `${shortDate(key)} · ${DAYS[key]![0]}` : DAYS[key]![0], key);
  list.append(...TOUR.map((stop, index) => new Option(`${index + 1} · ${stop.title} · ${variantName(stop)}`, String(index))));
  days.append(
    ...MONTHS.map((month, index) => group(month, DAY_KEYS.filter((key) => isDate(key) && Number(key.slice(0, 2)) === index + 1).map(daily))),
    group('Days that move', DAY_KEYS.filter((key) => !isDate(key)).map(daily)),
  );
  button('›', 'Forward one animation', () => step(1));

  const close = () => {
    if (label.hidden) return;
    label.hidden = true;
    pause = null;
    hooks.stop();
  };
  button('×', 'Close the animation tour', close);
  const lists = document.createElement('div');
  lists.className = 'animation-tour-lists';
  lists.append(form, list, days);
  const pauseLists = document.createElement('div');
  pauseLists.className = 'animation-tour-lists';
  pauseLists.append(pauses, cats);
  label.append(lists, pauseLists);

  document.body.append(label);
  // The first press plays where the tour was left; each one after that moves on.
  return { next: () => step(label.hidden ? 0 : 1), close };
}
