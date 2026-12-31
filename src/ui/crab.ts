/**
 * The crab feast for the new-puzzle shuffle.
 *
 * The grumpy crab or the pearl crab, from the sea scenes, scuttles onto the board and walks a
 * zig-zag path to the middle of it. At each stop it eats the clue number (the number shrinks
 * into its mouth), tosses the empty tile away, and moves on. Then a wave rises over the board
 * and ends the scene; the app swaps in the new board as the water covers everything. The
 * water closes over the crab, or now and then the crab sees it coming and runs off the top.
 * A crab on its own is followed by a catfish, which swims across once the water is in.
 *
 * Variants: the grumpy crab, the pearl crab, both, who come in from opposite sides and share
 * the board, or one of them very hungry, who hurries (four or five tiles: owner, 2026-12-22).
 *
 * The planner is pure (the visible tiles and a random source in, timings out) so it can
 * be tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { tankFishElement, type TankFish } from './fish-tank';
import { SEA_FOLK, frighten, gait, seaFolkElement, type SeaFolk } from './reef';
import { scaleOf, animate, fixedBox, tileCopy, type SceneStage } from './scenes';
import { clamp, type Box } from './sweep';
import type { ShuffleVariant } from './variants';

export type CrabVariant = ShuffleVariant<'crab'>;
export type CrabFolk = Exclude<SeaFolk, 'snail'>;

export const CRAB_ENTER = 1000;
/** Time between two stops of the walk. */
export const CRAB_STEP = 800;
/** The shares of a step after which the crab bites, and after which it scuttles on. */
const BITE_SHARE = 0.25;
const GO_SHARE = 0.55;
export const WAVE_MS = 2200;
/** A hungry crab takes less time between bites. */
export const CRAB_HURRY = 600;
/** How often a crab runs from the wave, how early it goes, and how long it takes. */
export const ESCAPE_CHANCE = 0.4;
const ESCAPE_LEAD = 320;
/** It sees the water this long before the wave breaks: a start, and a frightened face until it is gone (owner, 2026-12-31). */
const NOTICE_LEAD = 560;
const ESCAPE_MS = 900;
/** The walk ends about here, as a share of the board from the side the crab came in on. */
const WALK_REACH = 0.6;
/** The catfish sets off when the water is nearly up, and takes this long to cross. */
const CATFISH_AFTER = 1300;
const CATFISH_MS = 2900;

export interface CrabStop {
  /** Index into the stage tiles. */
  tile: number;
  x: number;
  y: number;
  /** When the crab gets there, and when it bites the number, in ms. */
  at: number;
  bite: number;
  /** When the empty tile is tossed away. */
  leave: number;
  /** When the crab moves on to the next tile. */
  go: number;
}

export interface CrabWalk {
  side: 'left' | 'right';
  stops: CrabStop[];
  folk: CrabFolk;
  /** When it runs up and away from the wave, if it does. */
  escapeAt: number | null;
}

export interface CrabScenePlan {
  variant: CrabVariant;
  duration: number;
  /** The side the first crab comes in from. */
  side: 'left' | 'right';
  /** Width of a crab in pixels. */
  size: number;
  crabs: CrabWalk[];
  /** Every crab's stops together. */
  stops: CrabStop[];
  /** When the wave starts to rise, and how long it takes to cover the board. */
  waveFrom: number;
  waveMs: number;
  /** Swims across the water, placed inside the wave's box. */
  catfish: TankFish | null;
  sounds: SoundCue[];
}

