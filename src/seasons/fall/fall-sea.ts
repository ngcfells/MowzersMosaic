/**
 * What the fall's scenes under the sea share: Fall itself, Halloween and Thanksgiving.
 *
 * The pumpkins there are the sea's own: a ribbed brain coral, a puffball sponge with a tube sponge for a stem, the empty
 * shell of a sea urchin, a round rock grown over with cup coral, an anemone that has closed up. They are piled as pumpkins
 * are at a door, or stand on a pillar of stones, so that they show over the heads of the sea folk on a narrow page.
 * In place of leaves, blades of kelp and fronds of red weed sink slowly, and a leafy seadragon or two goes by.
 */
import { artSize, seaArt, seaGlow, type PilePart } from '../../ui/sea-art';
import type { } from '../../ui/season-kit';
import type { } from '../../ui/sweep';

/**
 * The faces that holes and hollows make in three of the pumpkins, for Halloween: the picture of the face, where it lies on
 * the pumpkin's picture and how big it is (in that picture's pixels), and the color of the sea light inside.
 */
const FACES = {
  'pumpkin-sponge': ['face-sponge', 20, 99, 177, 114, '184 255 122'],
  'pumpkin-brain': ['face-brain', 30, 89, 214, 118, '125 255 214'],
  'pumpkin-urchin': ['face-urchin', 27, 56, 140, 82, '217 184 255'],
} as const;

const share = (value: number, of: number): string => `${((value / of) * 100).toFixed(2)}%`;

/**
 * A pumpkin of the sea with a face, as a part of a pile (`seaPile`): eyes and a grin that nature made, and sea light in them.
 * The light is a part of its own, so that `glowSlowly` can let it come and go.
 */
export function faced(name: keyof typeof FACES, scale = 1, shift = 0): PilePart {
  const [face, left, top, wide, tall, light] = FACES[name];
  const [fullWide, fullTall] = artSize(name);
  const place = (grow: number): string =>
    `left:${share(left - (wide * grow) / 2, fullWide)};top:${share(top - (tall * grow) / 2, fullTall)};width:${share(wide * (1 + grow), fullWide)};height:${share(tall * (1 + grow), fullTall)}`;
  return { name, scale, shift, over: seaArt(face, `position:absolute;${place(0)}`) + seaGlow(light, place(0.5), 0.5) };
}

/** The colors of the fall for one gold blade of kelp and one red frond: as painted, and turned to the others. */
export const KELP = ['', 'filter:hue-rotate(-26deg) saturate(1.35)', 'filter:brightness(0.74) saturate(0.95)', 'filter:hue-rotate(-12deg) brightness(1.08)'] as const;
export const FROND = ['', 'filter:hue-rotate(34deg) saturate(1.1) brightness(1.1)', 'filter:brightness(0.8)'] as const;
