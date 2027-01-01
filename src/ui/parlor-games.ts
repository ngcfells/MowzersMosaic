/**
 * Kitties at a board game (new puzzle; owner, 2027-01-01). A game opens over the board, cats look on over its far edge, and at
 * the end a paw pulls the whole game off the page, as cats do. Our own games, in the manner of the classics, each with a
 * name and a look of its own:
 *
 * - Tails and Ladders: two kittens race up the squares, by ladders up and down very long tails.
 * - Nine Lives: two little cars drive along the road of a cat's life, as far as the spinner says.
 * - Sunny Spots: round the houses, buying spots in the sun and putting boxes on them; and one has to go to the vet.
 * - Pop and Hop: a paw presses the dome with the die in it, and the kittens hop round, or are sent home.
 * - Four in a row, with fish; a tower of blocks with one pulled out too many; and a run of dominoes.
 *
 * All of it is planned in units of a game 400 wide, so the planner is pure and the player is one and the same for every game.
 */
import type { SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp, svgNumber as n } from '../math';
import { UP_GRIP, catArmUp } from './cat-arm';
import { CAT_FACES, catCoat, catFace, catHeadSvg, catSitSvg } from './pets';
import { animate, tileCopy, vanishAt, type SceneStage } from './scenes';
import { IN, OUT, SOFT, track, type Key } from './track';
import type { ShuffleVariant } from './variants';

type Random = () => number;
type Spot = readonly [x: number, y: number];
export type ParlorVariant = ShuffleVariant<'parlor'>;

/** The game is this wide and high in its own units. */
export const MAT = 400;
const OPEN_AT = 120;
/** The first move. */
const START = 900;
/** The paw is on the game this long after it sets out, and the game is off the page this long after that. */
const PAW_MS = 480;
const PULL_MS = 760;
const ARM = 62;
const INK = '#3a2c20';
const LINE = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

export interface ParlorPiece {
  className: string;
  html: string;
  width: number;
  height: number;
  /** Where its middle is, in units of the game. */
  keys: Key[];
  /** What it turns about, when that is not its middle. */
  origin?: string;
  /** Under the top of the game, seen through its holes. */
  under?: boolean;
}

export interface Watcher {
  paint: number;
  x: number;
  /** How it looks from each moment on. */
  moods: [at: number, mood: 'calm' | 'happy' | 'scared'][];
}

export interface ParlorPlan {
  variant: ParlorVariant;
  /** The game's place on the page, and how large a unit is. */
  left: number;
  top: number;
  unit: number;
  mat: string;
  pieces: ParlorPiece[];
  watchers: Watcher[];
  /** The paw that ends it: when it sets out, whose it is and where it takes hold. */
  pull: { at: number; paint: number; x: number };
  duration: number;
  sounds: SoundCue[];
  voices: VoiceCue[];
  /** The tiles under the game. */
  covered: number[];
}

/* ------------------------------------------------------------------------------------------------- what games share */

const svg = (width: number, height: number, body: string) => `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${body}</svg>`;
const rect = (x: number, y: number, width: number, height: number, fill: string, r = 0, line = LINE) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${r}" fill="${fill}" ${line}/>`;
const words = (x: number, y: number, size: number, text: string, fill = INK, turn = 0) =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="700" font-family="inherit" text-anchor="middle" fill="${fill}"${turn ? ` transform="rotate(${turn} ${n(x)} ${n(y)})"` : ''}>${text}</text>`;
const fish = (x: number, y: number, size: number, fill: string) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size / 20)})"><path d="M-9 0 C-5 -7 5 -7 8 -0.6 L14 -5 L13 5 L8 1 C4 7 -5 7 -9 0 Z" fill="${fill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="-4.4" cy="-1.4" r="1.1" fill="${INK}"/></g>`;
const paw = (x: number, y: number, size: number, fill: string) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size / 20)})" fill="${fill}"><ellipse cy="4" rx="6" ry="5"/><circle cx="-7" cy="-2" r="2.6"/><circle cx="-2.6" cy="-6" r="2.8"/><circle cx="2.6" cy="-6" r="2.8"/><circle cx="7" cy="-2" r="2.6"/></g>`;
const box = (x: number, y: number, size: number) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size / 20)})"><path d="M-9 -4 L9 -4 L8 9 L-8 9 Z" fill="#c9995c" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-9 -4 L-13 -9 L-2 -8 L0 -4 Z M9 -4 L13 -9 L2 -8 L0 -4 Z" fill="#e0b87e" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
const frame = (fill: string, rim: string, body: string) => svg(MAT, MAT, rect(3, 3, 394, 394, rim, 16, `stroke="${INK}" stroke-width="3"`) + rect(13, 13, 374, 374, fill, 9) + body);

