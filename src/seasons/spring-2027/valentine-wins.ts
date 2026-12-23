/**
 * The win effects of Valentine's Day:
 *
 * - Roses: a row of roses grows on the win sheet and opens, from the middle outwards, while petals drift down.
 * - Sweethearts: two cats walk in from the sides and put their heads together, and a big heart of small ones is drawn
 *   above them.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSideSvg } from '../../ui/pets';
import { animate, fixedBox, showWords } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { heartSvg } from './cupid';
import { openScene } from '../../ui/season-kit';

type Random = () => number;

export const ROSES_MS = 7800;
export const FIRST_ROSE = 900;
export const ROSE_OPENS_MS = 900;
export const SWEETHEARTS_MS = 7800;
/** The cats have met by now. */
export const MET_AT = 2100;
export const HEARTS_AT = 2350;
export const HEART_EVERY = 70;
/** The words take this much height. */
const WORDS = 44;
/** A rose's width for a height of one. */
export const ROSE_ASPECT = 0.5;
const CAT_ASPECT = 0.6;
const GREETING = 'Happy Valentine’s Day!';

const ROSE_COLORS = [
  ['#d3264f', '#8d0f31', '#f0587c'],
  ['#f28aa5', '#b13f62', '#ffc0cf'],
  ['#8f1838', '#550a20', '#bf3a5c'],
] as const;

export interface RosesPlan {
  wordsY: number;
  roses: { x: number; height: number; color: number; opens: number; lean: number }[];
}

export function planRoses(view: Size, floor: number, random: Random = Math.random): RosesPlan {
  const wordsY = Math.max(WORDS / 2 + 4, floor * 0.13);
  const tallest = clamp(Math.min(floor - wordsY - WORDS / 2 - 8, view.width * 0.42), 50, 260);
  const count = clamp(Math.round((view.width * 0.96) / (tallest * ROSE_ASPECT * 0.82)), 3, 13);
  const lane = (view.width * 0.96 - tallest * ROSE_ASPECT * 0.3) / count;
  const middle = (count - 1) / 2;
  const first = Math.floor(random() * ROSE_COLORS.length);
  return {
    wordsY,
    roses: Array.from({ length: count }, (_, index) => ({
      x: view.width / 2 + (index - middle) * lane,
      height: tallest * (index % 2 === 0 ? 0.94 : 0.72) * (1 - random() * 0.07),
      color: (first + index) % ROSE_COLORS.length,
      opens: FIRST_ROSE + Math.abs(index - middle) * Math.min(330, 2300 / Math.max(1, middle)),
      lean: (random() - 0.5) * 7,
    })),
  };
}

