import type { AudioEngine } from '../audio/engine';
import type { Puzzle } from '../game/types';
import { clamp } from '../math';
import { playHolidayWin } from './holiday';
import type { WinEffect } from './settings';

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

/**
 * Draw one win effect into the layer and play its sounds. The caller picks
 * the effect (Random is resolved first) and skips this under reduced motion.
 */
export function playWinEffect(
  effect: Exclude<WinEffect, 'random' | 'none'>,
  ctx: CelebrationContext,
): void {
  if (effect === 'confetti') buildConfetti(ctx);
  else if (effect === 'stars') buildShootingStars(ctx);
  else if (effect === 'fireworks') buildFireworks(ctx);
  else if (effect === 'stamp') buildStamp(ctx);
  else if (effect === 'splat') buildPaintSplash(ctx);
  else if (effect === 'wave') buildTileWave(ctx);
  else if (effect === 'reveal') buildPictureReveal(ctx);
  else if (effect === 'balloons') buildBalloons(ctx);
  else if (effect === 'holiday') {
    playHolidayWin(ctx.layer, {
      width: ctx.layer.clientWidth || window.innerWidth,
      height: ctx.layer.clientHeight || window.innerHeight,
    });
    ctx.audio.playSleighBells(2.2);
  } else buildSparkles(ctx);
}

/** Paper confetti drifts from above the top edge to below the bottom edge, tumbling as it goes. */
function buildConfetti(ctx: CelebrationContext): void {
  const colors = ['var(--accent)', 'var(--filled)', 'var(--board)', 'var(--ink)'];
  const pieces = 28;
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
    ctx.layer.append(piece);
  }
}

/** Shooting stars streak down and to the right, tail trailing behind the bright head. */
function buildShootingStars(ctx: CelebrationContext): void {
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
    ctx.layer.append(star);
  }
}