const PIPS: readonly (readonly Spot[])[] = [
  [[20, 20]],
  [[11, 11], [29, 29]],
  [[11, 11], [20, 20], [29, 29]],
  [[11, 11], [29, 11], [11, 29], [29, 29]],
  [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]],
  [[11, 10], [29, 10], [11, 20], [29, 20], [11, 30], [29, 30]],
];
const dieSvg = (value: number) => svg(40, 40, rect(2, 2, 36, 36, '#fffaf0', 8) + PIPS[value - 1]!.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="${INK}"/>`).join(''));

/** What a game is put together with: pieces, sounds and looks, in the order of the play. */
class Game {
  pieces: ParlorPiece[] = [];
  sounds: SoundCue[] = [{ at: OPEN_AT, sound: 'swish' }, { at: OPEN_AT + 380, sound: 'thud' }];
  voices: VoiceCue[] = [];
  /** How all the watchers look from a moment on. */
  looks: [number, 'calm' | 'happy' | 'scared'][] = [];
  /** `west`, `east` and `south`: where an arm's paw is off the page, in units of the game. */
  constructor(readonly random: Random, readonly west = -190, readonly east = 590, readonly south = 660) {}

  add(className: string, width: number, height: number, html: string, keys: Key[], more: Partial<ParlorPiece> = {}): ParlorPiece {
    const piece = { className, width, height, html, keys, ...more };
    this.pieces.push(piece);
    return piece;
  }
  sound(at: number, sound: SoundCue['sound']): void {
    this.sounds.push({ at: Math.round(at), sound });
  }
  voice(at: number, voice: VoiceCue['voice'], level = 0.5): void {
    this.voices.push({ at: Math.round(at), voice, rate: 0.95 + this.random() * 0.2, level });
  }
  /** A die that is thrown and shows `value`. Gone when `until` comes. Gives the moment it lies still. */
  roll(at: number, value: number, [x, y]: Spot, until: number, size = 46): number {
    const faces = [1 + (value % 6), 1 + ((value + 2) % 6), value];
    const still = at + 420;
    for (const [index, face] of faces.entries()) {
      const from = at + index * 120;
      const keys: Key[] = [
        [at, { x: x - 70, y: y + 46, r: -250, s: 0.7, o: 0 }, OUT],
        [from, { x: lerp(x - 70, x, index / 3), y: lerp(y + 46, y, index / 3) - (index === 1 ? 16 : 0), r: -250 + index * 84, s: 1, o: 0 }],
        [from + 1, { o: 1 }],
      ];
      if (index < 2) keys.push([from + 120, { x: lerp(x - 70, x, (index + 1) / 3), y: lerp(y + 46, y, (index + 1) / 3) - (index === 0 ? 16 : 0), r: -250 + (index + 1) * 84 }], [from + 121, { o: 0 }]);
      else keys.push([still, { x, y, r: -8 }], [until, { o: 1 }], [until + 160, { o: 0, s: 0.6 }]);
      this.add('parlor-die', size, size, dieSvg(face), keys);
    }
    this.sound(at + 60, 'rattle');
    return still;
  }
  /** Hops from spot to spot, `step` ms each; adds the keys and gives the moment it is there. */
  hop(piece: ParlorPiece, at: number, spots: readonly Spot[], step = 130, high = 16): number {
    for (const [index, [x, y]] of spots.entries()) {
      const begin = at + index * step;
      const [fromX, fromY] = lastSpot(piece.keys);
      if (index === 0) piece.keys.push([begin, {}]);
      piece.keys.push([begin + step / 2, { x: (fromX + x) / 2, y: (fromY + y) / 2 - high }, IN], [begin + step, { x, y }, OUT]);
      this.sound(begin + step, 'hop');
    }
    return at + spots.length * step;
  }
  /** Small hops of joy in its place. */
  cheer(piece: ParlorPiece, at: number, times = 3): void {
    const [, y] = lastSpot(piece.keys);
    for (let time = 0; time < times; time += 1) piece.keys.push([at + time * 260, { y }, OUT], [at + time * 260 + 130, { y: y - 13 }, IN]);
    piece.keys.push([at + times * 260, { y }]);
  }
  /** A burst of bits for the winner. */
  confetti(at: number, [x, y]: Spot): void {
    const colors = ['#e2574c', '#f2c230', '#3fa7a0', '#8a5bb5', '#ee8fb0'];
    for (let bit = 0; bit < 16; bit += 1) {
      const angle = -Math.PI * (0.1 + (0.8 * bit) / 15);
      const far = 46 + this.random() * 46;
      this.add('parlor-bit', 9, 9, svg(9, 9, rect(1, 2, 7, 5, colors[bit % 5]!, 1, '')), [
        [at, { x, y, o: 0 }],
        [at + 20, { o: 1 }, OUT],
        [at + 380, { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, r: bit * 50 }, IN],
        [at + 1000, { x: x + Math.cos(angle) * far * 1.3, y: y + 50, r: bit * 110 }],
        [at + 1100, { o: 0 }],
      ]);
    }
    this.sound(at, 'pop');
  }
  /** A cat's arm from off the page with its paw at the moments' spots. 0 comes from below, 90 from the left, 180 from above, -90 from the right. */
  arm(paint: number, turn: number, keys: Key[]): ParlorPiece {
    const { fur, line } = catCoat(paint);
    const long = 1500;
    return this.add('parlor-arm', ARM, long, catArmUp(fur, line, (long / ARM) * 40), keys.map(([at, pose, easing], index): Key => [at, index === 0 ? { r: turn, ...pose } : pose, easing]), { origin: `50% ${n(ARM * UP_GRIP)}px` });
  }
}

/** Something that belongs to the board: it is there once the board is open. */
const appears = ([x, y]: Spot, r = 0): Key[] => [[OPEN_AT + 300, { x, y, r, o: 0 }], [OPEN_AT + 420, { o: 1 }]];

/** Where a piece is by its last key that says so. */
function lastSpot(keys: readonly Key[]): Spot {
  const last = (axis: 'x' | 'y') => [...keys].reverse().find(([, pose]) => pose[axis] !== undefined)?.[1][axis] ?? 0;
  return [last('x'), last('y')];
}

/* ---------------------------------------------------------------------------------------------- Tails and Ladders */

const SQUARE = 72;
/** The middle of square 1 to 25: along the bottom, and then to and fro upward. */
export const squareAt = (nr: number): Spot => {
  const row = Math.floor((nr - 1) / 5);
  const column = row % 2 ? 4 - ((nr - 1) % 5) : (nr - 1) % 5;
  return [20 + SQUARE * (column + 0.5), 380 - SQUARE * (row + 0.5)];
};
export const LADDERS = [[3, 19], [10, 20]] as const;
/** From the head of each tail's cat to its tip. */
export const TAILS = [[24, 6], [13, 4]] as const;
const TAIL_COATS = [0, 1] as const;

const tailWave = ([fromX, fromY]: Spot, [toX, toY]: Spot, bend: number): { d: string; at: (along: number) => Spot } => {
  const [dx, dy] = [toX - fromX, toY - fromY];
  const long = Math.hypot(dx, dy);
  const at = (along: number): Spot => {
    const off = Math.sin(along * Math.PI * 2) * bend;
    return [fromX + dx * along - (dy / long) * off, fromY + dy * along + (dx / long) * off];
  };
  return { at, d: `M${Array.from({ length: 21 }, (_, index) => at(index / 20).map(n).join(' ')).join('L')}` };
};
const tailWaves = TAILS.map(([head, tip], index) => tailWave(squareAt(head), squareAt(tip), index ? 13 : 20));

function tailsMat(): string {
  const colors = ['#f6d98f', '#f3b9a0', '#b9d8a8', '#a9cfe0', '#d6bfe3'];
  let body = '';
  for (let nr = 1; nr <= 25; nr += 1) {
    const [x, y] = squareAt(nr);
    body += rect(x - 36, y - 36, SQUARE, SQUARE, colors[(nr * 3) % 5]!, 3, `stroke="${INK}" stroke-width="1.4"`);
    body += nr === 25 ? paw(x, y + 4, 34, '#c0392b') : '';
    body += `<text x="${n(x - 31)}" y="${n(y - 19)}" font-size="16" font-weight="700" font-family="inherit" fill="${INK}">${nr}</text>`;
  }
  for (const [low, high] of LADDERS) {
    const [[x1, y1], [x2, y2]] = [squareAt(low), squareAt(high)];
    const long = Math.hypot(x2 - x1, y2 - y1);
    const [ax, ay] = [-((y2 - y1) / long) * 11, ((x2 - x1) / long) * 11];
    const rails = `M${n(x1 + ax)} ${n(y1 + ay)} L${n(x2 + ax)} ${n(y2 + ay)} M${n(x1 - ax)} ${n(y1 - ay)} L${n(x2 - ax)} ${n(y2 - ay)}`;
    const count = Math.round(long / 19);
    const rungs = Array.from({ length: count }, (_, index) => {
      const [cx, cy] = [lerp(x1, x2, (index + 0.5) / count), lerp(y1, y2, (index + 0.5) / count)];
      return `M${n(cx + ax)} ${n(cy + ay)} L${n(cx - ax)} ${n(cy - ay)}`;
    }).join('');
    body += `<path d="${rungs}${rails}" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="${rungs}${rails}" fill="none" stroke="#c98f4e" stroke-width="4" stroke-linecap="round"/>`;
  }
  for (const [index, wave] of tailWaves.entries()) {
    const coat = CAT_FACES[TAIL_COATS[index]!]!;
    const long = `fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    body += `<path d="${wave.d}" ${long} stroke="${coat.line}" stroke-width="19"/><path d="${wave.d}" ${long} stroke="${coat.fur}" stroke-width="14.6"/><path d="${wave.d}" ${long} stroke="${coat.mark}" stroke-width="14.6" style="stroke-linecap:butt" stroke-dasharray="6 13"/>`;
    const [x, y] = wave.at(0);
    body += catFace(x, y, 21, coat, 'happy');
  }
  return frame('#fdf3dc', '#a8603c', body);
}

function tailsAndLadders(game: Game, one: number, two: number): { end: number; loser: number } {
  const seat = ([x, y]: Spot): Spot => [x, y + 2];
  const kitten = (paint: number, nr: number, aside: number) => {
    const [x, y] = seat(squareAt(nr));
    return game.add('parlor-pawn', 45, 57, catSitSvg(paint, 'happy'), [[OPEN_AT + 420, { x: x + aside, y: y - 24, o: 0 }, IN], [OPEN_AT + 640, { y, o: 1 }]]);
  };
  const first = kitten(one, 1, 0);
  const second = kitten(two, 5, 0);
  const run = (from: number, to: number) => Array.from({ length: to - from }, (_, index) => seat(squareAt(from + index + 1)));
  const climb = (piece: ParlorPiece, at: number, to: number) => {
    const [x1, y1] = lastSpot(piece.keys);
    const [x2, y2] = seat(squareAt(to));
    for (let rung = 1; rung <= 6; rung += 1) piece.keys.push([at + rung * 85, { x: lerp(x1, x2, rung / 6), y: lerp(y1, y2, rung / 6), r: rung === 6 ? 0 : rung % 2 ? 7 : -7 }]);
    game.sound(at + 85, 'tok');
    game.sound(at + 255, 'tok');
    game.sound(at + 425, 'tok');
    return at + 510;
  };
  const dice: Spot = [200, 200];
  let now = game.roll(START, 2, dice, START + 620);
  now = climb(first, game.hop(first, now + 40, run(1, 3)), 19);
  now = game.roll(now + 60, 5, dice, now + 700);
  now = climb(second, game.hop(second, now + 40, run(5, 10)), 20);
  now = game.roll(now + 60, 5, dice, now + 700);
  now = game.hop(first, now + 40, run(19, 24));
  // Onto the cat with the very long tail, and all the way down it.
  game.looks.push([now, 'scared'], [now + 1100, 'calm']);
  game.voice(now + 30, 'meow', 0.45);
  for (let step = 0; step <= 10; step += 1) {
    const [x, y] = tailWaves[0]!.at(step / 10);
    first.keys.push([now + 90 + step * 62, { x, y: y + 2, r: step === 10 ? 0 : step * 36 }]);
  }
  game.sound(now + 120, 'whoosh');
  now += 760;
  game.sound(now, 'thud');
  now = game.roll(now + 20, 5, dice, now + 660);
  now = game.hop(second, now + 40, run(20, 25));
  game.cheer(second, now);
  game.confetti(now, squareAt(25));
  game.looks.push([now, 'happy']);
  game.voice(now + 60, 'trill');
  return { end: now + 800, loser: one };
}

