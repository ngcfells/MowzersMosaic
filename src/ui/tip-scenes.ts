/**
 * The little animations over the tips (tips.ts), each a few seconds long and then again. They are drawn on a stage of 300 by 140
 * that is scaled to the window; `at` times are in ms from the start of a turn. With motion reduced only the picture of the end is there.
 */
import { catArmSvg, CAT_COATS, smackStarSvg } from './cat-arm';
import { findHoliday } from '../seasons';
import { THEME_PRESETS, type Theme } from './theme';
import { iconSvg } from './icons';
import { MOWZER, catHeadSvg, catSideSvg, catSitSvg } from './pets';
import { catAsleepSvg } from './quiet-cats';
import { animate } from './scenes';
import { IN, OUT, SOFT, track, type Key } from './track';

export const TIP_WIDTH = 300;
export const TIP_HEIGHT = 140;
/** Where feet stand. */
const FLOOR = 132;
const FILLED = 'var(--filled)';
const CLEAR = 'var(--clear)';

type Scene = (stage: Stage) => number;

/** One turn of a scene: things are put on it by their middle and their foot. */
class Stage {
  constructor(
    readonly root: HTMLElement,
    /** Another cat each turn. */
    readonly paint: number,
  ) {}

  put(html: string, x: number, width: number, height: number, foot = FLOOR, className = ''): HTMLElement {
    const box = document.createElement('div');
    box.className = `tip-prop ${className}`;
    box.style.cssText = `left:${x - width / 2}px;top:${foot - height}px;width:${width}px;height:${height}px`;
    box.innerHTML = html;
    this.root.append(box);
    return box;
  }

  /** A button of the game itself, in the game's own classes, so that it always looks as the real one does (owner, 2026-12-30). */
  button(inside: string, x: number, width: number, height: number): HTMLElement {
    const button = this.put(`<div class="tip-face">${inside}</div>`, x, width, height, FLOOR, 'tip-press');
    button.style.transformOrigin = '50% 100%';
    return button;
  }

  /** Tiles in rows, with their clues; '.' has none. `keys` are for `fill`. */
  board(rows: readonly string[], x: number, size: number, foot = FLOOR): HTMLElement[] {
    const across = rows[0]!.length;
    const box = this.put('', x, across * size, rows.length * size, foot, 'tip-board');
    // Every tile is a square of its own, whatever stands in it: a clue must not make its row taller.
    box.style.gridTemplate = `repeat(${rows.length}, minmax(0, 1fr)) / repeat(${across}, minmax(0, 1fr))`;
    box.style.fontSize = `${size * 0.6}px`;
    for (const clue of rows.join('')) {
      const tile = document.createElement('div');
      tile.className = 'tip-tile';
      tile.innerHTML = `<i></i><b>${clue === '.' ? '' : clue}</b>`;
      box.append(tile);
    }
    return [...box.children] as HTMLElement[];
  }
}

/** Paints a tile at a moment, with a little jump. */
function fill(tile: HTMLElement, at: number, color = FILLED): void {
  const paint = tile.firstElementChild as HTMLElement;
  paint.style.background = color;
  paint.style.opacity = '0';
  animate(paint, [{ opacity: 0 }, { opacity: 1 }], at, 120);
  const clue = tile.lastElementChild as HTMLElement;
  animate(clue, [{ color: 'var(--number-unknown)' }, { color: color === CLEAR ? 'var(--number-clear)' : 'var(--number-filled)' }], at, 120);
  animate(tile, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], at, 240, 'ease-out', 1, 'none');
}

/** The clue that is meant. */
const glow = (tile: HTMLElement, at: number): void =>
  animate(tile, [{ boxShadow: '0 0 0 0 var(--accent)', zIndex: 1 }, { boxShadow: '0 0 0 3px var(--accent)', zIndex: 1 }], at, 250);

/** The clue that is meant now, until the next one is. */
const glowFor = (tile: HTMLElement, from: number, ms: number): void =>
  animate(tile, [{ boxShadow: '0 0 0 0 var(--accent)', zIndex: 1 }, { boxShadow: '0 0 0 3px var(--accent)', zIndex: 1, offset: 0.2 }, { boxShadow: '0 0 0 3px var(--accent)', zIndex: 1, offset: 0.85 }, { boxShadow: '0 0 0 0 var(--accent)', zIndex: 1 }], from, ms, 'linear', 1, 'none');

/** The legs of a cat from the side walk, and stand again. */
function walk(cat: HTMLElement, from: number, ms: number, strides: number): void {
  for (const [index, leg] of [...cat.querySelectorAll('.pet-leg')].entries()) {
    const turn = index === 0 || index === 3 ? 24 : -24;
    animate(leg, [{ rotate: '0deg' }, { rotate: `${turn}deg` }, { rotate: '0deg' }, { rotate: `${-turn}deg` }, { rotate: '0deg' }], from, ms / strides, 'linear', strides, 'none');
  }
}

const SMACKED = 1500;

interface Press {
  x?: number;
  width: number;
  height?: number;
  /** What it looks like once it is pressed, if that is another look. */
  on?: string;
  /** The middle of what the paw comes down on, if that is not the middle of the button. */
  paw?: number;
  /** The cat sets out so many ms later. */
  wait?: number;
  /** Where it stands then, if it is on the stage already. */
  from?: number;
  /** It smacks the button once more, so many ms after the first time: what came up in its place. */
  again?: number;
  /** It keeps its paw down for so many ms: a press and hold. */
  hold?: number;
}

/** One smack of a visit: when the paw comes down, on what spot, and how high the button is. */
interface Hit {
  at: number;
  spot: number;
  height: number;
  /** How long the paw stays down. That is no smack, so it has no star. */
  hold?: number;
}

/**
 * A cat comes in, hops onto a button, smacks it once, as a player would, and hops away again (owner, 2026-12-30). The first smack is at
 * `SMACKED` after `begin`. What takes two presses in the game takes two here (owner, 2026-12-31): it jumps over to the next button and
 * smacks that too, and then it is off at once, by the nearer side, for what the buttons do comes next.
 */
