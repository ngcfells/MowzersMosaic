/**
 * Painted sea life for the holidays under the sea: the pictures of public/sprites/sea, and how they move.
 *
 * Every picture is a transparent WebP, cut to what is in it. A scene names a picture, and this file knows its size.
 * What grows on the sea floor sways from its foot. What drifts glides slowly, and a jelly pulses as it goes.
 * Nothing here flashes: every change takes a second or more.
 */
import { animate, fixedBox } from './scenes';
import { SEA_MS, stand, type SeaProp } from './season-kit';
import type { Size } from './sweep';

/** Width and height of each picture, in its own pixels. */
const SIZES = {
  'anemone-plume': [164, 297],
  'anemone-tube-tall': [217, 294],
  'biscuit-pie': [217, 114],
  'blue-button': [102, 107],
  'crown-midsummer': [240, 208],
  'duster-fan': [151, 87],
  'duster-tubes-tall': [168, 239],
  'face-brain': [214, 118],
  'face-sponge': [177, 114],
  'face-urchin': [140, 82],
  'feather-star-perch': [184, 277],
  'jelly-bone': [137, 292],
  'jelly-flowerhat': [130, 122],
  'jelly-ghost': [177, 326],
  'jelly-skull': [155, 279],
  'kelp-blade': [64, 218],
  'pumpkin-anemone': [172, 167],
  'pumpkin-brain': [275, 207],
  'pumpkin-cups': [222, 173],
  'pumpkin-sponge': [217, 214],
  'pumpkin-urchin': [195, 133],
  'sea-lily': [151, 290],
  'sea-pen': [109, 300],
  'sea-pillar': [187, 294],
  seadragon: [251, 158],
  'shell-bowl': [245, 214],
  'table-coral': [258, 237],
  torpedo: [91, 319],
  'torpedo-cradle': [132, 262],
  'torpedo-prop': [93, 48],
  'weed-dulse': [158, 149],
} as const;

export type SeaArt = keyof typeof SIZES;

/** Every picture there is (tests/sea-art.test.ts holds them against the folder and against the list of public/sw.js). */
export const SEA_ART = Object.keys(SIZES) as SeaArt[];

/** A picture's width for a height of one. */
export const artWide = (name: SeaArt): number => SIZES[name][0] / SIZES[name][1];
/** A picture's width and height in its own pixels. */
export const artSize = (name: SeaArt): readonly [number, number] => SIZES[name];

/**
 * The picture as an element that fills the box it is put in. `style` adds to it: a filter for another color, a place.
 * A hat for the sea folk is a picture drawn in the hat's own box, 60 x 52 with the brim at (30, 40).
 */
export const seaArt = (name: SeaArt, style = ''): string =>
  `<img class="sea-art" src="sprites/sea/${name}.webp" alt="" draggable="false" style="display:block;width:100%;height:100%;transform-origin:50% 100%;${style}">`;

const times = (ms: number): number => Math.ceil(SEA_MS / ms) + 1;

/** Sways what grows on the sea floor as the water moves it: the picture leans from its foot, and its box stands. */
export function sway(element: Element, lean = 3.5, ms = 2600): void {
  const lean1 = `skewX(${(-lean).toFixed(1)}deg)`;
  const lean2 = `skewX(${lean.toFixed(1)}deg) scaleY(1.03)`;
  for (const art of element.querySelectorAll('.sea-art')) animate(art, [{ transform: lean1 }, { transform: lean2 }, { transform: lean1 }], 0, ms, 'ease-in-out', times(ms));
}

/**
 * Something that grows on the sea floor: which picture, where (a share of the width) and how tall (a share of the room).
 * On a narrow page the sea folk stand side by side across all of it, so what should be seen has to be taller than they are,
 * with its crown at the top: about a third of the room and more.
 */
export function seaGrowth(name: SeaArt, at: number, height: number, index = 0, style = ''): SeaProp {
  return { html: seaArt(name, style), at, height, wide: artWide(name), live: (element) => sway(element, 2.5 + (index % 3), 2300 + index * 310) };
}

/**
 * Feather duster worms: three long tubes on a stone, each with a crown of fine rays. A crown pulls into its tube in a blink,
 * as the worms do when a shadow passes, and opens again slowly. One crown is painted; the others are the same in another color.
 */