/** Pick the tiles the crab visits: a zig-zag from one side of the board to the other. */
export function planCrabScene(
  stage: SceneStage,
  random: () => number = Math.random,
  variant: CrabVariant = 'grumpy',
): CrabScenePlan {
  const side: 'left' | 'right' = random() < 0.5 ? 'left' : 'right';
  const { tiles, table } = stage;
  const box = waveBox(stage);
  const pair = variant === 'pair';
  const scale = scaleOf(stage);
  const short = Math.min(table.right - table.left, table.bottom - table.top);
  const full = Math.min(short * 0.45, clamp(short * 0.3 * scale, 78 * scale, 150 * scale));
  const size = pair ? full * 0.82 : full;
  const middle = (table.top + table.bottom) / 2;
  const spots = tiles.map((tile, index) => ({ tile, index }));
  const folk: CrabFolk = variant === 'grumpy' || variant === 'pearl' ? variant : random() < 0.5 ? 'grumpy' : 'pearl';
  // Two crabs share the board, one above the middle and one below, walking opposite ways.
  const inside = (from: 'left' | 'right', who: CrabFolk) => withinWave(spots, box, from, who, size);
  const walks: Omit<CrabWalk, 'escapeAt'>[] = pair
    ? [
        { side, folk, stops: walk(inside(side, folk).filter(({ tile }) => tile.y <= middle), side, 5, CRAB_STEP) },
        {
          side: side === 'left' ? 'right' : 'left',
          folk: folk === 'grumpy' ? 'pearl' : 'grumpy',
          stops: walk(
            inside(side === 'left' ? 'right' : 'left', folk === 'grumpy' ? 'pearl' : 'grumpy').filter(({ tile }) => tile.y > middle),
            side === 'left' ? 'right' : 'left',
            5,
            CRAB_STEP,
          ).map((stop) => ({
            ...stop,
            at: stop.at + CRAB_STEP / 2,
            bite: stop.bite + CRAB_STEP / 2,
            leave: stop.leave + CRAB_STEP / 2,
            go: stop.go + CRAB_STEP / 2,
          })),
        },
      ]
    : variant === 'hungry'
      ? [{ side, folk, stops: walk(inside(side, folk), side, random() < 0.5 ? 4 : 5, CRAB_HURRY) }]
      : [{ side, folk, stops: walk(inside(side, folk), side, 4 + Math.min(2, Math.floor(random() * 3)), CRAB_STEP) }];
  const stops = walks.flatMap((crab) => crab.stops).sort((a, b) => a.at - b.at);

  const lastBite = stops[stops.length - 1]?.bite ?? CRAB_ENTER * 2;
  const waveFrom = Math.max(3600, lastBite + 800);
  const crabs = walks.map((crab): CrabWalk => ({
    ...crab,
    escapeAt: random() < ESCAPE_CHANCE ? waveFrom - ESCAPE_LEAD : null,
  }));
  const alone = variant === 'grumpy' || variant === 'pearl';
  const catfish = alone ? planCatfish(box, waveFrom + CATFISH_AFTER, random, scale) : null;
  const duration = catfish ? catfish.delay + catfish.duration + 100 : waveFrom + WAVE_MS + 500;

  const sounds: SoundCue[] = [];
  const walkEnd = stops[stops.length - 1]?.at ?? CRAB_ENTER;
  for (let step = 0; step < 4; step += 1) {
    sounds.push({
      at: Math.round(100 + ((walkEnd - 100) * step) / 3),
      sound: 'scuttle',
    });
  }
  for (const stop of stops) sounds.push({ at: stop.bite, sound: 'chomp' });
  sounds.push({ at: waveFrom + 80, sound: 'splash' });
  if (crabs.some((crab) => crab.escapeAt !== null)) sounds.push({ at: waveFrom - ESCAPE_LEAD, sound: 'scuttle' });
  if (catfish) for (const after of [300, 1300, 2200]) sounds.push({ at: catfish.delay + after, sound: 'bubble' });
  sounds.sort((a, b) => a.at - b.at);

  return { variant, duration, side, size, crabs, stops, waveFrom, waveMs: WAVE_MS, catfish, sounds };
}

/** The water covers the board and a little round it. */
function waveBox(stage: SceneStage): Box {
  const box = stage.board ?? stage.table;
  const left = Math.max(0, box.left - 10);
  const top = Math.max(0, box.top - 10);
  return { left, top, right: box.right + 10, bottom: box.bottom + 10 };
}