/* ----------------------------------------------------------------------------------------------------- Nine Lives */

const ROAD: readonly Spot[] = [[46, 352], [120, 356], [200, 340], [290, 352], [352, 318], [346, 250], [290, 222], [352, 170], [340, 84], [262, 56], [180, 74], [104, 52], [50, 100], [60, 176]];
const roadAt = (along: number): Spot => {
  const last = ROAD.length - 1;
  const index = Math.min(last - 1, Math.floor(along * last));
  const t = along * last - index;
  const p = (at: number) => ROAD[clamp(at, 0, last)]!;
  const axis = (k: 0 | 1) => {
    const [a, b, c, d] = [p(index - 1)[k], p(index)[k], p(index + 1)[k], p(index + 2)[k]];
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  };
  return [axis(0), axis(1)];
};
const SPIN_AT: Spot = [172, 212];

function livesMat(): string {
  const road = `M${Array.from({ length: 79 }, (_, index) => roadAt(index / 78).map(n).join(' ')).join('L')}`;
  const tree = (x: number, y: number) => `<path d="M${x} ${y} l0 14" stroke="${INK}" stroke-width="6"/><circle cx="${x}" cy="${y - 6}" r="14" fill="#5d9a50" ${LINE}/>`;
  const house = (x: number, y: number, wall: string, roof: string, inside: string) => rect(x - 21, y - 12, 42, 30, wall) + `<path d="M${x - 27} ${y - 12} L${x} ${y - 33} L${x + 27} ${y - 12} Z" fill="${roof}" ${LINE}/>` + inside;
  return frame(
    '#cfe3a8',
    '#4f8f8a',
    `<path d="M14 250 C70 214 110 268 150 296 C110 330 60 320 14 312 Z" fill="#8fc3da" stroke="none"/>` +
      `<path d="${road}" fill="none" stroke="${INK}" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="${road}" fill="none" stroke="#efe2c4" stroke-width="41" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${road}" fill="none" stroke="#c0a878" stroke-width="2.4" stroke-dasharray="9 9"/>` +
      tree(250, 292) + tree(232, 128) + tree(304, 128) + fish(66, 270, 24, '#e8954a') + fish(106, 296, 19, '#d86a5a') +
      // The fish shop, the nursery, and the window sill in the sun at the end.
      house(352, 372 - 10, '#f7ecd2', '#d9604f', fish(352, 366, 23, '#6fb0c8')) +
      house(262, 104, '#fbe3ea', '#8a6bb0', paw(262, 111, 20, '#d9748f')) +
      rect(22, 176, 78, 62, '#fff7d8', 5) + `<circle cx="61" cy="204" r="15" fill="#f6c437" stroke="#d99a1e" stroke-width="2"/><path d="M61 180 v44 M26 205 h70" stroke="${INK}" stroke-width="2" opacity="0.35"/>` + rect(16, 230, 90, 11, '#c98f4e', 3) +
      `<circle cx="${SPIN_AT[0]}" cy="${SPIN_AT[1]}" r="55" fill="#fffaf0" ${LINE}/>`,
  );
}

const wheelSvg = () => {
  const colors = ['#e2574c', '#f2c230', '#5fae6e', '#4f93c9', '#b06fc0', '#ef8f4a', '#62bdb4', '#e98bb0', '#a8b84a'];
  let body = '';
  for (let part = 0; part < 9; part += 1) {
    const [a, b] = [part, part + 1].map((each) => ((each * 40 - 110) * Math.PI) / 180) as [number, number];
    body += `<path d="M50 50 L${n(50 + Math.cos(a) * 47)} ${n(50 + Math.sin(a) * 47)} A47 47 0 0 1 ${n(50 + Math.cos(b) * 47)} ${n(50 + Math.sin(b) * 47)} Z" fill="${colors[part]}" stroke="${INK}" stroke-width="1.2"/>`;
    const middle = (a + b) / 2;
    body += words(50 + Math.cos(middle) * 34, 50 + Math.sin(middle) * 34 + 5, 15, String(part + 1), '#fffdf4', part * 40);
  }
  return svg(100, 100, body + `<circle cx="50" cy="50" r="8" fill="#fffaf0" stroke="${INK}" stroke-width="1.6"/>`);
};

const carSvg = (color: string, paint: number, passengers: number) =>
  svg(
    70,
    46,
    catFace(28, 15, 11, catCoat(paint), 'happy') +
      Array.from({ length: passengers }, (_, index) => `<g class="parlor-baby">${catFace(46 + index * 11, 20 - index, 6.4, catCoat((paint + 4 + index * 3) % 7), 'happy')}</g>`).join('') +
      `<path d="M4 24 L17 24 C18 27 20 28 23 28 L57 28 L62 22 L66 24 L67 37 L4 37 Z" fill="${color}" ${LINE}/><circle cx="18" cy="38" r="7" fill="${INK}"/><circle cx="18" cy="38" r="2.8" fill="#d9dde2"/><circle cx="54" cy="38" r="7" fill="${INK}"/><circle cx="54" cy="38" r="2.8" fill="#d9dde2"/>`,
  );

function nineLives(game: Game, one: number, two: number): { end: number; loser: number } {
  const car = (color: string, paint: number, passengers: number, aside: number) => {
    const [x, y] = roadAt(0);
    return game.add('parlor-car', 76, 50, carSvg(color, paint, passengers), [[OPEN_AT + 420, { x: x + aside, y: y - 32 - aside * 0.2, o: 0 }, IN], [OPEN_AT + 660, { y: y - 8 - aside * 0.2, o: 1 }]]);
  };
  const first = car('#d9534a', one, 0, 26);
  const second = car('#3f86c2', two, 0, 0);
  // The same car with its kittens takes its place where they get in.
  const family = car('#3f86c2', two, 2, 0);
  family.keys = [];
  const wheel = game.add('parlor-wheel', 100, 100, wheelSvg(), appears(SPIN_AT));
  game.add('parlor-pointer', 20, 26, svg(20, 26, `<path d="M3 2 L17 2 L10 23 Z" fill="#d9534a" ${LINE}/>`), appears([SPIN_AT[0], SPIN_AT[1] - 51]));
  let turned = 0;
  const spin = (at: number, value: number) => {
    wheel.keys.push([at, { r: turned }, 'cubic-bezier(0.15, 0.6, 0.3, 1)']);
    turned = Math.ceil(turned / 360) * 360 + 360 * 2 - (value - 1) * 40;
    wheel.keys.push([at + 640, { r: turned }]);
    game.sound(at + 20, 'spin');
    return at + 700;
  };
  const drive = (piece: ParlorPiece, at: number, from: number, to: number, ms: number) => {
    const steps = Math.ceil((to - from) * 40);
    let side = 1;
    piece.keys.push([at, {}]);
    for (let step = 1; step <= steps; step += 1) {
      const along = from + (to - from) * (step / steps);
      const [x, y] = roadAt(along);
      const dx = x - roadAt(along - 0.02)[0];
      if (Math.abs(dx) > 1.5) side = Math.sign(dx);
      piece.keys.push([at + (ms * step) / steps, { x, y: y - 8 + (step % 2 && step < steps ? -2 : 0), sx: side }]);
    }
    game.sound(at, 'servo');
    return at + ms;
  };
  let now = spin(START, 4);
  now = drive(first, now, 0.05, 0.3, 720);
  // A fish from the shop.
  const [shopX, shopY] = roadAt(0.3);
  game.add('parlor-fish', 34, 22, svg(34, 22, fish(15, 11, 24, '#6fb0c8')), [[now, { x: 352, y: 352, o: 0, s: 0.5 }, OUT], [now + 20, { o: 1 }], [now + 240, { x: (352 + shopX) / 2, y: shopY - 62, s: 1.2 }, IN], [now + 440, { x: shopX, y: shopY - 18, s: 0.5 }], [now + 470, { o: 0 }]]);
  game.sound(now + 440, 'chomp');
  game.voice(now + 460, 'trill', 0.4);
  now = spin(now + 300, 9);
  now = drive(second, now, 0, 0.66, 1250);
  // Two kittens hop in at the nursery.
  const [inX, inY] = roadAt(0.66);
  for (const kitten of [0, 1]) {
    const at = now + 60 + kitten * 180;
    game.add('parlor-kitten', 24, 21, catHeadSvg((two + 4 + kitten * 3) % 7), [[at, { x: 262, y: 110, o: 0, s: 0.6 }, OUT], [at + 20, { o: 1 }], [at + 150, { x: (262 + inX) / 2, y: inY - 54, s: 1 }, IN], [at + 300, { x: inX - 18 - kitten * 10, y: inY - 12, s: 0.7 }], [now + 561, { o: 0 }]]);
    game.sound(at + 300, 'hop');
  }
  game.voice(now + 80, 'kitten', 0.45);
  const side = second.keys.at(-1)![1].sx ?? 1;
  const [parkX, parkY] = lastSpot(second.keys);
  now += 560;
  second.keys.push([now, { o: 1 }], [now + 1, { o: 0 }]);
  family.keys = [[now - 1, { x: parkX, y: parkY, sx: side, o: 0 }], [now, { o: 1 }]];
  game.looks.push([now - 400, 'happy']);
  now = spin(now + 40, 7);
  now = drive(family, now, 0.66, 1, 900);
  game.cheer(family, now);
  game.confetti(now, [61, 196]);
  game.voice(now + 60, 'meow');
  game.voice(now + 260, 'kitten', 0.45);
  return { end: now + 800, loser: one };
}