export function featherDusters(at: number, height: number, first = 2300): SeaProp {
  // A box with room for the crowns, 222 x 303: the tubes' picture lies at (22, 64) in it. Each crown: where its foot is on the tubes' picture, its size, its color.
  const [boxWide, boxTall, left, top] = [222, 303, 22, 64];
  const crowns = [[32.3, 98, 0.72, 'hue-rotate(-46deg)'], [140.5, 60, 0.78, 'hue-rotate(205deg)'], [85, 12, 0.95, 'none']] as const;
  const place = (left: number, top: number, wide: number, tall: number) =>
    `position:absolute;left:${((left / boxWide) * 100).toFixed(2)}%;top:${((top / boxTall) * 100).toFixed(2)}%;width:${((wide / boxWide) * 100).toFixed(2)}%;height:${((tall / boxTall) * 100).toFixed(2)}%`;
  const picture = (name: SeaArt, className: string, style: string) => `<img class="${className}" src="sprites/sea/${name}.webp" alt="" draggable="false" style="${style}">`;
  const html =
    '<div style="position:relative;width:100%;height:100%">' +
    picture('duster-tubes-tall', 'sea-tubes', place(left, top, 168, 239)) +
    // The foot of the crown's picture is at (75, 79) of 151 x 87.
    crowns.map(([x, y, scale, filter]) => picture('duster-fan', 'sea-fan', `${place(left + x - 75 * scale, top + y - 79 * scale, 151 * scale, 87 * scale)};transform-origin:49.7% 91%;filter:${filter}`)).join('') +
    '</div>';
  return {
    html,
    at,
    height,
    wide: boxWide / boxTall,
    live: (element) => {
      const shut = 'scale(0.14, 0.2)';
      for (const [index, crown] of [...element.querySelectorAll('.sea-fan')].entries()) {
        animate(crown, [{ transform: shut }, { transform: 'none' }], 500 + index * 200, 900, 'ease-out');
        animate(
          crown,
          [{ transform: 'none', offset: 0 }, { transform: shut, offset: 0.06 }, { transform: shut, offset: 0.3 }, { transform: 'scale(1.04)', offset: 0.85 }, { transform: 'none', offset: 1 }],
          first + index * 1250,
          2300,
          'ease-in-out',
          1,
          'none',
        );
      }
    },
  };
}

/** Pictures that others can be piled on: where the next one sits and where its own foot is, as shares of its height. */
const SEATS: Partial<Record<SeaArt, readonly [number, number]>> = {
  'biscuit-pie': [0.2, 0.947],
  'pumpkin-anemone': [0.11, 0.964],
  'pumpkin-brain': [0.129, 0.971],
  'pumpkin-cups': [0.077, 0.957],
  'pumpkin-sponge': [0.246, 0.973],
  'pumpkin-urchin': [0.104, 0.963],
  'sea-pillar': [0.048, 0.973],
  'shell-bowl': [0.45, 0.977],
  // What is laid on the table stands on the near half of its plate.
  'table-coral': [0.3, 0.975],
};

export interface PilePart {
  name: SeaArt;
  /** Its size beside the others of the pile. */
  scale?: number;
  /** Sideways from the middle, as a share of its width. */
  shift?: number;
  style?: string;
  /** What is drawn over it, in its box: a face, a light. */
  over?: string;
}

const share = (value: number, of: number): string => `${((value / of) * 100).toFixed(2)}%`;

/**
 * Things piled one on the other, the first at the bottom, as pumpkins are piled at a door: each sits where the one under it
 * has its top, a little sunk in. A pillar of stones at the bottom lifts a small thing over the heads of the sea folk.
 */
export function seaPile(parts: readonly PilePart[], at: number, height: number): SeaProp {
  // How high the next one sits, in pixels of the pictures above the floor.
  let seat = 0;
  const placed = parts.map(({ name, scale = 1, shift = 0, style = '', over = '' }) => {
    const [wide, tall] = [SIZES[name][0] * scale, SIZES[name][1] * scale];
    const [top, foot] = SEATS[name] ?? [0, 1];
    const bottom = seat - (1 - foot) * tall;
    seat = bottom + (1 - top) * tall - tall * 0.04;
    return { name, wide, tall, bottom, shift: shift * wide, style, over };
  });
  const boxWide = Math.max(...placed.map(({ wide, shift }) => wide + 2 * Math.abs(shift)));
  const boxTall = Math.max(...placed.map(({ bottom, tall }) => bottom + tall));
  const html = placed
    .map(({ name, wide, tall, bottom, shift, style, over }) => {
      const place = `position:absolute;left:${share((boxWide - wide) / 2 + shift, boxWide)};bottom:${share(bottom, boxTall)};width:${share(wide, boxWide)};height:${share(tall, boxTall)}`;
      return over ? `<div style="${place}">${seaArt(name, style)}${over}</div>` : seaArt(name, `${place};${style}`);
    })
    .join('');
  return { html: `<div style="position:relative;width:100%;height:100%">${html}</div>`, at, height, wide: boxWide / boxTall };
}