function visit(stage: Stage, begin: number, hits: readonly Hit[], from?: number): void {
  const cat = stage.put(catSideSvg(stage.paint), 0, 90, 54, FLOOR);
  cat.style.zIndex = '3';
  // Its front paw is some way before its middle.
  const places = hits.map(({ at, spot, height, hold = 0 }) => ({ at, x: spot - 22, y: 1 - height, hold }));
  const [first, last] = [places[0]!, places.at(-1)!];
  const keys: Key[] = [
    [begin, { x: from ?? -60 }], [begin + 450, { x: from ?? Math.min(8, first.x - 40) }, OUT], [begin + 650, { x: first.x - 26, y: first.y - 22, r: -8 }, IN], [begin + 830, { x: first.x, y: first.y, r: 0, sy: 1 }, OUT],
    [begin + 910, { sy: 0.9 }, SOFT], [begin + 1030, { sy: 1 }],
  ];
  for (const [index, { at, x, y, hold }] of places.entries()) {
    const before = places[index - 1];
    if (before && before.x !== x) keys.push([at - 820, {}, OUT], [at - 630, { x: (before.x + x) / 2, y: Math.min(before.y, y) - 30, r: -6 }, IN], [at - 440, { x, y, r: 0 }]);
    keys.push([at - 20, {}], [at + 40, { y: y + (hold ? 7 : 4) }]);
    if (hold) keys.push([at + hold, {}]);
    keys.push([at + hold + 160, { y }]);
  }
  const { x, y } = last;
  const at = last.at + last.hold;
  let away = at + 1520;
  if (hits.length === 1) {
    keys.push([at + 1000, { sx: 1 }], [at + 1100, { sx: -1 }, OUT], [at + 1320, { x: x - 26, y: y - 18, r: 6 }, IN], [away, { x: Math.min(6, x - 40), y: 0, r: 0 }], [away + 480, { x: -64 }]);
  } else if (x > TIP_WIDTH / 2) {
    away = at + 760;
    keys.push([at + 350, {}, OUT], [at + 560, { x: x + 50, y: y - 18, r: -6 }, IN], [away, { x: x + 100, y: 0, r: 0 }], [away + 300, { x: TIP_WIDTH + 70 }]);
  } else {
    away = at + 860;
    keys.push([at + 350, { sx: 1 }], [at + 450, { sx: -1 }, OUT], [at + 660, { x: x - 26, y: y - 18, r: 6 }, IN], [away, { x: Math.min(6, x - 40), y: 0, r: 0 }], [away + 400, { x: -64 }]);
  }
  track(cat, from === undefined ? keys : [[begin - 1, { o: 0, x: from }], [begin, { o: 1 }], ...keys.slice(1)]);
  if (from === undefined) walk(cat, begin, 450, 2);
  walk(cat, away, 480, 2);
  const paw = [...cat.querySelectorAll('.pet-leg')].at(-1)!;
  const up = { rotate: '-78deg' };
  const down = { rotate: '0deg' };
  for (const { at: hit, spot, height, hold } of hits) {
    animate(paw, [down, { ...up, offset: 0.55 }, { ...up, offset: 0.8 }, down], hit - 330, 350, 'ease-in-out', 1, 'none');
    if (hold) continue;
    // The comic strip star of the game's own smacks, under the paw (owner, 2026-12-30).
    const star = stage.put(smackStarSvg(), spot, 30, 30, FLOOR - height + 11, 'tip-star');
    star.style.zIndex = '2';
    star.style.transformOrigin = '50% 50%';
    track(star, [[hit - 1, { o: 0, s: 0.2, r: -12 }], [hit, { o: 1 }, OUT], [hit + 70, { s: 1.1, r: 0 }], [hit + 330, { o: 1, s: 1, r: 3 }], [hit + 480, { o: 0, s: 1.25, r: 8 }]]);
  }
}

/** How a button gives way under a smack. */
const pressedAt = (hit: number, hold = 0): Key[] => [[hit - 10, { sy: 1 }], [hit + 40, { sy: 0.8 }], ...(hold ? [[hit + hold, {}] as Key] : []), [hit + hold + 200, { sy: 1 }]];

/** A button that a cat smacks. What the button does comes at `SMACKED`, and `wait` later. */
function smack(stage: Stage, inside: string, { x = 96, width, height = 44, on, paw: spot = x, wait = 0, from, again, hold }: Press): HTMLElement {
  const hit = SMACKED + wait;
  const button = stage.button(inside, x, width, height);
  if (on) {
    const [off, pressed] = [button.firstElementChild!, button.firstElementChild!.cloneNode() as HTMLElement];
    pressed.innerHTML = on;
    button.append(pressed);
    animate(off, [{ opacity: 1 }, { opacity: 0 }], hit, 1);
    animate(pressed, [{ opacity: 0 }, { opacity: 1 }], hit, 1);
  }
  const hits = again === undefined ? [hit] : [hit, hit + again];
  visit(stage, wait, hits.map((at) => ({ at, spot, height, hold })), from);
  track(button, hits.flatMap((at) => pressedAt(at, hold)));
  return button;
}

/** From the smack on the bookmark to the one on the button of its window. */
const NEXT_SMACK = 1450;

/**
 * Undo, the bookmark and Redo, as under the board: the cat smacks the bookmark itself (owner, 2026-12-30), and that brings the
 * button of its window that is meant. Then it jumps over and smacks that one too (owner, 2026-12-31: the bookmark alone does nothing yet).
 * Each choice has the moment its cat sets out. Gives the bookmark, and when each of the buttons is pressed.
 */
