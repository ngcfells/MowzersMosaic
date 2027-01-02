import { castAnimation } from './pets';
import type { AudioEngine } from '../audio/engine';
import type { SeasonWin } from '../seasons';
import type { Puzzle } from '../game/types';
import { clamp } from '../math';
import {
  inviteCat,
  planBalloonCat,
  planConfettiCat,
  planFireworkCat,
  playBalloonCat,
  playConfettiCat,
  type FallingPiece,
  type FireworkBurst,
  type RisingBalloon,
} from './cat-visits';
import { planPawStamp, playPawStamp } from './paw-stamp';
import { playReefWin } from './reef';
import { animate, whenSheetOpens } from './scenes';
import { playSheetCat } from './sheet-cat';
import type { PlayedWin } from './settings';
import { playAirShow, playHotAirWin, playSaucerDance } from './sky-shows';
import type { Size } from './sweep';
import type { WinVariant } from './variants';
import { finaleAfter, showOf } from './win-show';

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

export type PlayableWinEffect = Exclude<PlayedWin, 'none'>;

type Builders = {
  [K in PlayableWinEffect]: (ctx: CelebrationContext, variant: WinVariant<K>) => void;
};

/** A holiday's win effects come with its season's piece (src/seasons). */
export type SeasonWins = Partial<Pick<Builders, SeasonWin>>;

const seasonWins: SeasonWins = {};

export function registerWins(wins: SeasonWins): void {
  Object.assign(seasonWins, wins);
}

const BUILDERS: Omit<Builders, SeasonWin> = {
  confetti: buildConfetti,
  stars: (ctx, variant) =>
    variant === 'twinkle' || variant === 'halo' || variant === 'sweep'
      ? buildSparkles(ctx, variant)
      : buildShootingStars(ctx, variant),
  fireworks: buildFireworks,
  stamp: buildStamp,
  reveal: buildPictureReveal,
  balloons: buildBalloons,
  saucers: (ctx, variant) => playSaucerDance(ctx.layer, ctx.audio, variant, viewOf(ctx)),
  airshow: (ctx, variant) => playAirShow(ctx.layer, ctx.audio, variant, viewOf(ctx)),
  reef: (ctx, variant) => playReefWin(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound), Math.random, variant),
};

export function viewOf(ctx: CelebrationContext): Size {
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
  // The app asks for a season's effect only once its piece is here.
  const builders: Partial<Builders> = { ...BUILDERS, ...seasonWins };
  castAnimation(Math.random());
  const { layer, audio } = ctx;
  // Before the effect, which names its scene by the layer.
  layer.dataset.effect = effect;
  layer.dataset.variant = variant;
  builders[effect]?.(ctx, variant);
  // A pack picture's reveal has its finale on the win sheet, after it (app.ts).
  if (!layer.classList.contains('is-loose')) finaleAfter(layer, showOf(effect, variant), (name) => audio.playEffect(name));
}

/**
 * Paper confetti drifts from above the top edge to below the bottom edge, tumbling as it
 * goes. Streamers fall the same way as long curly ribbons; cannons fire from the corners.
 * Now and then a cat on the win sheet swats at the falling paper (cat-visits.ts).
 */