/**
 * Stands things on the sea floor as the sea kit does its `props`, at the same sizes, but still: stones, corals and shells do
 * not rock with the water.
 */
export function standStill(scene: HTMLElement, view: Size, floor: number, room: number, props: readonly SeaProp[]): HTMLElement[] {
  return props.map((prop, index) => {
    const height = Math.min(prop.height * room, (view.width * 0.34) / prop.wide, 320);
    const foot = prop.up === undefined ? floor : floor - prop.up * room;
    const element = stand(scene, `sea-prop ${prop.className ?? ''}`, view.width * prop.at, foot, height * prop.wide, height, prop.html);
    animate(element, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1.05)', offset: 0.7 }, { opacity: 1, transform: 'none' }], 350 + index * 180, 700, 'ease-out');
    prop.live?.(element);
    return element;
  });
}

export interface Glider {
  name: SeaArt;
  /** Its middle at first, and its height, in pixels of the page. */
  x: number;
  y: number;
  size: number;
  /** How far it goes while the scene lasts. */
  dx: number;
  dy: number;
  /** A jelly: one stroke of its bell takes this long. Without it the thing glides evenly and rocks a little. */
  pulse?: number;
  /** When it shows. */
  at?: number;
  style?: string;
}

/**
 * Things that drift in the water. Each glides slowly on its way. A jelly squeezes its bell, goes up a little with the
 * stroke and sinks back while the bell opens. Gives the boxes back, in the order of the gliders.
 */
export function glide(scene: HTMLElement, gliders: readonly Glider[], ms = SEA_MS): HTMLElement[] {
  const boxes: HTMLElement[] = [];
  for (const [index, { name, x, y, size, dx, dy, pulse, at = 300 + index * 150, style = '' }] of gliders.entries()) {
    const box = fixedBox('season-prop sea-prop sea-glider', x, y, size * artWide(name), size);
    box.innerHTML = seaArt(name, `transform-origin:50% 30%;${style}`);
    scene.append(box);
    boxes.push(box);
    animate(box, [{ transform: 'translate(0, 0)' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }], 0, ms);
    animate(box, [{ opacity: 0 }, { opacity: 1 }], at, 1000);
    const art = box.firstElementChild!;
    if (pulse) {
      animate(
        art,
        [
          { transform: 'none', easing: 'ease-in' },
          { transform: 'scale(0.88, 1.07) translateY(-5%)', offset: 0.22, easing: 'ease-out' },
          { transform: 'scale(1.04, 0.97) translateY(-9%)', offset: 0.5, easing: 'ease-in-out' },
          { transform: 'none' },
        ],
        (index * 370) % pulse,
        pulse,
        'linear',
        times(pulse),
      );
    } else {
      const rock = 2600 + (index % 4) * 300;
      animate(art, [{ rotate: '-5deg', translate: '0 0' }, { rotate: '5deg', translate: '0 -6%' }, { rotate: '-5deg', translate: '0 0' }], 0, rock, 'ease-in-out', times(rock));
    }
  }
  return boxes;
}

/**
 * A soft light of its own for something in the sea: a round glow in the color `light` ("190 255 200"), placed by `place`
 * in the box of the thing. `glowSlowly` makes every such light in an element come and go, slowly: nothing flashes.
 */
export const seaGlow = (light: string, place: string, strength = 0.55): string =>
  `<i class="sea-glow" style="position:absolute;${place};border-radius:50%;pointer-events:none;background:radial-gradient(closest-side, rgb(${light} / ${strength}), rgb(${light} / ${(strength * 0.3).toFixed(2)}) 60%, transparent)"></i>`;

export function glowSlowly(element: Element, ms = 3200): void {
  for (const [index, glow] of [...element.querySelectorAll('.sea-glow')].entries()) {
    const beat = ms + (index % 3) * 420;
    animate(glow, [{ opacity: 0.3 }, { opacity: 1 }, { opacity: 0.3 }], 0, beat, 'ease-in-out', times(beat));
  }
}
