/**
 * The new-puzzle animation of St. Patrick's Day: a cat in a green hat tips a pot of gold over the board, and the coins
 * bounce down it and knock the tiles off.
 *
 * Variants: one pot in a top corner, or one in each.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { claimNearest } from '../../ui/flight';
import { MOWZER, CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, knockTile, scaleOf, type SceneStage } from '../../ui/scenes';
import { dressedCat } from '../../ui/season-kit';
import type { ShuffleVariant } from '../../ui/variants';
import { GREEN_HAT } from './hats';

type Random = () => number;
export type GoldVariant = ShuffleVariant<'gold'>;

export const GOLD_MS = 6500;
export const MOST_TILES = 66;
/** The pot has tipped by now, and is set up again after the last coin. */
export const TIPPED_AT = 1000;
const LAST_COIN = 4000;
/** A coin's bounce takes this long; a longer way takes longer. */
const BOUNCE_MS = [250, 430] as const;
const KNOCK_MS = 880;
/** The pot, 60 x 56. */
const POT_ASPECT = 56 / 60;

export interface GoldPot {
  /** Its middle, and its width. */
  x: number;
  y: number;
  width: number;
  /** 1 tips to our right. */
  way: 1 | -1;
  paint: number;
  cat: { x: number; y: number; height: number };
}

export interface GoldCoin {
  size: number;
  /** Where it is at each bounce. The first is the mouth of the pot, the last is under the board. */
  hops: { x: number; y: number; at: number }[];
}

export interface GoldPlan {
  variant: GoldVariant;
  duration: number;
  pots: GoldPot[];
  coins: GoldCoin[];
  hits: { tile: number; at: number; fromX: number }[];
  sounds: SoundCue[];
}

export function planGold(stage: SceneStage, random: Random = Math.random, variant: GoldVariant = 'one-pot'): GoldPlan {
  const { table } = stage;
  const box = stage.board ?? table;
  const left = Math.max(box.left, table.left);
  const right = Math.min(box.right, table.right);
  const top = Math.max(box.top, table.top);
  const bottom = Math.min(box.bottom, table.bottom);
  const across = right - left;
  const scale = scaleOf(stage);
  const width = Math.min(across * 0.34, clamp(Math.min(across, bottom - top) * 0.24 * scale, 70, 150));
  const paint = variant === 'two-pots' ? Math.floor(random() * CAT_FACES.length) : MOWZER;
  const lead: 1 | -1 = random() < 0.5 ? 1 : -1;
  const ways: (1 | -1)[] = variant === 'two-pots' ? [1, -1] : [lead];
  const pots = ways.map((way, index): GoldPot => {
    const height = width * 1.05;
    // The cat stands in the corner, behind the pot. Both are on the board, so nothing is cut off by the edge of a phone.
    const edge = way === 1 ? left : right;
    const cat = { x: edge + way * height * 0.36, y: top + height * 0.68, height };
    return { x: cat.x + way * width * 0.5, y: top + height * 1.18 - (width * POT_ASPECT) / 2, width, way, paint: paint + index * 3, cat };
  });

  const taken = new Set<number>();
  const coins: GoldCoin[] = [];
  const hits: GoldPlan['hits'] = [];
  const total = variant === 'two-pots' ? 22 : 18;
  for (let index = 0; index < total; index += 1) {
    const pot = pots[index % pots.length]!;
    const at = lerp(TIPPED_AT, LAST_COIN, index / (total - 1));
    const size = clamp(width * 0.2, 14, 30) * lerp(0.85, 1.15, random());
    const mouth = { x: pot.x + pot.way * width * 0.62, y: pot.y + width * 0.12, at };
    const hops: GoldCoin['hops'] = [mouth];
    let { x, y } = mouth;
    let time = at;
    let way: number = pot.way;
    // Some go steeply down and some far across, so that they get everywhere.
    const reach = across * lerp(0.05, 0.34, ((index * 7) % total) / total);
    for (let bounce = 0; bounce < 5 && hits.length < MOST_TILES; bounce += 1) {
      const drop = (bottom - top) * lerp(0.1, 0.28, random());
      if (y + drop > bottom) break;
      if (x + way * reach > right || x + way * reach < left) way = -way;
      const near = stage.tiles[0]?.size ?? 0;
      const tile = claimNearest(stage.tiles, taken, x + way * reach, y + drop, near * 2.4);
      if (tile < 0) break;
      const spot = stage.tiles[tile]!;
      const far = Math.hypot(spot.x - x, spot.y - y);
      const land = time + lerp(BOUNCE_MS[0], BOUNCE_MS[1], clamp(far / (across * 0.6), 0, 1));
      if (land > GOLD_MS - KNOCK_MS) {
        taken.delete(tile);
        break;
      }
      hits.push({ tile, at: land, fromX: x });
      // The one beside it goes too, now and then.
      if (random() < 0.45 && hits.length < MOST_TILES) {
        const beside = claimNearest(stage.tiles, taken, spot.x + way * spot.size, spot.y, spot.size * 1.2);
        if (beside >= 0) hits.push({ tile: beside, at: land + 50, fromX: spot.x });
      }
      x = spot.x;
      y = spot.y;
      time = land;
      hops.push({ x, y: y - spot.size * 0.3, at: time });
    }
    hops.push({ x: x + way * across * 0.12, y: table.bottom + size, at: Math.min(GOLD_MS, time + lerp(280, 520, clamp((bottom - y) / (bottom - top), 0, 1))) });
    coins.push({ size, hops });
  }
  hits.sort((a, b) => a.at - b.at || a.tile - b.tile);
  const sounds: SoundCue[] = [
    ...pots.map((): SoundCue => ({ at: TIPPED_AT - 250, sound: 'thud' })),
    ...coins.flatMap(({ hops }): SoundCue[] => [{ at: hops[0]!.at, sound: 'coin' }, ...(hops.length > 2 ? [{ at: hops[1]!.at, sound: 'coin' } as const] : [])]),
  ].sort((a, b) => a.at - b.at);
  return { variant, duration: GOLD_MS, pots, coins, hits, sounds };
}

