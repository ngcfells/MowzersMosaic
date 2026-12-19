import type { AudioEngine } from '../audio/engine';
import type { Puzzle } from '../game/types';
import { clamp } from '../math';
import { playHolidayWin } from './holiday';
import { playReefHoliday, playReefWin } from './reef';
import { animate } from './scenes';
import type { WinEffect } from './settings';
import { playAirShow, playHotAirWin, playSaucerDance } from './sky-shows';
import type { Size } from './sweep';
import type { WinVariant } from './variants';

/** What a win effect needs from the app. */
export interface CelebrationContext {
  /** The layer the effect draws into. It is emptied first. */
  layer: HTMLElement;
  audio: AudioEngine;
  /** The board just won, for effects that show the picture. */
  puzzle: Puzzle | null;
  /** Whether the win sheet is open, for sounds that wait for it. */
  sheetOpen: () => boolean;
}

export type PlayableWinEffect = Exclude<WinEffect, 'random' | 'none'>;

type Builders = {
  [K in PlayableWinEffect]: (ctx: CelebrationContext, variant: WinVariant<K>) => void;
};

const BUILDERS: Builders = {
  confetti: buildConfetti,
  stars: (ctx, variant) =>
    variant === 'twinkle' || variant === 'halo' || variant === 'sweep'
      ? buildSparkles(ctx, variant)
      : buildShootingStars(ctx, variant),
  fireworks: buildFireworks,
  stamp: buildStamp,
  splat: buildPaintSplash,
  wave: buildTileWave,
  reveal: buildPictureReveal,
  balloons: buildBalloons,
  saucers: (ctx, variant) => playSaucerDance(ctx.layer, ctx.audio, variant, viewOf(ctx)),
  airshow: (ctx, variant) => playAirShow(ctx.layer, ctx.audio, variant, viewOf(ctx)),
  reef: (ctx, variant) => playReefWin(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound), Math.random, variant),
  holiday: (ctx, variant) => {
    if (variant === 'reef-tree' || variant === 'reef-carols') {
      playReefHoliday(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound), Math.random, variant);
    } else {
      playHolidayWin(ctx.layer, viewOf(ctx), Math.random, variant);
    }
    ctx.audio.playSleighBells(2.2);
  },
};

function viewOf(ctx: CelebrationContext): Size {
  return {
    width: ctx.layer.clientWidth || window.innerWidth,
    height: ctx.layer.clientHeight || window.innerHeight,
  };
}

/**
 * Draw one variant of a win effect into the layer and play its sounds. The caller
 * picks the effect (Random is resolved first) and the variant, and skips this under
 * reduced motion.
 */
export function playWinEffect<K extends PlayableWinEffect>(
  effect: K,
  variant: WinVariant<K>,
  ctx: CelebrationContext,
): void {
  BUILDERS[effect](ctx, variant);
}

/**
 * Paper confetti drifts from above the top edge to below the bottom edge, tumbling as it
 * goes. Streamers fall the same way as long curly ribbons; cannons fire from the corners.
 */