/* ---------------------------------------------------------------------------------------------------- Sunny Spots */

const LOT = 62;
/** The middle of a place on the round, 0 to 19: from the start, bottom right, to the left and on clockwise. */
export const lotAt = (place: number): Spot => {
  const at = ((place % 20) + 20) % 20;
  const [low, high] = [14 + LOT / 2, 386 - LOT / 2];
  const along = (at % 5) * LOT;
  return at < 5 ? [high - along, high] : at < 10 ? [low, high - along] : at < 15 ? [low + along, low] : [high, low + along];
};
const LOT_COLORS = ['#b5744a', '#8fcbe3', '#e287b4', '#ef9440', '#d9493f', '#f0cf3d', '#4ea35c', '#3f62b0'];

function spotsMat(): string {
  let body = rect(76, 76, 248, 248, '#e9f2d9', 4);
  const signs = [
    (x: number, y: number) => fish(x, y, 24, '#e8954a'),
    (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="11" fill="#f6c437" stroke="#d99a1e" stroke-width="2"/>`,
    (x: number, y: number) => paw(x, y, 24, '#a8603c'),
    (x: number, y: number) => box(x, y, 21),
  ];
  for (let place = 0; place < 20; place += 1) {
    const [x, y] = lotAt(place);
    const corner = place % 5 === 0;
    body += rect(x - LOT / 2, y - LOT / 2, LOT, LOT, corner ? '#fbe9bd' : '#fffaf0', 2, `stroke="${INK}" stroke-width="1.5"`);
    if (corner) continue;
    // The band of color is toward the middle of the board.
    const edge = Math.floor(place / 5);
    const color = LOT_COLORS[edge * 2 + (place % 5 > 2 ? 1 : 0)]!;
    const band = [[x - LOT / 2, y - LOT / 2, LOT, 15], [x + LOT / 2 - 15, y - LOT / 2, 15, LOT], [x - LOT / 2, y + LOT / 2 - 15, LOT, 15], [x - LOT / 2, y - LOT / 2, 15, LOT]][edge]!;
    body += rect(band[0]!, band[1]!, band[2]!, band[3]!, color, 0, `stroke="${INK}" stroke-width="1.5"`);
    const shift = [[0, 8], [-8, 0], [0, -8], [8, 0]][edge]!;
    body += signs[place % 4]!(x + shift[0]!, y + shift[1]!);
  }
  const [startX, startY] = lotAt(0);
  const [restX, restY] = lotAt(10);
  const [goX, goY] = lotAt(15);
  const [vetX, vetY] = lotAt(5);
  body += paw(startX, startY - 7, 30, '#c0392b') + words(startX, startY + 23, 15, 'START', '#c0392b');
  // A pillow to rest on, the way to the vet, and the vet's carrier.
  body += `<path d="M${restX - 21} ${restY - 8} C${restX - 8} ${restY - 15} ${restX + 8} ${restY - 15} ${restX + 21} ${restY - 8} C${restX + 24} ${restY + 4} ${restX + 24} ${restY + 8} ${restX + 21} ${restY + 15} C${restX + 8} ${restY + 20} ${restX - 8} ${restY + 20} ${restX - 21} ${restY + 15} C${restX - 24} ${restY + 8} ${restX - 24} ${restY + 4} ${restX - 21} ${restY - 8} Z" fill="#b9a0d8" ${LINE}/>`;
  body += `<circle cx="${goX}" cy="${goY}" r="20" fill="#fffaf0" ${LINE}/><path d="M${goX - 4} ${goY - 13} h8 v9 h9 v8 h-9 v9 h-8 v-9 h-9 v-8 h9 Z" fill="#d9493f"/>`;
  body += rect(vetX - 24, vetY - 15, 48, 36, '#9fb3c4', 7) + `<path d="M${vetX - 9} ${vetY - 15} v-6 h18 v6" fill="none" ${LINE}/>`;
  return frame('#fffaf0', '#3d7a52', body);
}

const yarnSvg = svg(30, 30, `<circle cx="15" cy="15" r="12.6" fill="#d9567c" ${LINE}/><path d="M4.6 10 C11 14 19 21 20.6 26.4 M8 5 C16 9 23 17 25 22 M14 2.6 C20 5 26 11 27.4 15 M3 17.6 C10 11 20 7 25.6 8.6" fill="none" stroke="#f3a9bd" stroke-width="1.8"/>`);
const tinSvg = svg(32, 26, `<path d="M3 7 L3 19 C3 26 29 26 29 19 L29 7 Z" fill="#5f9fc4" ${LINE}/><ellipse cx="16" cy="7" rx="13" ry="5" fill="#dfe6ea" ${LINE}/><ellipse cx="16" cy="7" rx="7" ry="2.4" fill="none" stroke="#9aa7b0" stroke-width="1.4"/>${fish(15, 17, 13, '#f6d9a0')}`);

function sunnySpots(game: Game, one: number, two: number): { end: number; loser: number } {
  const token = (width: number, height: number, html: string, place: number, [ax, ay]: Spot) => {
    const [x, y] = lotAt(place);
    return game.add('parlor-token', width, height, html, [[OPEN_AT + 420, { x: x + ax, y: y + ay - 26, o: 0 }, IN], [OPEN_AT + 640, { y: y + ay, o: 1 }]]);
  };
  const dice: Spot = [200, 232];
  const round = (from: number, to: number) => Array.from({ length: to - from }, (_, index) => lotAt(from + index + 1));
  const stacks = ['#e8a13c', '#5f9fc4'].map((color, index) => rect(150 + index * 54, 118, 42, 56, color, 5) + paw(171 + index * 54, 148, 24, '#fffaf0')).join('');
  game.add('parlor-cards', MAT, MAT, svg(MAT, MAT, stacks), [[OPEN_AT + 300, { x: 200, y: 200, o: 0 }], [OPEN_AT + 500, { o: 1 }]]);
  /** A fish goes to the bank, and a box comes down on the spot, toward the middle; a cat moves in. */
  const buy = (at: number, place: number, from: Spot, paint: number) => {
    const [lotX, lotY] = lotAt(place);
    const edge = Math.floor(place / 5);
    const [x, y]: Spot = [lotX + [0, 47, 0, -47][edge]!, lotY + [-47, 0, 47, 0][edge]!];
    for (const coin of [0, 1, 2]) {
      const go = at + coin * 90;
      game.add('parlor-coin', 30, 20, svg(30, 20, fish(13, 10, 21, '#f2b632')), [[go, { x: from[0], y: from[1], o: 0 }, OUT], [go + 20, { o: 1 }], [go + 200, { x: (from[0] + 262) / 2, y: Math.min(from[1], 268) - 26 }, IN], [go + 400, { x: 262 + coin * 12, y: 268 }], [go + 1000, { o: 1 }], [go + 1200, { o: 0 }]]);
    }
    game.sound(at + 400, 'coin');
    game.add('parlor-tenant', 30, 26, catHeadSvg(paint, 'happy'), [[at + 620, { x, y: y + 6, o: 0 }], [at + 640, { o: 1 }, OUT], [at + 860, { y: y - 13 }]]);
    game.add('parlor-house', 46, 40, svg(46, 40, box(23, 19, 32)), [[at + 260, { x, y: y - 60, o: 0 }, IN], [at + 300, { o: 1 }, IN], [at + 560, { y }], [at + 620, { sy: 0.8 }], [at + 720, { sy: 1 }]]);
    game.sound(at + 560, 'thud');
  };
  const yarn = token(32, 32, yarnSvg, 0, [0, -2]);
  const tin = token(36, 29, tinSvg, 11, [0, 0]);
  let now = game.roll(START, 3, dice, START + 700);
  now = game.hop(yarn, now + 50, round(0, 3), 150);
  buy(now, 3, lastSpot(yarn.keys), one);
  game.voice(now + 700, 'trill', 0.4);
  now = game.roll(now + 560, 4, dice, now + 1300);
  now = game.hop(tin, now + 50, round(11, 15), 150);
  // To the vet, straight across the board.
  game.looks.push([now, 'scared'], [now + 1300, 'calm']);
  game.voice(now + 40, 'meow', 0.45);
  const [vetX, vetY] = lotAt(5);
  tin.keys.push([now + 120, {}, SOFT], [now + 620, { x: vetX, y: vetY + 2, r: 360 }]);
  const bars = Array.from({ length: 5 }, (_, index) => `M${7 + index * 9} 4 v32`).join('');
  game.add('parlor-bars', 50, 40, svg(50, 40, `<path d="${bars} M3 4 h44 M3 36 h44" fill="none" stroke="#eef3f6" stroke-width="2.6" stroke-linecap="round"/>`), [[now + 620, { x: vetX, y: vetY - 34, o: 0 }], [now + 640, { o: 1 }, IN], [now + 820, { y: vetY + 2 }]]);
  game.sound(now + 820, 'clank');
  now = game.roll(now + 760, 6, dice, now + 1500);
  now = game.hop(yarn, now + 50, round(3, 9), 130);
  buy(now, 9, lastSpot(yarn.keys), (one + 2) % 7);
  game.cheer(yarn, now + 640, 2);
  game.looks.push([now + 300, 'happy']);
  game.voice(now + 760, 'meow', 0.45);
  return { end: now + 1300, loser: two };
}

/* --------------------------------------------------------------------------------------------------- Pop and Hop */

const DOME: Spot = [200, 200];
const TEAMS = ['#d9493f', '#3f86c2', '#e9b52f', '#4ea35c'];
/** The 24 holes of the round, from the lower left corner on, clockwise. */
export const holeAt = (hole: number): Spot => {
  const angle = ((((hole % 24) + 24) % 24) * 15 + 135) * (Math.PI / 180);
  // Rounder than a square, squarer than a round.
  const far = 148 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))) ** 0.55;
  return [200 + Math.cos(angle) * far * 0.98, 200 + Math.sin(angle) * far * 0.98];
};
const homeAt = (team: number, seat: number): Spot => {
  const [x, y] = [[46, 354], [46, 46], [354, 46], [354, 354]][team]! as [number, number];
  const [inX, inY] = [x < 200 ? 1 : -1, y < 200 ? 1 : -1];
  return [x + (seat % 2) * 24 * inX, y + (seat > 1 ? 24 * inY : 0)];
};

function popMat(): string {
  let body = '';
  for (const team of [0, 1, 2, 3]) {
    const [x, y] = homeAt(team, 0);
    const [inX, inY] = [x < 200 ? 1 : -1, y < 200 ? 1 : -1];
    body += `<path d="M${x - 30 * inX} ${y - 30 * inY} h${88 * inX} a88 88 0 0 ${inX * inY > 0 ? 1 : 0} ${-88 * inX} ${88 * inY} Z" fill="${TEAMS[team]}" ${LINE}/>`;
    for (const seat of [0, 1, 2]) {
      const [hx, hy] = homeAt(team, seat);
      body += `<circle cx="${hx}" cy="${hy}" r="9" fill="#fffaf0" opacity="0.6"/>`;
    }
  }
  for (let hole = 0; hole < 24; hole += 1) {
    const [x, y] = holeAt(hole);
    body += `<circle cx="${n(x)}" cy="${n(y)}" r="12.6" fill="${hole % 6 === 1 ? TEAMS[Math.floor(hole / 6)] : '#fffaf0'}" stroke="${INK}" stroke-width="1.8"/>`;
  }
  body += `<circle cx="200" cy="200" r="76" fill="#2f5d73" ${LINE}/><circle cx="200" cy="200" r="65" fill="#dcebee" stroke="${INK}" stroke-width="1.5"/>`;
  return frame('#8fd0c6', '#2f6f86', body);
}

function popAndHop(game: Game, one: number, two: number): { end: number; loser: number } {
  const pawn = (paint: number, team: number, [x, y]: Spot) =>
    game.add('parlor-pawn', 38, 46, svg(38, 46, `<path d="M8 43 C8 30 30 30 30 43 Z" fill="${TEAMS[team]}" ${LINE}/>` + catFace(19, 20, 13, catCoat(paint), 'happy')), [[OPEN_AT + 420, { x, y: y - 34, o: 0 }, IN], [OPEN_AT + 640, { y: y - 10, o: 1 }]]);
  const on = (hole: number): Spot => {
    const [x, y] = holeAt(hole);
    return [x, y - 10];
  };
  const round = (from: number, to: number) => Array.from({ length: to - from }, (_, index) => on(from + index + 1));
  // Others that wait at home.
  for (const [team, seat, paint] of [[0, 1, 2], [1, 0, 4], [2, 0, 3], [2, 2, 5], [3, 1, 0]] as const) pawn(paint, team, homeAt(team, seat));
  const first = pawn(one, 0, holeAt(9));
  const second = pawn(two, 2, holeAt(16));
  // Each time the dome is pressed the die in it turns over: one die for each throw, in the same place.
  const throws: [at: number, value: number][] = [];
  const dome = game.add('parlor-dome', 136, 136, svg(136, 136, `<circle cx="68" cy="68" r="64" fill="#ffffff" opacity="0.3" stroke="${INK}" stroke-width="2"/><path d="M26 54 C30 36 42 26 58 22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.9"/>`), appears(DOME));
  // Whose turn it is presses it with its own paw (owner, 2027-01-01): the first cat's comes from below, the second's from the right.
  const mine = game.arm(one, 0, [[START - 60, { x: 200, y: game.south }]]);
  const yours = game.arm(two, -90, [[START - 60, { x: game.east, y: 200 }]]);
  const press = (player: 1 | 2, at: number, value: number) => {
    const reach = (by: number | null) => (player === 1 ? { y: by === null ? game.south : 200 + by } : { x: by === null ? game.east : 200 + by });
    (player === 1 ? mine : yours).keys.push([at - 340, reach(null), OUT], [at - 20, reach(62), IN], [at + 90, reach(14)], [at + 190, reach(62), IN], [at + 480, reach(null)]);
    dome.keys.push([at + 40, { s: 1 }], [at + 90, { s: 0.88 }], [at + 190, { s: 1.06 }], [at + 290, { s: 1 }]);
    game.sound(at + 90, 'pop');
    game.sound(at + 130, 'rattle');
    throws.push([at + 110, value]);
    return at + 460;
  };
  let now = press(1, START + 320, 4);
  now = game.hop(first, now, round(9, 13), 150);
  now = press(2, now + 160, 2);
  now = game.hop(second, now, round(16, 18), 150);
  now = press(1, now + 160, 5);
  now = game.hop(first, now, round(13, 18), 150);
  // Right on top of the other one, which has to go home.
  game.looks.push([now, 'scared'], [now + 900, 'calm']);
  game.voice(now + 20, 'meow', 0.45);
  const [homeX, homeY] = homeAt(2, 1);
  const [fromX, fromY] = lastSpot(second.keys);
  second.keys.push([now - 60, {}, OUT], [now + 280, { x: (fromX + homeX) / 2 - 60, y: (fromY + homeY) / 2, r: 320, s: 1.3 }, IN], [now + 620, { x: homeX, y: homeY - 10, r: 720, s: 1 }]);
  game.sound(now + 620, 'thud');
  now = press(1, now + 560, 6);
  const [seatX, seatY] = homeAt(0, 2);
  now = game.hop(first, now, [...round(18, 24), [seatX, seatY - 10]], 130);
  game.cheer(first, now);
  game.confetti(now, [seatX + 20, seatY - 20]);
  game.looks.push([now, 'happy']);
  game.voice(now + 60, 'trill');
  const end = now + 780;
  // The die lies under the glass.
  const dice: ParlorPiece[] = throws.flatMap(([at, value], index) => {
    const until = throws[index + 1]?.[0] ?? end + 1100;
    const face = (shown: number, from: number, to: number, turn: number): ParlorPiece => ({
      className: 'parlor-die', width: 50, height: 50, html: dieSvg(shown),
      keys: [[from - 1, { x: DOME[0], y: DOME[1], r: turn - 90, o: 0 }], [from, { o: 1 }], [Math.min(to - 1, from + 130), { r: turn }], [to - 1, {}], [to, { o: 0 }]],
    });
    return [face(1 + (value % 6), at, at + 110, 60), face(value, at + 110, until, 12)];
  });
  dice.unshift({ className: 'parlor-die', width: 50, height: 50, html: dieSvg(3), keys: [...appears(DOME, -14), [throws[0]![0] - 1, {}], [throws[0]![0], { o: 0 }]] });
  game.pieces.splice(game.pieces.indexOf(dome), 0, ...dice);
  return { end, loser: two };
}

/* ------------------------------------------------------------------------------------------------- four in a row */

const SLOT = 54;
const slotAt = (column: number, row: number): Spot => [200 + (column - 3) * SLOT, 338 - row * SLOT];
/** Each column in turn, the first cat's and the second's; the first one's last makes four on the slant. */
export const DROPS = [3, 2, 2, 1, 1, 0, 1, 0, 0, 5, 0] as const;

function rowMat(): string {
  let holes = '';
  for (let column = 0; column < 7; column += 1) for (let row = 0; row < 6; row += 1) {
    const [x, y] = slotAt(column, row);
    holes += `M${x - 22} ${y} a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 Z`;
  }
  const rings = holes.replace(/ Z/g, 'Z');
  return svg(
    MAT,
    MAT,
    `<path fill-rule="evenodd" d="M4 52 C4 42 10 36 20 36 L380 36 C390 36 396 42 396 52 L396 372 L4 372 Z ${holes}" fill="#3a78a8" ${LINE}/>` +
      `<path d="${rings}" fill="none" stroke="#2a5b82" stroke-width="3"/>` +
      `<path d="M0 364 L400 364 L394 396 L6 396 Z" fill="#c98f4e" ${LINE}/>`,
  );
}

function fourInARow(game: Game, one: number, two: number): { end: number; loser: number } {
  const discs = ['#e8703c', '#f4d35a'];
  game.add('parlor-back', 380, 332, svg(380, 332, rect(1, 1, 378, 330, '#d8e4ea', 14, '')), appears([200, 204]), { under: true });
  const filled = Array.from({ length: 7 }, () => 0);
  const placed: { piece: ParlorPiece; spot: Spot; side: number }[] = [];
  // Each cat has an arm in from its own side, just above the stand.
  const arms = [game.arm(one, 90, [[START - 420, { x: game.west, y: 4 }, OUT]]), game.arm(two, -90, [[START - 420, { x: game.east, y: 4 }, OUT]])];
  const step = 380;
  for (const [turn, column] of DROPS.entries()) {
    const side = turn % 2;
    const at = START + turn * step;
    const [x, y] = slotAt(column, filled[column]!);
    filled[column]! += 1;
    const away = side ? game.east : game.west;
    const fall = 110 + (y - 4) * 0.55;
    const piece = game.add(
      'parlor-disc', 47, 47, svg(47, 47, `<circle cx="23.5" cy="23.5" r="22" fill="${discs[side]}" ${LINE}/><circle cx="23.5" cy="23.5" r="16.5" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.6"/>${side ? paw(23.5, 23.5, 21, '#8a6a1c') : fish(21.5, 23.5, 23, '#fbe3c4')}`),
      [[at - 250, { x: away, y: 4, o: 1 }, OUT], [at, { x }, IN], [at + fall, { y }, OUT], [at + fall + 60, { y: y - 7 }, IN], [at + fall + 120, { y }]],
      { under: true },
    );
    placed.push({ piece, spot: [x, y], side });
    arms[side]!.keys.push([at - 250, { x: away }, OUT], [at, { x: x + (side ? 10 : -10) }], [at + 60, {}, IN], [at + 290, { x: away }]);
    game.sound(at + fall, 'tok');
  }
  const won = START + (DROPS.length - 1) * step + 420;
  // The four: they swell and shine in their holes.
  const four = winningFour();
  for (const { piece, spot } of placed.filter(({ spot: [x, y], side }) => side === 0 && four.some(([fx, fy]) => fx === x && fy === y))) {
    for (let beat = 0; beat < 3; beat += 1) piece.keys.push([won + beat * 240, { s: 1 }], [won + beat * 240 + 120, { s: 0.8 }]);
    piece.keys.push([won + 720, { s: 1 }]);
    const [x, y] = spot;
    game.add('parlor-ring', 56, 56, svg(56, 56, '<circle cx="28" cy="28" r="24" fill="none" stroke="#fff6c4" stroke-width="6"/>'), [[won, { x, y, o: 0 }], [won + 120, { o: 1 }], [won + 900, { o: 1 }], [won + 1000, { o: 0 }]]);
  }
  game.looks.push([won, 'happy']);
  game.voice(won + 40, 'meow');
  game.confetti(won, [200, 120]);
  // And the cat that lost lets them all out at the bottom.
  const out = won + 950;
  for (const [index, { piece, spot }] of placed.entries()) {
    const [x, y] = spot;
    const go = out + (338 - y) * 0.9 + index * 6;
    piece.keys.push([go, { x, y }, IN], [go + 420, { y: 440, x }], [go + 800, { y: 1300, x: x + (index % 2 ? 60 : -60), r: index % 2 ? 300 : -300 }]);
  }
  game.sound(out, 'clank');
  game.sound(out + 260, 'rattle');
  return { end: out + 560, loser: two };
}