/** A gold coin with a shamrock on it, 40 x 40. */
export const COIN_SVG =
  '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="17.5" fill="#f3c33d" stroke="#80560b" stroke-width="2.6"/><circle cx="20" cy="20" r="13" fill="none" stroke="#c48d1c" stroke-width="1.8"/>' +
  '<g fill="#b17c12"><circle cx="20" cy="15" r="3.8"/><circle cx="15.6" cy="21" r="3.8"/><circle cx="24.4" cy="21" r="3.8"/></g><path d="M20 19 C20 24 21 26 23 28" fill="none" stroke="#b17c12" stroke-width="2" stroke-linecap="round"/>' +
  '<path d="M8.5 14 C11 9 14 7.5 17 6.8" fill="none" stroke="#fff3bd" stroke-width="2.4" stroke-linecap="round"/></svg>';

/** The pot, 60 x 56, heaped with gold. `pot-gold` is the heap. */
export const POT_SVG =
  '<svg viewBox="0 0 60 56" aria-hidden="true" focusable="false"><g class="pot-gold" stroke="#80560b" stroke-width="1.4"><path d="M9 13 C14 2 24 -4 31 -4 C40 -4 48 3 51 13 Z" fill="#e2aa28"/>' +
  '<circle cx="19" cy="6" r="5.6" fill="#f3c33d"/><circle cx="31" cy="0" r="5.6" fill="#f8d565"/><circle cx="42" cy="6" r="5.6" fill="#f3c33d"/><circle cx="30" cy="9" r="5.6" fill="#f8d565"/><circle cx="12.5" cy="11" r="4.6" fill="#f8d565"/><circle cx="48" cy="11.5" r="4.4" fill="#f3c33d"/></g>' +
  '<g stroke="#0d1115" stroke-width="2" stroke-linejoin="round"><path d="M14 48 L11 55 M46 48 L49 55" stroke-width="5" stroke-linecap="round"/><path d="M9 17 C1 31 6 51 30 51 C54 51 59 31 51 17 Z" fill="#2f3840"/><path d="M5.5 11.5 H54.5 C56.5 11.5 56.5 18.5 54.5 18.5 H5.5 C3.5 18.5 3.5 11.5 5.5 11.5 Z" fill="#46525c"/></g>' +
  '<path d="M12 25 C10 33 13 41 19 45" fill="none" stroke="#7d8b96" stroke-width="2.6" stroke-linecap="round"/></svg>';

