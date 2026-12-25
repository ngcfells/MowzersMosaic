/**
 * The painted cast of May the Fourth (Fable, 2026-12-24): the pictures of public/sprites/fourth, their sizes and how their parts fit.
 * Arms are a picture of their own that turns about the shoulder. All numbers are pixels of the pictures.
 */
interface Piece {
  w: number;
  h: number;
  /** Arms: where their picture lies on the body's, and the shoulder in their own. */
  offset?: readonly [number, number];
  pivot?: readonly [number, number];
  /** The laser pointer in them: where its beam starts, and which way it goes. */
  beam?: { from: readonly [number, number]; angle: number; color: string };
  /** A ship: where its flame leaves it, to the left. */
  flame?: readonly [number, number];
}

const TABLE = {
  'band-fiddle': { w: 250, h: 311 },
  'band-fiddle-bow': { w: 138, h: 143, offset: [66, 101], pivot: [16, 70] },
  'band-horn': { w: 265, h: 311 },
  'band-horn-2': { w: 268, h: 311 },
  'bg-deep': { w: 1280, h: 720 },
  'bg-dunes': { w: 1280, h: 720 },
  'bg-hall': { w: 1280, h: 720 },
  'bg-space': { w: 1280, h: 720 },
  'bg-tavern': { w: 1280, h: 720 },
  'bg-throne': { w: 1280, h: 720 },
  butler: { w: 286, h: 215 },
  'cat-helmet': { w: 307, h: 432 },
  'cat-helmet-arms': { w: 213, h: 113, offset: [-32, 199], pivot: [185, 41], beam: { from: [9, 7], angle: -122.2, color: '#ff4a4a' } },
  'cat-tree-walker': { w: 379, h: 312 },
  'cat-tree-walker-leg-far': { w: 96, h: 204, offset: [92, 269], pivot: [48, 16] },
  'cat-tree-walker-leg-near': { w: 95, h: 205, offset: [49, 270], pivot: [47, 17] },
  'cuttle-1': { w: 378, h: 261 },
  'cuttle-2': { w: 378, h: 261 },
  'cuttle-3': { w: 378, h: 261 },
  'dog-beagle': { w: 196, h: 369 },
  'dog-beagle-arms': { w: 207, h: 135, offset: [48, 124], pivot: [25, 65] },
  'dog-bulldog': { w: 190, h: 345 },
  'dog-bulldog-arms': { w: 172, h: 103, offset: [24, 177], pivot: [30, 25] },
  'dog-captain': { w: 184, h: 418 },
  'dog-captain-arms': { w: 184, h: 97, offset: [32, 181], pivot: [26, 20] },
  'dog-corgi': { w: 190, h: 349 },
  'dog-corgi-arms': { w: 197, h: 118, offset: [39, 170], pivot: [24, 56] },
  'eel-blue': { w: 605, h: 147 },
  'eel-blue-2': { w: 605, h: 147 },
  'eel-red': { w: 605, h: 147 },
  'eel-red-2': { w: 605, h: 147 },
  'folk-emperor': { w: 411, h: 420, offset: [0, 0] },
  'folk-master': { w: 420, h: 364, offset: [0, 0] },
  'folk-princess': { w: 383, h: 420, offset: [0, 0] },
  'ink-puff': { w: 169, h: 146 },
  'kitten-bat': { w: 256, h: 403 },
  'kitten-bat-arm': { w: 149, h: 104, offset: [145, 153], pivot: [27, 76] },
  'kitten-robe': { w: 256, h: 403 },
  'kitten-robe-2': { w: 257, h: 403 },
  'kitten-robe-2-arms': { w: 167, h: 110, offset: [146, 183], pivot: [26, 46], beam: { from: [158, 6], angle: -58.3, color: '#4fb8ff' } },
  'kitten-robe-arms': { w: 168, h: 110, offset: [145, 183], pivot: [27, 46], beam: { from: [159, 6], angle: -58.3, color: '#4fb8ff' } },
  'manta-ship': { w: 353, h: 72 },
  'manta-ship-wing-far': { w: 128, h: 116, offset: [140, -86], pivot: [63, 109] },
  'manta-ship-wing-near': { w: 138, h: 132, offset: [133, 57], pivot: [68, 4] },
  mantis: { w: 343, h: 270 },
  'mantis-arm': { w: 55, h: 76, offset: [247, 71], pivot: [10, 13] },
  'mantis-arm-out': { w: 130, h: 46, offset: [249, 71], pivot: [8, 13] },
  'mantis-eye-far': { w: 52, h: 68, offset: [206, -26], pivot: [39, 54] },
  'mantis-eye-near': { w: 55, h: 65, offset: [247, -21], pivot: [11, 52] },
  medal: { w: 91, h: 160 },
  'nautilus-ship': { w: 332, h: 223 },
  'octo-barkeep': { w: 377, h: 302 },
  'pearl-moon': { w: 328, h: 328 },
  puffer: { w: 241, h: 164 },
  'puffer-puffed': { w: 254, h: 244 },
  seahorse: { w: 139, h: 273 },
  'ship-1': { w: 205, h: 159, flame: [2, 102] },
  'ship-2': { w: 207, h: 164, flame: [6, 102] },
  'ship-3': { w: 205, h: 162, flame: [2, 102] },
  'storm-cloud': { w: 214, h: 156 },
  'sun-big': { w: 330, h: 330 },
  'sun-small': { w: 170, h: 170 },
  throne: { w: 382, h: 430 },
  'urchin-moon': { w: 344, h: 346 },
  'urchin-spine': { w: 152, h: 25 },
  'yarn-moon': { w: 364, h: 352 },
} satisfies Record<string, Piece>;

