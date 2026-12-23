/**
 * Winter's new-puzzle animation: a snowball fight. Cats behind snow walls pop up, throw, and duck again; the snowballs
 * fly over the board in an arc, burst on the tiles and knock them off.
 *
 * Variants: two forts at the bottom corners of the board, or a third at the top.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { claimNearest } from '../../ui/flight';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, knockTile, scaleOf, type SceneStage } from '../../ui/scenes';
import { flyShards } from '../../ui/shards';
import type { ShuffleVariant } from '../../ui/variants';
import { addSnow } from './christmas';

type Random = () => number;
export type SnowballVariant = ShuffleVariant<'snowballs'>;

export const SNOWBALLS_MS = 6300;
const FIRST_THROW = 750;
/** One throw after another, the forts taking turns. */
const THROW_EVERY: Record<SnowballVariant, number> = { 'two-forts': 300, 'three-forts': 280 };
const LAST_THROW = 5000;
/** How long a snowball is in the air: the far ones longer. */
const AIR_MS = [420, 760] as const;
/** The cat is up this long before it lets go, and stays up as long after. */
const UP_MS = 170;
/** The wall is this wide against its height. */
const WALL_ASPECT = 80 / 36;
/** How tall a cat is against the width of its wall. */
const CAT_TALL = 0.86;

export interface Fort {
  paint: number;
  /** The middle of the wall's foot, and the wall's width. */
  x: number;
  y: number;
  width: number;
  /** When its cat lets go of a snowball. */
  throws: number[];
}

export interface Snowball {
  fort: number;
  at: number;
  hit: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** How high the arc rises over the straight line. */
  arc: number;
  size: number;
  /** The tiles it knocks off. */
  tiles: number[];
}

export interface SnowballPlan {
  variant: SnowballVariant;
  duration: number;
  forts: Fort[];
  balls: Snowball[];
  sounds: SoundCue[];
}

export function planSnowballs(stage: SceneStage, random: Random = Math.random, variant: SnowballVariant = 'two-forts'): SnowballPlan {
  const box = stage.board ?? stage.table;
  const { table } = stage;
  const boardWidth = box.right - box.left;
  const scale = scaleOf(stage);
  const short = Math.min(boardWidth, box.bottom - box.top);
  const width = Math.min(short * 0.36, clamp(short * 0.3 * scale, 76 * scale, 150 * scale));
  const foot = Math.min(box.bottom, table.bottom);
  const paint = Math.floor(random() * CAT_FACES.length);
  const inX = (x: number) => clamp(x, table.left + width / 2, Math.max(table.left + width / 2, table.right - width / 2));
  const forts: Fort[] = [
    { x: inX(box.left + width * 0.5), y: foot },
    { x: inX(box.right - width * 0.5), y: foot },
    { x: inX((box.left + box.right) / 2), y: Math.max(box.top, table.top) + width * (CAT_TALL + 0.1) },
  ]
    .slice(0, variant === 'three-forts' ? 3 : 2)
    .map((spot, index) => ({ ...spot, width, paint: paint + index * 3 + 1, throws: [] }));

  const taken = new Set<number>();
  const balls: Snowball[] = [];
  const every = THROW_EVERY[variant];
  const far = Math.hypot(boardWidth, box.bottom - box.top);
  for (let turn = 0; FIRST_THROW + turn * every <= LAST_THROW; turn += 1) {
    const at = FIRST_THROW + turn * every;
    const index = turn % forts.length;
    const fort = forts[index]!;
    // Somewhere on the board, but not right at its own feet.
    let target = -1;
    for (let tries = 0; tries < 8 && target < 0; tries += 1) {
      const pick = Math.floor(random() * stage.tiles.length);
      const tile = stage.tiles[pick];
      if (tile && !taken.has(pick) && Math.hypot(tile.x - fort.x, tile.y - fort.y) > width) target = pick;
    }
    const tile = stage.tiles[target];
    if (!tile) continue;
    taken.add(target);
    const tiles = [target];
    // What it hits takes a neighbor or two along.
    for (let more = random() < 0.6 ? 2 : 1; more > 0; more -= 1) {
      const next = claimNearest(stage.tiles, taken, tile.x, tile.y, tile.size * 1.6);
      if (next >= 0) tiles.push(next);
    }
    const from = { x: fort.x + (tile.x < fort.x ? -1 : 1) * width * 0.16, y: fort.y - width * 0.62 };
    const distance = Math.hypot(tile.x - from.x, tile.y - from.y);
    const air = lerp(AIR_MS[0], AIR_MS[1], clamp(distance / far, 0, 1));
    fort.throws.push(at);
    balls.push({ fort: index, at, hit: at + air, from, to: { x: tile.x, y: tile.y }, arc: 30 + distance * 0.22, size: clamp(width * 0.19, 14, 30), tiles });
  }
  const sounds: SoundCue[] = balls
    .flatMap(({ at, hit }): SoundCue[] => [{ at, sound: 'swish' }, { at: hit, sound: 'snow' }])
    .sort((a, b) => a.at - b.at);
  return { variant, duration: SNOWBALLS_MS, forts, balls, sounds };
}