/** A rose on its stem, 50 x 100. The petals are `rose-petal` groups, the outer ones first, that open about (25, 24). */
export function roseSvg(color: number): string {
  const [red, dark, light] = ROSE_COLORS[color % ROSE_COLORS.length]!;
  const petal = (d: string, fill: string) => `<g class="rose-petal"><path d="${d}" fill="${fill}" stroke="${dark}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  const leaf = (d: string) => `<path d="${d}" fill="#3f8a4c" stroke="#1d4a28" stroke-width="1.4" stroke-linejoin="round"/>`;
  return (
    '<svg viewBox="0 0 50 100" aria-hidden="true" focusable="false">' +
    '<path d="M25 40 C27 60 24 80 25 101" fill="none" stroke="#1d4a28" stroke-width="4.4"/><path d="M25 40 C27 60 24 80 25 101" fill="none" stroke="#4d9a58" stroke-width="2.2"/>' +
    leaf('M25.6 72 C32 60 41 58 47 61 C44 70 36 76 25.6 72 Z') +
    leaf('M25 86 C18 74 9 73 3 77 C7 85 15 90 25 86 Z') +
    '<path d="M27 71.600 C34 67 39 64 44 62.500 M24 85 C17 81 11 79 6 78.500" fill="none" stroke="#1d4a28" stroke-width="0.9"/>' +
    leaf('M25 45 C18 44 14 40 12 34 L25 38 L38 34 C36 40 32 44 25 45 Z') +
    petal('M25 41 C12 42 4 34 5 23 C6 15 11 12 16 14 C18 24 21 32 25 41 Z', red) +
    petal('M25 41 C38 42 46 34 45 23 C44 15 39 12 34 14 C32 24 29 32 25 41 Z', red) +
    petal('M11 17 C11 7 19 3 25 5 C31 3 39 7 39 17 C34 25 16 25 11 17 Z', dark) +
    petal('M25 41 C15 39 9 30 11 19 C17 21 23 26 27 34 Z', light) +
    petal('M25 41 C35 39 42 29 39 18 C31 21 24 28 21 37 Z', red) +
    petal('M15 16 C17 9 33 9 35 16 C34 25 29 28 25 28 C21 28 16 25 15 16 Z', red) +
    `<path d="M19 16 C21 12 30 12 31 16.500 C31 21 23 22 22.500 18 C22.500 15.500 27.500 15 28 17.500" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linecap="round"/></svg>`
  );
}

export function playRoses(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-roses', ROSES_MS, (scene, view, floor) => {
    const plan = planRoses(view, floor, random);
    const petals = clamp(Math.round(view.width / 22), 14, 46);
    for (let index = 0; index < petals; index += 1) {
      const petal = document.createElement('i');
      const size = 8 + random() * 9;
      petal.className = 'rose-fall';
      petal.style.cssText = `left:${(((index + random()) / petals) * 100).toFixed(1)}%;width:${size.toFixed(1)}px;height:${(size * 0.8).toFixed(1)}px;background:${ROSE_COLORS[index % ROSE_COLORS.length]![index % 2 === 0 ? 0 : 2]}`;
      scene.append(petal);
      const drift = (random() - 0.5) * 120;
      const turn = 200 + random() * 260;
      animate(
        petal,
        [
          { transform: 'translate(0, -20px) rotate(0deg)', opacity: 0 },
          { transform: `translate(${(drift * 0.8).toFixed(0)}px, ${(floor * 0.35).toFixed(0)}px) rotate(${(turn * 0.35).toFixed(0)}deg)`, opacity: 0.95, offset: 0.36 },
          { transform: `translate(${(drift * 0.2).toFixed(0)}px, ${(floor * 0.7).toFixed(0)}px) rotate(${(turn * 0.7).toFixed(0)}deg)`, opacity: 0.95, offset: 0.7 },
          { transform: `translate(${drift.toFixed(0)}px, ${(floor + 10).toFixed(0)}px) rotate(${turn.toFixed(0)}deg)`, opacity: 0 },
        ],
        1300 + random() * 2800,
        3000 + random() * 600,
      );
    }
    // The low ones stand in front.
    for (const { x, height, color, opens, lean } of [...plan.roses].sort((a, b) => b.height - a.height)) {
      const rose = fixedBox('rose', x, floor - height / 2 + 2, height * ROSE_ASPECT, height);
      rose.innerHTML = roseSvg(color);
      scene.append(rose);
      animate(rose, [{ transform: 'scale(0.6, 0)' }, { transform: 'scale(1.02, 1.05)', offset: 0.75 }, { transform: 'none' }], opens - 750, 1000, 'ease-out');
      animate(rose, [{ rotate: `${-lean}deg` }, { rotate: `${lean}deg` }, { rotate: `${-lean}deg` }], 0, 2600, 'ease-in-out', 3);
      // A bud first: each ring of petals opens a little after the one inside it.
      for (const [index, petal] of [...rose.querySelectorAll('.rose-petal')].entries()) {
        const outer = 5 - index;
        animate(petal, [{ transform: `scale(${(0.42 - outer * 0.05).toFixed(2)}, 0.62)` }, { transform: 'scale(1.06)', offset: 0.7 }, { transform: 'none' }], opens + outer * 60, ROSE_OPENS_MS - 300, 'ease-out');
      }
    }
    const open = Math.max(...plan.roses.map(({ opens }) => opens)) + ROSE_OPENS_MS;
    showWords(scene, plan.wordsY, GREETING, '', Math.min(open, ROSES_MS - 3400), ROSES_MS - 300, 'is-valentine');
    return [...new Set(plan.roses.map(({ opens }) => Math.round(opens)))].map((at): SoundCue => ({ at, sound: 'pluck' }));
  });
}

export interface SweetheartsPlan {
  wordsY: number;
  heart: { x: number; y: number; width: number; height: number };
  /** The small hearts that draw it, in order: from its dip down one side and the other, two at a time. */
  dots: { x: number; y: number; size: number; at: number }[];
  /** The width of a cat, and how far from the middle its own middle is once they have met. */
  cat: { width: number; apart: number };
}

/** One half of the heart curve, 32 wide and from 11.9 at the top to -17 at the tip: points as far from each other all along. */
function halfHeart(steps: number): [number, number][] {
  const fine = Array.from({ length: 401 }, (_, index): [number, number] => {
    const t = (Math.PI * index) / 400;
    return [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)];
  });
  const along = [0];
  for (let index = 1; index < fine.length; index += 1) {
    const [a, b] = [fine[index - 1]!, fine[index]!];
    along.push(along[index - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = along.at(-1)!;
  return Array.from({ length: steps + 1 }, (_, step) => fine[Math.max(0, along.findIndex((far) => far >= (total * step) / steps - 1e-6))]!);
}

export function planSweethearts(view: Size, floor: number): SweetheartsPlan {
  const wordsY = WORDS / 2 + 4;
  const room = floor - WORDS - 8;
  const catWidth = clamp(Math.min(view.width * 0.4, (room * 0.42) / CAT_ASPECT), 60, 240);
  // The ears stand a little over the box of the cat.
  const height = clamp(room - catWidth * CAT_ASPECT - 10, 24, 260);
  const width = Math.min(height * 1.12, view.width * 0.7);
  const heart = { x: view.width / 2, y: WORDS + 8 + height / 2, width, height };
  const steps = 13;
  const curve = halfHeart(steps);
  const size = clamp(width * 0.11, 9, 24);
  const dots: SweetheartsPlan['dots'] = [];
  for (let step = 0; step <= steps; step += 1) {
    const [x, y] = curve[step]!;
    const at = HEARTS_AT + step * HEART_EVERY * 1.5;
    for (const side of step === 0 || step === steps ? [1] : [-1, 1]) {
      dots.push({ x: heart.x + (side * x * (width - size)) / 32, y: heart.y - ((y + 2.55) * (height - size)) / 28.9, size, at });
    }
  }
  return { wordsY, heart, dots, cat: { width: catWidth, apart: catWidth * 0.41 } };
}

export function playSweethearts(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-sweethearts', SWEETHEARTS_MS, (scene, view, floor) => {
    const plan = planSweethearts(view, floor);
    const { heart, cat } = plan;
    const glow = fixedBox('sweet-glow', heart.x, heart.y, heart.width * 1.9, heart.height * 1.9);
    scene.append(glow);
    const drawn = plan.dots.at(-1)!.at + 300;
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], HEARTS_AT, drawn - HEARTS_AT, 'ease-in');
    const group = fixedBox('sweet-heart', heart.x, heart.y, heart.width, heart.height);
    scene.append(group);
    for (const [index, dot] of plan.dots.entries()) {
      const small = document.createElement('div');
      small.className = 'sweet-dot';
      small.style.cssText = `left:${(dot.x - dot.size / 2 - heart.x + heart.width / 2).toFixed(1)}px;top:${(dot.y - dot.size / 2 - heart.y + heart.height / 2).toFixed(1)}px;width:${dot.size.toFixed(1)}px;height:${dot.size.toFixed(1)}px`;
      small.innerHTML = heartSvg(['#e5325f', '#f7a1b7', '#a3143b'][Math.ceil(index / 2) % 3]!);
      group.append(small);
      animate(small, [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'none' }], dot.at, 340, 'ease-out');
    }
    // It beats: twice, and a rest.
    animate(group, [1, 1.07, 1, 1.07, 1, 1].map((size, index) => ({ transform: `scale(${size})`, offset: [0, 0.12, 0.26, 0.38, 0.55, 1][index]! })), drawn, 1000, 'ease-in-out', 3);

    const first = Math.floor(random() * CAT_FACES.length);
    const starts = view.width / 2 + cat.width * 0.6;
    for (const way of [1, -1] as const) {
      const walker = fixedBox('sweet-cat', view.width / 2 - way * cat.apart, floor - (cat.width * CAT_ASPECT) / 2 + 1, cat.width, cat.width * CAT_ASPECT);
      const facing = document.createElement('div');
      facing.className = 'sweet-way';
      facing.style.transform = `scaleX(${way})`;
      facing.innerHTML = catSideSvg(first + (way === 1 ? 0 : 2));
      walker.append(facing);
      scene.append(walker);
      animate(walker, [{ transform: `translateX(${(-way * (starts - cat.apart)).toFixed(1)}px)` }, { transform: 'none' }], 250, MET_AT - 250, 'ease-out');
      const steps = Math.max(2, Math.round(starts / (cat.width * 0.55)));
      for (const [index, leg] of [...facing.querySelectorAll('.pet-leg')].entries()) {
        const swing = index === 0 || index === 3 ? 20 : -20;
        animate(leg, [{ rotate: '0deg' }, { rotate: `${swing}deg` }, { rotate: `${-swing}deg` }, { rotate: '0deg' }], 250, (MET_AT - 250) / steps, 'linear', steps);
      }
      // Their heads come together, and then a slow rub.
      const face = facing.querySelector('.pet-cat-face');
      if (face) animate(face, [[0, 0], [1, 7], [0, 1], [1, 8], [0, 2], [1, 6]].map(([on, turn]) => ({ translate: `${on}px 0`, rotate: `${turn}deg` })), MET_AT - 150, 3400, 'ease-in-out');
      for (const tail of facing.querySelectorAll('.pet-tail')) animate(tail, [{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '0deg' }], MET_AT, 1300, 'ease-in-out', 4);
    }
    showWords(scene, plan.wordsY, GREETING, '', drawn - 200, SWEETHEARTS_MS - 300, 'is-valentine');
    return Array.from({ length: 5 }, (_, index): SoundCue => ({ at: HEARTS_AT + index * 260, sound: 'pluck' }));
  });
}
