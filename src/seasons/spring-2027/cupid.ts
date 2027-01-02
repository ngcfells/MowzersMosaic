/**
 * The new-puzzle animation of Valentine's Day: a cat with small wings and a bow shoots arrows with heart tips along the
 * rows, and each arrow carries off the tiles it goes through.
 *
 * Variants: one cat that comes down one side of the board and goes up the other; or two, one on each side.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { MOWZER, CAT_FACES, catSideSvg } from '../../ui/pets';
import { animate, burst, fixedBox, scaleOf, tileCopy, type SceneStage } from '../../ui/scenes';
import type { ShuffleVariant } from '../../ui/variants';

type Random = () => number;
export type CupidVariant = ShuffleVariant<'cupid'>;

export const CUPID_MS = 6600;
/** The most tiles one arrow takes along. */
export const ON_ARROW = 5;
/** A cat's height for a width of one. */
const CAT_ASPECT = 0.6;
/**
 * The tip of the arrow on the string (BOW_SVG), from the middle of the cat: along the way it faces, and down; and the length
 * of that arrow. All for a width of one.
 */
export const BOW = { x: 0.55, y: 0.07, arrow: 0.25 };
/** How far the bow is drawn before the arrow goes. */
const DRAW_MS = 260;
/**
 * The cat hangs still in the air this long before and after each shot, its bow on the row it shoots along. When it went on
 * gliding and took any row near it, arrows came out from under it (owner, 2026-12-24).
 */
export const STILL_BEFORE = 130;
export const STILL_AFTER = 120;

export interface CupidStop {
  at: number;
  x: number;
  y: number;
  /** 1 faces our right, -1 our left. */
  way: 1 | -1;
}

export interface Cupid {
  paint: number;
  width: number;
  path: CupidStop[];
  /** When its arrows go. */
  shots: number[];
}

export interface CupidArrow {
  cupid: number;
  at: number;
  ms: number;
  way: 1 | -1;
  y: number;
  /** Where its tip starts and ends. */
  from: number;
  to: number;
  length: number;
  /** The tiles it takes, the first one hit first: when, and by how much each moves from then on. */
  tiles: { tile: number; at: number; dx: number; dy: number }[];
}

export interface CupidPlan {
  variant: CupidVariant;
  duration: number;
  cupids: Cupid[];
  arrows: CupidArrow[];
  sounds: SoundCue[];
}

/** Where a cat is at a moment. */
export function cupidAt(path: readonly CupidStop[], time: number): { x: number; y: number; way: 1 | -1 } {
  const next = path.findIndex(({ at }) => at >= time);
  if (next <= 0) return path[next === 0 ? 0 : path.length - 1]!;
  const a = path[next - 1]!;
  const b = path[next]!;
  const share = (time - a.at) / Math.max(1, b.at - a.at);
  return { x: lerp(a.x, b.x, share), y: lerp(a.y, b.y, share), way: a.way };
}