/** Each rocket climbs, flashes, and opens into a ring of sparks that slow down and fall. */
function buildFireworks(ctx: CelebrationContext): void {
  const colors = ['#f4b942', '#e76f51', '#2a9d8f', '#9b5de5', '#f15bb5', '#ffffff'];
  const width = ctx.layer.clientWidth || window.innerWidth;
  const height = ctx.layer.clientHeight || window.innerHeight;
  const radius = clamp(Math.min(width, height) * 0.16, 70, 150);
  const rise = 0.8;
  const sparks = 18;
  for (let burstIndex = 0; burstIndex < 4; burstIndex += 1) {
    const burst = document.createElement('span');
    burst.className = 'firework-burst';
    const x = 12 + Math.random() * 76;
    const y = 15 + Math.random() * 40;
    const color = colors[burstIndex % colors.length] ?? 'var(--accent)';
    const burstDelay = burstIndex * 0.5 + Math.random() * 0.2;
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
      spark.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
      spark.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(1)}px`);
      spark.style.setProperty('--drop', `${(40 + Math.random() * 50).toFixed(0)}px`);
      spark.style.setProperty('--size', `${(4 + Math.random() * 4).toFixed(1)}px`);
      spark.style.setProperty('--spark', color);
      spark.style.setProperty('--delay', `${(burstDelay + rise + Math.random() * 0.05).toFixed(2)}s`);
      spark.style.setProperty('--duration', `${(1.7 + Math.random() * 0.8).toFixed(2)}s`);
      burst.append(spark);
    }
    ctx.layer.append(burst);
  }
}

/** A round rubber stamp lands on the board with a thump, and its ink fades away. */
function buildStamp(ctx: CelebrationContext): void {
  const stamp = document.createElement('div');
  stamp.className = 'stamp-mark';
  stamp.style.setProperty('--stamp-tilt', `${(-16 + Math.random() * 12).toFixed(1)}deg`);
  stamp.style.left = `${(38 + Math.random() * 24).toFixed(1)}%`;
  stamp.style.top = `${(32 + Math.random() * 22).toFixed(1)}%`;
  const word = document.createElement('span');
  word.className = 'stamp-word';
  word.textContent = 'Solved';
  const sub = document.createElement('span');
  sub.className = 'stamp-sub';
  sub.textContent = 'Mosaic Plus';
  stamp.append(word, sub);
  ctx.layer.append(stamp);
  // The stamp meets the paper a moment after it starts to drop.
  window.setTimeout(() => ctx.audio.playEffect('stamp'), 210);
}

/** A drop of paint lands on the mosaic and spreads, with two smaller drops and spray. */
function buildPaintSplash(ctx: CelebrationContext): void {
  const width = ctx.layer.clientWidth || window.innerWidth;
  const height = ctx.layer.clientHeight || window.innerHeight;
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

/** A wave of small mosaic tiles rolls across the page, each one lifting and settling. */
function buildTileWave(ctx: CelebrationContext): void {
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
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const tile = document.createElement('span');
      tile.className = 'wave-tile';
      tile.style.left = `${(col * step + (row % 2 === 1 ? step / 2 : 0)).toFixed(1)}px`;
      tile.style.top = `${(bandTop + row * size * 0.9 - size / 2).toFixed(1)}px`;
      tile.style.width = `${size.toFixed(1)}px`;
      tile.style.height = `${size.toFixed(1)}px`;
      tile.style.setProperty('--delay', `${col * stagger + row * stagger * 0.5}ms`);
      tile.style.setProperty('--tilt', `${(-14 + Math.random() * 28).toFixed(1)}deg`);
      tile.style.setProperty('--lift', `${(size * (0.9 + row * 0.25)).toFixed(1)}px`);
      tile.style.setProperty(
        '--color',
        colors[(col + row) % colors.length] ?? 'var(--accent)',
      );
      ctx.layer.append(tile);
    }
  }
  window.setTimeout(() => ctx.audio.playEffect('wave'), 140);
}

/** The finished mosaic develops into a framed print, holds, then lifts away. */
function buildPictureReveal(ctx: CelebrationContext): void {
  const puzzle = ctx.puzzle;
  if (!puzzle) return;
  const print = document.createElement('figure');
  print.className = 'reveal-print';
  const art = document.createElement('div');
  art.className = 'reveal-art';
  art.style.gridTemplateColumns = `repeat(${puzzle.width}, 1fr)`;
  for (const value of puzzle.solution) {
    const cell = document.createElement('span');
    cell.className = value === 1 ? 'reveal-cell is-filled' : 'reveal-cell';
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

/** A bunch of balloons rises past the board, swaying on their strings. */
function buildBalloons(ctx: CelebrationContext): void {
  const height = ctx.layer.clientHeight || window.innerHeight;
  const width = ctx.layer.clientWidth || window.innerWidth;
  const colors = [
    'var(--accent)',
    'color-mix(in srgb, var(--accent) 55%, #f4b942)',
    'color-mix(in srgb, var(--accent) 45%, #2a9d8f)',
    'color-mix(in srgb, var(--accent) 50%, #7b6fd0)',
  ];
  const count = 12;
  for (let index = 0; index < count; index += 1) {
    const size = 32 + Math.random() * 30;
    const balloon = document.createElement('span');
    balloon.className = 'balloon';
    balloon.style.left = `${(((index + 0.15 + Math.random() * 0.7) / count) * width).toFixed(0)}px`;
    balloon.style.top = `${height.toFixed(0)}px`;
    balloon.style.setProperty('--size', `${size.toFixed(1)}px`);
    balloon.style.setProperty('--rise', `${(height + size * 2).toFixed(0)}px`);
    balloon.style.setProperty('--drift', `${((Math.random() - 0.5) * 90).toFixed(0)}px`);
    balloon.style.setProperty('--delay', `${(Math.random() * 450).toFixed(0)}ms`);
    balloon.style.setProperty('--duration', `${(2300 + Math.random() * 1100).toFixed(0)}ms`);
    balloon.style.setProperty('--sway', `${(1800 + Math.random() * 900).toFixed(0)}ms`);
    balloon.style.setProperty('--tilt', `${(-5 + Math.random() * 10).toFixed(1)}deg`);
    balloon.style.setProperty('--string', `${(size * (1.1 + Math.random() * 0.6)).toFixed(0)}px`);
    balloon.style.setProperty('--balloon', colors[index % colors.length] ?? 'var(--accent)');
    balloon.innerHTML =
      '<span class="balloon-sway"><span class="balloon-skin"></span>' +
      '<span class="balloon-knot"></span><span class="balloon-string"></span></span>';
    ctx.layer.append(balloon);
  }
  // A rubbery squeak as the bunch goes by.
  window.setTimeout(() => ctx.audio.playEffect('squeak'), 300);
}

/** Soft four-point sparkles twinkle in place, drifting up a little as they glow. */
function buildSparkles(ctx: CelebrationContext): void {
  const colors = ['var(--accent)', 'var(--ink)', 'var(--board)', 'var(--filled)'];
  for (let index = 0; index < 36; index += 1) {
    const sparkle = document.createElement('span');
    sparkle.className = 'soft-sparkle';
    sparkle.style.setProperty('--x', `${(4 + Math.random() * 92).toFixed(1)}%`);
    sparkle.style.setProperty('--y', `${(5 + Math.random() * 85).toFixed(1)}%`);
    sparkle.style.setProperty('--delay', `${(Math.random() * 2.2).toFixed(2)}s`);
    sparkle.style.setProperty('--duration', `${(1.9 + Math.random() * 1.5).toFixed(2)}s`);
    sparkle.style.setProperty('--size', `${(8 + Math.random() * 8).toFixed(1)}px`);
    sparkle.style.setProperty('--spark', colors[index % colors.length] ?? 'var(--accent)');
    ctx.layer.append(sparkle);
  }
}
