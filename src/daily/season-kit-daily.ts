/**
 * The parts box of the daily specials: the board as pieces that can be moved, the page of a win, and one way to move
 * anything (`track`). Each day's file has only its own story and its own drawings.
 *
 * Drawings, movement and sounds are shared; a story never is: no two days are the same scene with different actors (owner).
 * The build makes this a file of its own, season-kit-daily-<hash>.js, which the service worker keeps by its name.
 */
import type { SceneSound, SoundCue, VoiceCue, VoiceName } from '../audio/engine';
import { UP_GRIP, catArmSvg, type CatCoat } from '../ui/cat-arm';
import type { CelebrationContext } from '../ui/celebrations';
import { animate, fixedBox, showWords, tileCopy, type SceneStage } from '../ui/scenes';
import { tune, type TuneName } from '../audio/tunes';
import { SITTING, WORDS_Y, boardOf, openScene, reach, svg, type BoardBox } from '../ui/season-kit';
import { lineOn } from '../ui/cat-looks';
import { patched, patchedBack } from '../ui/coat-marks';
import { catCoat, catHeadSvg, catSideSvg, catSitSvg, dogSideSvg, type SitPose } from '../ui/pets';
import type { Size } from '../ui/sweep';
import { tailOnBody, tailRoot } from '../ui/tabby-marks';
import { track, type Key } from '../ui/track';
import type { WinShow } from '../ui/win-show';

export { reach, svg };

export { IN, OUT, SOFT, track, type Key, type Pose } from '../ui/track';

/** Rocks something to and fro about a point of it, from `at` for `ms`. For a part that `track` does not move. */
export function sway(element: Element, at: number, ms: number, far = 6, beat = 700): void {
  animate(element, [{ rotate: `${-far}deg` }, { rotate: `${far}deg` }, { rotate: `${-far}deg` }], at, beat, 'ease-in-out', Math.max(1, Math.round(ms / beat)));
}

/** One piece of the board: a tile, or on a big board a block of them. */
export interface Tile {
  x: number;
  y: number;
  row: number;
  col: number;
  /** From the middle of the board. */
  dx: number;
  dy: number;
  size: number;
  el: HTMLElement;
}

/** More pieces than this stutter on a phone: a bigger board moves in blocks. */
const MOST_PIECES = 240;

/** From one tile to the next, with the gap between them. */
function pitchOf(tiles: readonly { x: number; y: number }[]): number | null {
  const [first] = tiles;
  if (!first) return null;
  const row = tiles.filter(({ y }) => Math.abs(y - first.y) < 1).map(({ x }) => x);
  return row.length > 1 ? (Math.max(...row) - Math.min(...row)) / (row.length - 1) : null;
}

class Cues {
  readonly cues: (SoundCue | VoiceCue)[] = [];
  say(sound: SceneSound, ...times: number[]): void {
    for (const at of times) this.cues.push({ at, sound });
  }
  voice(voice: VoiceName, at: number, rate = 1, level = 0.5): void {
    this.cues.push({ at, voice, rate, level });
  }
  /** A tune (audio/tunes.ts) whose first beat falls at `beatAt`. */
  tune(name: TuneName, beatAt: number): void {
    this.cues.push(tune(name, beatAt));
  }
}

/** The board of a new-puzzle scene. All of its tiles are pieces that can be moved with `track`. */
export class Board extends Cues {
  readonly box: BoardBox;
  readonly tiles: Tile[] = [];
  readonly rows: number;
  readonly cols: number;
  /** The size of a piece. */
  readonly size: number;
  readonly mid: { x: number; y: number };
  readonly view: Size;