function buildConfetti(ctx: CelebrationContext, variant: WinVariant<'confetti'>): void {
  if (variant === 'cannons') {
    fireConfettiCannons(ctx);
    return;
  }
  const colors = ['var(--accent)', 'var(--filled)', 'var(--board)', 'var(--ink)'];
  const streamers = variant === 'streamers';
  const pieces = streamers ? 20 : 28;
  const fall = (ctx.layer.clientHeight || window.innerHeight) + 70;
  for (let index = 0; index < pieces; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const round = Math.random() < 0.25;
    const width = 8 + Math.random() * 6;
    // Spread across the width (not in clumps), each falling at its own pace.
    piece.style.setProperty('--x', `${(((index + Math.random()) / pieces) * 100).toFixed(1)}%`);
    piece.style.setProperty('--delay', `${(Math.random() * 1.6).toFixed(2)}s`);
    const duration = clamp(fall / (110 + Math.random() * 90), 4.4, 9);
    const sway = 2 + Math.random() * 1.6;
    const tumble = 0.9 + Math.random() * 1.2;
    piece.style.setProperty('--duration', `${duration.toFixed(2)}s`);
    piece.style.setProperty('--fall', `${fall}px`);
    piece.style.setProperty('--drift', `${((Math.random() - 0.5) * 140).toFixed(0)}px`);
    piece.style.setProperty('--sway', `${(10 + Math.random() * 16).toFixed(0)}px`);
    piece.style.setProperty('--sway-duration', `${sway.toFixed(2)}s`);
    piece.style.setProperty('--sway-count', String(Math.ceil(duration / sway) + 1));
    piece.style.setProperty('--tumble', `${tumble.toFixed(2)}s`);
    piece.style.setProperty('--tumble-count', String(Math.ceil(duration / tumble) + 1));
    piece.style.setProperty('--tilt', `${(Math.random() * 360).toFixed(0)}deg`);
    piece.style.setProperty('--w', `${width.toFixed(1)}px`);
    piece.style.setProperty('--h', `${(round ? width : width * (1.3 + Math.random() * 0.5)).toFixed(1)}px`);
    piece.style.setProperty('--radius', round ? '50%' : '2px');
    piece.style.setProperty('--color', colors[index % colors.length] ?? 'var(--accent)');
    if (streamers) {
      piece.classList.add('is-streamer');
      piece.style.setProperty('--w', '22px');
      piece.style.setProperty('--h', `${(80 + Math.random() * 70).toFixed(0)}px`);
      piece.innerHTML =
        '<svg viewBox="0 0 22 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
        '<path d="M11 2 Q22 12 11 22 T11 42 T11 62 T11 82 T11 102 T11 118"/></svg>';
    }
    ctx.layer.append(piece);
  }
}

/** Two cannons in the bottom corners fire twice; the paper flies up in an arc and falls. */
function fireConfettiCannons(ctx: CelebrationContext): void {
  const colors = ['var(--accent)', 'var(--filled)', 'var(--board)', '#f4b942', '#2a9d8f'];
  const width = ctx.layer.clientWidth || window.innerWidth;
  const height = ctx.layer.clientHeight || window.innerHeight;
  const salvo = 22;
  for (let index = 0; index < salvo * 4; index += 1) {
    const fromLeft = index % 2 === 0;
    const round = Math.floor(index / (salvo * 2));
    const piece = document.createElement('span');
    piece.className = 'confetti-piece is-shot';
    const size = 8 + Math.random() * 7;
    piece.style.setProperty('--x', '0px');
    piece.style.setProperty('--w', `${size.toFixed(1)}px`);
    piece.style.setProperty('--h', `${(size * (1 + Math.random() * 0.6)).toFixed(1)}px`);
    piece.style.setProperty('--radius', index % 5 === 0 ? '50%' : '2px');
    piece.style.setProperty('--color', colors[index % colors.length] ?? 'var(--accent)');
    piece.style.setProperty('--tumble', `${(0.7 + Math.random() * 0.8).toFixed(2)}s`);
    piece.style.setProperty('--tumble-count', '6');
    ctx.layer.append(piece);
    const reach = width * (0.1 + Math.random() * 0.75);
    const peak = height * (0.45 + Math.random() * 0.5);
    const startY = height + 20;
    const frames: Keyframe[] = [];
    for (let step = 0; step <= 14; step += 1) {
      const along = step / 14;
      // Up fast and slowing, then down slowly: air holds the paper back.
      const rise = along < 0.3 ? 1 - (1 - along / 0.3) ** 2 : 1 - ((along - 0.3) / 0.7) ** 1.5;
      const across = reach * (1 - (1 - along) ** 2.2);
      frames.push({
        offset: along,
        opacity: along === 0 || along === 1 ? 0 : 1,
        translate: `${(fromLeft ? across : width - across).toFixed(0)}px ${(startY - peak * rise).toFixed(0)}px`,
      });
    }
    animate(piece, frames, round * 750 + Math.random() * 120, 3200 + Math.random() * 1200);
  }
  for (const at of [40, 790]) window.setTimeout(() => ctx.audio.playEffect('pop'), at);
}