function buildConfetti(ctx: CelebrationContext, variant: WinVariant<'confetti'>): void {
  if (variant === 'cannons') {
    fireConfettiCannons(ctx);
    return;
  }
  const colors = ['var(--accent)', 'var(--filled)', 'var(--board)', 'var(--ink)'];
  const streamers = variant === 'streamers';
  const view = viewOf(ctx);
  const pieces = clamp(Math.round(view.width / (streamers ? 15 : 9)), streamers ? 26 : 44, streamers ? 48 : 80);
  const fall = view.height + 70;
  // What the cat needs to know of each piece, to find it in the air.
  const falling: FallingPiece[] = [];
  const papers: HTMLElement[] = [];
  for (let index = 0; index < pieces; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const round = Math.random() < 0.25;
    const width = 8 + Math.random() * 6;
    // Spread across the width (not in clumps), each falling at its own pace.
    const across = (index + Math.random()) / pieces;
    const delay = Math.random() * 2.6;
    piece.style.setProperty('--x', `${(across * 100).toFixed(1)}%`);
    piece.style.setProperty('--delay', `${delay.toFixed(2)}s`);
    const duration = clamp(fall / (110 + Math.random() * 90), 4.4, 9);
    const sway = 2 + Math.random() * 1.6;
    const tumble = 0.9 + Math.random() * 1.2;
    piece.style.setProperty('--duration', `${duration.toFixed(2)}s`);
    piece.style.setProperty('--fall', `${fall}px`);
    const drift = (Math.random() - 0.5) * 140;
    const swing = 10 + Math.random() * 16;
    piece.style.setProperty('--drift', `${drift.toFixed(0)}px`);
    piece.style.setProperty('--sway', `${swing.toFixed(0)}px`);
    piece.style.setProperty('--sway-duration', `${sway.toFixed(2)}s`);
    piece.style.setProperty('--sway-count', String(Math.ceil(duration / sway) + 1));
    piece.style.setProperty('--tumble', `${tumble.toFixed(2)}s`);
    piece.style.setProperty('--tumble-count', String(Math.ceil(duration / tumble) + 1));
    piece.style.setProperty('--tilt', `${(Math.random() * 360).toFixed(0)}deg`);
    let tall = round ? width : width * (1.3 + Math.random() * 0.5);
    piece.style.setProperty('--w', `${width.toFixed(1)}px`);
    piece.style.setProperty('--h', `${tall.toFixed(1)}px`);
    piece.style.setProperty('--radius', round ? '50%' : '2px');
    piece.style.setProperty('--color', colors[index % colors.length] ?? 'var(--accent)');
    if (streamers) {
      tall = 80 + Math.random() * 70;
      piece.classList.add('is-streamer');
      piece.style.setProperty('--w', '22px');
      piece.style.setProperty('--h', `${tall.toFixed(0)}px`);
      piece.innerHTML =
        '<svg viewBox="0 0 22 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
        '<path d="M11 2 Q22 12 11 22 T11 42 T11 62 T11 82 T11 102 T11 118"/></svg>';
    }
    ctx.layer.append(piece);
    papers.push(piece);
    falling.push({
      left: across * view.width,
      // As effects.css places them: a streamer starts higher, being longer.
      top: streamers ? -160 : -30,
      width: streamers ? 22 : width,
      height: tall,
      delay: delay * 1000,
      duration: duration * 1000,
      fall,
      drift,
      sway: swing,
      swayMs: sway * 1000,
      streamer: streamers,
    });
  }
  inviteCat(ctx.layer, view, Math.random, (room, dice, pin) => {
    const plan = planConfettiCat(falling, room, dice, pin);
    if (plan) playConfettiCat(ctx.layer, papers, plan, ctx.audio);
  });
}

