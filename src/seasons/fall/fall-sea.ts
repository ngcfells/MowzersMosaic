/**
 * What the fall's scenes under the sea share: Fall itself, Halloween and Thanksgiving.
 *
 * The pumpkins there are the sea's own: a ribbed brain coral, a puffball sponge with a tube sponge for a stem, the empty
 * shell of a sea urchin, a round rock grown over with cup coral, an anemone that has closed up. They are piled as pumpkins
 * are at a door, or stand on a pillar of stones, so that they show over the heads of the sea folk on a narrow page.
 * In place of leaves, blades of kelp and fronds of red weed sink slowly, and a leafy seadragon or two goes by.
 */
import { clamp, lerp } from '../../math';
import { artSize, glide, seaArt, seaGlow, type Glider, type PilePart } from '../../ui/sea-art';
import type { Random } from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';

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
const KELP = ['', 'filter:hue-rotate(-26deg) saturate(1.35)', 'filter:brightness(0.74) saturate(0.95)', 'filter:hue-rotate(-12deg) brightness(1.08)'] as const;
const FROND = ['', 'filter:hue-rotate(34deg) saturate(1.1) brightness(1.1)', 'filter:brightness(0.8)'] as const;

/**
 * What drifts in fall colors. The weed sinks a little while the scene lasts, each piece at its own slant, rocking as it goes;
 * the seadragons glide across, snout first.
 */
export function driftFallSea(scene: HTMLElement, view: Size, floor: number, room: number, random: Random, dragons = 2): void {
  const count = clamp(Math.round(view.width / 95), 6, 13);
  const gliders: Glider[] = [];
  for (let index = 0; index < count; index += 1) {
    const blade = index % 3 !== 2;
    const tint = blade ? KELP[index % KELP.length]! : FROND[index % FROND.length]!;
    gliders.push({
      name: blade ? 'kelp-blade' : 'weed-dulse',
      x: view.width * ((index + 0.2 + random() * 0.6) / count),
      y: floor - room * lerp(0.4, 0.95, random()),
      size: (blade ? clamp(room * 0.14, 42, 84) : clamp(room * 0.085, 26, 52)) * lerp(0.75, 1.1, random()),
      dx: (random() - 0.5) * 70,
      dy: lerp(30, 85, random()),
      style: `transform:rotate(${((random() - 0.5) * 110).toFixed(0)}deg);${tint}`,
    });
  }
  for (let index = 0; index < dragons; index += 1) {
    // The picture looks to the left.
    const way = index % 2 === 0 ? -1 : 1;
    gliders.push({
      name: 'seadragon',
      x: view.width * (way < 0 ? 0.76 : 0.2),
      y: floor - room * (0.5 + 0.22 * index),
      size: clamp(room * 0.13, 44, 84),
      dx: way * view.width * 0.22,
      dy: -14,
      style: way > 0 ? 'transform:scaleX(-1)' : '',
    });
  }
  glide(scene, gliders);
}