function bookmarkChoices(stage: Stage, x: number, choices: readonly { name: 'Set Bookmark' | 'Go to Bookmark' | 'Start Over'; begin: number }[]): { icon: HTMLElement; pressed: number[] } {
  const row = 90;
  const [width, height] = [118, 40];
  for (const [side, id] of [[-1, 'undo-button'], [1, 'redo-button']] as const) {
    stage.button(`<div class="tool-button tip-history">${document.querySelector(`#${id} .history-arrow`)?.outerHTML ?? ''}</div>`, row + side * 54, 50, 44);
  }
  const own = document.querySelector<HTMLElement>('#bookmark-button .bookmark-icon');
  const ribbon = stage.button(`<div class="tip-ribbon"><span class="bookmark-icon" data-icon="${own?.dataset.icon ?? 'bookmark'}">${own?.innerHTML || iconSvg('bookmark')}</span></div>`, row, 50, 44);
  track(ribbon, choices.flatMap(({ begin }) => pressedAt(begin + SMACKED)));
  const pressed = choices.map(({ name, begin }, index) => {
    const opens = begin + SMACKED;
    const hit = opens + NEXT_SMACK;
    const button = stage.button(`<div class="button ${name === 'Go to Bookmark' ? 'primary' : 'secondary'}">${name}</div>`, x, width, height);
    // The longest name has to fit too.
    if (name === 'Go to Bookmark') (button.querySelector('.button') as HTMLElement).style.fontSize = '14px';
    // The window closes when its button is pressed; the last one stays, for the still picture.
    const gone: Key[] = index === choices.length - 1 ? [] : [[hit + 500, { o: 1, s: 1 }, IN], [hit + 700, { o: 0, s: 0.8 }]];
    track(button, [[opens + 60, { o: 0, s: 0.6 }, OUT], [opens + 280, { o: 1, s: 1.06 }, SOFT], [opens + 400, { s: 1 }], ...pressedAt(hit), ...gone]);
    visit(stage, begin, [{ at: opens, spot: row + 8, height: 44 }, { at: hit, spot: x, height }]);
    return hit;
  });
  return { icon: ribbon.querySelector<HTMLElement>('.bookmark-icon')!, pressed };
}

/** After a win: See the mosaic, and the button that is meant comes up where it was (owner, 2026-12-31). Gives when that one is pressed. */
function afterWin(stage: Stage, name: 'Replay my moves' | 'Watch the cats solve', x: number, width: number): { button: HTMLElement; pressed: number } {
  const again = 1300;
  const look = (text: string) => `<div class="button secondary">${text}</div>`;
  const button = smack(stage, look('See the mosaic'), { x, width, height: 42, on: look(name), paw: x + 10, again });
  return { button, pressed: SMACKED + again };
}

/** A cat checks the box of a name, as those in Settings are. */
function check(stage: Stage, name: string): void {
  const row = (on: boolean) => `<div class="tip-choice"><i class="tip-check${on ? ' is-on' : ''}"></i><span>${name}</span></div>`;
  smack(stage, row(false), { x: 118, width: 150, height: 36, on: row(true), paw: 61 });
}

/** Holidays whose names fit beside their box. */
const CHECKED = ['christmas', 'easter', 'halloween'] as const;

const musicButton = (on: boolean, icon: 'music' | 'sound' = 'music'): string =>
  `<div class="icon-button music-button" aria-pressed="${on}"><span class="icon-slot">${iconSvg(icon)}</span><svg class="music-next" viewBox="0 0 7 12"><path d="M1 1.6v8.800L6 6Z"/></svg></div>`;

const shows = (id: string): boolean => !(document.getElementById(id)?.hidden ?? true);

/** Hint and Check lie in one box, as under the board: each is there, with its minute, when the game has it. */
function helpButtons(stage: Stage, pressed: 'Hint' | 'Check'): void {
  const names = pressed === 'Check' || shows('check-button') ? ['Hint', 'Check'] : ['Hint'];
  const cost = shows('hint-cost') ? '<span class="hint-cost">+1 min</span>' : '';
  const width = names.length * 66;
  const x = 90;
  smack(stage, `<div class="tool-group">${names.map((name) => `<div class="tool-button"><span>${name}</span>${cost}</div>`).join('')}</div>`, {
    x, width, height: 48, paw: x + (names.indexOf(pressed) - (names.length - 1) / 2) * 66,
  });
}

const around = [0, 1, 2, 5, 8, 7, 6, 3, 4] as const;

/** Notes that rise and fade. */
function notes(stage: Stage, from: number, count: number, every: number, x: number, spread: number, foot: number): void {
  for (let one = 0; one < count; one += 1) {
    const note = stage.put(one % 2 ? '♪' : '♫', x + (((one * 37) % 100) / 100 - 0.5) * spread, 22, 24, foot, 'tip-tune');
    const at = from + one * every;
    track(note, [[at - 1, { o: 0 }], [at, { o: 0, y: 0, r: -8 }, OUT], [at + 250, { o: 1, y: -12, r: 6 }], [at + 750, { y: -32, r: -6 }], [at + 1150, { o: 0, y: -48, r: 6 }]]);
  }
}

/** The arm of a cat from below, its paw at a spot, through poses of the paw's middle. */
function arm(stage: Stage, keys: readonly Key[], coat: number): void {
  const [thick, long] = [34, 210];
  const box = stage.put(
    `<div style="position:absolute;left:50%;top:50%;width:${long}px;height:${thick}px;transform:translate(-50%,-50%) rotate(-90deg)">${catArmSvg({ thickness: thick, length: long, unit: thick / 100 }, CAT_COATS[coat]!)}</div>`,
    0, thick, long, long - 16,
  );
  box.style.zIndex = '4';
  track(box, keys);
}

/** A ring that fills while a paw is held down. */
function holdRing(stage: Stage, x: number, foot: number, at: number, ms: number): void {
  const ring = stage.put('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="var(--accent)" stroke-width="4" stroke-dasharray="107" pathLength="107" transform="rotate(-90 20 20)"/></svg>', x, 66, 66, foot, 'tip-ring');
  ring.style.zIndex = '5';
  track(ring, [[at - 1, { o: 0 }], [at, { o: 1 }], [at + ms, {}], [at + ms + 200, { o: 0 }]]);
  animate(ring.querySelector('circle')!, [{ strokeDashoffset: 107 }, { strokeDashoffset: 0 }], at, ms);
}

/** A picture of ten by ten, of the game's own but of no pack, so that nothing is given away. */
const PAW = ['..##..##..', '..##..##..', '##.#..#.##', '##......##', '##.####.##', '..######..', '.########.', '.########.', '.###..###.', '..........'];
const HEART = ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...', '........'];
const FISH = ['........', '..###..#', '.#####.#', '#.######', '########', '.#####.#', '..###..#', '........'];

const pixels = (rows: readonly string[], on = 'var(--filled)', off = 'var(--clear)'): string =>
  `<svg viewBox="0 0 ${rows[0]!.length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0H${rows[0]!.length}V${rows.length}H0Z" fill="${off}"/>${rows
    .flatMap((row, y) => [...row].map((tile, x) => (tile === '#' ? `<path d="M${x} ${y}h1v1h-1z" fill="${on}"/>` : '')))
    .join('')}</svg>`;

/** One text after another in the same place. */
function words(stage: Stage, texts: readonly string[], from: number, every: number, x: number, foot: number, width = 130): void {
  for (const [index, text] of texts.entries()) {
    const word = stage.put(text, x, width, 28, foot, 'tip-word');
    const at = from + index * every;
    track(word, [[at - 1, { o: 0, y: 14 }], [at, {}, OUT], [at + 180, { o: 1, y: 0 }], ...(index === texts.length - 1 ? [] : ([[at + every - 120, {}], [at + every, { o: 0, y: -14 }]] as Key[]))]);
  }
}

/** The same little board in the colors of one palette after another. */
function palettes(stage: Stage, from: number, every: number, picks: readonly number[]): void {
  for (const [index, pick] of picks.entries()) {
    card(stage, THEME_PRESETS[pick % THEME_PRESETS.length]!.theme, from + index * every, index);
  }
}

function card(stage: Stage, theme: Theme, at: number, index: number): void {
  const rows = ['#..#', '####', '#.##', '.##.'];
  const board = stage.put(pixels(rows, theme.filled, theme.clear), 226, 92, 92, FLOOR - 6, 'tip-card');
  board.style.borderColor = theme.accent;
  if (index) track(board, [[at - 1, { o: 0, s: 0.7, r: -10 }], [at, {}, OUT], [at + 220, { o: 1, s: 1, r: index % 2 ? 3 : -3 }]]);
}

/** Winter, spring, summer and fall go by. */
const SEASON_MS = 1500;
function year(stage: Stage): void {
  for (const [index, [sky, flake]] of FLAKES.entries()) {
    const at = index * SEASON_MS;
    const page = stage.put('', 150, 290, 130, 136, 'tip-sky');
    page.style.background = sky;
    if (index) animate(page, [{ opacity: 0 }, { opacity: 1 }], at, 350);
    for (let one = 0; one < 13; one += 1) {
      const size = 11 + (one % 3) * 4;
      const falls = document.createElement('div');
      falls.className = 'tip-flake';
      falls.style.cssText = `left:${4 + ((one * 61) % 92)}%;width:${size}px;height:${size}px`;
      falls.innerHTML = `<svg viewBox="0 0 10 10" aria-hidden="true">${flake}</svg>`;
      page.append(falls);
      const start = at + ((one * 230) % 1300) - 500;
      track(falls, [[Math.max(0, start), { y: -20 }], [Math.max(0, start) + 900, { x: one % 2 ? 12 : -12, y: 66, r: 90 }], [Math.max(0, start) + 1800, { x: 0, y: 150, r: 180 }]]);
    }
  }
}

const FLAKES: readonly [string, string][] = [
  ['#dfeaf6', '<circle cx="5" cy="5" r="4" fill="#fff" stroke="#9fb8d0"/>'],
  ['#e2f2dc', '<ellipse cx="5" cy="5" rx="4.500" ry="3" fill="#f7a8c4" stroke="#c8648c" stroke-width="0.700" transform="rotate(30 5 5)"/>'],
  ['#fdf0c4', '<path d="M5 0.500 L6.200 3.800 L9.500 5 L6.200 6.200 L5 9.500 L3.800 6.200 L0.500 5 L3.800 3.800 Z" fill="#ffb820"/>'],
  ['#f6e0c8', '<path d="M1 9 C1 3 5 1 9 1 C9 6 6 9 1 9 Z" fill="#d8622c" stroke="#8a3a14" stroke-width="0.700"/>'],
];

/**
 * A whole little board that the cat solves by the rules of the game, one clue after another (owner, 2026-12-30: the marks must have a
 * reason). tips.test.ts proves each step from the marks before it.
 */
export const THINK_BOARD: { rows: readonly string[]; steps: readonly { clue: number; marks: readonly number[]; filled: boolean }[] } = {
  rows: ['4.2.', '....', '.5.1'],
  steps: [
    // In the corner a 4 has just four tiles.
    { clue: 0, marks: [0, 1, 5, 4], filled: true },
    // The 2 has its two: the rest is clear.
    { clue: 2, marks: [2, 3, 7, 6], filled: false },
    // The 5 has two, and three tiles left for the other three.
    { clue: 9, marks: [8, 9, 10], filled: true },
    { clue: 11, marks: [11], filled: false },
  ],
};

/** The board of the zoom, as someone has it in play: its clues are met. */
export const ZOOM_BOARD = { rows: ['1..2..', '..4..2', '.2..2.'], filled: [1, 2, 8, 13, 16, 17] } as const;

/** Two clues that say nothing alone, and together settle four tiles: what is in the area of the one and not of the other. */
export const PONDER_BOARD = { rows: ['.42.', '....'], filled: [0, 4], clear: [3, 7] } as const;

const BUBBLE = '<svg viewBox="0 0 100 74" aria-hidden="true"><g fill="var(--surface-strong, #fffdf6)" stroke="var(--ink)" stroke-width="2.500"><path d="M24 50 C8 50 5 34 17 29 C14 14 32 7 42 14 C50 3 70 5 74 16 C90 14 98 30 88 39 C88 50 74 54 66 49 C56 57 36 57 24 50 Z"/><circle cx="20" cy="60" r="5"/><circle cx="10" cy="69" r="3"/></g></svg>';

export const TIP_SCENES = {
  ponder: (stage) => {
    const { rows, filled, clear } = PONDER_BOARD;
    const tiles = stage.board(rows, 232, 32, FLOOR - 24);
    const clues = [tiles[1]!, tiles[2]!];
    // It thinks: about the one clue, about the other, and about both.
    const [sits, thinks] = [48, 3500];
    const cat = stage.put(catSitSvg(stage.paint, 'calm'), sits, 62, 80);
    track(cat, [[200, { r: 0 }, SOFT], [700, { r: -5 }], [1300, {}, SOFT], [1700, { r: 5 }], [2300, {}, SOFT], [2700, { r: 0 }], [thinks - 200, { sy: 1 }], [thinks - 60, { sy: 0.9 }]]);
    const bubble = stage.put(BUBBLE, 108, 92, 68, 72);
    track(bubble, [[150, { o: 0, s: 0.5 }, OUT], [450, { o: 1, s: 1 }], [thinks - 450, { o: 1, s: 1 }, IN], [thinks - 250, { o: 0, s: 0.6 }]]);
    for (const [index, text] of ['4', '2', '4 &amp; 2?'].entries()) {
      const thought = stage.put(text, 109, 80, 28, 45, 'tip-word');
      thought.style.fontSize = text.length > 1 ? '18px' : '';
      const at = 500 + index * 850;
      track(thought, [[at - 1, { o: 0, s: 0.6 }], [at, {}, OUT], [at + 150, { o: 1, s: 1 }], [at + 700, { o: 1, s: 1 }], [at + 800, { o: 0, s: 0.8 }]]);
      if (index < 2) glowFor(clues[index]!, at, 800);
    }
    let found = thinks + 250;
    if (shows('hint-button')) {
      // Then it goes and presses Hint.
      if (!stage.root.classList.contains('is-still')) track(cat, [[thinks - 1, { o: 1 }], [thinks, { o: 0 }]]);
      const cost = shows('hint-cost') ? '<span class="hint-cost">+1 min</span>' : '';
      smack(stage, `<div class="tool-group"><div class="tool-button"><span>Hint</span>${cost}</div></div>`, { x: 124, width: 66, height: 48, wait: thinks, from: sits });
      found += SMACKED;
    } else {
      // Without hints it finds it by itself.
      track(cat, [[thinks, { y: 0 }, OUT], [thinks + 180, { y: -14 }, IN], [thinks + 360, { y: 0 }]]);
    }
    for (const clue of clues) glowFor(clue, found, 3000);
    for (const [index, tile] of filled.entries()) fill(tiles[tile]!, found + 500 + index * 200);
    for (const [index, tile] of clear.entries()) fill(tiles[tile]!, found + 1100 + index * 200, CLEAR);
    return found + 3000;
  },
  think: (stage) => {
    const { rows, steps } = THINK_BOARD;
    const tiles = stage.board(rows, 218, 34, FLOOR - 10);
    const [begin, each] = [1700, 1300];
    const end = begin + steps.length * each;
    const cat = stage.put(catSitSvg(stage.paint, 'happy'), 62, 74, 95);
    track(cat, [[300, { r: 0 }, SOFT], [700, { r: 6 }], [1300, {}, SOFT], [1600, { r: 0 }], [end, { sy: 1 }], [end + 120, { sy: 0.92 }, OUT], [end + 300, { y: -14, sy: 1.04 }, IN], [end + 480, { y: 0, sy: 1 }]]);
    const doubt = stage.put('?', 116, 30, 40, 62, 'tip-sign');
    track(doubt, [[200, { o: 0, s: 0.4 }, OUT], [500, { o: 1, s: 1, r: 8 }, SOFT], [900, { r: -8 }, SOFT], [1300, { r: 8 }], [1550, { o: 1 }], [1700, { o: 0, s: 0.4 }]]);
    const found = stage.put('!', 116, 30, 40, 62, 'tip-sign');
    track(found, [[begin, { o: 0, s: 0.4 }], [begin + 1, {}, OUT], [begin + 250, { o: 1, s: 1.2 }], [begin + 450, { s: 1 }]]);
    for (const [index, { clue, marks, filled }] of steps.entries()) {
      const at = begin + index * each;
      glowFor(tiles[clue]!, at, each);
      for (const [place, tile] of marks.entries()) fill(tiles[tile]!, at + 450 + place * 130, filled ? FILLED : CLEAR);
    }
    return end + 1300;
  },
  hint: (stage) => {
    const size = 32;
    const x = 236;
    const tiles = stage.board(['...', '.9.', '...'], x, size, FLOOR - 10);
    helpButtons(stage, 'Hint');
    glow(tiles[4]!, SMACKED + 100);
    // The paw marks the tiles, as the hint in the game does.
    const [begin, each] = [SMACKED + 1500, 230];
    const spot = (tile: number) => ({ x: x + ((tile % 3) - 1) * size, y: FLOOR - 10 + (Math.floor(tile / 3) - 2.5) * size + 6 });
    arm(stage, [
      [begin - 700, { x, y: 170 }, OUT],
      ...around.map((tile, index): Key => [begin + index * each, spot(tile), SOFT]),
      [begin + 9 * each + 100, {}, IN], [begin + 9 * each + 600, { y: 170 }],
    ], 6);
    for (const [index, tile] of around.entries()) fill(tiles[tile]!, begin + index * each);
    return 6900;
  },
  check: (stage) => {
    const tiles = stage.board(['...', '.9.', '...'], 236, 32, FLOOR - 10);
    for (const [index, tile] of around.entries()) if (index !== 6) fill(tiles[tile]!, 0);
    // One of them is wrong.
    const wrong = tiles[6]!;
    helpButtons(stage, 'Check');
    fill(wrong, 0, CLEAR);
    animate(wrong, [{ boxShadow: '0 0 0 0 #d8303c' }, { boxShadow: '0 0 0 4px #d8303c', zIndex: 1 }], SMACKED + 150, 260, 'ease-in-out', 5);
    return 4500;
  },
  sound: (stage) => {
    // Two presses, as in the game: the notes are crossed out, and then there is a crossed-out speaker.
    const [x, again] = [96, 1400];
    const button = smack(stage, musicButton(true), { x, width: 52, on: musicButton(false), again });
    const quiet = SMACKED + again;
    const muted = button.lastElementChild!;
    const silent = muted.cloneNode() as HTMLElement;
    silent.innerHTML = musicButton(false, 'sound');
    button.append(silent);
    // What goes waits for its moment: both faces would show at the start otherwise.
    animate(muted, [{ opacity: 1 }, { opacity: 0 }], quiet, 1, 'linear', 1, 'forwards');
    animate(silent, [{ opacity: 0 }, { opacity: 1 }], quiet, 1);
    for (const [index, words] of ['Music off', 'All sound off'].entries()) {
      const word = stage.put(words, 216, 160, 28, 32, 'tip-word');
      word.style.fontSize = '19px';
      track(word, index ? [[quiet, { o: 0, y: 12 }, OUT], [quiet + 220, { o: 1, y: 0 }]] : [[SMACKED, { o: 0, y: 12 }, OUT], [SMACKED + 220, { o: 1, y: 0 }], [quiet - 120, { o: 1, y: 0 }], [quiet, { o: 0, y: -12 }]]);
    }
    notes(stage, 0, 4, 330, 216, 130, 100);
    return quiet + 3000;
  },
  music: (stage) => {
    // The music plays already. The cat holds its paw down (owner, 2026-12-31), the button lights up as in the game, and the next track plays.
    const [x, hold] = [96, 950];
    const next = SMACKED + hold;
    const button = smack(stage, musicButton(true), { x, width: 52, hold });
    holdRing(stage, x, FLOOR + 11, SMACKED, hold);
    const lit = { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--button-ink)' };
    animate(button.querySelector('.music-button')!, [{ ...lit, offset: 0 }, { ...lit, offset: 0.4 }, {}], next, 1500, 'ease-out', 1, 'none');
    for (const [index, title] of ['Brass Bounce', 'Ice Castle'].entries()) {
      const name = stage.put(title, 216, 160, 28, 32, 'tip-word');
      name.style.fontSize = '19px';
      track(name, index ? [[next, { o: 0, y: 12 }, OUT], [next + 220, { o: 1, y: 0 }]] : [[next - 120, { o: 1, y: 0 }], [next, { o: 0, y: -12 }]]);
    }
    notes(stage, 0, 5, 330, 216, 130, 100);
    notes(stage, next + 150, 10, 330, 216, 130, 100);
    // Then the dancers cross the stage.
    for (const index of [0, 1, 2]) {
      const dancer = stage.put(catSitSvg((stage.paint + 1 + index) % MOWZER, 'happy'), 0, 48, 62);
      dancer.style.zIndex = '5';
      // With motion reduced they stand there.
      if (stage.root.classList.contains('is-still')) {
        dancer.style.left = `${150 + index * 48}px`;
        continue;
      }
      const [from, beats, span] = [next + 1300 + index * 480, 13, 250];
      track(dancer, Array.from({ length: beats + 1 }, (_, beat): Key => [from + beat * span, { x: 330 - (beat / beats) * 370, y: beat % 2 ? -12 : 0, r: (beat + index) % 2 ? 9 : -9 }, SOFT]));
    }
    return next + 6000;
  },
  picture: (stage) => {
    const tiles = stage.board(PAW, 110, 12.6, FLOOR);
    for (const [index, tile] of tiles.entries()) fill(tile, 400 + ((index * 37) % 100) * 24, PAW[Math.floor(index / 10)]![index % 10] === '#' ? FILLED : CLEAR);
    const board = tiles[0]!.parentElement!;
    track(board, [[3000, { s: 1 }, OUT], [3180, { s: 1.06 }, SOFT], [3400, { s: 1 }]]);
    const cat = stage.put(catHeadSvg(stage.paint, 'happy'), 236, 74, 64, FLOOR + 14);
    track(cat, [[2900, { y: 80 }, OUT], [3300, { y: 0 }, SOFT], [3600, { r: 7 }, SOFT], [3900, { r: -7 }, SOFT], [4200, { r: 0 }]]);
    words(stage, ['A paw!'], 3200, 1000, 236, 56, 100);
    return 5000;
  },
  slide: (stage) => {
    // Four tiles below and two above in one swoop (owner, 2026-12-30): along the lower row, round, and back over the upper one.
    const tiles = stage.board(['......', '......'], 150, 38, 92);
    const spot = (tile: number) => ({ x: 55 + (tile % 6) * 38, y: tile < 6 ? 38 : 76 });
    const way = [7, 8, 9, 10, 4, 3];
    const [begin, each] = [1000, 230];
    const end = begin + (way.length - 1) * each;
    arm(stage, [
      [200, { x: spot(way[0]!).x, y: 150 }, OUT], [700, spot(way[0]!)],
      ...way.map((tile, index): Key => [begin + index * each, spot(tile)]),
      [end + 300, {}, IN], [end + 750, { y: 150 }],
    ], 6);
    // Each is filled as the paw comes onto it.
    for (const [index, tile] of way.entries()) fill(tiles[tile]!, index ? begin + (index - 0.4) * each : 720);
    return end + 1700;
  },
  clear: (stage) => {
    const tiles = stage.board(['.....', '.....'], 150, 40, 92);
    const y = 76;
    arm(stage, [[200, { x: 150, y: 150 }, OUT], [700, { x: 150, y }], [800, { y: y + 3 }], [1700, { y: y + 3 }], [1850, { y }], [2100, {}, IN], [2600, { y: 150 }]], 4);
    fill(tiles[7]!, 1650, CLEAR);
    holdRing(stage, 150, 105, 800, 850);
    return 3800;
  },
  nine: (stage) => {
    const tiles = stage.board(['.....', '..9..', '.....'], 180, 38, FLOOR - 8);
    glow(tiles[7]!, 500);
    for (const [index, tile] of [1, 2, 3, 8, 13, 12, 11, 6, 7].entries()) fill(tiles[tile]!, 1000 + index * 150);
    const cat = stage.put(catSitSvg(stage.paint, 'happy'), 44, 54, 70);
    track(cat, [[2500, { y: 0 }, OUT], [2680, { y: -16 }, IN], [2860, { y: 0 }, OUT], [3040, { y: -16 }, IN], [3220, { y: 0 }]]);
    return 4200;
  },
  zero: (stage) => {
    const tiles = stage.board(['.....', '..0..', '.....'], 180, 38, FLOOR - 8);
    glow(tiles[7]!, 500);
    for (const [index, tile] of [1, 2, 3, 8, 13, 12, 11, 6, 7].entries()) fill(tiles[tile]!, 1000 + index * 150, CLEAR);
    const cat = stage.put(catSitSvg(stage.paint, 'happy'), 44, 54, 70);
    track(cat, [[1000, { r: 0 }, SOFT], [1500, { r: 7 }, SOFT], [2000, { r: -7 }, SOFT], [2500, { r: 0 }]]);
    return 4200;
  },
  edges: (stage) => {
    // Two boards that go on to the right and down, or to both sides and down: only what is there counts.
    const corner = stage.board(['4..', '...', '...'], 78, 36, FLOOR - 10);
    const edge = stage.board(['.6.', '...', '...'], 222, 36, FLOOR - 10);
    glow(corner[0]!, 400);
    for (const [index, tile] of [0, 1, 4, 3].entries()) fill(corner[tile]!, 800 + index * 170);
    glow(edge[1]!, 1900);
    for (const [index, tile] of [0, 1, 2, 5, 4, 3].entries()) fill(edge[tile]!, 2300 + index * 170);
    return 4700;
  },
  daily: (stage) => {
    const colors = ['#d8303c', '#2f74c4', '#2f8a4c', '#b8641c'];
    for (const [index, color] of colors.entries()) {
      const page = stage.put(
        `<svg viewBox="0 0 80 88" aria-hidden="true"><path d="M4 12 H76 V84 H4 Z" fill="#fffdf6" stroke="#3c3028" stroke-width="3" stroke-linejoin="round"/><path d="M4 12 H76 V32 H4 Z" fill="${color}" stroke="#3c3028" stroke-width="3" stroke-linejoin="round"/><path d="M22 4 V18 M58 4 V18" stroke="#3c3028" stroke-width="5" stroke-linecap="round"/><text x="40" y="73" text-anchor="middle" font-size="36" font-weight="700" fill="#2c241e">${index + 1}</text></svg>`,
        190, 100, 110,
      );
      page.style.zIndex = String(4 - index);
      page.style.transformOrigin = '0% 0%';
      if (index < 3) track(page, [[900 + index * 900, { r: 0, o: 1 }, IN], [1300 + index * 900, { r: 24, x: 30, y: 60, o: 0 }]]);
    }
    const cat = stage.put(catSitSvg(stage.paint, 'happy'), 74, 70, 90);
    track(cat, [0, 1, 2].flatMap((one): Key[] => [[900 + one * 900, { y: 0 }, OUT], [1050 + one * 900, { y: -14 }, IN], [1220 + one * 900, { y: 0 }]]));
    return 4600;
  },
  bookmark: (stage) => {
    const [x, size] = [236, 25];
    const tiles = stage.board(['....', '....', '....'], x, size, 82);
    for (const tile of [0, 1, 4]) fill(tiles[tile]!, 0);
    // Back to the bookmark takes the same two presses.
    const returns = 4700;
    const { icon, pressed } = bookmarkChoices(stage, x, [{ name: 'Set Bookmark', begin: 0 }, { name: 'Go to Bookmark', begin: returns }]);
    const [set, go] = [pressed[0]!, pressed[1]!];
    // It has the accent color on the bookmark, and the color of the text past it.
    const [tries, back] = [set + 1100, go + 750];
    const colors = [[set, 'ink'], [set + 160, 'accent'], [tries, 'accent'], [tries + 160, 'ink'], [back, 'ink'], [back + 160, 'accent']] as const;
    const span = back + 160 - set;
    animate(icon, colors.map(([at, color]) => ({ color: `var(--${color})`, offset: (at - set) / span })), set, span, 'linear');
    // Some tries, and back to the bookmark.
    for (const [index, tile] of [5, 6, 10, 11].entries()) {
      const paint = tiles[tile]!.firstElementChild as HTMLElement;
      paint.style.background = FILLED;
      paint.style.opacity = '0';
      const at = tries + index * 300;
      animate(paint, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.97 }, { opacity: 0 }], at, back - at, 'linear', 1, 'none');
    }
    return back + 1500;
  },
  again: (stage) => {
    // A board in play is as it was at its start.
    const tiles = stage.board(ZOOM_BOARD.rows, 236, 20, 76);
    const { pressed: hits } = bookmarkChoices(stage, 236, [{ name: 'Start Over', begin: 0 }]);
    // The cat is out of the way by then.
    const pressed = hits[0]! + 600;
    for (const tile of ZOOM_BOARD.filled) {
      const [paint, clue] = [tiles[tile]!.firstElementChild!, tiles[tile]!.lastElementChild!] as HTMLElement[];
      paint!.style.background = FILLED;
      animate(paint!, [{ opacity: 1 }, { opacity: 0 }], pressed + 150, 450);
      animate(clue!, [{ color: 'var(--number-filled)' }, { color: 'var(--number-unknown)' }], pressed + 150, 450);
    }
    track(tiles[0]!.parentElement!, [[pressed + 150, { s: 1 }, OUT], [pressed + 400, { s: 0.94 }, SOFT], [pressed + 700, { s: 1 }]]);
    return pressed + 2600;
  },
  holidays: (stage) => {
    // Its box is checked, as in Settings, and its pack is there; what the pictures are stays hidden.
    const { name, theme } = findHoliday(CHECKED[stage.paint % CHECKED.length]!)!;
    check(stage, name);
    for (const index of [0, 1, 2]) {
      const picture = stage.put('?', 232 + (index - 1) * 30, 58, 58, 78 + (index % 2) * 10, 'tip-card tip-hidden');
      picture.style.cssText += `;border-color:${theme.accent};background:${theme.filled};color:${theme.clear}`;
      const at = SMACKED + 250 + index * 300;
      track(picture, [[at, { o: 0, s: 0.5, y: -20, r: 0 }, OUT], [at + 260, { o: 1, s: 1.08, y: 0, r: (index - 1) * 9 }, SOFT], [at + 420, { s: 1 }]]);
    }
    return 5400;
  },
  pause: (stage) => {
    // The time as it stands under the board.
    smack(stage, '<div class="game-timer"><span class="game-timer-label">Time</span><span>2:34</span></div>', { width: 66, height: 42 });
    const cat = stage.put(catAsleepSvg((stage.paint + 3) % MOWZER), 226, 118, 71, FLOOR, 'tip-sleeper');
    track(cat, [[SMACKED + 100, { o: 0, s: 0.8 }, OUT], [SMACKED + 500, { o: 1, s: 1 }]]);
    return 6500;
  },
  tracks: (stage) => {
    // A track is checked, and each new puzzle has its own music.
    check(stage, 'Brass Bounce');
    const [begin, each] = [SMACKED + 400, 1500];
    for (const [index, picture] of [HEART, PAW, FISH].entries()) {
      const at = begin + index * each;
      const board = stage.put(pixels(picture), 244, 76, 76, 126, 'tip-card');
      track(board, [[at - 1, { o: 0, s: 0.7, r: -10 }], [at, {}, OUT], [at + 220, { o: 1, s: 1, r: index % 2 ? 3 : -3 }], [at + each - 60, {}], [at + each, { o: index === 2 ? 1 : 0 }]]);
      notes(stage, at + 100, 4, 260, 236, 90, 62);
    }
    return begin + 3 * each;
  },
  levels: (stage) => {
    const cat = stage.put(catSitSvg(stage.paint), 62, 74, 95);
    track(cat, [[600, { r: 0 }, SOFT], ...[0, 1, 2, 3, 4].map((one): Key => [900 + one * 900, { r: one % 2 ? 5 : -5, y: 0 }, SOFT]), [5000, { r: 0 }]]);
    words(stage, ['Relaxing', 'Thoughtful', 'Challenging', 'Extreme', 'Insane'], 400, 900, 196, 74, 160);
    const bar = stage.put('', 196, 150, 14, 104, 'tip-bar');
    bar.innerHTML = '<i></i>';
    animate(bar.firstElementChild!, [0.2, 0.4, 0.6, 0.8, 1].map((share) => ({ transform: `scaleX(${share})`, easing: 'cubic-bezier(0.8, 0, 0.2, 1)' })), 700, 3600);
    return 5400;
  },
  colors: (stage) => {
    palettes(stage, 700, 800, [0, 7, 8, 2, 15]);
    const cat = stage.put(catSitSvg(stage.paint, 'happy'), 82, 74, 95);
    track(cat, [0, 1, 2, 3].flatMap((one): Key[] => [[700 + one * 800, { sy: 1 }, OUT], [820 + one * 800, { sy: 0.93 }, SOFT], [980 + one * 800, { sy: 1 }]]));
    return 4800;
  },
  random: (stage) => {
    palettes(stage, SMACKED, 420, [0, 11, 3, 13, 5, 14]);
    // The switch as it is in Settings.
    smack(stage, '<div class="tip-switch"></div>', { width: 54, height: 32, on: '<div class="tip-switch is-on"></div>' });
    return 5000;
  },
  zoom: (stage) => {
    const tiles = stage.board(ZOOM_BOARD.rows, 150, 26, 88);
    for (const tile of ZOOM_BOARD.filled) fill(tiles[tile]!, 0);
    const board = tiles[0]!.parentElement!;
    track(board, [[1100, { s: 1 }, SOFT], [2100, { s: 1.75 }], [4200, { s: 1.75 }]]);
    for (const side of [-1, 1] as const) {
      const far = (by: number) => 150 + side * by;
      arm(stage, [[200, { x: far(20), y: 150 }, OUT], [800, { x: far(20), y: 78 }], [1100, {}, SOFT], [2100, { x: far(88) }], [2400, {}, IN], [2900, { y: 150 }]], 6);
    }
    return 4200;
  },
  seasons: (stage) => {
    year(stage);
    const cat = stage.put(catSitSvg(stage.paint, 'happy'), 150, 74, 95);
    track(cat, [0, 1, 2, 3, 4].map((one): Key => [one * 1200, { r: one % 2 ? 5 : -5 }, SOFT]));
    return 4 * SEASON_MS;
  },
  /** The board has the colors of each season. */
  follow: (stage) => {
    year(stage);
    for (const [index, id] of ['winter', 'hanami', 'summer', 'fall'].entries()) card(stage, findHoliday(id)!.theme, index * SEASON_MS + 250, index);
    const cat = stage.put(catSitSvg(stage.paint, 'happy'), 90, 74, 95);
    track(cat, [0, 1, 2, 3, 4].map((one): Key => [one * 1200, { r: one % 2 ? 5 : -5 }, SOFT]));
    return 4 * SEASON_MS;
  },
  text: (stage) => {
    const word = stage.put('Meow', 192, 180, 60, 100, 'tip-meow');
    track(word, [[500, { s: 0.35 }, OUT], [800, { s: 0.55 }], [1300, {}, OUT], [1600, { s: 0.8 }], [2100, {}, OUT], [2400, { s: 1.12 }, SOFT], [2600, { s: 1.05 }]]);
    const cat = stage.put(catSitSvg(stage.paint), 60, 74, 95);
    track(cat, [[500, { s: 1 }], ...[500, 1300, 2100].flatMap((at): Key[] => [[at, { r: 0 }, OUT], [at + 160, { r: -5, sy: 1.04 }, SOFT], [at + 420, { r: 0, sy: 1 }]])]);
    return 4000;
  },
  replay: (stage) => {
    // The button from under a finished board, and a paw that marks the tiles in the order they were marked.
    const { rows, steps } = THINK_BOARD;
    const [x, size, foot] = [236, 29, FLOOR - 26];
    const tiles = stage.board(rows, x, size, foot);
    const { pressed } = afterWin(stage, 'Replay my moves', 86, 160);
    const [begin, each] = [pressed + 1000, 260];
    const moves = steps.flatMap(({ marks, filled }) => marks.map((tile) => ({ tile, filled })));
    // The mosaic is seen, solved, and is empty again when the replay begins.
    const shown = tiles[0]!.parentElement!;
    track(shown, [[SMACKED, { o: 0, s: 0.8 }, OUT], [SMACKED + 250, { o: 1, s: 1 }]]);
    const solved = stage.board(rows, x, size, foot);
    for (const { tile, filled } of moves) fill(solved[tile]!, 0, filled ? FILLED : CLEAR);
    track(solved[0]!.parentElement!, [[SMACKED, { o: 0, s: 0.8 }, OUT], [SMACKED + 250, { o: 1, s: 1 }], [pressed + 100, {}], [pressed + 350, { o: 0 }]]);
    const spot = (tile: number) => ({ x: x + ((tile % 4) - 1.5) * size, y: foot + (Math.floor(tile / 4) - 2.5) * size + 6 });
    const end = begin + moves.length * each;
    arm(stage, [[begin - 600, { x, y: 170 }, OUT], ...moves.map(({ tile }, index): Key => [begin + index * each, spot(tile), SOFT]), [end + 100, {}, IN], [end + 600, { y: 170 }]], 6);
    for (const [index, { tile, filled }] of moves.entries()) fill(tiles[tile]!, begin + index * each, filled ? FILLED : CLEAR);
    return end + 1600;
  },
  solve: (stage) => {
    // Two cats jump from clue to clue, and each clue settles its tiles.
    const { rows, steps } = THINK_BOARD;
    const [x, size, foot] = [150, 36, FLOOR - 2];
    const tiles = stage.board(rows, x, size, foot);
    // The two buttons first, and then the board has the stage.
    const { button, pressed } = afterWin(stage, 'Watch the cats solve', 150, 200);
    const opens = pressed + 950;
    animate(button, [{ opacity: 1 }, { opacity: 0 }], opens - 150, 200);
    track(tiles[0]!.parentElement!, [[opens, { o: 0, s: 0.8 }, OUT], [opens + 250, { o: 1, s: 1 }]]);
    const [begin, each] = [opens + 900, 1250];
    const end = begin + steps.length * each;
    for (const [index, side] of [-1, 1].entries()) {
      const cat = stage.put(catSitSvg((stage.paint + index * 3) % MOWZER, 'happy'), 0, 36, 46);
      cat.style.zIndex = '4';
      const home = { x: x + side * 112, y: 0 };
      const keys: Key[] = [[opens, { ...home, x: x + side * 190, r: 0 }, OUT], [opens + 350, { ...home }]];
      let from = home;
      const jump = (at: number, to: { x: number; y: number }) => {
        keys.push([at - 420, { ...from }, OUT], [at - 210, { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 24, r: to.x > from.x ? 6 : -6 }, IN], [at, { ...to, r: 0 }]);
        from = to;
      };
      for (const [step, { clue, marks, filled }] of steps.entries()) {
        if (step % 2 !== index) continue;
        const at = begin + step * each;
        // Just under the clue, so that it can be read, except in the last row.
        const row = Math.floor(clue / 4);
        jump(at, { x: x + ((clue % 4) - 1.5) * size, y: foot - FLOOR - (2 - row) * size + (row < 2 ? size - 4 : 0) });
        glowFor(tiles[clue]!, at, 900);
        for (const [place, tile] of marks.entries()) fill(tiles[tile]!, at + 250 + place * 130, filled ? FILLED : CLEAR);
      }
      jump(end + 350 + index * 200, home);
      track(cat, keys);
    }
    return end + 1700;
  },
  gallery: (stage) => {
    for (const [index, picture] of [HEART, PAW, FISH].entries()) {
      const frame = stage.put(pixels(picture), 60 + index * 90, 62, 62, 76, 'tip-frame');
      frame.style.transformOrigin = '50% -10%';
      track(frame, [[300 + index * 450, { o: 0, y: -30 }, OUT], [560 + index * 450, { o: 1, y: 0, r: 5 }, SOFT], [760 + index * 450, { r: -3 }, SOFT], [960 + index * 450, { r: 0 }]]);
    }
    const cat = stage.put(catSideSvg(stage.paint), 0, 76, 46);
    track(cat, [[1700, { x: -50 }], [4600, { x: 350 }]]);
    walk(cat, 1700, 2900, 7);
    return 5000;
  },
  stats: (stage) => {
    // The days of the streak, as in Your stats: a cat jumps from day to day, and each is done.
    const [size, step] = [32, 40];
    const x = (day: number) => 150 + (day - 3) * step;
    const [begin, each] = [900, 480];
    const cat = stage.put(catSideSvg(stage.paint), 0, 66, 40, FLOOR - size - 9);
    cat.style.zIndex = '3';
    const keys: Key[] = [[0, { x: -50, y: 0 }]];
    for (let day = 0; day < 7; day += 1) {
      const at = begin + day * each;
      const box = stage.put(`<div class="streak-day">${day + 1}</div><div class="streak-day is-done">${day + 1}</div>`, x(day), size, size, FLOOR - 6, 'tip-day');
      const done = box.lastElementChild!;
      animate(done, [{ opacity: 0 }, { opacity: 1 }], at, 120);
      track(box, [[at - 10, { sy: 1 }], [at + 50, { sy: 0.85 }], [at + 220, { sy: 1 }]]);
      const from = day ? x(day - 1) : -50;
      keys.push([at - 300, {}, OUT], [at - 150, { x: (from + x(day)) / 2, y: -20 }, IN], [at, { x: x(day), y: 0 }]);
    }
    const end = begin + 7 * each;
    keys.push([end + 100, {}, OUT], [end + 280, { y: -18 }, IN], [end + 460, { y: 0 }, OUT], [end + 640, { y: -18 }, IN], [end + 820, { y: 0 }], [end + 1200, {}, OUT], [end + 1400, { x: 320, y: -20 }, IN], [end + 1550, { x: 350, y: 0 }]);
    track(cat, keys);
    return end + 1900;
  },
  about: (stage) => {
    // The difficulty and the clues met, as they stand under the board, and what comes when they are pressed.
    smack(stage, '<div class="tip-status"><span class="level-tag">Thoughtful</span><span class="status-text">18 of 40</span></div>', { x: 82, width: 148, height: 38, paw: 84 });
    const rows = [['Clues met', '18 of 40'], ['Time', '2:34'], ['Hints used', '1'], ['Seed', '4071']];
    const page = stage.put(`<dl class="board-info-list">${rows.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`, 231, 132, 104, 122, 'tip-info');
    track(page, [[SMACKED + 60, { o: 0, s: 0.6 }, OUT], [SMACKED + 300, { o: 1, s: 1.04 }, SOFT], [SMACKED + 420, { s: 1 }]]);
    return 5600;
  },
  bedtime: (stage) => {
    const night = stage.put('<svg viewBox="0 0 290 130" aria-hidden="true"><g fill="#fff8d8"><circle cx="40" cy="30" r="1.800"/><circle cx="86" cy="52" r="1.400"/><circle cx="120" cy="22" r="1.800"/><circle cx="176" cy="40" r="1.400"/><circle cx="262" cy="70" r="1.600"/><circle cx="24" cy="74" r="1.300"/></g><path d="M246 16 A20 20 0 1 0 262 44 A16 16 0 0 1 246 16 Z" fill="#ffe9a0"/><path d="M0 116 H290 V130 H0 Z" fill="#46507c"/></svg>', 150, 290, 130, 136, 'tip-sky');
    night.style.background = '#262e54';
    stage.root.classList.add('is-night');
    const cat = stage.put(catAsleepSvg(MOWZER), 140, 140, 84, 124, 'tip-sleeper tip-night');
    cat.style.zIndex = '2';
    notes(stage, 300, 6, 850, 226, 60, 104);
    return 6400;
  },
} satisfies Record<string, Scene>;

export type TipSceneName = keyof typeof TIP_SCENES;

/** Plays a scene over and over on the stage of the window. Gives the way to end it. */
export function playTipScene(place: HTMLElement, name: TipSceneName, still: boolean, random: () => number = Math.random): () => void {
  const root = document.createElement('div');
  root.className = 'tip-scene';
  root.classList.toggle('is-still', still);
  place.replaceChildren(root);
  const size = () => {
    const scale = Math.min(1.25, place.clientWidth / TIP_WIDTH);
    place.style.height = `${(TIP_HEIGHT * scale).toFixed(1)}px`;
    root.style.transform = `translateX(-50%) scale(${scale.toFixed(4)})`;
  };
  size();
  window.addEventListener('resize', size);
  let timer = 0;
  let paint = Math.floor(random() * MOWZER);
  const turn = () => {
    root.replaceChildren();
    const ms = TIP_SCENES[name](new Stage(root, paint));
    paint = (paint + 1) % MOWZER;
    if (still) {
      // Only how it ends, with nothing on its way.
      for (const animation of root.getAnimations({ subtree: true })) if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
      return;
    }
    timer = window.setTimeout(turn, ms + 900);
  };
  turn();
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('resize', size);
    root.remove();
  };
}