  constructor(readonly layer: HTMLElement, readonly stage: SceneStage, cells: readonly HTMLElement[], readonly random: () => number = Math.random) {
    super();
    this.box = boardOf(stage);
    this.view = stage.view;
    this.mid = { x: (this.box.left + this.box.right) / 2, y: (this.box.top + this.box.bottom) / 2 };
    const one = pitchOf(stage.tiles) ?? stage.tiles[0]?.size ?? 30;
    let block = 1;
    while (stage.tiles.length / (block * block) > MOST_PIECES) block += 1;
    this.size = one * block;
    const left = Math.min(...stage.tiles.map(({ x }) => x)) - one / 2;
    const top = Math.min(...stage.tiles.map(({ y }) => y)) - one / 2;
    const pieces = new Map<string, Tile>();
    for (const [index, tile] of stage.tiles.entries()) {
      const [col, row] = [Math.floor((tile.x - left) / this.size + 0.01), Math.floor((tile.y - top) / this.size + 0.01)];
      const key = `${row} ${col}`;
      let piece = pieces.get(key);
      if (!piece) {
        const [x, y] = [left + (col + 0.5) * this.size, top + (row + 0.5) * this.size];
        const el = fixedBox('daily-tile', x, y, this.size, this.size);
        piece = { x, y, row, col, dx: x - this.mid.x, dy: y - this.mid.y, size: this.size, el };
        pieces.set(key, piece);
        this.tiles.push(piece);
        layer.append(el);
      }
      const copy = tileCopy(cells[index]!, tile);
      copy.classList.add('is-in-block');
      copy.style.left = `${(tile.x - tile.size / 2 - (piece.x - this.size / 2)).toFixed(1)}px`;
      copy.style.top = `${(tile.y - tile.size / 2 - (piece.y - this.size / 2)).toFixed(1)}px`;
      piece.el.append(copy);
    }
    this.tiles.sort((a, b) => a.row - b.row || a.col - b.col);
    this.rows = 1 + Math.max(0, ...this.tiles.map(({ row }) => row));
    this.cols = 1 + Math.max(0, ...this.tiles.map(({ col }) => col));
  }

  /** A drawing, its middle at x and y of the page, over the tiles (or under them). */
  prop(html: string, x: number, y: number, width: number, height = width, under = false): HTMLElement {
    const box = fixedBox('daily-prop', x, y, width, height);
    box.innerHTML = html;
    if (under) this.layer.prepend(box);
    else this.layer.append(box);
    return box;
  }
}

/** Something that hides a tile's own square: frost, chocolate, a pancake. It goes along with the tile. */
export function cover(tile: Tile, css: string, html = ''): HTMLElement {
  const over = document.createElement('div');
  over.style.cssText = `position:absolute;inset:0;z-index:5;${css}`;
  over.innerHTML = html;
  tile.el.append(over);
  return over;
}

/** The page of a win, from the top bar down to the win sheet. */
export class Page extends Cues {
  readonly width: number;
  /** The height under the words. */
  readonly room: number;

  constructor(readonly scene: HTMLElement, view: Size, readonly floor: number, readonly ms: number, readonly date: Date, readonly random: () => number = Math.random) {
    super();
    this.width = view.width;
    this.room = floor - WORDS_Y * 2;
  }

  /** A background over the whole page; a second one can come up over it. */
  sky(background: string, at = 0, ms = 500): HTMLElement {
    const sky = document.createElement('div');
    sky.className = 'daily-sky';
    sky.style.background = background;
    this.scene.append(sky);
    if (at > 0) track(sky, [[at, { o: 0 }], [at + ms, { o: 1 }]]);
    return sky;
  }

  /** A drawing that stands with its foot at `foot` (the win sheet, unless given), its middle at x. */
  prop(html: string, x: number, width: number, height = width, foot = this.floor): HTMLElement {
    const box = fixedBox('season-prop daily-prop', x, foot - height / 2 + 1, width, height);
    box.innerHTML = html;
    this.scene.append(box);
    return box;
  }

  /** A cat that sits, with something on or in front of it (`extra`, drawn on the cat's own 50 x 64). */
  cat(paint: number, x: number, height: number, foot = this.floor, extra = '', mood: 'calm' | 'happy' | 'scared' = 'happy'): HTMLElement {
    return this.prop(catSitSvg(paint, mood).replace(/<\/svg>$/, `${extra}</svg>`), x, height * SITTING, height, foot);
  }

  words(title: string, at = 700): void {
    if (!title) return;
    showWords(this.scene, WORDS_Y, title, '', at, this.ms - 300, 'is-daily');
    // Over everything, also over what a scene has put in front with a z-index of its own.
    (this.scene.lastElementChild as HTMLElement).style.zIndex = '9';
  }
}

export interface DayScene {
  /** The new-puzzle scene: how long it takes, and what happens. */
  reload: readonly [ms: number, play: (board: Board) => void];
  win: readonly [ms: number, play: (page: Page) => void];
  /** What the finale of the win flies with. */
  show: WinShow;
}
export type DailyPiece = Readonly<Record<string, DayScene>>;