export type FourthArt = keyof typeof TABLE;
export const FOURTH_ART: Record<FourthArt, Piece> = TABLE;

/** Whose arms are whose. */
const ARMS: Partial<Record<FourthArt, FourthArt>> = {
  'band-fiddle': 'band-fiddle-bow',
  'cat-helmet': 'cat-helmet-arms',
  'dog-beagle': 'dog-beagle-arms',
  'dog-bulldog': 'dog-bulldog-arms',
  'dog-captain': 'dog-captain-arms',
  'dog-corgi': 'dog-corgi-arms',
  'kitten-bat': 'kitten-bat-arm',
  'kitten-robe': 'kitten-robe-arms',
  'kitten-robe-2': 'kitten-robe-2-arms',
};

/** How long a beam is, in pixels of the bodies' pictures. */
const BEAM = 230;

/** A picture that fills the box it is put in. */
export const painted = (name: FourthArt, style = ''): string =>
  `<img class="fourth-art" src="sprites/fourth/${name}.webp" alt="" draggable="false" style="display:block;width:100%;height:100%;${style}">`;

const share = (value: number, of: number): string => `${((value / of) * 100).toFixed(2)}%`;
/** The place of a box in a bigger one, in shares of it. */
export const artBox = (x: number, y: number, w: number, h: number, wide: number, tall: number): string =>
  `position:absolute;left:${share(x, wide)};top:${share(y, tall)};width:${share(w, wide)};height:${share(h, tall)}`;

/** What of a body lies over its arms: they come out from under the cape. In the pixels of the body. */
const COVERS: Partial<Record<FourthArt, readonly (readonly [number, number])[]>> = {
  'cat-helmet': [[163, 192], [307, 192], [307, 432], [150, 432]],
};

/** A figure with its arms on, and the beam of its laser pointer if it is lit. */
export function armed(name: FourthArt, lit = false): string {
  const body = FOURTH_ART[name];
  const own = ARMS[name];
  if (!own) return painted(name);
  const arms = FOURTH_ART[own];
  const [left, top] = arms.offset ?? [0, 0];
  const [px, py] = arms.pivot ?? [0, 0];
  const { beam } = arms;
  const cover = COVERS[name];
  const light = lit && beam
    ? `<div class="fourth-beam" style="${artBox(beam.from[0], beam.from[1] - 5, BEAM, 10, arms.w, arms.h)};--beam:${beam.color};transform:rotate(${beam.angle}deg)"></div>`
    : '';
  return `<div class="fourth-layers">${painted(name)}<div class="fourth-arm" style="${artBox(left, top, arms.w, arms.h, body.w, body.h)};transform-origin:${share(px, arms.w)} ${share(py, arms.h)}">${light}${painted(own)}</div>${cover ? painted(name, `position:absolute;inset:0;clip-path:polygon(${cover.map(([x, y]) => `${share(x, body.w)} ${share(y, body.h)}`).join(',')})`) : ''}</div>`;
}

export interface Placed {
  name: FourthArt;
  x: number;
  y: number;
  scale?: number;
  arms?: boolean;
  beam?: boolean;
  /** The color of a ship's flame. */
  flame?: string;
}

/** Several figures in one box of `wide` by `tall`, each a `fourth-figure`. */
export function layout(wide: number, tall: number, parts: readonly Placed[]): string {
  return `<div class="fourth-layers">${parts
    .map(({ name, x, y, scale = 1, arms = false, beam = false, flame }) => {
      const piece = FOURTH_ART[name];
      const fire = flame && piece.flame
        ? `<div class="fourth-flame" style="${artBox(piece.flame[0] - 76, piece.flame[1] - 15, 84, 30, piece.w, piece.h)};--flame:${flame}"></div>`
        : '';
      return `<div class="fourth-figure" style="${artBox(x, y, piece.w * scale, piece.h * scale, wide, tall)}">${fire}${arms ? armed(name, beam) : painted(name)}</div>`;
    })
    .join('')}</div>`;
}