export function planCupid(stage: SceneStage, random: Random = Math.random, variant: CupidVariant = 'one-cupid'): CupidPlan {
  const { table } = stage;
  const board = stage.board ?? table;
  const left = Math.max(board.left, table.left);
  const right = Math.min(board.right, table.right);
  const top = Math.max(board.top, table.top);
  const bottom = Math.min(board.bottom, table.bottom);
  const width = right - left;
  const scale = scaleOf(stage);
  const cat = Math.min(width * 0.36, clamp(Math.min(width, bottom - top) * 0.3 * scale, 84, 170));
  const tall = cat * CAT_ASPECT;
  const paint = Math.floor(random() * CAT_FACES.length);
  // Beside the board where there is room for it, over its edge where there is not.
  const near = Math.max(table.left + cat * 0.5, left - cat * 0.3);
  const far = Math.min(table.right - cat * 0.5, right + cat * 0.3);
  const high = top + tall * 0.4;
  const low = bottom - tall * 0.6;
  const away = table.top - tall;
  const plan: CupidPlan = { variant, duration: CUPID_MS, cupids: [], arrows: [], sounds: [] };

  const shots = (from: number, to: number, count: number) => Array.from({ length: count }, (_, index) => lerp(from, to, index / (count - 1)));
  const lines = [...new Set(stage.tiles.map(({ y }) => Math.round(y)))];
  /** From row to row on one side, still for a moment at each shot. */
  const alongRows = (x: number, way: 1 | -1, times: readonly number[], from: number, to: number): CupidStop[] =>
    times.flatMap((at, index) => {
      const bow = lerp(from, to, index / (times.length - 1)) + cat * BOW.y;
      const row = lines.reduce((best, line) => (Math.abs(line - bow) < Math.abs(best - bow) ? line : best), lines[0] ?? bow);
      const y = row - cat * BOW.y;
      return [{ at: at - STILL_BEFORE, x, y, way }, { at: at + STILL_AFTER, x, y, way }];
    });
  if (variant === 'two-cupids') {
    const [mine, theirs] = [shots(1000, 5000, 7), shots(1290, 5290, 7)];
    plan.cupids.push(
      {
        paint,
        width: cat,
        path: [
          { at: 0, x: near - cat, y: away, way: 1 },
          ...alongRows(near, 1, mine, high, low),
          { at: 6400, x: near - cat, y: away, way: 1 },
        ],
        shots: mine,
      },
      {
        paint: paint + 3,
        width: cat,
        path: [
          { at: 100, x: far + cat, y: away, way: -1 },
          ...alongRows(far, -1, theirs, low, high),
          { at: 6500, x: far + cat, y: away, way: -1 },
        ],
        shots: theirs,
      },
    );
  } else {
    const [there, back] = [shots(900, 2780, 5), shots(3700, 5500, 5)];
    plan.cupids.push({
      paint: MOWZER,
      width: cat,
      path: [
        { at: 0, x: near - cat, y: away, way: 1 },
        ...alongRows(near, 1, there, high, low),
        ...alongRows(far, -1, back, low, high),
        { at: 6400, x: far + cat, y: away, way: -1 },
      ],
      shots: [...there, ...back],
    });
  }

  const rows = new Map<number, number[]>();
  for (const [index, { y }] of stage.tiles.entries()) rows.set(Math.round(y), [...(rows.get(Math.round(y)) ?? []), index]);
  const taken = new Set<number>();
  const order = plan.cupids.flatMap(({ shots: times }, cupid) => times.map((at) => ({ at, cupid }))).sort((a, b) => a.at - b.at);
  for (const { at, cupid } of order) {
    const { path } = plan.cupids[cupid]!;
    const { x, y, way } = cupidAt(path, at);
    // It keeps clear of the other cat.
    if (plan.cupids.some((other, index) => index !== cupid && Math.abs(cupidAt(other.path, at + 300).y - y) < tall)) continue;
    const from = x + way * cat * BOW.x;
    const line = y + cat * BOW.y;
    // The row its bow is on; with no tiles left ahead there, it does not shoot.
    const ahead = (list: readonly number[]) => list.filter((tile) => !taken.has(tile) && (stage.tiles[tile]!.x - from) * way > stage.tiles[tile]!.size * 0.7);
    const row = [...rows.entries()].find(([at]) => Math.abs(at - line) < 1);
    if (!row || ahead(row[1]).length === 0) continue;
    const size = stage.tiles[row[1][0]!]!.size;
    const hits = ahead(row[1])
      .map((tile) => ({ tile, roll: random() }))
      .sort((a, b) => a.roll - b.roll)
      .slice(0, ON_ARROW)
      .sort((a, b) => (stage.tiles[a.tile]!.x - stage.tiles[b.tile]!.x) * way);
    const edge = way === 1 ? Math.min(stage.view.width + cat, right + width * 0.5) : Math.max(-cat, left - width * 0.5);
    const ms = clamp(Math.abs(edge - from) * 1.5, 520, 1000);
    const length = Math.max(cat * 0.62, size * (0.9 + hits.length * 0.42));
    const arrow: CupidArrow = { cupid, at, ms, way, y: row[0], from, to: edge, length, tiles: [] };
    for (const [index, { tile }] of hits.entries()) {
      const spot = stage.tiles[tile]!;
      // The ones it met first are farther back on its shaft.
      const behind = size * (0.5 + (hits.length - 1 - index) * 0.4);
      const share = clamp((spot.x + way * behind - from) / (edge - from), 0, 1);
      taken.add(tile);
      arrow.tiles.push({ tile, at: at + ms * share, dx: edge - way * behind - spot.x, dy: 0 });
    }
    plan.arrows.push(arrow);
  }
  // An arrow that found nothing to hit was not shot.
  for (const [index, cupid] of plan.cupids.entries()) cupid.shots = plan.arrows.filter((arrow) => arrow.cupid === index).map(({ at }) => at);
  plan.sounds = plan.arrows
    .flatMap(({ at, tiles }): SoundCue[] => [{ at, sound: 'twang' }, { at: tiles[0]!.at, sound: 'tok' }])
    .sort((a, b) => a.at - b.at);
  return plan;
}