/** Plays a day's win on the win sheet's layer. */
export function playDayWin(ctx: CelebrationContext, { win: [ms, play] }: DayScene, title: string, date: Date): void {
  openScene(ctx, 'is-daily', ms, (scene, view, floor) => {
    const page = new Page(scene, view, floor, ms, date);
    play(page);
    page.words(title);
    return page.cues;
  });
}

/* ---------- Drawings that many days use ---------- */

export const headSvg = catHeadSvg;
export const sideSvg = catSideSvg;

/** A cat rolled up asleep, 80 x 40. */
export const curledCat = (paint: number): string => {
  const { fur, line, mark: plain, marks, hair, tabby } = catCoat(paint);
  const mark = plain ?? tabby?.stripe;
  const wide = hair === 'long' ? 7.4 : hair === 'sleek' ? 2.8 : 4.6;
  const edge = `stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  // Shut eyes are pale on a dark face.
  const lid = lineOn(marks?.around ?? fur) === lineOn('#000000') ? lineOn('#000000') : line;
  const [body, head] = ['M8 38 C2 16 24 4 46 6 C63.6 7.6 73.5 18.2 73.7 29.5 L66 38 Z', 'M10 24 L8 12 L18 18 H26 L35 12 L34 25 C36 38 8 38 10 24 Z'];
  return svg('0 0 80 40', `<path d="${body}" fill="${fur}" ${edge}/>${patched(body, marks?.lie, edge, 'translate(-50 -12) scale(1.45 1.05)')}${mark ? `<path d="M34 7 l2 9 M44 6 l1 9 M54 8 l-1 9" stroke="${mark}" stroke-width="3" stroke-linecap="round"/>` : ''}<path d="${head}" fill="${fur}" ${edge}/>${patched(head, marks?.face, edge, 'translate(22 23) scale(13.5 11)')}<path d="M14 27 q3 2.6 6 0 M24 27 q3 2.6 6 0" fill="none" ${edge} style="stroke:${lid}"/>${tailOnBody('M70.5 29.5 C70.5 40 50 41 36 36', wide + 3.4, wide, line, marks?.tail ?? fur)}`);
};
/** A dog from the side, 100 x 60, as `sideSvg` is a cat; `walk` moves its legs. */
export const dogSide = dogSideSvg;

/** The legs of a cat or a dog from the side walk from `from` for `ms`, `strides` to the whole of it. It stands before and after. */
export function walk(box: Element, from: number, ms: number, strides: number, far = 20): void {
  for (const [index, leg] of [...box.querySelectorAll('.pet-leg')].entries()) {
    const turn = index % 4 === 0 || index % 4 === 3 ? far : -far;
    animate(leg, [{ rotate: '0deg' }, { rotate: `${turn}deg` }, { rotate: '0deg' }, { rotate: `${-turn}deg` }, { rotate: '0deg' }], from, ms / strides, 'linear', strides, 'none');
  }
}

/** The game's own cat arm, with toes and stripes, that reaches up: `thick` wide and `long`, in pixels. For an arm that is the actor of its scene. */
export const catReach = (coat: CatCoat, thick: number, long: number): string =>
  `<div style="position:absolute;left:50%;top:50%;width:${long}px;height:${thick}px;transform:translate(-50%,-50%) rotate(-90deg)">${catArmSvg({ thickness: thick, length: long, unit: thick / 100 }, coat)}</div>`;

/** How thick a cat's arm is over this board: like those that sweep it for a new puzzle, and never thin (owner, 2026-12-31). */
export const armOn = (b: Board): number => Math.min(84, Math.max(50, b.box.width * 0.17));

/**
 * Moves a tool like `track`, in the paw of a cat: the arm goes along with it, from off the page. The hold is where the paw
 * has it, in parts of the tool's box; `turn` is where the arm goes from there: 0 down, 90 left, 180 up, -90 right.
 * When the tool turns, the arm turns only a part of that (`follow`), as a wrist would have it. Gives the arm, in the tool's box.
 */
export function held(b: Board, tool: HTMLElement, paint: number, [fx, fy]: readonly [number, number], turn: number, keys: readonly Key[], { follow = 0.25, thick = 0 } = {}): HTMLElement {
  const [width, height] = [Number.parseFloat(tool.style.width), Number.parseFloat(tool.style.height)];
  const wide = thick || Math.max(armOn(b), Math.min(64, Math.max(width, height) * 0.3));
  const long = Math.round(Math.hypot(b.view.width, b.view.height) * 1.3);
  const { fur, line } = catCoat(paint);
  const pivot = `50% ${(wide * UP_GRIP).toFixed(1)}px`;
  const arm = document.createElement('div');
  arm.style.cssText = `position:absolute;left:${(fx * width - wide / 2).toFixed(1)}px;top:${(fy * height - wide * UP_GRIP).toFixed(1)}px;width:${wide.toFixed(1)}px;height:${long}px;transform-origin:${pivot};rotate:${turn}deg`;
  const wrist = document.createElement('div');
  wrist.style.cssText = `width:100%;height:100%;transform-origin:${pivot}`;
  wrist.innerHTML = reach(fur, line, Math.round((long / wide) * 40)).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ');
  arm.append(wrist);
  tool.append(arm);
  let mirrored = 1;
  track(wrist, keys.map(([at, { r, sx }, easing]): Key => {
    if (sx) mirrored = Math.sign(sx);
    return [at, r === undefined ? {} : { r: -r * (1 - follow) * mirrored }, easing];
  }));
  track(tool, keys);
  return arm;
}

/**
 * A whole cat that sits on the board of a new-puzzle scene, with its face at x and y and as big as `headSvg` is `size` wide: a
 * head is never drawn without its cat (owner, 2026-12-29). It turns and grows about its feet.
 */
export function sitAt(b: Board, paint: number, mood: 'calm' | 'happy' | 'scared', x: number, y: number, size: number, extra = '', pose?: SitPose): HTMLElement {
  const tall = size * 1.8;
  const cat = b.prop(catSitSvg(paint, mood, 'up', pose).replace(/<\/svg>$/, `${extra}</svg>`), x, y + tall * (0.5 - 20 / 64), tall * SITTING, tall);
  cat.style.transformOrigin = '50% 100%';
  return cat;
}

/** The coat of a wild cat: its fur, outline, spots or stripes, and the pale of its muzzle. */
export interface WildCoat {
  fur: string;
  line: string;
  mark: string;
  pale: string;
}

/** A wild cat's face, 60 x 54, with round ears; `marks` is drawn on its brow and cheeks. */
export const wildFace = ({ fur, line, mark, pale }: WildCoat, marks = '', awake = true): string => {
  const edge = `stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  return (
    `<circle cx="13" cy="12" r="9" fill="${fur}" ${edge}/><circle cx="47" cy="12" r="9" fill="${fur}" ${edge}/><circle cx="13" cy="13" r="4.4" fill="${mark}"/><circle cx="47" cy="13" r="4.4" fill="${mark}"/>` +
    `<path d="M30 5 C48 5 57 16 56 29 C55 43 44 52 30 52 C16 52 5 43 4 29 C3 16 12 5 30 5 Z" fill="${fur}" ${edge}/>` +
    `<path d="M30 29 C40 29 46 36 44 42 C42 49 36 51 30 51 C24 51 18 49 16 42 C14 36 20 29 30 29 Z" fill="${pale}"/>` +
    `<path d="M22 9 L25 17 M38 9 L35 17 M30 7 V15 M7 26 L14 28 M53 26 L46 28 M7 34 L14 34 M53 34 L46 34" stroke="${mark}" stroke-width="2.6" stroke-linecap="round"/>${marks}` +
    (awake
      ? `<ellipse cx="19" cy="25" rx="5" ry="5.4" fill="#f3d36b" ${edge}/><ellipse cx="41" cy="25" rx="5" ry="5.4" fill="#f3d36b" ${edge}/><circle cx="19" cy="25" r="2.6" fill="#17120f"/><circle cx="41" cy="25" r="2.6" fill="#17120f"/><circle cx="20" cy="24" r="0.9" fill="#fff"/><circle cx="42" cy="24" r="0.9" fill="#fff"/>`
      : `<path d="M14 26 q5 4 10 0 M36 26 q5 4 10 0" fill="none" ${edge}/>`) +
    `<path d="M25.5 34 H34.5 L30 39 Z" fill="#c9737a" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 39 V42 M30 42 Q26 46 23 43 M30 42 Q34 46 37 43" fill="none" stroke="${line}" stroke-width="1.7" stroke-linecap="round"/><path d="M14 39 L1 37 M14 43 L2 45 M46 39 L59 37 M46 43 L58 45" stroke="${line}" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>`
  );
};