/** A wall of snow blocks with a rounded, snowed-on top: 80 x 36. */
const WALL_SVG =
  '<svg viewBox="0 0 80 36" aria-hidden="true" focusable="false"><g stroke="#7f9cc0" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' +
  '<path d="M2 35 V12 C2 5 9 3 14 6 C18 1 27 1 31 5 C36 0 46 1 49 5 C54 1 63 1 66 6 C72 3 78 6 78 12 V35 Z" fill="#f7fbff"/>' +
  '<path d="M2 21 H78 M22 21 V35 M46 21 V35 M66 21 V35 M12 12 V21 M34 10 V21 M57 11 V21" fill="none" stroke="#b9cde4"/></g></svg>';

export function playSnowballs(
  layer: HTMLElement,
  plan: SnowballPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  addSnow(layer, stage.view, plan.duration, clamp(Math.round(stage.view.width / 16), 22, 60));
  for (const ball of plan.balls) {
    for (const [place, index] of ball.tiles.entries()) {
      const tile = stage.tiles[index];
      const cell = cells[index];
      if (!tile || !cell) continue;
      taken.add(cell);
      knockTile(layer, cell, tile, place === 0 ? ball.from.x : ball.to.x, ball.hit + place * 40, stage.table.bottom, index);
    }
    const snow = fixedBox('snowball', 0, 0, ball.size, ball.size);
    layer.append(snow);
    const steps = 8;
    animate(
      snow,
      Array.from({ length: steps + 1 }, (_, step) => {
        const t = step / steps;
        const x = lerp(ball.from.x, ball.to.x, t);
        const y = lerp(ball.from.y, ball.to.y, t) - ball.arc * 4 * t * (1 - t);
        return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${step * 70}deg)`, opacity: 1 };
      }),
      ball.at,
      ball.hit - ball.at,
      'linear',
      1,
      'none',
    );
    flyShards(
      layer,
      'snow-bit',
      '--snow',
      '#ffffff',
      ball.to,
      Array.from({ length: 6 }, (_, bit) => ({
        dx: Math.cos((bit / 6) * Math.PI * 2 + 0.4) * ball.size * 2.4,
        rise: ball.size * (0.9 + (bit % 3) * 0.45),
        size: ball.size * (0.28 + (bit % 2) * 0.14),
        turn: 120,
        ms: 520,
      })),
      ball.size * 1.6,
      ball.hit,
    );
  }

  for (const fort of plan.forts) {
    const tall = fort.width * CAT_TALL;
    const wide = tall * (50 / 64);
    const wallHeight = fort.width / WALL_ASPECT;
    // The cat is in a box that ends at the foot of the wall, so nothing of it shows below when it ducks.
    const nest = fixedBox('snow-nest', fort.x, fort.y - tall * 0.7, wide * 2.4, tall * 1.4);
    const cat = document.createElement('div');
    cat.className = 'snow-cat';
    cat.style.width = `${wide.toFixed(1)}px`;
    cat.style.height = `${tall.toFixed(1)}px`;
    nest.append(cat);
    cat.innerHTML = catSitSvg(fort.paint, 'happy');
    const wall = fixedBox('snow-wall', fort.x, fort.y - wallHeight / 2, fort.width, wallHeight);
    wall.innerHTML = WALL_SVG;
    layer.append(nest, wall);
    const at = (time: number) => clamp(time / plan.duration, 0, 1);
    const gone = plan.duration - 450;
    animate(
      wall,
      [
        { offset: 0, opacity: 0, transform: 'scaleY(0.1)', easing: 'ease-out' },
        { offset: at(400), opacity: 1, transform: 'none' },
        { offset: at(gone), opacity: 1, transform: 'none', easing: 'ease-in' },
        { offset: 1, opacity: 0, transform: 'scaleY(0.1)' },
      ],
      0,
      plan.duration,
    );
    // Ducked, only its ears show over the wall; it comes up to throw.
    const down = `translateY(${(tall * 0.36).toFixed(1)}px)`;
    const up = 'translateY(0)';
    const frames: Keyframe[] = [
      { offset: 0, opacity: 0, transform: `translateY(${(tall * 0.6).toFixed(1)}px)` },
      { offset: at(420), opacity: 1, transform: down },
    ];
    for (const when of fort.throws) {
      frames.push(
        { offset: at(when - UP_MS - 60), opacity: 1, transform: down, easing: 'ease-out' },
        { offset: at(when - 40), opacity: 1, transform: up },
        { offset: at(when + UP_MS), opacity: 1, transform: up, easing: 'ease-in' },
        { offset: at(when + UP_MS + 90), opacity: 1, transform: down },
      );
    }
    frames.push({ offset: at(gone), opacity: 1, transform: down }, { offset: 1, opacity: 0, transform: `translateY(${(tall * 0.6).toFixed(1)}px)` });
    animate(cat, frames, 0, plan.duration);
    const paw = cat.querySelector('.pet-paw');
    if (paw && fort.throws.length > 0) {
      const swing: Keyframe[] = [{ offset: 0, rotate: '0deg' }];
      for (const when of fort.throws) {
        swing.push({ offset: at(when - 150), rotate: '0deg' }, { offset: at(when - 40), rotate: '-165deg' }, { offset: at(when + 50), rotate: '-60deg' }, { offset: at(when + 160), rotate: '0deg' });
      }
      swing.push({ offset: 1, rotate: '0deg' });
      animate(paw, swing, 0, plan.duration);
    }
  }
  return taken;
}
