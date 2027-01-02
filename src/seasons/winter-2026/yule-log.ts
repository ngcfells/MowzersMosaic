/**
 * Yule's new-puzzle animation: cats roll a log with ribbon and holly on it across the board, and the tiles jump out of
 * its way.
 *
 * Variants: one log that goes across, back and across again on its way down the board, with a cat balancing on top; or
 * two logs from either side and a third between them.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { MOWZER, besideMowzer, CAT_FACES, catSideSvg } from '../../ui/pets';
import { animate, fixedBox, knockTile, type SceneStage } from '../../ui/scenes';
import type { ShuffleVariant } from '../../ui/variants';

type Random = () => number;
export type YuleLogVariant = ShuffleVariant<'yulelog'>;

export const YULE_LOG_MS = 6500;
export const MOST_TILES = 66;
const LANES = 3;
/** How far the rolling log runs back behind its end, in hundredths of its size. */
const ROLL_BACK = 40;

export interface LogRoll {
  /** 1 rolls to the right. */
  way: 1 | -1;
  from: number;
  to: number;
  enterAt: number;
  exitAt: number;
  /** What it rolls on, and how big it is across. */
  floor: number;
  size: number;
  paint: number;
  /** The coat of the cat on top, or null. */
  rider: number | null;
}

export interface YuleLogPlan {
  variant: YuleLogVariant;
  duration: number;
  rolls: LogRoll[];
  hits: { tile: number; at: number; fromX: number }[];
  sounds: SoundCue[];
}

export function planYuleLog(stage: SceneStage, random: Random = Math.random, variant: YuleLogVariant = 'there-and-back'): YuleLogPlan {
  const box = stage.board ?? stage.table;
  const { table } = stage;
  const left = Math.max(box.left, table.left);
  const right = Math.min(box.right, table.right);
  const top = Math.max(box.top, table.top);
  const lane = (Math.min(box.bottom, table.bottom) - top) / LANES;
  const size = Math.min(lane * 0.74, (right - left) * 0.42);
  const paint = Math.floor(random() * CAT_FACES.length);
  const rider = besideMowzer(1, random);
  const first: 1 | -1 = random() < 0.5 ? 1 : -1;
  // The cat behind it has to be off the board too.
  const out = size * 2.1;
  const roll = (place: number, way: 1 | -1, enterAt: number, ms: number, coat: number, rider: number | null): LogRoll => ({
    way,
    from: way === 1 ? left - out : right + out,
    to: way === 1 ? right + out : left - out,
    enterAt,
    exitAt: enterAt + ms,
    floor: top + lane * (place + 1),
    size,
    paint: coat,
    rider,
  });
  const back = (first * -1) as 1 | -1;
  const rolls =
    variant === 'two-logs'
      ? [roll(0, first, 150, 2900, paint, null), roll(2, back, 850, 2900, paint + 2, null), roll(1, first, 3150, 3000, paint + 4, paint + 5)]
      : [roll(0, first, 100, 2350, MOWZER, rider), roll(1, back, 2050, 2350, MOWZER, rider), roll(2, first, 4000, 2350, MOWZER, rider)];

  const share = Math.min(0.62, MOST_TILES / Math.max(1, stage.tiles.length));
  const hits: YuleLogPlan['hits'] = [];
  for (const { way, from, to, enterAt, exitAt, floor } of rolls) {
    for (const [tile, { x, y }] of stage.tiles.entries()) {
      if (y > floor || y <= floor - lane || random() >= share) continue;
      // When the front of the log is at the tile.
      const reached = (x - way * size * 0.4 - from) / (to - from);
      hits.push({ tile, at: lerp(enterAt, exitAt, clamp(reached, 0, 1)), fromX: x - way * size });
    }
  }
  hits.sort((a, b) => a.at - b.at || a.tile - b.tile);
  const sounds: SoundCue[] = rolls
    .flatMap(({ enterAt, exitAt }): SoundCue[] => [
      ...[0.12, 0.3, 0.48, 0.66].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'rumble' })),
      { at: lerp(enterAt, exitAt, 0.35), sound: 'jingle' },
      { at: lerp(enterAt, exitAt, 0.5), sound: 'tok' },
    ])
    .sort((a, b) => a.at - b.at);
  return { variant, duration: YULE_LOG_MS, rolls, hits: hits.slice(0, MOST_TILES), sounds };
}

const BARK = '#6b452a';
const LINE = '#33200f';
/** Two leaves and three berries. */
const HOLLY =
  '<g stroke="#12351f" stroke-width="1.4" stroke-linejoin="round"><path d="M0 0 C-5 -3 -6 -7 -11 -6 C-11 -10 -16 -10 -20 -13 C-20 -8 -23 -5 -20 -1 C-23 2 -20 5 -19 8 C-14 6 -11 8 -9 4 C-5 6 -3 3 0 0 Z" fill="#2f8a48"/>' +
  '<path d="M0 0 C5 -3 6 -7 11 -6 C11 -10 16 -10 20 -13 C20 -8 23 -5 20 -1 C23 2 20 5 19 8 C14 6 11 8 9 4 C5 6 3 3 0 0 Z" fill="#37994f"/></g>' +
  '<g fill="#d0282f" stroke="#6d1013" stroke-width="1.2"><circle cx="-4" cy="2" r="4"/><circle cx="4" cy="2" r="4"/><circle cx="0" cy="-4" r="4"/></g>';

