/**
 * The crab feast for the new-puzzle shuffle.
 *
 * A crab scuttles onto the board and walks a zig-zag path over it. At each stop it eats
 * the clue number (the number shrinks into its mouth), tosses the empty tile away, and
 * moves on. When it reaches the far side, a wave rises over the board and the crab and
 * ends the scene; the app swaps in the new board as the water covers everything.
 *
 * Variants: one crab, two crabs that come in from both sides and share the board, or one very
 * hungry crab that hurries and eats more.
 *
 * The planner is pure (the visible tiles and a random source in, timings out) so it can
 * be tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { animate, fixedBox, tileCopy, type SceneStage } from './scenes';
import { clamp } from './sweep';
import type { ShuffleVariant } from './variants';

export type CrabVariant = ShuffleVariant<'crab'>;

export const CRAB_ENTER = 1000;
/** Time between two stops of the walk. */
export const CRAB_STEP = 800;
/** Time from a stop to the bite. */
export const CRAB_BITE = 200;
export const WAVE_MS = 2200;
/** A hungry crab takes less time between bites. */
export const CRAB_HURRY = 460;

/** Shell colours: the top, its edge, the claws and the legs. The first is the original. */
const CRAB_SHELLS = [
  ['#e0693f', '#b8402a', '#ef8a5c', '#c4522f'],
  ['#4f8fb8', '#2c5f86', '#7db6d6', '#3a749c'],
  ['#9a6fb5', '#6b4488', '#bd97d3', '#7f55a0'],
  ['#d9a441', '#9c6d1f', '#eec676', '#b5832e'],
] as const;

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
}

export interface CrabWalk {
  side: 'left' | 'right';
  stops: CrabStop[];
  /** Index into the shell colours. */
  shell: number;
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
  sounds: SoundCue[];
}

/** Pick the tiles the crab visits: a zig-zag from one side of the board to the other. */
export function planCrabScene(
  stage: SceneStage,
  random: () => number = Math.random,
  variant: CrabVariant = 'solo',
): CrabScenePlan {
  const side: 'left' | 'right' = random() < 0.5 ? 'left' : 'right';
  const { tiles, table } = stage;
  const pair = variant === 'pair';
  const full = clamp(Math.min(table.right - table.left, table.bottom - table.top) * 0.26, 70, 132);
  const size = pair ? full * 0.82 : full;
  const middle = (table.top + table.bottom) / 2;
  const spots = tiles.map((tile, index) => ({ tile, index }));
  const shell = Math.floor(random() * CRAB_SHELLS.length) % CRAB_SHELLS.length;
  // Two crabs share the board, one above the middle and one below, walking opposite ways.
  const crabs: CrabWalk[] = pair
    ? [
        { side, shell, stops: walk(spots.filter(({ tile }) => tile.y <= middle), side, 5, CRAB_STEP) },
        {
          side: side === 'left' ? 'right' : 'left',
          shell: (shell + 1) % CRAB_SHELLS.length,
          stops: walk(
            spots.filter(({ tile }) => tile.y > middle),
            side === 'left' ? 'right' : 'left',
            5,
            CRAB_STEP,
          ).map((stop) => ({
            ...stop,
            at: stop.at + CRAB_STEP / 2,
            bite: stop.bite + CRAB_STEP / 2,
            leave: stop.leave + CRAB_STEP / 2,
          })),
        },
      ]
    : variant === 'hungry'
      ? [{ side, shell, stops: walk(spots, side, clamp(Math.round(spots.length * 0.3), 8, 14), CRAB_HURRY) }]
      : [{ side, shell, stops: walk(spots, side, clamp(Math.round(spots.length * 0.18), 6, 9), CRAB_STEP) }];
  const stops = crabs.flatMap((crab) => crab.stops).sort((a, b) => a.at - b.at);

  const lastBite = stops[stops.length - 1]?.bite ?? CRAB_ENTER * 2;
  const waveFrom = Math.max(3600, lastBite + 800);
  const duration = waveFrom + WAVE_MS + 500;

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
  sounds.sort((a, b) => a.at - b.at);

  return { variant, duration, side, size, crabs, stops, waveFrom, waveMs: WAVE_MS, sounds };
}

/** One crab's zig-zag over its tiles, from the side it comes in on to the other. */
function walk(
  spots: readonly { tile: SceneStage['tiles'][number]; index: number }[],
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
      bite: at + CRAB_BITE,
      leave: at + CRAB_BITE + 80,
    });
  }

  return stops;
}

