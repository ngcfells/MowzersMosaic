/**
 * Winter's holidays under the sea. Christmas and Yule have theirs in christmas.ts and yule-wins.ts. For Hanukkah and Kwanzaa the sea
 * folk wear nothing on their heads, and there is no menorah and no kinara in the water: those are never a joke.
 *
 * What stands, hangs or drifts there is the sea's own: a snowman is three white sponges, a snowflake a star of plankton, a
 * lantern a jelly that glows. What the sea folk brought stays what it is, painted: dreidels, coins, drums, red envelopes.
 */
import type { CelebrationContext } from '../../ui/celebrations';
import { artSize, hangLanterns, rockGently, seaDrift, seaPile, seaThing, standStill, type PilePart } from '../../ui/sea-art';
import { playUnderSea, svg, type Random } from '../../ui/season-kit';
import { LETTER_PATHS } from './dreidels';

const KNIT_HAT = svg('0 0 60 52', '<g stroke="#1d3f66" stroke-width="2" stroke-linejoin="round"><path d="M9 38 C9 14 51 14 51 38 Z" fill="#4f8fd0"/><path d="M6 34 H54 V44 H6 Z" fill="#eaf4fc"/><circle cx="30" cy="13" r="7" fill="#ffffff"/></g><path d="M16 29 L20 25 L24 29 L20 33 Z M26 29 L30 25 L34 29 L30 33 Z M36 29 L40 25 L44 29 L40 33 Z" fill="#ffffff"/>');

export function playWinterSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy winter!',
    words: 'is-winter-sea',
    hat: KNIT_HAT,
    // The snowmen of the sea are white ball sponges, one on the other, with twigs of black coral for arms, a scarf of red
    // weed and a top shell for a hat. The flakes are stars of plankton, which sink slowly.
    more: ({ scene, view, floor, room }) => {
      standStill(scene, view, floor, room, [seaThing('snow-sponge', 0.11, 0.46), seaThing('snow-sponge', 0.9, 0.37)]);
      seaDrift(scene, view, floor, room, random, [{ name: 'plankton-star' }], { count: 24, size: [0.035, 0.07], band: [0.3, 0.95], sink: [0.06, 0.2], turn: 30 });
    },
    sounds: [{ at: 1900, sound: 'candle' }, { at: 3400, sound: 'candle' }],
  }, random);
}

/** Where the face of the painted dreidel is in its picture, in its pixels: the letter is drawn there, in the letters' own box of 48 x 48. */
const DREIDEL_FACE = [21, 57.2, 86.4, 96.7] as const;

/**
 * A wooden dreidel with one of its letters, as a part of a pile: it stands with its point in a stone, held by small
 * corals, and the stone may stand on a pillar of stones, so that the letter shows over the heads of the sea folk.
 */
function dreidel(letter: keyof typeof LETTER_PATHS, style = ''): PilePart {
  const [wide, tall] = artSize('dreidel');
  const [left, top, faceWide, faceTall] = DREIDEL_FACE;
  const share = (value: number, of: number): string => `${((value / of) * 100).toFixed(2)}%`;
  const face = `<svg viewBox="0 0 48 48" preserveAspectRatio="none" aria-hidden="true" focusable="false" style="position:absolute;left:${share(left, wide)};top:${share(top, tall)};width:${share(faceWide, wide)};height:${share(faceTall, tall)};overflow:visible"><path d="${LETTER_PATHS[letter]}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return { name: 'dreidel', style, over: face };
}

export function playHanukkahSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    // The dreidels and the coins are the sea folk's own, brought along: wood and gold, painted.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'coin-gold' }], { count: 14, size: [0.045, 0.07], band: [0.3, 0.9], sink: [0.06, 0.2], turn: 30 });
      const piles = standStill(scene, view, floor, room, [
        seaPile([dreidel('nun')], 0.07, 0.36),
        seaPile([{ name: 'sea-pillar', scale: 0.5 }, dreidel('gimel', 'filter:brightness(1.12)')], 0.34, 0.52),
        seaPile([{ name: 'sea-pillar', scale: 0.42 }, dreidel('hey')], 0.66, 0.47),
        seaPile([dreidel('shin', 'filter:brightness(1.12)')], 0.93, 0.34),
      ]);
      // Each dreidel gives with the water, about its foot; the stones under it do not.
      for (const [index, pile] of piles.entries()) {
        const top = pile.firstElementChild!.lastElementChild as HTMLElement;
        top.style.transformOrigin = '50% 97%';
        rockGently(top, 1.3, 3200 + index * 240);
      }
    },
    sounds: [{ at: 1500, sound: 'spin' }, { at: 2900, sound: 'coin' }, { at: 3700, sound: 'coin' }],
  }, random);
}

export function playKwanzaaSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    // The drums are the sea folk's own: carved wood, a skin and rope, each on a flat stone.
    more: ({ scene, view, floor, room }) => {
      const drums = standStill(scene, view, floor, room, [seaThing('drum-djembe', 0.07, 0.4), seaThing('drum-djembe', 0.36, 0.31), seaThing('drum-djembe', 0.64, 0.31), seaThing('drum-djembe', 0.93, 0.38)]);
      for (const [index, drum] of drums.entries()) rockGently(drum, 1, 3000 + index * 260);
    },
    drift: { count: 28, size: [8, 14], up: true, make: (index) => ({ className: 'sea-bead', color: ['#c8202f', '#1b1411', '#1f9a4d', '#e8b531'][index % 4]! }) },
    sounds: [1800, 2100, 2550, 2850, 3300, 3600, 4050, 4350, 4800].map((at, index) => ({ at, sound: index % 3 === 0 ? ('drum-low' as const) : ('drum-slap' as const) })),
  }, random);
}

export function playNewYearSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy Chinese New Year!',
    words: 'is-new-year',
    // The lanterns of the sea are round red jellies with gold ribs and tassels, each with a light inside. The red envelopes
    // are the sea folk's own: they sink slowly, behind the lights.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'envelope-red' }], { count: 11, size: [0.05, 0.08], band: [0.22, 0.6], sink: [0.05, 0.18], turn: 26 });
      hangLanterns(scene, view, floor, room, [0.12, 0.31, 0.5, 0.69, 0.88].map((at, index) => ({ name: 'jelly-lantern', at, up: 0.54 + Math.abs(index - 2) * 0.03, height: 0.36, light: '255 196 130', style: index % 2 === 1 ? 'filter:hue-rotate(9deg) saturate(1.1)' : '' })));
    },
    sounds: [{ at: 1700, sound: 'drum-low' }, { at: 2120, sound: 'drum-slap' }, { at: 2540, sound: 'drum-low' }, { at: 2960, sound: 'drum-slap' }, { at: 3380, sound: 'drum-low' }],
  }, random);
}