type Spot = { tile: SceneStage['tiles'][number]; index: number };

/** How far above its tile the middle of a crab stands, as a share of its height. */
const STAND = 0.3;

/**
 * The tiles a crab may visit: none so far over, or so near the top or bottom, that a leg would
 * stick out of the water when the wave closes over it. A board too small for that gets them all.
 */
function withinWave(spots: readonly Spot[], box: Box, from: 'left' | 'right', folk: CrabFolk, size: number): readonly Spot[] {
  const width = size * SEA_FOLK[folk].width;
  const height = width * SEA_FOLK[folk].aspect;
  const reach = Math.min((box.right - box.left) * WALK_REACH, box.right - box.left - width * 0.56);
  const kept = spots.filter(
    ({ tile }) =>
      (from === 'left' ? tile.x - box.left : box.right - tile.x) <= reach &&
      tile.y - height * (STAND + 0.5) >= box.top &&
      tile.y + height * (0.5 - STAND) <= box.bottom,
  );
  return kept.length >= 6 ? kept : spots;
}

function planCatfish(box: Box, delay: number, random: () => number, scale: number): TankFish {
  const width = box.right - box.left;
  const size = Math.min(clamp(width * 0.36, 100, 190) * scale, Math.max(width * 0.6, 100));
  const fromLeft = random() < 0.5;
  return {
    x: fromLeft ? -size : width,
    y: (box.bottom - box.top) * (0.35 + random() * 0.3),
    travel: (fromLeft ? 1 : -1) * (width + size),
    size,
    delay,
    duration: CATFISH_MS,
    color: Math.floor(random() * 5),
    shape: 'catfish',
  };
}

/** One crab's zig-zag over its tiles, from the side it comes in on to the other. */
function walk(
  spots: readonly Spot[],
  side: 'left' | 'right',
  count: number,
  stepMs: number,
): CrabStop[] {
  const order = [...spots].sort((a, b) => a.tile.x - b.tile.x || a.tile.y - b.tile.y);
  if (side === 'right') order.reverse();
  const stops: CrabStop[] = [];

  for (let step = 0; step < count && order.length > 0; step += 1) {
    const from = Math.floor((step * order.length) / count);
    const to = Math.max(from + 1, Math.floor(((step + 1) * order.length) / count));
    // Alternate high and low in each column band, so the crab zig-zags over the board.
    const band = order.slice(from, to).sort((a, b) => a.tile.y - b.tile.y);
    const share = step % 2 === 0 ? 0.25 : 0.72;
    const pick = band[clamp(Math.round((band.length - 1) * share), 0, band.length - 1)];
    if (!pick) continue;
    const at = CRAB_ENTER + stops.length * stepMs;
    stops.push({
      tile: pick.index,
      x: pick.tile.x,
      y: pick.tile.y,
      at,
      bite: at + stepMs * BITE_SHARE,
      leave: at + stepMs * BITE_SHARE + 80,
      go: at + stepMs * GO_SHARE,
    });
  }

  return stops;
}

/** Play the crab scene. Returns the cells it cleared, which the caller hides. */
export function playCrabScene(
  layer: HTMLElement,
  plan: CrabScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const walker of plan.crabs) playCrab(layer, plan, walker, stage, cells, taken);
  playWave(layer, plan, stage);
  return taken;
}

