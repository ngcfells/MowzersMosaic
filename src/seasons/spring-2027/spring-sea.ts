/**
 * Spring's holidays under the sea, with the crabs and the snail cat. What stands and drifts there is the sea's own: roses are
 * anemones, hearts small jellies, shamrocks a three-lobed weed, eggs a cowrie, an urchin's shell and a sponge. What the sea
 * folk brought stays what it is, painted: the flags, the pots of gold and the coins.
 */
import type { CelebrationContext } from '../../ui/celebrations';
import { seaArt, seaDrift, seaGrowth, seaPile, seaThing, standStill, sway } from '../../ui/sea-art';
import { playUnderSea, seaHat, svg, type Random } from '../../ui/season-kit';
import { BUNNY_EARS, GREEN_HAT, TRICORN } from './hats';

/** Two hearts on springs, 60 x 52. */
const HEART_BAND = svg('0 0 60 52', '<path d="M8 43 C16 33 44 33 52 43" fill="none" stroke="#7a1030" stroke-width="4" stroke-linecap="round"/><path d="M17 36 q-4 -4 1 -7 q-5 -3 -1 -7 M43 36 q4 -4 -1 -7 q5 -3 1 -7" fill="none" stroke="#9aa0ac" stroke-width="2"/><g fill="#e5325f" stroke="#7a1030" stroke-width="1.8" stroke-linejoin="round"><path d="M16 24 C6 17 4 12 6 8 C9 3 15 5 16 10 C17 5 23 3 26 8 C28 12 26 17 16 24 Z M44 24 C34 17 32 12 34 8 C37 3 43 5 44 10 C45 5 51 3 54 8 C56 12 54 17 44 24 Z"/></g>');

/** Small jellies in soft colors, from the one gold picture: rose, cream, lilac and mint. */
const PASTEL_JELLIES = [
  { name: 'jelly-gold', pulse: 2000, style: 'filter:hue-rotate(-60deg) saturate(0.7) brightness(1.2)' },
  { name: 'jelly-gold', pulse: 2300, style: 'filter:saturate(0.7) brightness(1.2)' },
  { name: 'jelly-gold', pulse: 1900, style: 'filter:hue-rotate(-110deg) saturate(0.6) brightness(1.25)' },
  { name: 'jelly-gold', pulse: 2200, style: 'filter:hue-rotate(80deg) saturate(0.6) brightness(1.2)' },
] as const;

export function playValentineSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy Valentine’s Day!',
    words: 'is-valentine',
    hat: HEART_BAND,
    // The roses of the sea are anemones: one whose broad arms are wound like a rose, on its column, in red, pink and
    // coral, and the plumose anemone, full as a carnation. In place of the hearts, small jellies with heart-shaped bells rise.
    props: [
      seaGrowth('rose-anemone', 0.06, 0.4, 0),
      seaGrowth('anemone-plume', 0.18, 0.36, 1),
      seaGrowth('rose-anemone', 0.37, 0.46, 2, 'filter:hue-rotate(-18deg) saturate(0.85) brightness(1.18)'),
      seaGrowth('rose-anemone', 0.64, 0.42, 3),
      seaGrowth('anemone-plume', 0.84, 0.36, 4, 'filter:hue-rotate(-12deg) saturate(1.2)'),
      seaGrowth('rose-anemone', 0.95, 0.4, 5, 'filter:hue-rotate(14deg) saturate(1.1)'),
    ],
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-heart', pulse: 1900 }, { name: 'jelly-heart', pulse: 2200, style: 'filter:hue-rotate(-12deg) saturate(0.8) brightness(1.15)' }], { count: 13, size: [0.05, 0.085], band: [0.36, 0.9], sink: [-0.16, -0.04] });
    },
    sounds: [1800, 2400, 3000, 3600, 4200].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}

export function playPresidentsSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy Presidents’ Day!',
    words: 'is-presidents',
    hat: seaHat(TRICORN),
    // The flags are the sea folk's own, brought along: cloth on a wooden pole, each held by a stone and small corals.
    // They lean with the water. The one on the right is seen from its other side.
    more: ({ scene, view, floor, room }) => {
      const flags = standStill(scene, view, floor, room, [
        seaThing('flag-pole', 0.18, 0.62),
        { ...seaThing('flag-pole', 0.82, 0.62), html: `<div style="width:100%;height:100%;transform:scaleX(-1)">${seaArt('flag-pole')}</div>` },
      ]);
      for (const [index, flag] of flags.entries()) sway(flag, 1.4, 3000 + index * 400);
    },
    drift: { count: 24, size: [7, 13], up: true, make: (index) => ({ className: 'sea-bead', color: ['#d1453c', '#ffffff', '#5b7fd0'][index % 3]! }) },
    sounds: [1800, 2030, 2260, 2720, 2950, 3180, 3640, 3870, 4100].map((at) => ({ at, sound: 'snare' as const })),
  }, random);
}

export function playPatrickSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Happy St. Patrick’s Day!',
    words: 'is-patrick',
    hat: seaHat(GREEN_HAT),
    // The pots of gold are sunken treasure: iron and coins, one of them up on stones. Coins sink slowly, and with them a
    // green weed of three round lobes, in place of the shamrocks.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'coin-gold' }, { name: 'weed-clover' }, { name: 'weed-clover', style: 'filter:hue-rotate(-14deg) brightness(1.15)' }], { count: 16, size: [0.045, 0.075], band: [0.3, 0.9], sink: [0.05, 0.2], turn: 28 });
      standStill(scene, view, floor, room, [seaPile([{ name: 'sea-pillar', scale: 0.62 }, { name: 'pot-gold' }], 0.13, 0.46), seaPile([{ name: 'sea-pillar', scale: 0.4 }, { name: 'pot-gold', scale: 0.86 }], 0.89, 0.36)]);
    },
    sounds: [{ at: 1800, sound: 'fiddle' }, { at: 2140, sound: 'fiddle' }, { at: 2480, sound: 'coin' }, { at: 2820, sound: 'fiddle' }, { at: 3160, sound: 'fiddle' }, { at: 3500, sound: 'coin' }, { at: 3840, sound: 'fiddle' }],
  }, random);
}

export function playEasterSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    hat: seaHat(BUNNY_EARS),
    // The eggs of the sea: a cowrie with its spots, the banded shell of an urchin, a sponge with its rings; each also in
    // another color. Three stand on stones, as eggs that somebody hid. In place of the petals, small jellies in soft colors drift.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, PASTEL_JELLIES, { count: 12, size: [0.04, 0.065], band: [0.4, 0.9], sink: [-0.04, 0.05] });
      standStill(scene, view, floor, room, [
        seaThing('egg-cowrie', 0.05, 0.25),
        seaPile([{ name: 'sea-pillar', scale: 0.42 }, { name: 'egg-urchin' }], 0.19, 0.4),
        seaPile([{ name: 'sea-pillar', scale: 0.62 }, { name: 'egg-sponge' }], 0.36, 0.5),
        seaPile([{ name: 'sea-pillar', scale: 0.5 }, { name: 'egg-cowrie', style: 'filter:hue-rotate(170deg)' }], 0.64, 0.45),
        seaThing('egg-urchin', 0.83, 0.27, 'filter:hue-rotate(-95deg)'),
        seaThing('egg-sponge', 0.95, 0.25, 'filter:hue-rotate(-42deg)'),
      ]);
    },
    sounds: [{ at: 1900, sound: 'hop' }, { at: 2500, sound: 'hop' }, { at: 3100, sound: 'cheep' }, { at: 3700, sound: 'hop' }],
  }, random);
}