/**
 * Shooting stars streak down and to the right, tail trailing behind the bright head.
 * Crossing stars come from both sides; a comet is one big star with small ones behind it.
 */
function buildShootingStars(ctx: CelebrationContext, variant: 'shower' | 'crossing' | 'comet'): void {
  const width = ctx.layer.clientWidth || window.innerWidth;
  for (let index = 0; index < 14; index += 1) {
    const star = document.createElement('span');
    star.className = 'shooting-star';
    star.style.setProperty('--x', `${(Math.random() * 70).toFixed(1)}%`);
    star.style.setProperty('--y', `${(Math.random() * 45).toFixed(1)}%`);
    star.style.setProperty('--angle', `${(16 + Math.random() * 20).toFixed(1)}deg`);
    star.style.setProperty('--len', `${(90 + Math.random() * 110).toFixed(0)}px`);
    star.style.setProperty('--travel', `${(width * (0.35 + Math.random() * 0.3)).toFixed(0)}px`);
    star.style.setProperty('--delay', `${(Math.random() * 2.8).toFixed(2)}s`);
    star.style.setProperty('--duration', `${(2.2 + Math.random() * 1.6).toFixed(2)}s`);
    if (variant === 'crossing' && index % 2 === 1) {
      star.style.setProperty('--x', `${(30 + Math.random() * 70).toFixed(1)}%`);
      star.style.setProperty('--angle', `${(164 - Math.random() * 20).toFixed(1)}deg`);
    }
    if (variant === 'comet') {
      const lead = index === 0;
      star.classList.toggle('is-comet', lead);
      star.style.setProperty('--x', lead ? '-10%' : `${(Math.random() * 45 - 8).toFixed(1)}%`);
      star.style.setProperty('--y', lead ? '14%' : `${(4 + Math.random() * 34).toFixed(1)}%`);
      star.style.setProperty('--angle', '17deg');
      star.style.setProperty('--len', lead ? '260px' : `${(40 + Math.random() * 50).toFixed(0)}px`);
      star.style.setProperty('--travel', `${(width * (lead ? 1.1 : 0.45)).toFixed(0)}px`);
      star.style.setProperty('--delay', `${(lead ? 0.2 : 0.8 + Math.random() * 2).toFixed(2)}s`);
      if (lead) star.style.setProperty('--duration', '3.6s');
    }
    ctx.layer.append(star);
  }
}

/**
 * Each rocket climbs, flashes, and opens into a ring of sparks that slow down and fall.
 * Willows hang and trail down in gold, hearts open in the shape of a heart, and a finale
 * sends up many small rockets quickly.
 */