/** One crab's walk: it bites the numbers and throws the empty tiles away. */
function playCrab(
  layer: HTMLElement,
  { size, waveFrom, duration }: CrabScenePlan,
  walker: CrabWalk,
  stage: SceneStage,
  cells: readonly HTMLElement[],
  taken: Set<HTMLElement>,
): void {
  const { side, stops } = walker;
  const width = size * SEA_FOLK[walker.folk].width;
  const facing = side === 'left' ? 1 : -1;
  const { element: crab, body, height } = seaFolkElement({ folk: walker.folk, width, facing, hat: false });
  crab.classList.add('crab');
  layer.append(crab);

  // It stands just above the tile, so the front claw reaches the number.
  const place = (x: number, y: number) => `translate(${x.toFixed(1)}px, ${(y - height * STAND).toFixed(1)}px)`;
  const first = stops[0];
  const last = stops[stops.length - 1];
  const walked = Math.max(900, (last?.at ?? 900) + 400);
  const { escapeAt } = walker;
  const end = escapeAt === null ? walked : escapeAt + ESCAPE_MS;
  const frames: Keyframe[] = [];
  const offscreen = side === 'left' ? -size : stage.view.width + size;
  frames.push({ transform: place(offscreen, first?.y ?? stage.table.top + 120), opacity: 0 });
  for (const [index, stop] of stops.entries()) {
    const transform = place(stop.x, stop.y);
    frames.push({ transform, opacity: 1, offset: clamp(stop.at / end, 0, 1) });
    // It stands still for the bite, then scuttles on.
    if (index === stops.length - 1) continue;
    frames.push({ transform, opacity: 1, offset: clamp(stop.go / end, 0, 1), easing: 'cubic-bezier(0.4, 0, 0.5, 1)' });
  }
  const rest = place(last?.x ?? offscreen, last?.y ?? 0);
  if (escapeAt === null) {
    frames.push({ transform: rest, opacity: 1, offset: 1 });
  } else {
    // Up and away from the water, off the top of the screen.
    frames.push({ transform: rest, opacity: 1, offset: clamp(escapeAt / end, 0, 1), easing: 'cubic-bezier(0.4, 0.2, 0.8, 0.9)' });
    frames.push({ transform: place(last?.x ?? offscreen, -height), opacity: 1, offset: 1 });
  }
  animate(crab, frames, 0, end, 'linear');
  gait(body, walker.folk, end);
  const notices = waveFrom - NOTICE_LEAD;
  frighten(crab, walker.folk, notices, duration);
  animate(body, [{ translate: '0 0' }, { translate: '0 -16%', offset: 0.4 }, { translate: '0 0' }], notices, 240, 'ease-out');
  // The one that stays is too frightened to run, and shakes till the water has it.
  if (escapeAt === null) animate(body, [{ translate: '0 0' }, { translate: '-2.5% 0' }, { translate: '2.5% 0' }, { translate: '0 0' }], notices + 260, 130, 'linear', 11);

  for (const stop of stops) {
    const tile = stage.tiles[stop.tile];
    const cell = cells[stop.tile];
    if (!tile || !cell) continue;

    // The crab leans in and bites. (The gait has the transform, so this uses scale.)
    animate(body, [{ scale: 1 }, { scale: 1.12, offset: 0.35 }, { scale: 1 }], stop.bite - 160, 520, 'ease-out');

    // The number lifts off the tile and shrinks into the crab's mouth.
    const text = cell.querySelector('.cell-clue')?.textContent?.trim() ?? '';
    if (text) {
      const crumb = fixedBox('crab-crumb', stop.x, stop.y, size * 0.3, size * 0.3);
      crumb.textContent = text;
      layer.append(crumb);
      const mouthX = stop.x + size * (walker.folk === 'grumpy' ? 0.08 : 0.06) * facing;
      const mouthY = stop.y - height * 0.36;
      animate(
        crumb,
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          {
            transform: `translate(${(mouthX - stop.x).toFixed(1)}px, ${(mouthY - stop.y).toFixed(1)}px) scale(0.2)`,
            opacity: 0,
          },
        ],
        stop.bite,
        stop.go - stop.bite,
        'cubic-bezier(0.4, 0, 0.8, 0.4)',
        1,
        'forwards',
      );
    }

    // The empty tile is thrown away from the side the crab came from.
    taken.add(cell);
    const copy = tileCopy(cell, tile);
    copy.classList.add('crab-discard');
    layer.append(copy);
    const clue = copy.querySelector('.cell-clue');
    if (clue) animate(clue, [{ opacity: 1 }, { opacity: 0 }], stop.bite, 40);
    const behind = side === 'left' ? 1 : -1;
    const dx = behind * (stage.view.width * 0.5 + tile.size * 2);
    const dy = -tile.size * (1.4 + ((stop.tile * 17) % 6) / 10);
    const spin = behind * (220 + ((stop.tile * 53) % 240));
    animate(
      copy,
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        {
          offset: 0.22,
          transform: `translate(${(behind * tile.size * 0.6).toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(spin * 0.3).toFixed(0)}deg)`,
          opacity: 1,
        },
        { transform: `translate(${dx.toFixed(1)}px, ${(dy * 0.4).toFixed(1)}px) rotate(${spin}deg)`, opacity: 0 },
      ],
      stop.leave,
      700,
      'cubic-bezier(0.3, 0, 0.7, 1)',
    );
  }

}