/** Two cannons in the bottom corners fire twice; the paper flies up in an arc and falls. */
function fireConfettiCannons(ctx: CelebrationContext): void {
  const colors = ['var(--accent)', 'var(--filled)', 'var(--board)', '#f4b942', '#2a9d8f'];
  const width = ctx.layer.clientWidth || window.innerWidth;
  const height = ctx.layer.clientHeight || window.innerHeight;
  const salvo = 26;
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
  for (let index = 0; index < 26; index += 1) {
    const star = document.createElement('span');
    star.className = 'shooting-star';
    star.style.setProperty('--x', `${(Math.random() * 70).toFixed(1)}%`);
    star.style.setProperty('--y', `${(Math.random() * 45).toFixed(1)}%`);
    star.style.setProperty('--angle', `${(16 + Math.random() * 20).toFixed(1)}deg`);
    star.style.setProperty('--len', `${(90 + Math.random() * 110).toFixed(0)}px`);
    star.style.setProperty('--travel', `${(width * (0.35 + Math.random() * 0.3)).toFixed(0)}px`);
    star.style.setProperty('--delay', `${(Math.random() * 4.2).toFixed(2)}s`);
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
 * Each rocket climbs with a white glow, flashes, and opens into a ring of sparks that slow
 * down and fall, behind a white halo.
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
    clamp(Math.min(width, height) * 0.24, 96, 230) * (finale ? 0.7 : hearts || willow ? 1.15 : 1);
  const rise = 0.8;
  const sparks = willow ? 26 : hearts ? 24 : finale ? 14 : 18;
  const bursts = finale ? 16 : 7;
  // When and where each one opens, for the cat that may be watching from the win sheet (cat-visits.ts).
  const bangs: FireworkBurst[] = [];
  for (let burstIndex = 0; burstIndex < bursts; burstIndex += 1) {
    const burst = document.createElement('span');
    burst.className = 'firework-burst';
    const x = 12 + Math.random() * 76;
    const y = 15 + Math.random() * 40;
    const color = colors[burstIndex % colors.length] ?? 'var(--accent)';
    const burstDelay = burstIndex * (finale ? 0.24 : 0.5) + Math.random() * 0.2;
    bangs.push({ at: (burstDelay + rise) * 1000, x: (x / 100) * width });
    // Each rocket pops as it bursts open.
    window.setTimeout(() => {
      if (ctx.sheetOpen()) ctx.audio.playEffect('pop');
    }, (burstDelay + rise) * 1000);
    burst.style.setProperty('--x', `${x.toFixed(1)}%`);
    burst.style.setProperty('--y', `${y.toFixed(1)}%`);
    burst.style.setProperty('--spark', color);
    burst.style.setProperty('--burst-delay', `${burstDelay.toFixed(2)}s`);
    burst.style.setProperty('--rise', `${rise}s`);
    burst.style.setProperty('--halo', `${(radius * 2.3).toFixed(0)}px`);
    const halo = document.createElement('span');
    halo.className = 'firework-halo';
    burst.append(halo);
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
      spark.style.setProperty('--size', `${(5.5 + Math.random() * 4.5).toFixed(1)}px`);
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
  inviteCat(ctx.layer, { width, height }, Math.random, (room, dice, pin) => {
    const plan = planFireworkCat(bangs, room, dice, pin);
    if (plan) playSheetCat(ctx.layer, plan, 0, ctx.audio);
  });
}

const BRAVO_WORDS = ['Bravo', 'Well done', 'Nice work', 'Hooray'] as const;

/**
 * A rubber stamp lands on the board with a thump and stays up long enough to read: the round
 * Solved stamp, a square one with a word of praise, or both, one after the other. Or a cat adds
 * its own mark: an arm comes down and presses an inked paw print beside the Solved stamp
 * (paw-stamp.ts).
 */
function buildStamp(ctx: CelebrationContext, variant: WinVariant<'stamp'>): void {
  if (variant === 'paw-print') {
    const plan = planPawStamp(viewOf(ctx), Math.random);
    pressStamp(ctx, 'Solved', 0, false, plan.stamp);
    // The stamp starts to drop when the win sheet opens, and the paw keeps time with it.
    whenSheetOpens(ctx.layer, () => playPawStamp(ctx.layer, plan, ctx.audio));
    return;
  }
  const praise = BRAVO_WORDS[Math.floor(Math.random() * BRAVO_WORDS.length)] ?? 'Bravo';
  if (variant === 'bravo') pressStamp(ctx, praise, 0, true);
  else pressStamp(ctx, 'Solved', 0, false, variant === 'double' ? 'above' : 'alone');
  if (variant === 'double') pressStamp(ctx, praise, 620, true, 'below');
}

/** `place` is one of the usual places, or the middle of the stamp in percent of the page. */
function pressStamp(
  ctx: CelebrationContext,
  text: string,
  delay: number,
  square: boolean,
  place: 'alone' | 'above' | 'below' | { x: number; y: number } = 'alone',
): void {
  const stamp = document.createElement('div');
  stamp.className = square ? 'stamp-mark is-square' : 'stamp-mark';
  stamp.style.animationDelay = `${delay}ms`;
  stamp.style.setProperty('--stamp-tilt', `${(-16 + Math.random() * 12).toFixed(1)}deg`);
  // Two stamps go one above the other, a little to either side, so both words can be read.
  const [x, y, spread] =
    typeof place === 'string'
      ? ({ alone: [50, 40, 16], above: [42, 27, 4], below: [57, 55, 4] }[place] as [number, number, number])
      : [place.x, place.y, 0];
  const near = (middle: number) => `${(middle + (Math.random() - 0.5) * spread).toFixed(1)}%`;
  stamp.style.left = near(x);
  stamp.style.top = near(y);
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
  const count = mixed ? 22 : 20;
  // What the cat needs to know of each balloon, to find it in the air (cat-visits.ts).
  const rising: RisingBalloon[] = [];
  const bunch: HTMLElement[] = [];
  for (let index = 0; index < count; index += 1) {
    const size = mixed
      ? index % 4 === 0
        ? 84 + Math.random() * 36
        : 22 + Math.random() * 18
      : 32 + Math.random() * 30;
    const balloon = document.createElement('span');
    balloon.className = 'balloon';
    const left = ((index + 0.15 + Math.random() * 0.7) / count) * width;
    const drift = (Math.random() - 0.5) * 90;
    const delay = Math.random() * (mixed ? 2800 : 1800);
    const duration = (mixed ? 3000 : 2300) + Math.random() * 1100;
    rising.push({ left, size, delay, duration, rise: height + size * 2, drift });
    bunch.push(balloon);
    balloon.style.left = `${left.toFixed(0)}px`;
    balloon.style.top = `${height.toFixed(0)}px`;
    balloon.style.setProperty('--size', `${size.toFixed(1)}px`);
    balloon.style.setProperty('--rise', `${(height + size * 2).toFixed(0)}px`);
    balloon.style.setProperty('--drift', `${drift.toFixed(0)}px`);
    balloon.style.setProperty('--delay', `${delay.toFixed(0)}ms`);
    balloon.style.setProperty('--duration', `${duration.toFixed(0)}ms`);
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
  // Now and then a cat on the win sheet pats at them as they pass, and may pop one.
  inviteCat(ctx.layer, { width, height }, Math.random, (room, dice, pin) => {
    const plan = planBalloonCat(rising, room, dice, pin);
    if (plan) playBalloonCat(ctx.layer, bunch, plan, room, ctx.audio);
  });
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
  for (let index = 0; index < 60; index += 1) {
    const sparkle = document.createElement('span');
    sparkle.className = 'soft-sparkle';
    sparkle.style.setProperty('--x', `${(4 + Math.random() * 92).toFixed(1)}%`);
    sparkle.style.setProperty('--y', `${(5 + Math.random() * 85).toFixed(1)}%`);
    sparkle.style.setProperty('--delay', `${(Math.random() * 3.4).toFixed(2)}s`);
    sparkle.style.setProperty('--duration', `${(1.9 + Math.random() * 1.5).toFixed(2)}s`);
    if (variant === 'halo') {
      // Two rings, lit one sparkle after another in opposite directions.
      const inner = index % 3 === 0;
      const angle = (index / 60) * Math.PI * 2;
      const reach = inner ? 0.6 : 1;
      sparkle.style.setProperty('--x', `${(50 + Math.cos(angle) * 40 * reach).toFixed(1)}%`);
      sparkle.style.setProperty('--y', `${(40 + Math.sin(angle) * 30 * reach).toFixed(1)}%`);
      const turn = index / 60;
      sparkle.style.setProperty('--delay', `${((inner ? 1 - turn : turn) * 1.8).toFixed(2)}s`);
      sparkle.style.setProperty('--duration', '1.80s');
    } else if (variant === 'sweep') {
      const along = (index + Math.random()) / 60;
      sparkle.style.setProperty('--x', `${(3 + along * 94).toFixed(1)}%`);
      sparkle.style.setProperty('--delay', `${(along * 2.2).toFixed(2)}s`);
      sparkle.style.setProperty('--duration', '1.60s');
    }
    sparkle.style.setProperty('--size', `${(8 + Math.random() * 8).toFixed(1)}px`);
    sparkle.style.setProperty('--spark', colors[index % colors.length] ?? 'var(--accent)');
    ctx.layer.append(sparkle);
  }
}