function buildFireworks(ctx: CelebrationContext, variant: WinVariant<'fireworks'>): void {
  const willow = variant === 'willow';
  const hearts = variant === 'hearts';
  const finale = variant === 'finale';
  const colors = willow
    ? ['#f4b942', '#ffd98a', '#e8a13a']
    : hearts
      ? ['#f15bb5', '#e76f51', '#ff8fa3', '#d7263d']
      : ['#f4b942', '#e76f51', '#2a9d8f', '#9b5de5', '#f15bb5', '#ffffff'];
  const width = ctx.layer.clientWidth || window.innerWidth;
  const height = ctx.layer.clientHeight || window.innerHeight;
  const radius =
    clamp(Math.min(width, height) * 0.16, 70, 150) * (finale ? 0.7 : hearts || willow ? 1.15 : 1);
  const rise = 0.8;
  const sparks = willow ? 26 : hearts ? 24 : finale ? 14 : 18;
  const bursts = finale ? 10 : 4;
  for (let burstIndex = 0; burstIndex < bursts; burstIndex += 1) {
    const burst = document.createElement('span');
    burst.className = 'firework-burst';
    const x = 12 + Math.random() * 76;
    const y = 15 + Math.random() * 40;
    const color = colors[burstIndex % colors.length] ?? 'var(--accent)';
    const burstDelay = burstIndex * (finale ? 0.24 : 0.5) + Math.random() * 0.2;
    // Each rocket pops as it bursts open.
    window.setTimeout(() => {
      if (ctx.sheetOpen()) ctx.audio.playEffect('pop');
    }, (burstDelay + rise) * 1000);
    burst.style.setProperty('--x', `${x.toFixed(1)}%`);
    burst.style.setProperty('--y', `${y.toFixed(1)}%`);
    burst.style.setProperty('--spark', color);
    burst.style.setProperty('--burst-delay', `${burstDelay.toFixed(2)}s`);
    burst.style.setProperty('--rise', `${rise}s`);
    burst.style.setProperty('--rise-from', `${(height * (1 - y / 100) + 40).toFixed(0)}px`);
    for (let sparkIndex = 0; sparkIndex < sparks; sparkIndex += 1) {
      const spark = document.createElement('span');
      spark.className = 'firework-spark';
      const angle = (sparkIndex / sparks) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      const distance = radius * (0.7 + Math.random() * 0.3);
      // The classic heart curve, scaled to the burst.
      const dx = hearts ? Math.sin(angle) ** 3 * radius : Math.cos(angle) * distance;
      const dy = hearts
        ? (-(
            13 * Math.cos(angle) -
            5 * Math.cos(2 * angle) -
            2 * Math.cos(3 * angle) -
            Math.cos(4 * angle)
          ) /
            16) *
          radius
        : Math.sin(angle) * distance * (willow ? 0.7 : 1);
      const drop = willow ? 130 + Math.random() * 90 : hearts ? 24 : 40 + Math.random() * 50;
      spark.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      spark.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      spark.style.setProperty('--drop', `${drop.toFixed(0)}px`);
      spark.style.setProperty('--size', `${(4 + Math.random() * 4).toFixed(1)}px`);
      spark.style.setProperty('--spark', color);
      spark.style.setProperty('--delay', `${(burstDelay + rise + Math.random() * 0.05).toFixed(2)}s`);
      spark.style.setProperty(
        '--duration',
        `${((willow ? 2.6 : 1.7) + Math.random() * (hearts ? 0.2 : 0.8)).toFixed(2)}s`,
      );
      burst.append(spark);
    }
    ctx.layer.append(burst);
  }
}

const BRAVO_WORDS = ['Bravo', 'Well done', 'Nice work', 'Hooray'] as const;

/**
 * A rubber stamp lands on the board with a thump, and its ink fades away: the round
 * Solved stamp, a square one with a word of praise, or both, one after the other.
 */
function buildStamp(ctx: CelebrationContext, variant: WinVariant<'stamp'>): void {
  const praise = BRAVO_WORDS[Math.floor(Math.random() * BRAVO_WORDS.length)] ?? 'Bravo';
  if (variant === 'bravo') pressStamp(ctx, praise, 0, true);
  else pressStamp(ctx, 'Solved', 0, false, variant === 'double' ? -14 : 0);
  if (variant === 'double') pressStamp(ctx, praise, 620, true, 16);
}

function pressStamp(
  ctx: CelebrationContext,
  text: string,
  delay: number,
  square: boolean,
  shift = 0,
): void {
  const stamp = document.createElement('div');
  stamp.className = square ? 'stamp-mark is-square' : 'stamp-mark';
  stamp.style.animationDelay = `${delay}ms`;
  stamp.style.setProperty('--stamp-tilt', `${(-16 + Math.random() * 12).toFixed(1)}deg`);
  const spread = shift === 0 ? 24 : 6;
  stamp.style.left = `${(50 - spread / 2 + Math.random() * spread + shift).toFixed(1)}%`;
  stamp.style.top = `${(32 + Math.random() * 22).toFixed(1)}%`;
  const word = document.createElement('span');
  word.className = 'stamp-word';
  word.textContent = text;
  const sub = document.createElement('span');
  sub.className = 'stamp-sub';
  sub.textContent = 'Mowzer’s Mosaic';
  stamp.append(word, sub);
  ctx.layer.append(stamp);
  // The stamp meets the paper a moment after it starts to drop.
  window.setTimeout(() => ctx.audio.playEffect('stamp'), delay + 210);
}