/** The holes of the first four of one side in a row, for the sides that `DROPS` gives. */
export function winningFour(drops: readonly number[] = DROPS): Spot[] {
  const grid = Array.from({ length: 7 }, () => [] as number[]);
  for (const [turn, column] of drops.entries()) grid[column]!.push(turn % 2);
  for (let column = 0; column < 7; column += 1) for (let row = 0; row < 6; row += 1) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]] as const) {
    const line = [0, 1, 2, 3].map((step) => [column + dx * step, row + dy * step] as const);
    const sides = line.map(([x, y]) => grid[x]?.[y]);
    if (sides[0] !== undefined && sides.every((side) => side === sides[0])) return line.map(([x, y]) => slotAt(x, y));
  }
  return [];
}

/* ------------------------------------------------------------------------------------------- the tower of blocks */

const LAYERS = 11;
const BLOCK = 22;
const FLOOR = 344;

function tableMat(shadow = ''): string {
  const boards = [70, 140, 210, 280, 350].map((y) => `M14 ${y} H386`).join('');
  return frame('#e9c793', '#8a5a34', `<path d="${boards}" fill="none" stroke="#c99f66" stroke-width="2"/>${shadow}`);
}

function tumbleTower(game: Game, one: number, two: number): { end: number; loser: number } {
  const wood = ['#d9a566', '#cf9857', '#e2b276'];
  const long = (shade: number) => svg(126, 22, rect(1, 1, 124, 20, wood[shade % 3]!, 3) + `<path d="M12 8 H60 M74 14 H112" stroke="#a8743c" stroke-width="1.5" opacity="0.7"/>`);
  const end = (shade: number) => svg(42, 22, rect(1, 1, 40, 20, wood[(shade + 1) % 3]!, 3) + `<path d="M14 11 a7 4 0 1 0 14 0 a7 4 0 1 0 -14 0" fill="none" stroke="#a8743c" stroke-width="1.4" opacity="0.7"/>`);
  const blocks: { piece: ParlorPiece; layer: number; x: number; y: number }[] = [];
  for (let layer = 0; layer < LAYERS; layer += 1) {
    const y = FLOOR - 11 - layer * BLOCK;
    const along = layer % 2 === 0;
    for (const [index, x] of (along ? [200] : [158, 200, 242]).entries()) {
      const piece = game.add('parlor-block', along ? 126 : 42, 22, along ? long(layer) : end(layer + index), [[OPEN_AT + 300 + layer * 34, { x, y: y - 60, o: 0 }, IN], [OPEN_AT + 420 + layer * 34, { y, o: 1 }]]);
      blocks.push({ piece, layer, x, y });
    }
  }
  /** The tower leans from side to side from `layer` up; what is higher goes further. */
  const sway = (at: number, layer: number, far: number, times: number) => {
    for (const block of blocks) {
      if (block.layer < layer || lastSpot(block.piece.keys)[1] > FLOOR) continue;
      const [x, y] = lastSpot(block.piece.keys);
      const high = block.layer - layer + 1;
      for (let time = 0; time < times; time += 1) block.piece.keys.push([at + time * 170, { x: x + (time % 2 ? -1 : 1) * far * high * (1 - time / times), r: (time % 2 ? -1 : 1) * far * 0.35 * (1 - time / times) }, SOFT]);
      block.piece.keys.push([at + times * 170, { x, y, r: 0 }, SOFT]);
    }
  };
  const left = game.arm(one, 90, [[START - 100, { x: game.west, y: 200 }, OUT]]);
  const right = game.arm(two, -90, [[START - 100, { x: game.east, y: 200 }, OUT]]);
  /** A paw at the left pushes an end block out to the right, or one at the right to the left; it drops off the table. */
  const poke = (at: number, layer: number, side: 1 | -1) => {
    const block = blocks.find((each) => each.layer === layer && each.x === (side === 1 ? 242 : 158))!;
    const arm = side === 1 ? right : left;
    const away = side === 1 ? game.east : game.west;
    const hold = block.x + side * 34;
    // It hooks the block with its toes and draws it out toward itself.
    arm.keys.push([at, { x: away, y: block.y }, OUT], [at + 330, { x: hold, y: block.y }, SOFT], [at + 420, {}, SOFT], [at + 820, { x: hold + side * 74 }], [at + 1000, { x: hold + side * 60, y: block.y }, IN], [at + 1260, { x: away }]);
    block.piece.keys.push([at + 420, {}, SOFT], [at + 820, { x: block.x + side * 74 }, IN], [at + 980, { x: block.x + side * 92, y: block.y + 34, r: side * 60 }, IN], [at + 1240, { x: block.x + side * 120, y: game.south, r: side * 190 }]);
    game.sound(at + 440, 'squeak');
    sway(at + 560, layer + 1, 0.7, 4);
    return at + 1260;
  };
  let now = poke(START, 7, -1);
  game.sound(now - 40, 'tok');
  now = poke(now - 160, 5, 1);
  game.sound(now - 40, 'tok');
  game.looks.push([now + 200, 'scared']);
  // One more, from near the bottom.
  now = poke(now - 100, 3, -1);
  const falls = now - 10;
  sway(falls, 1, 1.5, 3);
  const crash = falls + 510;
  game.sound(falls, 'rumble');
  game.voice(crash + 60, 'meow', 0.5);
  for (const [index, { piece, layer }] of blocks.entries()) {
    const [x, y] = lastSpot(piece.keys);
    if (y > FLOOR) continue;
    if (layer === 0) continue;
    const side = index % 3 === 0 ? -1 : 1;
    const far = side * (30 + layer * 13 + game.random() * 50);
    const floor = FLOOR - 6 + game.random() * 26;
    const ms = 260 + layer * 30;
    // A long block comes to rest lying down.
    const flat = piece.width > 100;
    const turn = flat ? side * (180 + (game.random() - 0.5) * 44) : side * (90 + Math.round(game.random() * 5) * 36);
    const room = flat ? 78 : 46;
    piece.keys.push([crash, { x, y, r: 0 }, IN], [crash + ms, { x: clamp(x + far * 0.8, room, MAT - room), y: floor, r: turn }, OUT], [crash + ms + 110, { y: floor - 16, x: clamp(x + far * 0.92, room, MAT - room) }, IN], [crash + ms + 220, { y: floor, x: clamp(x + far, room, MAT - room) }]);
  }
  for (const late of [180, 320, 430, 560]) game.sound(crash + late, 'tok');
  game.looks.push([crash + 900, 'calm']);
  return { end: crash + 1050, loser: one };
}