/** The log's round end, 100 x 100 about its middle: rings and cracks, and the holly, so that it is seen to turn. */
const END =
  `<circle cx="50" cy="50" r="46" fill="${BARK}" stroke="${LINE}" stroke-width="2.6"/><circle cx="50" cy="50" r="39" fill="#e6bd84"/>` +
  '<g fill="none" stroke="#b98549" stroke-width="2.2"><circle cx="50" cy="50" r="31"/><circle cx="51" cy="49" r="22"/><circle cx="50" cy="50" r="13"/><circle cx="50" cy="50" r="4.5"/></g>' +
  '<path d="M50 50 L78 70 M50 50 L38 84 M50 50 L20 40" stroke="#94642f" stroke-width="2" stroke-linecap="round"/>' +
  `<g transform="translate(50 27)">${HOLLY}</g>`;

/** The feet of the cat from the side, as a share of its width. */
const CAT_FEET = 0.585;
/** Where a cat stands on the log, as shares of its size: halfway along it, a little down from its upper edge, which is its crown. */
export const logTop = (back: number): { x: number; y: number } => ({ x: 0.5 - back / 200, y: (4 - (back * 0.42) / 2) / 100 + 0.09 });

/** The whole log: its length runs back behind the end, with a ribbon round it. Used by the wins too, lying still. */
export function logSvg(back: number): string {
  const length = (from: number, color: string, width: number) =>
    `<path d="M50 50 L${50 - from} ${(50 - from * 0.42).toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  // Furrows in the bark, along the log.
  const grain = [128, 150, 172, 194, 216, 238, 260]
    .map((degrees, index) => {
      const x = 50 + Math.cos((degrees * Math.PI) / 180) * 45;
      const y = 50 + Math.sin((degrees * Math.PI) / 180) * 45;
      const furrow = (from: number, to: number) => `M${(x - back * from).toFixed(1)} ${(y - back * from * 0.42).toFixed(1)} L${(x - back * to).toFixed(1)} ${(y - back * to * 0.42).toFixed(1)}`;
      return `<path d="${furrow(0, index % 2 === 0 ? 0.46 : 0.3)} ${furrow(0.8, 0.98)}" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>`;
    })
    .join('');
  return (
    '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
    length(back, LINE, 94.6) + length(back, BARK, 90) + length(back * 0.72, '#b3262c', 90) + length(back * 0.54, BARK, 90) + grain +
    `<g class="log-end">${END}</g></svg>`
  );
}

function legs(cat: HTMLElement, from: number, ms: number): void {
  const steps = Math.max(1, Math.round(ms / 380));
  for (const [index, leg] of [...cat.querySelectorAll('.pet-leg')].entries()) {
    const swing = index === 0 || index === 3 ? 20 : -20;
    animate(leg, [-swing, swing, -swing].map((turn) => ({ rotate: `${turn}deg`, easing: 'ease-in-out' })), from, ms / steps, 'linear', steps);
  }
}

export function playYuleLog(
  layer: HTMLElement,
  plan: YuleLogPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const { tile: index, at, fromX } of plan.hits) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    knockTile(layer, cell, tile, fromX, at, stage.table.bottom, index, 1.5);
  }
  for (const { way, from, to, enterAt, exitAt, floor, size, paint, rider } of plan.rolls) {
    const span = exitAt - enterAt;
    // Everything of one roll is in a box the size of the log, drawn as it rolls to the right.
    const group = fixedBox('yule-roll', 0, floor - size / 2, size, size);
    layer.append(group);
    const facing = document.createElement('div');
    facing.className = 'yule-roll-way';
    facing.style.transform = `scaleX(${way})`;
    group.append(facing);
    const part = (className: string, x: number, y: number, width: number, html: string) => {
      const box = document.createElement('div');
      box.className = className;
      box.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${width.toFixed(1)}px`;
      box.innerHTML = html;
      facing.append(box);
      return box;
    };
    const catWide = size * 0.95;
    const pusher = part('yule-cat is-pushing', -catWide * 0.84 - (size * ROLL_BACK) / 100, size - catWide * 0.58, catWide, catSideSvg(paint));
    legs(pusher, enterAt, span);
    const log = part('yule-log', 0, 0, size, logSvg(ROLL_BACK));
    if (rider !== null) {
      // In the middle of the log's length, on the top of it: all four feet are seen (owner, 2026-12-23).
      const wide = size * 0.74;
      const { x, y } = logTop(ROLL_BACK);
      const cat = part('yule-cat is-riding', x * size - wide / 2, y * size - wide * CAT_FEET, wide, catSideSvg(rider));
      legs(cat, enterAt, span);
      animate(cat, [{ rotate: '-4deg' }, { rotate: '5deg' }, { rotate: '-4deg' }], enterAt, span / 3, 'ease-in-out', 3);
    }
    const end = log.querySelector('.log-end');
    // It turns just as far as it rolls.
    const turn = (Math.abs(to - from) / (size * 0.46)) * (180 / Math.PI);
    if (end) animate(end, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${turn.toFixed(0)}deg)` }], enterAt, span);
    animate(group, [{ transform: `translateX(${from.toFixed(1)}px)` }, { transform: `translateX(${to.toFixed(1)}px)` }], enterAt, span);
    animate(group, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], enterAt, span);
  }
  return taken;
}
