/** Pieces that fly from something that bursts, and the curve of a sway: for the cats of every win (cat-visits.ts) and the ornaments. */
import { clamp } from '../math';
import { animate, fixedBox } from './scenes';
import type { Point } from './sheet-cat';

/** A piece of a broken ball: how far it flies to the side and up, how big it is, how it turns and how long it lasts. */
export interface Shard {
  dx: number;
  rise: number;
  size: number;
  turn: number;
  ms: number;
}

/** CSS ease-in-out, cubic-bezier(0.42, 0, 0.58, 1): the curve each sway of an ornament runs on. */
export function easeInOut(progress: number): number {
  const wanted = clamp(progress, 0, 1);
  let low = 0;
  let high = 1;
  for (let pass = 0; pass < 24; pass += 1) {
    const middle = (low + high) / 2;
    const x = 3 * (1 - middle) ** 2 * middle * 0.42 + 3 * (1 - middle) * middle ** 2 * 0.58 + middle ** 3;
    if (x < wanted) low = middle;
    else high = middle;
  }
  const along = (low + high) / 2;
  return 3 * along ** 2 - 2 * along ** 3;
}

/**
 * A burst of pieces from one place: they fly up and out, fall back to `ground` below it, and fade. Each is a box of
 * `className` coloured through the custom property `tint`. Returns them, for whoever wants to take them away.
 */
export function flyShards(
  layer: HTMLElement,
  className: string,
  tint: string,
  color: string,
  from: Point,
  shards: readonly Shard[],
  ground: number,
  at: number,
): HTMLElement[] {
  const place = (x: number, y: number, turn: number) =>
    `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(0)}deg)`;
  return shards.map((shard) => {
    const piece = fixedBox(className, from.x, from.y, shard.size, shard.size * 1.3);
    piece.style.setProperty(tint, color);
    layer.append(piece);
    const lie = ground - shard.size * 0.5;
    animate(
      piece,
      [
        { opacity: 0, transform: place(0, 0, 0), easing: 'ease-out' },
        { opacity: 1, transform: place(shard.dx * 0.1, -shard.rise * 0.2, shard.turn * 0.1), offset: 0.06, easing: 'ease-out' },
        { opacity: 1, transform: place(shard.dx * 0.6, -shard.rise, shard.turn * 0.55), offset: 0.42, easing: 'ease-in' },
        { opacity: 0.9, transform: place(shard.dx, lie, shard.turn), offset: 0.8 },
        { opacity: 0, transform: place(shard.dx, lie, shard.turn) },
      ],
      at,
      shard.ms,
    );
    return piece;
  });
}