/* --------------------------------------------------------------------------------------------------- the dominoes */

/** Three rows, to and fro, and a half circle from each to the next: where each stands, and which way it falls. */
export function dominoPath(): { x: number; y: number; way: number }[] {
  const places: { x: number; y: number; way: number }[] = [];
  const rows = [92, 176, 260];
  for (const [row, y] of rows.entries()) {
    const way = row % 2 ? -1 : 1;
    for (let index = 0; index < 11; index += 1) places.push({ x: 200 + way * (-110 + index * 22), y, way });
    if (row === 2) continue;
    for (const turn of [0.25, 0.5, 0.75]) places.push({ x: 200 + way * (110 + Math.sin(turn * Math.PI) * 30), y: y + (1 - Math.cos(turn * Math.PI)) * 42, way: turn > 0.5 ? -way : way });
  }
  return places;
}

function dominoes(game: Game, one: number, two: number): { end: number; loser: number } {
  const places = dominoPath();
  const tile = (first: number, second: number) => {
    const half = (value: number, y: number) => PIPS[value - 1]!.map(([x, py]) => `<circle cx="${n(3 + x * 0.35)}" cy="${n(y + py * 0.42)}" r="1.7" fill="#fffaf0"/>`).join('');
    return svg(20, 42, rect(1, 1, 18, 40, '#7a3b34', 4) + `<path d="M4 21 H16" stroke="#fffaf0" stroke-width="1.4"/>${half(first, 2)}${half(second, 22)}`);
  };
  // What is higher up on the table is behind.
  const order = places.map((place, index) => ({ ...place, index })).sort((a, b) => a.y - b.y);
  const begins = START + 560;
  const step = 74;
  for (const { x, y, way, index } of order) {
    const at = begins + index * step;
    const set = OPEN_AT + 300 + index * 9;
    const last = index === places.length - 1;
    game.add('parlor-domino', 19, 40, tile(1 + (index % 6), 1 + ((index * 5 + 2) % 6)), [[set, { x, y: y - 46, o: 0 }, IN], [set + 160, { y, o: 1 }], [at, { r: 0 }, IN], [at + 170, { r: way * (last ? 90 : 68) }], [at + 230, { r: way * (last ? 84 : 62) }]], { origin: way === 1 ? '90% 96%' : '10% 96%' });
    if (index % 2 === 0) game.sound(at + 90, 'tok');
  }
  // A careful paw at the first one.
  game.arm(one, 90, [[START - 250, { x: game.west, y: 88 }, OUT], [START + 260, { x: 46, y: 88 }, SOFT], [START + 400, { x: 36 }, IN], [begins, { x: 64 }], [begins + 220, { x: 42 }, IN], [begins + 700, { x: game.west }]]);
  const done = begins + places.length * step + 120;
  // The last one tips the ball of yarn, which rolls to the kitten that waited for it.
  const ball = places.at(-1)!;
  game.add('parlor-yarn', 32, 32, yarnSvg, [[OPEN_AT + 500, { x: ball.x + 34, y: ball.y + 4, o: 0 }], [OPEN_AT + 700, { o: 1 }], [done - 60, {}, OUT], [done + 320, { x: ball.x + 8, y: 354, r: -200 }], [done + 520, {}]]);
  const waits = game.add('parlor-pawn', 50, 64, catSitSvg(two, 'happy'), [[OPEN_AT + 560, { x: 274, y: 352, o: 0 }], [OPEN_AT + 760, { y: 340, o: 1 }]]);
  game.cheer(waits, done + 280);
  game.sound(done, 'pop');
  game.looks.push([begins, 'happy']);
  game.voice(done + 300, 'trill');
  return { end: done + 1150, loser: one };
}