/** A heart, 40 x 36. */
export const heartSvg = (fill: string, line = '#7a1030'): string =>
  '<svg viewBox="0 0 40 36" aria-hidden="true" focusable="false">' +
  `<path d="M20 34 C6 24 2 17 2 11 C2 5 6 2 11 2 C15 2 18 4 20 8 C22 4 25 2 29 2 C34 2 38 5 38 11 C38 17 34 24 20 34 Z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
  '<path d="M8 12 C8 9 9.6 7.4 12 7.2" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/></svg>';

/** An arrow to our right: a heart for its tip and feathers behind. Its tip is on the right edge, half way up. */
function arrowSvg(length: number, thick: number): string {
  const w = length.toFixed(1);
  const mid = thick / 2;
  const tip = thick * 0.95;
  const feather = (x: number) => `M${x.toFixed(1)} ${mid} l${(-thick * 0.32).toFixed(1)} ${(-thick * 0.34).toFixed(1)} M${x.toFixed(1)} ${mid} l${(-thick * 0.32).toFixed(1)} ${(thick * 0.34).toFixed(1)}`;
  const feathers = [0.34, 0.5, 0.66].map((share) => feather(thick * share)).join(' ');
  const shaft = `M${(thick * 0.1).toFixed(1)} ${mid} H${(length - tip * 0.6).toFixed(1)}`;
  return (
    `<svg width="${w}" height="${thick.toFixed(1)}" aria-hidden="true" focusable="false">` +
    `<path d="${shaft} ${feathers}" fill="none" stroke="#6b3a16" stroke-width="${(thick * 0.17).toFixed(1)}" stroke-linecap="round"/>` +
    `<path d="${shaft}" fill="none" stroke="#e0ab62" stroke-width="${(thick * 0.08).toFixed(1)}" stroke-linecap="round"/>` +
    `<path d="${feathers}" fill="none" stroke="#ffd3de" stroke-width="${(thick * 0.08).toFixed(1)}" stroke-linecap="round"/>` +
    // A heart on its side: its point leads.
    `<g transform="translate(${w} ${mid}) rotate(-90) scale(${(tip / 36).toFixed(3)}) translate(-20 -34)">` +
    '<path d="M20 34 C6 24 2 17 2 11 C2 5 6 2 11 2 C15 2 18 4 20 8 C22 4 25 2 29 2 C34 2 38 5 38 11 C38 17 34 24 20 34 Z" fill="#e5325f" stroke="#7a1030" stroke-width="3" stroke-linejoin="round"/></g></svg>'
  );
}

/** A small feathered wing with its root at (40, 26) of the cat's 100 x 60. */
const wing = (fill: string) =>
  '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">' +
  `<path d="M42 27 C40 10 28 -6 8 -14 C9 -8 11 -4 14 -1 C9 -2 6 -2 3 -1 C6 5 10 9 15 11 C11 12 9 13 7 15 C16 24 30 29 42 27 Z" fill="${fill}" stroke="#8a7f94" stroke-width="1.6" stroke-linejoin="round"/>` +
  '<path d="M14 -1 C22 4 28 10 32 17 M15 11 C21 13 26 16 30 20" fill="none" stroke="#b9b0c4" stroke-width="1.3" stroke-linecap="round"/></svg>';

/**
 * The bow in the cat's paws, its string at rest, and an arrow on the string (`cupid-nock`: it is gone for a moment after
 * each shot). The far front paw is on the grip, in the middle of the bow; the near one is on the string, at the arrow's end.
 */
const BOW_SVG =
  '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false"><g transform="translate(-4 -1)">' +
  '<path d="M87 22 L87 54" stroke="#fff6e6" stroke-width="1.2"/>' +
  '<g class="cupid-nock"><path d="M84 38 H104 M86 38 l-2.6 -2.4 M86 38 l-2.6 2.4 M89 38 l-2.6 -2.4 M89 38 l-2.6 2.4" fill="none" stroke="#6b3a16" stroke-width="1.9" stroke-linecap="round"/>' +
  '<path d="M86 38 H103" fill="none" stroke="#e0ab62" stroke-width="0.9" stroke-linecap="round"/>' +
  '<path d="M109 38 C105.4 35 103.4 33.6 102 33.6 C100.4 33.6 99.4 34.8 99.4 36 C99.4 36.9 99.9 37.6 100.8 38 C99.9 38.4 99.4 39.1 99.4 40 C99.4 41.2 100.4 42.4 102 42.4 C103.4 42.4 105.4 41 109 38 Z" fill="#e5325f" stroke="#7a1030" stroke-width="1.2" stroke-linejoin="round"/></g>' +
  '<path d="M85 20 C89 22 88 27 92 31 C96 35 96 41 92 45 C88 49 89 54 85 56" fill="none" stroke="#7a1030" stroke-width="4.4" stroke-linecap="round"/>' +
  '<path d="M85 20 C89 22 88 27 92 31 C96 35 96 41 92 45 C88 49 89 54 85 56" fill="none" stroke="#f3a6ba" stroke-width="2.2" stroke-linecap="round"/></g></svg>';

function cupidElement(cupid: Cupid): HTMLElement {
  const box = fixedBox('cupid', 0, 0, cupid.width, cupid.width * CAT_ASPECT);
  const part = (className: string, html: string) => {
    const element = document.createElement('div');
    element.className = className;
    element.innerHTML = html;
    return element;
  };
  const facing = part('cupid-way', '');
  const body = part('cupid-body', '');
  const cat = part('cupid-part', catSideSvg(cupid.paint));
  // The bow is behind the cat, so that the paws lie over it.
  body.append(part('cupid-part cupid-wing is-far', wing('#e9e2f1')), part('cupid-part cupid-bow', BOW_SVG), cat, part('cupid-part cupid-wing', wing('#ffffff')));
  facing.append(body);
  box.append(facing);
  // Its hind legs trail, and its front paws hold the bow: the far one its grip, the near one the string and the arrow.
  for (const [index, turn] of [38, -80, 30, -84].entries()) {
    const leg = cat.querySelectorAll<SVGElement>('.pet-leg')[index];
    if (leg) leg.style.rotate = `${turn}deg`;
  }
  for (const each of body.querySelectorAll('.cupid-wing')) {
    animate(each, [{ rotate: '14deg' }, { rotate: '-26deg' }, { rotate: '14deg' }], 0, 330, 'ease-in-out', Math.ceil(CUPID_MS / 330));
  }
  animate(body, [{ translate: '0 -2%' }, { translate: '0 2%' }, { translate: '0 -2%' }], 0, 990, 'ease-in-out', Math.ceil(CUPID_MS / 990));
  return box;
}

export function playCupid(layer: HTMLElement, plan: CupidPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const { cupid, at, ms, way, y, from, to, length, tiles } of plan.arrows) {
    const end = at + ms;
    for (const [place, { tile: index, at: hit, dx, dy }] of tiles.entries()) {
      const tile = stage.tiles[index];
      const cell = cells[index];
      if (!tile || !cell) continue;
      taken.add(cell);
      const copy = tileCopy(cell, tile);
      layer.append(copy);
      const turn = way * (place % 2 === 0 ? 9 : -7);
      animate(copy, [{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }], hit, end - hit);
      animate(copy.firstElementChild ?? copy, [{ rotate: '0deg' }, { rotate: `${turn}deg`, offset: 0.2 }, { rotate: `${turn / 2}deg` }], hit, end - hit, 'ease-out');
      animate(copy, [{ opacity: 1 }, { opacity: 0 }], end - ms * 0.14, ms * 0.14);
      if (place === 0 || place === tiles.length - 1) burst(layer, 'cupid-heart', { x: tile.x, y: tile.y - tile.size * 0.3 }, tile.size * 0.9, hit, 620, [0.2, 1, 1.5]);
    }
    const thick = clamp(tiles[0] ? stage.tiles[tiles[0].tile]!.size * 0.62 : 20, 16, 34);
    const arrow = fixedBox('cupid-arrow', 0, 0, length, thick);
    arrow.innerHTML = arrowSvg(length, thick);
    layer.append(arrow);
    const spot = (tip: number, size: number) => `translate(${(tip - way * size * (length / 2)).toFixed(1)}px, ${y.toFixed(1)}px) scale(${(way * size).toFixed(3)}, ${size.toFixed(3)})`;
    // It leaves as the small arrow on the string, and grows as it goes: its feathers never start behind the bow.
    const small = plan.cupids[cupid]!.width * BOW.arrow;
    const grown = clamp((length - small) / Math.abs(to - from), 0.01, 0.9);
    animate(arrow, [{ transform: spot(from, small / length) }, { offset: grown, transform: spot(lerp(from, to, grown), 1) }, { transform: spot(to, 1) }], at, ms);
    animate(arrow, [{ opacity: 0 }, { opacity: 1 }], at, 1);
    animate(arrow, [{ opacity: 1 }, { opacity: 0 }], at + ms * 0.86, ms * 0.14, 'linear', 1, 'forwards');
  }
  for (const cupid of plan.cupids) {
    const box = cupidElement(cupid);
    layer.append(box);
    const first = cupid.path[0]!.at;
    const last = cupid.path.at(-1)!.at;
    const offset = (at: number) => clamp((at - first) / (last - first), 0, 1);
    animate(
      box,
      cupid.path.map(({ at, x, y }, index) => ({
        offset: offset(at),
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`,
        // It comes and goes with a swing, and darts from row to row.
        easing: index === 0 ? 'ease-out' : index === cupid.path.length - 2 ? 'ease-in' : 'ease-in-out',
      })),
      first,
      last - first,
    );
    animate(box, [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], first, last - first);
    const facing = box.querySelector('.cupid-way');
    if (facing) {
      const turns: Keyframe[] = [{ offset: 0, transform: `scaleX(${cupid.path[0]!.way})` }];
      for (const [index, { at, way }] of cupid.path.entries()) {
        const before = cupid.path[index - 1]?.way ?? way;
        if (before !== way) turns.push({ offset: offset(at - 60), transform: `scaleX(${before})` }, { offset: offset(at + 100), transform: `scaleX(${way})` });
      }
      turns.push({ offset: 1, transform: `scaleX(${cupid.path.at(-1)!.way})` });
      animate(facing, turns, first, last - first);
    }
    const bow = box.querySelector('.cupid-bow');
    for (const at of bow ? cupid.shots : []) {
      // Drawn back, and a jump forward as the arrow goes.
      animate(bow!, [{ translate: '0 0' }, { translate: '-4% 0', offset: 0.65 }, { translate: '5% 0', offset: 0.75 }, { translate: '0 0' }], at - DRAW_MS, DRAW_MS / 0.7, 'ease-out', 1, 'none');
      // The arrow on the string is the one that goes; the next is there soon after.
      const nock = bow!.querySelector('.cupid-nock');
      if (nock) animate(nock, [{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }], at, 460, 'linear', 1, 'none');
    }
  }
  return taken;
}