/** A crab seen from above: shell, two pincers, two eyes on stalks and four legs a side. */
export function crabSvg(): string {
  return (
    '<svg class="crab-svg" viewBox="0 0 140 92" preserveAspectRatio="xMidYMid meet" ' +
    'aria-hidden="true" focusable="false">' +
    '<g class="crab-legs">' +
    '<path class="crab-leg" d="M38 60 L17 74 L7 90"/>' +
    '<path class="crab-leg" d="M52 66 L40 82 L27 92"/>' +
    '<path class="crab-leg" d="M88 66 L100 82 L113 92"/>' +
    '<path class="crab-leg" d="M102 60 L123 74 L133 90"/>' +
    '</g>' +
    '<g class="crab-claw crab-claw-left">' +
    '<path class="crab-arm" d="M34 44 L15 37"/>' +
    '<path class="crab-pincer" d="M14 27 C2 25 -2 35 5 42 C10 47 17 44 19 37 L25 31 Z"/>' +
    '<path class="crab-pincer" d="M13 45 C3 48 1 56 8 60 C14 63 19 58 20 52 Z"/>' +
    '</g>' +
    '<g class="crab-claw crab-claw-right">' +
    '<path class="crab-arm" d="M106 44 L125 37"/>' +
    '<path class="crab-pincer" d="M126 27 C138 25 142 35 135 42 C130 47 123 44 121 37 L115 31 Z"/>' +
    '<path class="crab-pincer" d="M127 45 C137 48 139 56 132 60 C126 63 121 58 120 52 Z"/>' +
    '</g>' +
    '<ellipse class="crab-shell" cx="70" cy="46" rx="42" ry="26"/>' +
    '<path class="crab-ridge" d="M46 30 C58 21 82 21 94 30" fill="none"/>' +
    '<circle class="crab-spot" cx="56" cy="41" r="3.2"/>' +
    '<circle class="crab-spot" cx="72" cy="35" r="2.6"/>' +
    '<circle class="crab-spot" cx="86" cy="43" r="3.2"/>' +
    '<g class="crab-eye"><path class="crab-stalk" d="M58 25 L56 12"/>' +
    '<circle class="crab-ball" cx="55" cy="11" r="6.4"/>' +
    '<circle class="crab-pupil" cx="56.5" cy="11" r="2.6"/></g>' +
    '<g class="crab-eye"><path class="crab-stalk" d="M82 25 L84 12"/>' +
    '<circle class="crab-ball" cx="85" cy="11" r="6.4"/>' +
    '<circle class="crab-pupil" cx="86.5" cy="11" r="2.6"/></g>' +
    '<path class="crab-mouth" d="M62 56 Q70 62 78 56" fill="none"/>' +
    '</svg>'
  );
}

/** Play the crab scene. Returns the cells it cleared, which the caller hides. */
export function playCrabScene(
  layer: HTMLElement,
  plan: CrabScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const walker of plan.crabs) playCrab(layer, plan.size, walker, stage, cells, taken);
  playWave(layer, plan, stage);
  return taken;
}

/** One crab's walk: it bites the numbers and throws the empty tiles away. */
function playCrab(
  layer: HTMLElement,
  size: number,
  walker: CrabWalk,
  stage: SceneStage,
  cells: readonly HTMLElement[],
  taken: Set<HTMLElement>,
): void {
  const { side, stops } = walker;
  const height = size * 0.66;
  const crab = document.createElement('div');
  crab.className = 'crab';
  const shell = CRAB_SHELLS[walker.shell] ?? CRAB_SHELLS[0];
  for (const [index, name] of ['--crab-shell-1', '--crab-shell-2', '--crab-claw', '--crab-leg'].entries()) {
    crab.style.setProperty(name, shell[index] ?? shell[0]);
  }
  crab.style.width = `${size.toFixed(1)}px`;
  crab.style.height = `${height.toFixed(1)}px`;
  crab.innerHTML = `<span class="crab-hop"><span class="crab-wiggle">${crabSvg()}</span></span>`;
  layer.append(crab);

  const place = (x: number, y: number, tilt = 0) =>
    `translate(${(x - size / 2).toFixed(1)}px, ${(y - height * 0.62).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
  const first = stops[0];
  const end = Math.max(900, (stops[stops.length - 1]?.at ?? 900) + 400);
  const frames: Keyframe[] = [];
  const offscreen = side === 'left' ? -size : stage.view.width + size;
  frames.push({ transform: place(offscreen, first?.y ?? stage.table.top + 120), opacity: 0 });
  for (const [index, stop] of stops.entries()) {
    const offset = clamp(stop.at / end, 0, 1);
    frames.push({
      transform: place(stop.x, stop.y),
      opacity: 1,
      offset,
      easing: index < stops.length - 1 ? 'cubic-bezier(0.4, 0, 0.5, 1)' : 'linear',
    });
  }
  frames.push({ transform: place(stops[stops.length - 1]?.x ?? offscreen, stops[stops.length - 1]?.y ?? 0), offset: 1 });
  animate(crab, frames, 0, end, 'linear');

  for (const stop of stops) {
    const tile = stage.tiles[stop.tile];
    const cell = cells[stop.tile];
    if (!tile || !cell) continue;

    // The crab leans in and bites.
    const hop = crab.querySelector('.crab-hop');
    if (hop) {
      animate(
        hop,
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.12)', offset: 0.35 },
          { transform: 'scale(1)' },
        ],
        stop.bite - 160,
        520,
        'ease-out',
      );
    }

    // The number lifts off the tile and shrinks into the crab's mouth.
    const text = cell.querySelector('.cell-clue')?.textContent?.trim() ?? '';
    if (text) {
      const crumb = fixedBox('crab-crumb', stop.x, stop.y, size * 0.3, size * 0.3);
      crumb.textContent = text;
      layer.append(crumb);
      const mouthX = stop.x - size * 0.02;
      const mouthY = stop.y - size * 0.16;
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
        480,
        'cubic-bezier(0.4, 0, 0.8, 0.4)',
      );
    }

    // The empty tile is thrown away from the side the crab came from.
    taken.add(cell);
    const copy = tileCopy(cell, tile);
    copy.classList.add('crab-discard');
    layer.append(copy);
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
  const box = stage.board ?? stage.table;
  const wave = document.createElement('div');
  wave.className = 'crab-wave';
  wave.style.left = `${Math.max(0, box.left - 10).toFixed(1)}px`;
  wave.style.top = `${Math.max(0, box.top - 10).toFixed(1)}px`;
  wave.style.width = `${(box.right - box.left + 20).toFixed(1)}px`;
  wave.style.height = `${(box.bottom - box.top + 20).toFixed(1)}px`;
  wave.innerHTML = '<span class="crab-water"><span class="crab-crest"></span></span>';
  layer.append(wave);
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