/* ------------------------------------------------------------------------------------------------------- the plan */

const GAMES: Record<ParlorVariant, { mat: () => string; play: (game: Game, one: number, two: number) => { end: number; loser: number } }> = {
  'tails-and-ladders': { mat: tailsMat, play: tailsAndLadders },
  'nine-lives': { mat: livesMat, play: nineLives },
  'sunny-spots': { mat: spotsMat, play: sunnySpots },
  'pop-and-hop': { mat: popMat, play: popAndHop },
  'four-in-a-row': { mat: rowMat, play: fourInARow },
  'tumble-tower': { mat: () => tableMat(`<ellipse cx="200" cy="${FLOOR + 6}" rx="104" ry="18" fill="#000" opacity="0.13"/>`), play: tumbleTower },
  dominoes: { mat: tableMat, play: dominoes },
};

export function planParlorScene(stage: SceneStage, random: Random = Math.random, variant: ParlorVariant = 'tails-and-ladders'): ParlorPlan {
  const board = stage.board ?? stage.table;
  const { view } = stage;
  const high = Math.max(1, board.bottom - board.top);
  // Room over it for the cats that look on.
  const size = Math.max(120, Math.min(view.width * 0.95, high * 0.85, 600));
  const left = clamp((board.left + board.right - size) / 2, 0, Math.max(0, view.width - size));
  const top = board.top + Math.max(high * 0.14, (high - size) * 0.6);
  const unit = size / MAT;
  // Four different cats: two that play, and they look on with a third.
  const paints = [...CAT_FACES.keys()];
  const cats = [0, 1, 2].map(() => paints.splice(Math.min(paints.length - 1, Math.floor(random() * paints.length)), 1)[0]!);
  const [one, two, third] = cats as [number, number, number];
  const game = new Game(random, -left / unit - ARM, (view.width - left) / unit + ARM, (view.height - top) / unit + ARM);
  const { mat, play } = GAMES[variant];
  const { end, loser } = play(game, one, two);
  const pull = { at: Math.round(end), paint: loser, x: 200 };
  const off = pull.at + PAW_MS + PULL_MS;
  game.sound(pull.at + PAW_MS, 'swish');
  game.sound(pull.at + PAW_MS + 120, 'rattle');
  const covered = stage.tiles.flatMap(({ x, y, size: tile }, index) => (x + tile / 2 > left && x - tile / 2 < left + size && y + tile / 2 > top && y - tile / 2 < top + size ? [index] : []));
  const byTime = <T extends { at: number }>(list: T[]) => list.sort((a, b) => a.at - b.at);
  return {
    variant,
    left,
    top,
    unit,
    mat: mat(),
    pieces: game.pieces,
    watchers: [one, third, two].map((paint, index) => ({ paint, x: [88, 200, 312][index]!, moods: [[0, 'calm'], ...game.looks] })),
    pull,
    duration: Math.round(off + 60),
    sounds: byTime(game.sounds),
    voices: byTime(game.voices),
    covered,
  };
}