const PAINT_POTS = ['#e76f51', '#f4b942', '#2a9d8f', '#4b76b5', '#9b5de5', '#f15bb5'] as const;

/**
 * A drop of paint lands on the mosaic and spreads, with two smaller drops and spray.
 * A rainbow uses a pot of each colour across the page; a splatter is many small drops.
 */
function buildPaintSplash(ctx: CelebrationContext, variant: WinVariant<'splat'>): void {
  const width = ctx.layer.clientWidth || window.innerWidth;
  const height = ctx.layer.clientHeight || window.innerHeight;
  if (variant !== 'splash') {
    const rainbow = variant === 'rainbow';
    const count = rainbow ? PAINT_POTS.length : 11;
    const base = clamp(Math.min(width, height) * 0.16, 90, 200) * (rainbow ? 0.8 : 0.45);
    for (let index = 0; index < count; index += 1) {
      const along = (index + 0.5) / count;
      const delay = index * (rainbow ? 190 : 110);
      addPaintSplash(
        ctx,
        width * (rainbow ? 0.08 + along * 0.84 : 0.1 + Math.random() * 0.8),
        height * (rainbow ? 0.42 - Math.sin(along * Math.PI) * 0.22 : 0.14 + Math.random() * 0.5),
        base * (0.8 + Math.random() * 0.4),
        rainbow
          ? (PAINT_POTS[index] ?? PAINT_POTS[0])
          : index % 3 === 0
            ? 'color-mix(in srgb, var(--accent) 62%, var(--filled))'
            : 'var(--accent)',
        delay,
        rainbow ? 8 : 6,
      );
      if (index % 2 === 0) window.setTimeout(() => ctx.audio.playEffect('splat'), delay + 400);
    }
    return;
  }
  // Paint in the board's own colours: the accent, then two softer mixes of it.
  const colors = [
    'var(--accent)',
    'color-mix(in srgb, var(--accent) 62%, var(--filled))',
    'color-mix(in srgb, var(--accent) 45%, var(--page))',
  ];
  const size = clamp(Math.min(width, height) * 0.18, 110, 240);
  const x = width * (0.34 + Math.random() * 0.32);
  const y = height * (0.32 + Math.random() * 0.24);
  addPaintSplash(ctx, x, y, size, colors[0] ?? 'var(--accent)', 0, 22);
  addPaintSplash(ctx, 
    x + size * (0.42 + Math.random() * 0.2),
    y + size * (0.3 + Math.random() * 0.2),
    size * 0.44,
    colors[1] ?? 'var(--filled)',
    240,
    10,
  );
  addPaintSplash(ctx, 
    x - size * (0.34 + Math.random() * 0.18),
    y + size * (0.34 + Math.random() * 0.16),
    size * 0.3,
    colors[2] ?? 'var(--board)',
    430,
    8,
  );
  // A wet splat as each drop meets the page.
  for (const at of [400, 640, 830]) {
    window.setTimeout(() => ctx.audio.playEffect('splat'), at);
  }
}

