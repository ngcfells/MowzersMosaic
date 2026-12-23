/** Ramadan under the sea: quiet water, with lanterns hung in it. The sea folk come to look, and wear nothing on their heads. */
import type { CelebrationContext } from '../../ui/celebrations';
import { playUnderSea, type Random } from '../../ui/season-kit';
import { lanternSvg } from './lanterns';

export function playRamadanSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: 'Ramadan Mubarak!',
    words: 'is-ramadan',
    props: [0.1, 0.3, 0.5, 0.7, 0.9].map((at, index) => ({ html: lanternSvg(index), at, height: index % 2 === 0 ? 0.36 : 0.28, wide: 0.6, up: index % 2 === 0 ? 0.58 : 0.68, className: 'is-lamp' })),
    drift: { count: 18, size: [5, 9], up: true, make: () => ({ className: 'sea-bead', color: '#ffe08a' }) },
    sounds: [1500, 2100, 2700, 3300, 3900].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}