const WILD_TAIL = 'M22 32 C6 32 8 54 -8 54 C-14 54 -16 49 -13 45';
/** A wild cat from the side, 130 x 70, on its way to the right; `spots` is drawn on its body, `marks` on its brow and cheeks, `root` where its tail grows out of it. */
export const wildSide = (coat: WildCoat, spots = '', marks = '', root = tailRoot(WILD_TAIL, 5, coat.fur, 16)): string => {
  const edge = `stroke="${coat.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const leg = (x: number, far = false) => `<path d="M${x} 36 C${x - 1} 48 ${x + 2} 54 ${x + 1} 64 C${x + 1} 69 ${x + 13} 69 ${x + 12} 64 C${x + 11} 54 ${x + 14} 48 ${x + 14} 36 Z" fill="${coat.fur}" ${edge}${far ? ' style="filter:brightness(0.86)"' : ''}/>`;
  const tail = WILD_TAIL;
  return svg('0 0 130 70', `<path d="${tail}" fill="none" stroke="${coat.line}" stroke-width="8" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${coat.fur}" stroke-width="5" stroke-linecap="round"/>${leg(34, true)}${leg(84, true)}<path d="M18 36 C17 21 36 23 56 24 C76 25 96 19 100 32 C103 45 88 49 62 48 C36 50 19 51 18 36 Z" fill="${coat.fur}" ${edge}/>${root}<path d="M40 47 C54 49.5 72 49.5 84 46 C72 43 54 43 40 47 Z" fill="${coat.pale}"/>${leg(22)}${leg(76)}${spots}<g transform="translate(84 -2) scale(0.66)">${wildFace(coat, marks)}</g>`);
};