/** One paint drop, its spreading pool and its spray, at a point on the page. */
function addPaintSplash(
ctx: CelebrationContext,
  x: number,
  y: number,
  size: number,
  color: string,
  delay: number,
  drops: number,
): void {
  const splash = document.createElement('span');
  splash.className = 'paint-splash';
  splash.style.left = `${Math.round(x)}px`;
  splash.style.top = `${Math.round(y)}px`;
  splash.style.setProperty('--size', `${Math.round(size)}px`);
  splash.style.setProperty('--color', color);
  splash.style.setProperty('--delay', `${delay}ms`);
  splash.innerHTML = '<span class="paint-drop"></span><span class="paint-pool"></span>';
  // Round lobes around the pool, so the paint has a rough, splashed edge.
  for (let index = 0; index < 3; index += 1) {
    const lobe = document.createElement('span');
    lobe.className = 'paint-lobe';
    const angle = (index / 3) * Math.PI * 2 + Math.random() * 0.8;
    const offset = size * (0.34 + Math.random() * 0.14);
    const lobeSize = size * (0.3 + Math.random() * 0.18);
    lobe.style.left = `${(Math.cos(angle) * offset).toFixed(1)}px`;
    lobe.style.top = `${(Math.sin(angle) * offset).toFixed(1)}px`;
    lobe.style.width = `${lobeSize.toFixed(1)}px`;
    lobe.style.height = `${lobeSize.toFixed(1)}px`;
    lobe.style.transform = 'translate(-50%, -50%)';
    lobe.style.setProperty('--color', color);
    lobe.style.setProperty('--delay', `${delay}ms`);
    splash.append(lobe);
  }
  for (let index = 0; index < drops; index += 1) {
    const droplet = document.createElement('span');
    droplet.className = 'paint-droplet';
    const angle = (index / Math.max(1, drops)) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    const distance = size * (0.5 + Math.random() * 0.45);
    droplet.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
    droplet.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(1)}px`);
    droplet.style.setProperty('--d', `${(5 + Math.random() * 9).toFixed(1)}px`);
    droplet.style.setProperty('--color', color);
    droplet.style.setProperty('--delay', `${delay + 380}ms`);
    splash.append(droplet);
  }
  ctx.layer.append(splash);
}

/**
 * A wave of small mosaic tiles rolls across the page, each one lifting and settling. It can
 * also spread from the middle to both sides, or roll across and then back.
 */
function buildTileWave(ctx: CelebrationContext, variant: WinVariant<'wave'>): void {
  const width = ctx.layer.clientWidth || window.innerWidth;
  const height = ctx.layer.clientHeight || window.innerHeight;
  const colors = ['var(--accent)', 'var(--filled)', 'var(--board)'];
  // One band of tiles across the page. A short stagger per tile makes the crest travel.
  const columns = clamp(Math.round(width / 52), 8, 26);
  const step = width / columns;
  const size = step * 0.66;
  // Above the win sheet, so the whole crest stays in view.
  const bandTop = height * 0.34;
  const stagger = 50;
  const middle = (columns - 1) / 2;
  const crossing = columns * stagger + 350;
  const passes = variant === 'there-and-back' ? 2 : 1;
  for (let index = 0; index < 3 * columns * passes; index += 1) {
    const pass = Math.floor(index / (3 * columns));
    const row = Math.floor(index / columns) % 3;
    const col = index % columns;
    const order =
      variant === 'from-the-middle' ? Math.abs(col - middle) * 1.6 : pass === 1 ? columns - 1 - col : col;
    const tile = document.createElement('span');
    tile.className = 'wave-tile';
    tile.style.left = `${(col * step + (row % 2 === 1 ? step / 2 : 0)).toFixed(1)}px`;
    tile.style.top = `${(bandTop + row * size * 0.9 - size / 2).toFixed(1)}px`;
    tile.style.width = `${size.toFixed(1)}px`;
    tile.style.height = `${size.toFixed(1)}px`;
    tile.style.setProperty('--delay', `${Math.round(pass * crossing + order * stagger + row * stagger * 0.5)}ms`);
    tile.style.setProperty('--tilt', `${(-14 + Math.random() * 28).toFixed(1)}deg`);
    tile.style.setProperty('--lift', `${(size * (0.9 + row * 0.25)).toFixed(1)}px`);
    tile.style.setProperty(
      '--color',
      colors[(col + row) % colors.length] ?? 'var(--accent)',
    );
    ctx.layer.append(tile);
  }
  for (let pass = 0; pass < passes; pass += 1) {
    window.setTimeout(() => ctx.audio.playEffect('wave'), 140 + pass * crossing);
  }
}

/**
 * The finished mosaic develops into a framed print, holds, then lifts away. It can also be
 * laid tile by tile, or slide in like a snapshot tossed on the table.
 */
function buildPictureReveal(ctx: CelebrationContext, variant: WinVariant<'reveal'>): void {
  const puzzle = ctx.puzzle;
  if (!puzzle) return;
  const print = document.createElement('figure');
  print.className = 'reveal-print';
  if (variant !== 'develop') print.classList.add(`is-${variant}`);
  print.style.setProperty('--toss', Math.random() < 0.5 ? '-1' : '1');
  const art = document.createElement('div');
  art.className = 'reveal-art';
  art.style.gridTemplateColumns = `repeat(${puzzle.width}, 1fr)`;
  for (const value of puzzle.solution) {
    const cell = document.createElement('span');
    cell.className = value === 1 ? 'reveal-cell is-filled' : 'reveal-cell';
    if (variant === 'tile-by-tile') {
      cell.style.animationDelay = `${Math.round(250 + Math.random() * 1500)}ms`;
    }
    art.append(cell);
  }
  const caption = document.createElement('figcaption');
  caption.className = 'reveal-caption';
  const name = document.createElement('span');
  name.className = 'reveal-name';
  name.textContent = puzzle.pictureName ?? (puzzle.daily ? 'Daily mosaic' : 'Solved mosaic');
  const size = document.createElement('span');
  size.className = 'reveal-size';
  size.textContent = `${puzzle.width} × ${puzzle.height}`;
  caption.append(name, size);
  print.append(art, caption);
  ctx.layer.append(print);
  // A shutter click as the print settles into the frame.
  window.setTimeout(() => ctx.audio.playEffect('shutter'), 220);
}

/**
 * A bunch of balloons rises past the board, swaying on their strings. They can be hearts, or
 * big and small ones that go up a few at a time. Hot-air balloons are drawn in sky-shows.ts.
 */
function buildBalloons(ctx: CelebrationContext, variant: WinVariant<'balloons'>): void {
  if (variant === 'hot-air') {
    playHotAirWin(ctx.layer, ctx.audio, viewOf(ctx));
    return;
  }
  const hearts = variant === 'hearts';
  const mixed = variant === 'big-and-small';
  const height = ctx.layer.clientHeight || window.innerHeight;
  const width = ctx.layer.clientWidth || window.innerWidth;
  const colors = [
    'var(--accent)',
    'color-mix(in srgb, var(--accent) 55%, #f4b942)',
    'color-mix(in srgb, var(--accent) 45%, #2a9d8f)',
    'color-mix(in srgb, var(--accent) 50%, #7b6fd0)',
  ];
  const count = mixed ? 16 : 12;
  for (let index = 0; index < count; index += 1) {
    const size = mixed
      ? index % 4 === 0
        ? 84 + Math.random() * 36
        : 22 + Math.random() * 18
      : 32 + Math.random() * 30;
    const balloon = document.createElement('span');
    balloon.className = 'balloon';
    balloon.style.left = `${(((index + 0.15 + Math.random() * 0.7) / count) * width).toFixed(0)}px`;
    balloon.style.top = `${height.toFixed(0)}px`;
    balloon.style.setProperty('--size', `${size.toFixed(1)}px`);
    balloon.style.setProperty('--rise', `${(height + size * 2).toFixed(0)}px`);
    balloon.style.setProperty('--drift', `${((Math.random() - 0.5) * 90).toFixed(0)}px`);
    balloon.style.setProperty('--delay', `${(Math.random() * (mixed ? 2200 : 450)).toFixed(0)}ms`);
    balloon.style.setProperty('--duration', `${((mixed ? 3000 : 2300) + Math.random() * 1100).toFixed(0)}ms`);
    balloon.style.setProperty('--sway', `${(1800 + Math.random() * 900).toFixed(0)}ms`);
    balloon.style.setProperty('--tilt', `${(-5 + Math.random() * 10).toFixed(1)}deg`);
    balloon.style.setProperty('--string', `${(size * (1.1 + Math.random() * 0.6)).toFixed(0)}px`);
    balloon.style.setProperty(
      '--balloon',
      (hearts ? HEART_COLORS[index % HEART_COLORS.length] : colors[index % colors.length]) ??
        'var(--accent)',
    );
    balloon.innerHTML =
      '<span class="balloon-sway">' +
      (hearts ? HEART_SKIN : '<span class="balloon-skin"></span>') +
      '<span class="balloon-knot"></span><span class="balloon-string"></span></span>';
    ctx.layer.append(balloon);
  }
  // A rubbery squeak as the bunch goes by.
  window.setTimeout(() => ctx.audio.playEffect('squeak'), 300);
}

const HEART_COLORS = ['#e0455f', '#f07a94', '#c92a52', '#f4a6b5'] as const;
const HEART_SKIN =
  '<svg class="balloon-heart" viewBox="0 0 100 90" aria-hidden="true" focusable="false">' +
  '<path class="balloon-heart-skin" d="M50 88 C20 64 3 46 3 27 C3 11 15 3 27 3 C38 3 46 9 50 18 ' +
  'C54 9 62 3 73 3 C85 3 97 11 97 27 C97 46 80 64 50 88 Z"/>' +
  '<path class="balloon-heart-shine" d="M17 30 C16 20 22 14 30 13"/></svg>';

/**
 * Soft four-point sparkles twinkle in place, drifting up a little as they glow. They can
 * also run round in a halo, or sweep across the page.
 */
function buildSparkles(ctx: CelebrationContext, variant: 'twinkle' | 'halo' | 'sweep'): void {
  const colors = ['var(--accent)', 'var(--ink)', 'var(--board)', 'var(--filled)'];
  for (let index = 0; index < 36; index += 1) {
    const sparkle = document.createElement('span');
    sparkle.className = 'soft-sparkle';
    sparkle.style.setProperty('--x', `${(4 + Math.random() * 92).toFixed(1)}%`);
    sparkle.style.setProperty('--y', `${(5 + Math.random() * 85).toFixed(1)}%`);
    sparkle.style.setProperty('--delay', `${(Math.random() * 2.2).toFixed(2)}s`);
    sparkle.style.setProperty('--duration', `${(1.9 + Math.random() * 1.5).toFixed(2)}s`);
    if (variant === 'halo') {
      // Two rings, lit one sparkle after another in opposite directions.
      const inner = index % 3 === 0;
      const angle = (index / 36) * Math.PI * 2;
      const reach = inner ? 0.6 : 1;
      sparkle.style.setProperty('--x', `${(50 + Math.cos(angle) * 40 * reach).toFixed(1)}%`);
      sparkle.style.setProperty('--y', `${(40 + Math.sin(angle) * 30 * reach).toFixed(1)}%`);
      const turn = index / 36;
      sparkle.style.setProperty('--delay', `${((inner ? 1 - turn : turn) * 1.8).toFixed(2)}s`);
      sparkle.style.setProperty('--duration', '1.80s');
    } else if (variant === 'sweep') {
      const along = (index + Math.random()) / 36;
      sparkle.style.setProperty('--x', `${(3 + along * 94).toFixed(1)}%`);
      sparkle.style.setProperty('--delay', `${(along * 2.2).toFixed(2)}s`);
      sparkle.style.setProperty('--duration', '1.60s');
    }
    sparkle.style.setProperty('--size', `${(8 + Math.random() * 8).toFixed(1)}px`);
    sparkle.style.setProperty('--spark', colors[index % colors.length] ?? 'var(--accent)');
    ctx.layer.append(sparkle);
  }
}
