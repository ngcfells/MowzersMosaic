/** Spring's holidays under the sea, with the crabs and the snail cat. */
import type { CelebrationContext } from '../../ui/celebrations';
import { playUnderSea, seaHat, svg, type Random } from '../../ui/season-kit';
import { heartSvg } from './cupid';
import { eggSvg } from './eggs';
import { flagSvg } from './flag';
import { COIN_SVG, POT_SVG } from './gold';
import { BUNNY_EARS, GREEN_HAT, TRICORN } from './hats';
import { shamrock } from './patrick-wins';
import { roseSvg } from './valentine-wins';

/** Two hearts on springs, 60 x 52. */
const HEART_BAND = svg('0 0 60 52', '<path d="M8 43 C16 33 44 33 52 43" fill="none" stroke="#7a1030" stroke-width="4" stroke-linecap="round"/><path d="M17 36 q-4 -4 1 -7 q-5 -3 -1 -7 M43 36 q4 -4 -1 -7 q5 -3 1 -7" fill="none" stroke="#9aa0ac" stroke-width="2"/><g fill="#e5325f" stroke="#7a1030" stroke-width="1.8" stroke-linejoin="round"><path d="M16 24 C6 17 4 12 6 8 C9 3 15 5 16 10 C17 5 23 3 26 8 C28 12 26 17 16 24 Z M44 24 C34 17 32 12 34 8 C37 3 43 5 44 10 C45 5 51 3 54 8 C56 12 54 17 44 24 Z"/></g>');

export function playValentineSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy Valentine’s Day!',
    words: 'is-valentine',
    hat: HEART_BAND,
    props: [0.06, 0.18, 0.37, 0.64, 0.84, 0.95].map((at, index) => ({ html: roseSvg(index), at, height: 0.34 + (index % 3) * 0.06, wide: 0.5 })),
    drift: { count: 20, size: [12, 24], up: true, make: (index) => ({ className: 'sea-heart', html: heartSvg(['#e5325f', '#f7a1b7', '#ff6f91'][index % 3]!) }) },
    sounds: [1800, 2400, 3000, 3600, 4200].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}

export function playPresidentsSea(ctx: CelebrationContext, random: Random = Math.random): void {
  const pole = (right: boolean) => svg('0 0 64 100', `<path d="M${right ? 60 : 4} 0 V101" stroke="#33200f" stroke-width="4.4" stroke-linecap="round"/><path d="M${right ? 60 : 4} 0 V101" stroke="#c89455" stroke-width="2.2" stroke-linecap="round"/><svg x="${right ? 0 : 6}" y="4" width="54" height="36">${flagSvg(right)}</svg>`);
  playUnderSea(ctx, {
    greeting: 'Happy Presidents’ Day!',
    words: 'is-presidents',
    hat: seaHat(TRICORN),
    props: [{ html: pole(false), at: 0.18, height: 0.6, wide: 0.64 }, { html: pole(true), at: 0.82, height: 0.6, wide: 0.64 }],
    drift: { count: 24, size: [7, 13], up: true, make: (index) => ({ className: 'sea-bead', color: ['#d1453c', '#ffffff', '#5b7fd0'][index % 3]! }) },
    sounds: [1800, 2030, 2260, 2720, 2950, 3180, 3640, 3870, 4100].map((at) => ({ at, sound: 'snare' as const })),
  }, random);
}

export function playPatrickSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy St. Patrick’s Day!',
    words: 'is-patrick',
    hat: seaHat(GREEN_HAT),
    props: [{ html: POT_SVG, at: 0.12, height: 0.3, wide: 60 / 56 }, { html: POT_SVG, at: 0.9, height: 0.24, wide: 60 / 56 }],
    drift: { count: 24, size: [14, 25], make: (index) => (index % 3 === 0 ? { className: 'sea-coin', html: COIN_SVG } : { className: 'sea-shamrock', html: shamrock(['#3f9b52', '#64b56a'][index % 2]!) }) },
    sounds: [{ at: 1800, sound: 'fiddle' }, { at: 2140, sound: 'fiddle' }, { at: 2480, sound: 'coin' }, { at: 2820, sound: 'fiddle' }, { at: 3160, sound: 'fiddle' }, { at: 3500, sound: 'coin' }, { at: 3840, sound: 'fiddle' }],
  }, random);
}

export function playEasterSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy Easter!',
    words: 'is-easter',
    hat: seaHat(BUNNY_EARS),
    props: [0.05, 0.17, 0.36, 0.64, 0.82, 0.95].map((at, index) => ({ html: eggSvg(index), at, height: 0.2 + (index % 3) * 0.05, wide: 40 / 52 })),
    drift: { count: 22, size: [8, 14], make: (index) => ({ className: 'season-petal', color: ['#ffd9e6', '#fff3a8', '#cfc3f0', '#c7e8d2'][index % 4]! }) },
    sounds: [{ at: 1900, sound: 'hop' }, { at: 2500, sound: 'hop' }, { at: 3100, sound: 'cheep' }, { at: 3700, sound: 'hop' }],
  }, random);
}
