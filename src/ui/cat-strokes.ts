/**
 * The cat's paw marks tiles in strokes, a touch or a touch and a slide each (owner, 2026-12-27): for the lessons of the tutorial
 * and, since 2026-12-28, for a hint. The caller paints a tile when the paw is on it.
 */
import type { CatCoat } from './cat-arm';
import { planHintPaw, planPathPaw, playHintPaw } from './hint-paw';
import type { Box } from './sweep';
import { PAW_HOLDS, type After } from './tutorial-kit';

/** Between two strokes. */
const NEXT_STROKE_AFTER = 250;

export interface CatStrokes {
  /** One stroke each: the squares, in the order that the paw comes over them. */
  ways: readonly (readonly number[])[];
  boxOf(square: number): Box;
  /** Touch-hold, in place of a touch. */
  hold: boolean;
  board: Box;
  table: Box;
  scale: number;
  coat: CatCoat;
  side: 'left' | 'right';
  layer: HTMLElement;
  /** Without the paw: the tiles change at the same pace. */
  still: boolean;
  after: After;
  /** In ms from the start: the paw is down, and it is on its last tile. */
  onStroke?(way: readonly number[], down: number, last: number): void;
  onTile(square: number): void;
}

/** `ends`: when the last paw has gone, in ms from now. `stop` takes the paws away; the timers are the caller's. */
export function playStrokes({ ways, boxOf, hold, layer, still, after, onStroke, onTile, ...shared }: CatStrokes): { ends: number; stop: () => void } {
  const stops: (() => void)[] = [];
  let from = 0;
  for (const way of ways) {
    const cells = way.map(boxOf);
    const plan = cells.length > 1 ? planPathPaw({ ...shared, cells, hold: hold ? PAW_HOLDS : 0 }) : planHintPaw({ ...shared, cells, ...(hold ? { hold: PAW_HOLDS } : { every: 1200 }) });
    const times = way.map((_, place) => from + (plan?.taps.find(({ cell }) => cell === place)?.at ?? place * 160));
    const first = Math.min(...times);
    // All from the start of the cat, not one from another: they stay in order on a phone that falters.
    if (plan && !still) after(from, () => stops.push(playHintPaw(layer, plan)));
    onStroke?.(way, Math.max(from, first - (hold ? PAW_HOLDS * 0.65 : 60)), Math.max(...times));
    for (const [place, square] of way.entries()) after(times[place]!, () => onTile(square));
    from += (plan?.duration ?? 1400) + NEXT_STROKE_AFTER;
  }
  return {
    ends: from - NEXT_STROKE_AFTER,
    stop: () => {
      for (const stop of stops.splice(0)) stop();
    },
  };
}