/** Soft hills along the bottom, as wide as the page. */
export const hills = (color: string, second: string): string =>
  `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C60 20 120 30 190 58 C250 82 320 20 400 44 V100 H0 Z" fill="${second}"/><path d="M0 84 C80 50 150 62 220 80 C290 96 350 66 400 74 V100 H0 Z" fill="${color}"/></svg>`;

export const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/** A cat with all four paws spread, seen from behind (60 x 84): it climbs up something, or falls on it. */
export function backCat(paint: number): string {
  const { fur, line, mark: plain, marks, hair, tabby } = catCoat(paint);
  const mark = plain ?? tabby?.stripe;
  const wide = hair === 'long' ? 7 : hair === 'sleek' ? 2.4 : 3.6;
  const limbs = 'M22 36 L9 17 M38 36 L51 17 M22 60 L9 72 M38 60 L51 72';
  const edge = `stroke="${line}" stroke-width="2.400" stroke-linejoin="round"`;
  return svg('0 0 60 84', `<path d="M30 66 C28 78 40 74 41 82" fill="none" stroke="${line}" stroke-width="${(wide + 3.4).toFixed(1)}" stroke-linecap="round"/><path d="M30 66 C28 78 40 74 41 82" fill="none" stroke="${marks?.tail ?? fur}" stroke-width="${wide}" stroke-linecap="round"/><path d="${limbs}" stroke="${line}" stroke-width="12" stroke-linecap="round"/><path d="${limbs}" stroke="${fur}" stroke-width="7.600" stroke-linecap="round"/><path d="M30 28 C42 28 45 42 45 52 C45 64 39 70 30 70 C21 70 15 64 15 52 C15 42 18 28 30 28 Z" fill="${fur}" stroke="${line}" stroke-width="2.400"/>${patched('M30 28 C42 28 45 42 45 52 C45 64 39 70 30 70 C21 70 15 64 15 52 C15 42 18 28 30 28 Z', marks?.sit, edge, 'translate(5 9) scale(1 0.98)')}${tailRoot('M30 66 C28 78 40 74 41 82', wide, marks?.tail ?? fur, 40, '', marks?.tail ? 22 : 0)}${mark ? `<path d="M23 44 q7 4 14 0 M21 52 q9 5 18 0 M23 60 q7 4 14 0" fill="none" stroke="${mark}" stroke-width="3" stroke-linecap="round"/>` : ''}<path d="M18 17 L16 2 L28 9 H32 L44 2 L42 17 C45 28 38 35 30 35 C22 35 15 28 18 17 Z" fill="${fur}" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/>${patchedBack('M18 17 L16 2 L28 9 H32 L44 2 L42 17 C45 28 38 35 30 35 C22 35 15 28 18 17 Z', marks, edge, [30, 20, 15, 15])}${mark ? `<path d="M30 12 V20 M24 14 L25 20 M36 14 L35 20" stroke="${mark}" stroke-width="2.600" stroke-linecap="round"/>` : ''}`);
}
