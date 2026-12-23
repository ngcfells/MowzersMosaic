/**
 * Winter's holidays under the sea. Christmas and Yule have theirs in christmas.ts and yule-wins.ts. For Hanukkah and Kwanzaa the sea
 * folk wear nothing on their heads, and there is no menorah and no kinara in the water: those are never a joke.
 */
import type { CelebrationContext } from '../../ui/celebrations';
import { playUnderSea, svg, type Random } from '../../ui/season-kit';
import { LETTER_PATHS } from './dreidels';
import { djembe } from './drums';
import { ENVELOPE_CARD, LANTERN } from './lion';

const KNIT_HAT = svg('0 0 60 52', '<g stroke="#1d3f66" stroke-width="2" stroke-linejoin="round"><path d="M9 38 C9 14 51 14 51 38 Z" fill="#4f8fd0"/><path d="M6 34 H54 V44 H6 Z" fill="#eaf4fc"/><circle cx="30" cy="13" r="7" fill="#ffffff"/></g><path d="M16 29 L20 25 L24 29 L20 33 Z M26 29 L30 25 L34 29 L30 33 Z M36 29 L40 25 L44 29 L40 33 Z" fill="#ffffff"/>');
const SNOWMAN = svg('0 0 60 90', '<g stroke="#5f7f9f" stroke-width="2" stroke-linejoin="round"><circle cx="30" cy="66" r="22" fill="#ffffff"/><circle cx="30" cy="33" r="15" fill="#ffffff"/><path d="M18 20 H42 L40 4 H20 Z M12 21 H48" fill="#22395a"/></g><path d="M10 58 L-4 46 M50 58 L64 46" stroke="#6b4a2a" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="30" r="2" fill="#1b2635"/><circle cx="35" cy="30" r="2" fill="#1b2635"/><path d="M30 34 L42 37 L30 38 Z" fill="#ef8b2c"/><path d="M18 46 C24 51 36 51 42 46 L42 51 C36 56 24 56 18 51 Z" fill="#c8303a"/><circle cx="30" cy="62" r="2" fill="#1b2635"/><circle cx="30" cy="71" r="2" fill="#1b2635"/>');
const FLAKE = svg('-12 -12 24 24', `<g stroke="#ffffff" stroke-width="2" stroke-linecap="round">${[0, 60, 120].map((turn) => `<path transform="rotate(${turn})" d="M0 -10 V10 M-3 -8 L0 -5 L3 -8 M-3 8 L0 5 L3 8"/>`).join('')}</g>`);

export function playWinterSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy winter!',
    words: 'is-winter-sea',
    hat: KNIT_HAT,
    props: [{ html: SNOWMAN, at: 0.11, height: 0.42, wide: 60 / 90 }, { html: SNOWMAN, at: 0.9, height: 0.33, wide: 60 / 90 }],
    drift: { count: 34, size: [11, 20], make: () => ({ className: 'sea-flake', html: FLAKE }) },
    sounds: [{ at: 1900, sound: 'candle' }, { at: 3400, sound: 'candle' }],
  }, random);
}

/** A wooden dreidel with one of its letters, 60 x 92. */
const dreidel = (letter: keyof typeof LETTER_PATHS, color: string): string =>
  svg('0 0 60 92', `<g stroke="#13235c" stroke-width="2" stroke-linejoin="round"><path d="M27 2 H33 V20 H27 Z" fill="#e7c37e"/><path d="M6 20 H54 V62 L30 90 L6 62 Z" fill="${color}"/><path d="M6 62 H54" fill="none"/></g><g transform="translate(6 17)" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${LETTER_PATHS[letter]}"/></g>`);
const GOLD_COIN = svg('0 0 40 40', '<circle cx="20" cy="20" r="17.5" fill="#f2c14e" stroke="#80560b" stroke-width="2.6"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#c48d1c" stroke-width="1.8"/><path d="M20 11 L27.8 24.5 H12.2 Z M20 29 L12.2 15.5 H27.8 Z" fill="none" stroke="#9a6a10" stroke-width="1.8" stroke-linejoin="round"/>');

export function playHanukkahSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy Hanukkah!',
    words: 'is-hanukkah',
    props: [
      { html: dreidel('nun', '#2f58b8'), at: 0.08, height: 0.3, wide: 60 / 92 },
      { html: dreidel('gimel', '#3c6bd0'), at: 0.36, height: 0.22, wide: 60 / 92 },
      { html: dreidel('hey', '#2f58b8'), at: 0.65, height: 0.2, wide: 60 / 92 },
      { html: dreidel('shin', '#3c6bd0'), at: 0.93, height: 0.28, wide: 60 / 92 },
    ],
    drift: { count: 20, size: [14, 24], make: () => ({ className: 'sea-coin', html: GOLD_COIN }) },
    sounds: [{ at: 1500, sound: 'spin' }, { at: 2900, sound: 'coin' }, { at: 3700, sound: 'coin' }],
  }, random);
}

export function playKwanzaaSea(ctx: CelebrationContext, random: Random = Math.random): void {
  const drum = svg('0 0 34 48', djembe(0, 0));
  playUnderSea(ctx, {
    greeting: 'Happy Kwanzaa!',
    words: 'is-kwanzaa-sea',
    props: [
      { html: drum, at: 0.07, height: 0.34, wide: 34 / 48 },
      { html: drum, at: 0.36, height: 0.24, wide: 34 / 48 },
      { html: drum, at: 0.64, height: 0.24, wide: 34 / 48 },
      { html: drum, at: 0.93, height: 0.32, wide: 34 / 48 },
    ],
    drift: { count: 28, size: [8, 14], up: true, make: (index) => ({ className: 'sea-bead', color: ['#c8202f', '#1b1411', '#1f9a4d', '#e8b531'][index % 4]! }) },
    sounds: [1800, 2100, 2550, 2850, 3300, 3600, 4050, 4350, 4800].map((at, index) => ({ at, sound: index % 3 === 0 ? ('drum-low' as const) : ('drum-slap' as const) })),
  }, random);
}

export function playNewYearSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy Chinese New Year!',
    words: 'is-new-year',
    props: [0.12, 0.31, 0.5, 0.69, 0.88].map((at, index) => ({ html: LANTERN, at, height: 0.27, wide: 60 / 84, up: 0.68 - Math.abs(index - 2) * -0.03 })),
    drift: { count: 16, size: [15, 24], make: () => ({ className: 'sea-envelope', html: ENVELOPE_CARD }) },
    sounds: [{ at: 1700, sound: 'drum-low' }, { at: 2120, sound: 'drum-slap' }, { at: 2540, sound: 'drum-low' }, { at: 2960, sound: 'drum-slap' }, { at: 3380, sound: 'drum-low' }],
  }, random);
}