export function playGold(layer: HTMLElement, plan: GoldPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const { tile: index, at, fromX } of plan.hits) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    knockTile(layer, cell, tile, fromX, at, stage.table.bottom, index, 0.9, KNOCK_MS);
  }
  for (const { size, hops } of plan.coins) {
    const coin = fixedBox('gold-coin', 0, 0, size, size);
    coin.innerHTML = COIN_SVG;
    layer.append(coin);
    const start = hops[0]!.at;
    const span = hops.at(-1)!.at - start;
    const steps = 6;
    let roll = 0;
    const frames: Keyframe[] = [];
    for (let hop = 1; hop < hops.length; hop += 1) {
      const from = hops[hop - 1]!;
      const to = hops[hop]!;
      const rise = Math.min(size * 1.7, Math.abs(to.x - from.x) * 0.3 + size * 0.6);
      for (let step = hop === 1 ? 0 : 1; step <= steps; step += 1) {
        const t = step / steps;
        // Slow over the top of the bounce and fast at the end, as things fall.
        const y = lerp(from.y, to.y, t * t) - rise * 4 * t * (1 - t);
        frames.push({
          offset: clamp((lerp(from.at, to.at, t) - start) / span, 0, 1),
          transform: `translate(${lerp(from.x, to.x, t).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(roll + t * 200 * Math.sign(to.x - from.x || 1)).toFixed(0)}deg)`,
        });
      }
      roll += 200 * Math.sign(to.x - from.x || 1);
    }
    animate(coin, frames, start, span);
    animate(coin, [{ opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], start, span);
  }
  const at = (time: number) => time / plan.duration;
  for (const { x, y, width, way, paint, cat: place } of plan.pots) {
    const cat = fixedBox('gold-cat', place.x, place.y, (place.height * 50) / 64, place.height);
    cat.innerHTML = dressedCat(paint, GREEN_HAT);
    const pot = fixedBox('gold-pot', x, y, width, width * POT_ASPECT);
    pot.innerHTML = POT_SVG;
    layer.append(cat, pot);
    const away = `translateY(${(-place.height * 0.5).toFixed(1)}px) scale(0.6)`;
    const last = plan.duration;
    animate(cat, [{ offset: 0, opacity: 0, transform: away }, { offset: at(450), opacity: 1, transform: 'none' }, { offset: at(last - 500), opacity: 1, transform: 'none' }, { offset: 1, opacity: 0, transform: away }], 0, last, 'ease-out');
    animate(pot, [{ offset: 0, opacity: 0 }, { offset: at(450), opacity: 1 }, { offset: at(last - 500), opacity: 1 }, { offset: 1, opacity: 0 }], 0, last);
    // It leans on the pot, which goes over, pours, and is stood up empty.
    animate(cat, [{ offset: 0, rotate: '0deg' }, { offset: at(TIPPED_AT - 450), rotate: `${-way * 7}deg` }, { offset: at(TIPPED_AT - 150), rotate: `${way * 13}deg` }, { offset: at(4400), rotate: `${way * 9}deg` }, { offset: at(4800), rotate: '0deg' }, { offset: 1, rotate: '0deg' }], 0, last, 'ease-in-out');
    animate(pot, [{ offset: 0, rotate: '0deg' }, { offset: at(TIPPED_AT - 350), rotate: '0deg' }, { offset: at(TIPPED_AT - 40), rotate: `${way * 104}deg` }, { offset: at(TIPPED_AT + 130), rotate: `${way * 95}deg` }, { offset: at(4400), rotate: `${way * 98}deg` }, { offset: at(4800), rotate: '0deg' }, { offset: 1, rotate: '0deg' }], 0, last, 'ease-in-out');
    const heap = pot.querySelector('.pot-gold');
    if (heap) animate(heap, [{ transform: 'none' }, { transform: 'scaleY(0)' }], TIPPED_AT, LAST_COIN - TIPPED_AT);
  }
  return taken;
}