/* ------------------------------------------------------------------------------------------------------- the play */

/** A piece in the game's own units, whose keys say where its middle is. */
function put(parent: HTMLElement, piece: ParlorPiece): void {
  const element = document.createElement('div');
  element.className = `parlor-piece ${piece.className}`;
  const [overX, overY] = piece.origin?.endsWith('px') ? [piece.width / 2, Number.parseFloat(piece.origin.split(' ')[1]!)] : [piece.width / 2, piece.height / 2];
  element.style.cssText = `left:${n(-overX)}px;top:${n(-overY)}px;width:${n(piece.width)}px;height:${n(piece.height)}px;transform-origin:${piece.origin ?? '50% 50%'}`;
  element.innerHTML = piece.html;
  parent.append(element);
  track(element, piece.keys);
}

export function playParlorScene(layer: HTMLElement, plan: ParlorPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  // What lies under the game is gone with it: copies of the tiles stay until the game is open over them.
  const copies = document.createElement('div');
  layer.append(copies);
  for (const index of plan.covered) {
    const [cell, tile] = [cells[index], stage.tiles[index]];
    if (!cell || !tile) continue;
    taken.add(cell);
    copies.append(tileCopy(cell, tile));
  }
  vanishAt(copies, OPEN_AT + 440);

  const space = (className: string) => {
    const element = document.createElement('div');
    element.className = `scene-actor parlor-space ${className}`;
    element.style.transform = `translate(${plan.left.toFixed(1)}px, ${plan.top.toFixed(1)}px) scale(${plan.unit.toFixed(4)})`;
    layer.append(element);
    return element;
  };
  // The cats that look on come up from behind the far edge, and go down again before the game is pulled away.
  const behind = space('parlor-watch');
  const gone = plan.pull.at + 80;
  for (const [index, { paint, x, moods }] of plan.watchers.entries()) {
    const cat = document.createElement('div');
    cat.className = 'parlor-piece parlor-watcher';
    // The same sitting cat as everywhere else, as far as the edge of the game shows it.
    cat.style.cssText = `left:${x - 45}px;top:-64px;width:90px;height:115px`;
    cat.innerHTML = moods
      .map(([, mood]) => catSitSvg(paint, mood))
      .join('');
    behind.append(cat);
    for (const [turn, face] of [...cat.children].entries()) {
      const from = moods[turn]![0];
      const to = moods[turn + 1]?.[0];
      (face as HTMLElement).style.opacity = turn === 0 ? '1' : '0';
      if (turn > 0) animate(face, [{ opacity: 0 }, { opacity: 1 }], from, 1, 'linear', 1, 'forwards');
      if (to !== undefined) animate(face, [{ opacity: 1 }, { opacity: 0 }], to, 1, 'linear', 1, 'forwards');
    }
    const keys: Key[] = [[OPEN_AT + 380 + index * 90, { y: 102 }, OUT], [OPEN_AT + 700 + index * 90, { y: 0 }, SOFT]];
    // Its head goes with the play: a little to each side, all the time.
    for (let at = 1100 + index * 230, side = 1; at < gone - 500; at += 620, side = -side) keys.push([at, { x: side * 4, r: side * 4 }, SOFT]);
    keys.push([gone - 220, { x: 0, r: 0 }, IN], [gone, { y: 102 }], [gone + 1, { o: 0 }]);
    track(cat, keys);
  }

  // The game itself opens like a folded board; all that is on it goes with it when it is pulled away.
  const game = space('parlor-game');
  const table = document.createElement('div');
  table.className = 'parlor-table';
  game.append(table);
  const mat = document.createElement('div');
  mat.className = 'parlor-mat';
  mat.innerHTML = plan.mat;
  for (const piece of plan.pieces.filter(({ under }) => under)) put(table, piece);
  table.append(mat);
  for (const piece of plan.pieces.filter(({ under }) => !under)) put(table, piece);
  animate(mat, [{ transform: 'scaleX(0.02)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: 'scaleX(1)', opacity: 1 }], OPEN_AT, 400, 'cubic-bezier(0.3, 0.8, 0.4, 1)');

  // The paw of whoever lost comes up from below, takes hold, and that is the end of the game.
  const { pull } = plan;
  const down = stage.view.height / plan.unit + 140;
  const hold = pull.at + PAW_MS;
  const off = hold + PULL_MS;
  const grip = MAT - 62;
  track(table, [[0, {}], [hold + 60, {}, IN], [hold + 190, { y: 14, r: -1.5 }, IN], [off, { y: down, r: 7 }]]);
  const arm = new Game(Math.random).arm(pull.paint, 0, [[pull.at, { x: pull.x, y: down + 60 }, OUT], [hold - 90, { y: grip - 14 }, IN], [hold, { y: grip }], [hold + 60, {}, IN], [hold + 190, { y: grip + 14 }, IN], [off, { y: grip + down }]]);
  put(game, arm);
  return taken;
}