function playWave(layer: HTMLElement, plan: CrabScenePlan, stage: SceneStage): void {
  // The wave rises over the board and the crab, and holds until the new board arrives.
  const box = waveBox(stage);
  const wave = document.createElement('div');
  wave.className = 'crab-wave';
  wave.style.left = `${box.left.toFixed(1)}px`;
  wave.style.top = `${box.top.toFixed(1)}px`;
  wave.style.width = `${(box.right - box.left).toFixed(1)}px`;
  wave.style.height = `${(box.bottom - box.top).toFixed(1)}px`;
  wave.innerHTML = '<span class="crab-water"><span class="crab-crest"></span></span>';
  layer.append(wave);
  if (plan.catfish) wave.append(tankFishElement(plan.catfish));
  const water = wave.querySelector('.crab-water');
  if (water) {
    // The water waits out of sight below the board, foam and all, until the wave breaks.
    animate(water, [{ opacity: 0 }, { opacity: 1 }], plan.waveFrom - 80, 80);
    animate(water, [{ translate: '0 100%' }, { translate: '0 0' }], plan.waveFrom, plan.waveMs, 'cubic-bezier(0.3, 0.6, 0.2, 1)');
  }
  // Rounded lumps of foam along the leading edge, so the crest looks like a breaking wave.
  if (water) {
    for (let lump = 0; lump < 7; lump += 1) {
      const foam = document.createElement('span');
      foam.className = 'crab-foam';
      foam.style.left = `${((lump / 6) * 100 - 5).toFixed(1)}%`;
      foam.style.width = `${(14 + (lump % 3) * 5).toFixed(0)}%`;
      foam.style.setProperty('--foam-delay', `${lump * 140}ms`);
      water.append(foam);
    }
  }
  const crest = wave.querySelector('.crab-crest');
  if (crest) {
    animate(
      crest,
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }],
      plan.waveFrom + plan.waveMs * 0.55,
      620,
      'ease-in-out',
      3,
    );
  }

  // Spots of spray thrown up as the wave breaks.
  for (let drop = 0; drop < 9; drop += 1) {
    const at = plan.waveFrom + 240 + drop * 70;
    const x = box.left + (box.right - box.left) * (0.1 + ((drop * 37) % 80) / 100);
    const top = box.top + (box.bottom - box.top) * (0.55 + ((drop * 23) % 30) / 100);
    const dot = fixedBox('crab-spray', x, top, 7 + (drop % 3) * 3, 7 + (drop % 3) * 3);
    layer.append(dot);
    animate(
      dot,
      [
        { transform: 'translate(0, 0) scale(0.6)', opacity: 0 },
        { transform: `translate(${((drop % 2 === 0 ? 1 : -1) * (8 + drop)).toFixed(0)}px, -34px) scale(1)`, opacity: 0.9, offset: 0.4 },
        { transform: `translate(${((drop % 2 === 0 ? 1 : -1) * (14 + drop * 2)).toFixed(0)}px, 18px) scale(0.5)`, opacity: 0 },
      ],
      at,
      1000,
      'ease-out',
    );
  }
}
