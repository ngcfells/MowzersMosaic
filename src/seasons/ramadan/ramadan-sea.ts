/**
 * Ramadan under the sea: quiet water, and lights hung in it. The lights are the sea's own: calm round jellies that glow in
 * the colors of the lanterns' glass, in the lanterns' places. The sea folk come to look, and wear nothing on their heads.
 */
import type { CelebrationContext } from '../../ui/celebrations';
import { hangLanterns } from '../../ui/sea-art';
import { playUnderSea, type Random } from '../../ui/season-kit';

/** The lantern jelly is painted red: the tint that gives it each color of the glass, and the color of its light. */
const GLASS_JELLIES = [
  ['filter:hue-rotate(160deg) brightness(1.05)', '127 224 184'],
  ['filter:hue-rotate(10deg)', '255 178 122'],
  ['filter:hue-rotate(-150deg) brightness(1.15)', '156 196 255'],
  ['filter:hue-rotate(-32deg) brightness(1.12)', '255 163 198'],
  ['filter:hue-rotate(32deg) saturate(1.1) brightness(1.1)', '255 224 138'],
] as const;

export function playRamadanSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [0.1, 0.3, 0.5, 0.7, 0.9].map((at, index) => ({ name: 'jelly-lantern', at, up: index % 2 === 0 ? 0.54 : 0.62, height: index % 2 === 0 ? 0.37 : 0.31, light: GLASS_JELLIES[index]![1], style: GLASS_JELLIES[index]![0] })), 0.02);
    },
    drift: { count: 18, size: [5, 9], up: true, make: () => ({ className: 'sea-bead', color: '#ffe08a' }) },
    sounds: [1500, 2100, 2700, 3300, 3900].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}
