/**
 * Painted sea life for the holidays under the sea: the pictures of public/sprites/sea, and how they move.
 *
 * Every picture is a transparent WebP, cut to what is in it. A scene names a picture, and this file knows its size.
 * What grows on the sea floor sways from its foot. What drifts glides slowly, and a jelly pulses as it goes.
 * Nothing here flashes: every change takes a second or more.
 */
import { clamp, lerp } from '../math';
import { animate, fixedBox } from './scenes';
import { SEA_MS, stand, type SeaProp } from './season-kit';
import type { Size } from './sweep';

/**
 * Width and height of each picture, in its own pixels. The hermit crab has free room over it, so that it stands in the shells as it should.
 * `turtle-body` is the turtle without its near flipper, and `turtle-flipper` that flipper, for a scene where it paddles.
 */
const SIZES = {
  'anemone-plume': [164, 297],
  'anemone-tube-tall': [217, 294],
  'ball-beach': [220, 220],
  'bead-ring': [140, 249],
  bean: [35, 28],
  'bean-box': [210, 147],
  'biscuit-pie': [217, 114],
  'blue-button': [102, 107],
  catfish: [305, 210],
  'catfish-black': [305, 212],
  'clam-asleep': [301, 220],
  'coin-gold': [99, 99],
  conch: [305, 201],
  cowfish: [214, 150],
  'dragon-cloth': [260, 150],
  'dragon-head': [301, 243],
  'dragon-tail': [267, 150],
  dreidel: [131, 281],
  'drum-barrel': [186, 219],
  'drum-djembe': [160, 263],
  'drum-star': [196, 224],
  'egg-cowrie': [111, 139],
  'egg-sponge': [112, 139],
  'egg-urchin': [112, 139],
  'envelope-red': [83, 120],
  'crown-midsummer': [240, 208],
  'duster-fan': [151, 87],
  'duster-tubes-tall': [168, 239],
  'face-brain': [214, 118],
  'face-sponge': [177, 114],
  'face-urchin': [140, 82],
  'feather-rosette': [172, 162],
  'feather-star-perch': [184, 277],
  'flag-pole': [209, 310],
  'garden-eel': [152, 300],
  'hat-bunny': [192, 200],
  'hat-cap': [188, 96],
  'hat-cone': [184, 224],
  'hat-green': [216, 144],
  'hat-horns': [248, 172],
  'hat-jester': [376, 224],
  'hat-straw': [288, 192],
  'hat-stripes': [200, 184],
  'hat-tricorn': [240, 92],
  'hat-witch': [240, 196],
  'heart-urchin': [106, 97],
  hermit: [305, 255],
  'jelly-blossom': [197, 202],
  'jelly-bone': [137, 292],
  'jelly-flowerhat': [130, 122],
  'jelly-ghost': [177, 326],
  'jelly-gold': [75, 95],
  'jelly-heart': [92, 122],
  'jelly-lantern': [157, 302],
  'jelly-moon': [261, 261],
  'jelly-parasol': [234, 327],
  'jelly-pinata': [225, 297],
  'jelly-skull': [155, 279],
  'jelly-star': [194, 302],
  'kelp-blade': [64, 218],
  'kelp-strand': [320, 46],
  'marigold-anemone': [154, 310],
  'marigold-coral': [225, 290],
  'marigold-star': [141, 288],
  'marigold-worms': [189, 286],
  nudibranch: [153, 66],
  'octo-rock': [305, 212],
  octopus: [305, 254],
  'plankton-star': [81, 91],
  'pot-gold': [228, 187],
  'puffer-plain': [290, 139],
  'puffer-round': [300, 242],
  'pumpkin-anemone': [172, 167],
  'pumpkin-brain': [275, 207],
  'pumpkin-cups': [222, 173],
  'pumpkin-sponge': [217, 214],
  'pumpkin-urchin': [195, 133],
  ray: [301, 228],
  'ray-wing': [301, 228],
  'rose-anemone': [151, 295],
  'sand-dollar': [132, 131],
  'sand-tower': [185, 310],
  'sea-lily': [151, 290],
  'sea-pen': [109, 300],
  'sea-fan': [187, 151],
  'sea-pillar': [187, 294],
  'sea-star': [176, 169],
  seadragon: [251, 158],
  'seagrass-tuft': [166, 206],
  'seahorse-plain': [178, 303],
  'shell-bowl': [245, 214],
  'shell-candy': [77, 89],
  'shell-float': [421, 243],
  'shell-moon': [217, 207],
  'shell-open': [245, 163],
  'shell-parcel': [117, 113],
  'shell-top': [209, 288],
  'shell-whelk': [265, 222],
  shrimp: [305, 223],
  'snow-sponge': [176, 286],
  'sponge-tulip': [129, 295],
  'table-coral': [258, 237],
  torpedo: [91, 319],
  'torpedo-cradle': [132, 262],
  'torpedo-prop': [93, 48],
  'toy-fish': [113, 254],
  turtle: [305, 190],
  'turtle-body': [305, 190],
  'turtle-flipper': [305, 190],
  'weed-clover': [79, 88],
  'weed-dulse': [158, 149],
  whale: [641, 257],
  'xenia-a-closed': [90, 90],
  'xenia-a-open': [90, 90],
  'xenia-b-closed': [88, 90],
  'xenia-b-open': [88, 90],
  'xenia-c-closed': [101, 88],
  'xenia-c-open': [101, 88],
  'xenia-d-closed': [99, 90],
  'xenia-d-open': [99, 90],
  'xenia-e-closed': [99, 86],
  'xenia-e-open': [99, 86],
  'xenia-stalks': [431, 537],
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

/** Where each painted hat lies in the hats' own box, 60 x 52 with the brim at (30, 40): left, top, width and height. Some reach out of it. */
const HATS = {
  'hat-bunny': [9, -6, 48, 50],
  'hat-cap': [10, 23, 47, 24],
  'hat-cone': [7, -12, 46, 56],
  'hat-green': [3, 12, 54, 36],
  'hat-horns': [-1, 4, 62, 43],
  'hat-jester': [-17, -9, 94, 56],
  'hat-straw': [-6, 8, 72, 48],
  'hat-stripes': [5, 3, 50, 46],
  'hat-tricorn': [0, 24, 60, 23],
  'hat-witch': [0, 0, 60, 49],
} satisfies Partial<Record<SeaArt, readonly [number, number, number, number]>>;
export type SeaHat = keyof typeof HATS;
export const SEA_HATS = Object.keys(HATS) as SeaHat[];

/** A painted hat for the sea folk, as `hat` of a scene under the sea. The flat hats are for the drawn cats on land. */
export function paintedHat(name: SeaHat): string {
  const [left, top, width, height] = HATS[name];
  return seaArt(name, `position:absolute;left:${share(left, 60)};top:${share(top, 52)};width:${share(width, 60)};height:${share(height, 52)}`);
}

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

/** A picture that stands on the sea floor as it is: where (a share of the width) and how tall (a share of the room). */
export const seaThing = (name: SeaArt, at: number, height: number, style = ''): SeaProp => ({ html: seaArt(name, style), at, height, wide: artWide(name) });

/** What the sea folk brought and stood on the sea floor gives with the water: it rocks a little about its foot. */
export function rockGently(element: Element, lean = 1.3, ms = 3200): void {
  animate(element, [{ rotate: `${-lean}deg` }, { rotate: `${lean}deg` }, { rotate: `${-lean}deg` }], 0, ms, 'ease-in-out', times(ms));
}

/**
 * Something that grows on the sea floor and gives a soft light of its own, as many animals of the sea do. `head` is where
 * the light sits in the picture (in its pixels), `reach` how far it goes (a share of the picture's width), `light` its
 * color ("255 190 96"). The light comes and goes slowly, and the thing sways as the others do.
 */
export function glowingGrowth(name: SeaArt, at: number, height: number, index: number, light: string, head: readonly [number, number], reach = 0.62, style = ''): SeaProp {
  const [wide, tall] = SIZES[name];
  const r = wide * reach;
  const place = `left:${share(head[0] - r, wide)};top:${share(head[1] - r, tall)};width:${share(2 * r, wide)};height:${share(2 * r, tall)}`;
  return {
    html: `<div style="position:relative;width:100%;height:100%">${seaGlow(light, place, 0.7)}${seaArt(name, `position:relative;${style}`)}</div>`,
    at,
    height,
    wide: artWide(name),
    live: (element) => {
      sway(element, 2.5 + (index % 3), 2300 + index * 310);
      glowSlowly(element, 3000 + index * 240);
    },
  };
}

/** Pictures that others can be piled on: where the next one sits and where its own foot is, as shares of its height. */
const SEATS: Partial<Record<SeaArt, readonly [number, number]>> = {
  'biscuit-pie': [0.2, 0.947],
  'drum-star': [0.1, 0.982],
  'egg-cowrie': [0.1, 0.964],
  'egg-sponge': [0.1, 0.964],
  'egg-urchin': [0.1, 0.964],
  'pot-gold': [0.3, 0.957],
  'pumpkin-anemone': [0.11, 0.964],
  'pumpkin-brain': [0.129, 0.971],
  'pumpkin-cups': [0.077, 0.957],
  'pumpkin-sponge': [0.246, 0.973],
  'pumpkin-urchin': [0.104, 0.963],
  // A sea star sits on the tip of a sea pen with its middle.
  'sea-pen': [0, 0.973],
  'sea-pillar': [0.048, 0.973],
  'sea-star': [0.5, 0.56],
  'seagrass-tuft': [0.5, 0.98],
  'shell-bowl': [0.45, 0.977],
  'shell-open': [0.45, 0.969],
  'shell-parcel': [0.3, 0.938],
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

/** What stands on top of a pile and grows there leans with the water, from its own foot; the stones under it do not. */
export function swayTop(pile: Element, lean = 1.6, ms = 3200): void {
  const top = [...pile.querySelectorAll('.sea-art')].at(-1);
  if (!top) return;
  const lean1 = `skewX(${(-lean).toFixed(1)}deg)`;
  animate(top, [{ transform: lean1 }, { transform: `skewX(${lean.toFixed(1)}deg)` }, { transform: lean1 }], 0, ms, 'ease-in-out', times(ms));
}

/**
 * Stands things on the sea floor as the sea kit does its `props`, at the same sizes, but still: stones, corals and shells do
 * not rock with the water.
 */
export function standStill(scene: HTMLElement, view: Size, floor: number, room: number, props: readonly SeaProp[]): HTMLElement[] {
  return props.map((prop, index) => {
    const height = Math.min(prop.height * room, (view.width * (prop.widest ?? 0.34)) / prop.wide, prop.tallest ?? 320);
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
  /** A jelly seen from above: it draws itself in and opens again, this long for once. */
  breathe?: number;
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
  for (const [index, { name, x, y, size, dx, dy, pulse, breathe, at = 300 + index * 150, style = '' }] of gliders.entries()) {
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
    } else if (breathe) {
      animate(art, [{ transform: 'none' }, { transform: 'scale(0.93)' }, { transform: 'none' }], (index * 370) % breathe, breathe, 'ease-in-out', times(breathe));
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

export interface Lantern {
  name: SeaArt;
  /** Where it hangs: a share of the width. Its lower end is `up` over the floor and it is `height` tall, as shares of the room. */
  at: number;
  up: number;
  height: number;
  /** The color of its own light ("255 214 120"), and a tint for the picture. */
  light: string;
  style?: string;
  /** Seen from above, as the moon jelly: it draws itself in and opens, and has no stroke of the bell. */
  round?: boolean;
}

/**
 * Jellies that hang in the water where lanterns would hang in the air. Each keeps its place, rises a little with the
 * slow stroke of its bell, and has a light of its own that comes and goes. Gives the boxes back, in the order given.
 */
export function hangLanterns(scene: HTMLElement, view: Size, floor: number, room: number, lanterns: readonly Lantern[], rise = 0.03): HTMLElement[] {
  const boxes = glide(
    scene,
    lanterns.map(({ name, at, up, height, style = '', round = false }, index): Glider => {
      // A narrow page has small ones, as the sea kit's own props are.
      const size = Math.min(height * room, (view.width * 0.34) / artWide(name), 320);
      const beat = round ? { breathe: 3400 + (index % 3) * 300 } : { pulse: 2300 + (index % 3) * 280 };
      return { name, x: view.width * at, y: floor - up * room - size / 2, size, dx: index % 2 === 0 ? -6 : 6, dy: -room * rise, ...beat, at: 300 + index * 170, style: `position:relative;${round ? 'transform-origin:50% 50%;' : ''}${style}` };
    }),
  );
  for (const [index, box] of boxes.entries()) {
    const { light, round = false } = lanterns[index]!;
    box.insertAdjacentHTML('afterbegin', seaGlow(light, round ? 'left:-22%;top:-22%;width:144%;height:144%' : 'left:-34%;top:-18%;width:168%;height:80%', 0.5));
    glowSlowly(box, 3200 + index * 260);
  }
  return boxes;
}

export interface DriftKind {
  name: SeaArt;
  style?: string;
  /** A jelly: one stroke of its bell takes this long. */
  pulse?: number;
}

export interface DriftLook {
  /** How many on a page 700 wide. */
  count?: number;
  /** How tall, as shares of the room: the smallest and the biggest. */
  size?: readonly [number, number];
  /** Where they are, as shares of the room over the floor: the lowest and the highest. */
  band?: readonly [number, number];
  /** How far they sink while the scene lasts, as shares of the room; less than nothing rises. */
  sink?: readonly [number, number];
  /** The color of a light of their own ("255 206 110"), if they glow. */
  light?: string;
  /** What is no jelly lies in the water at its own slant: so many degrees to either side at most. */
  turn?: number;
}

/**
 * Small things that drift where something of the land fell or flew: the `kinds` in turn, spread over the width. They glide
 * slowly, sink or rise a little, and a jelly goes with the stroke of its bell. Nothing falls, and nothing flutters.
 */
export function seaDrift(scene: HTMLElement, view: Size, floor: number, room: number, random: () => number, kinds: readonly DriftKind[], look: DriftLook = {}): HTMLElement[] {
  const { count = 12, size = [0.05, 0.085], band = [0.42, 0.88], sink = [-0.06, 0.04], light, turn = 0 } = look;
  const total = clamp(Math.round((count * view.width) / 700), Math.ceil(count * 0.5), count * 2);
  const gliders: Glider[] = [];
  for (let index = 0; index < total; index += 1) {
    const { name, style = '', pulse } = kinds[index % kinds.length]!;
    const slant = turn && !pulse ? `transform:rotate(${((random() - 0.5) * 2 * turn).toFixed(0)}deg);` : '';
    gliders.push({
      name,
      x: view.width * ((index + 0.2 + random() * 0.6) / total),
      y: floor - room * lerp(band[0], band[1], random()),
      size: clamp(room * lerp(size[0], size[1], random()), 12, 96),
      dx: (random() - 0.5) * 70,
      dy: room * lerp(sink[0], sink[1], random()),
      ...(pulse ? { pulse: pulse + (index % 4) * 190 } : {}),
      at: 400 + index * 130,
      style: `position:relative;${slant}${style}`,
    });
  }
  const boxes = glide(scene, gliders);
  if (light) {
    for (const [index, box] of boxes.entries()) {
      box.insertAdjacentHTML('afterbegin', seaGlow(light, 'left:-45%;top:-40%;width:190%;height:160%', 0.4));
      glowSlowly(box, 2800 + (index % 5) * 300);
    }
  }
  return boxes;
}

export interface Hung {
  name: SeaArt;
  /** Where it hangs, a share of the width, and how long it is, a share of the room. */
  at: number;
  height: number;
  style?: string;
  /** It hangs upside down: what grows up from a foot hangs by that foot. */
  flip?: boolean;
}

/**
 * A strand of kelp across the page at `y`, and things that hang from it by their upper ends and sway slowly, as a garland.
 * Gives the boxes of the hung things back.
 */
export function hangFromKelp(scene: HTMLElement, view: Size, y: number, room: number, things: readonly Hung[]): HTMLElement[] {
  const thick = clamp(room * 0.05, 14, 30);
  // The stalk of the kelp lies at 28% of its picture's height.
  const cord = y + thick * 0.28;
  const strand = fixedBox('season-prop sea-prop', view.width / 2, y + thick / 2, view.width + 4, thick);
  strand.style.background = 'url("sprites/sea/kelp-strand.webp") left top / auto 100% repeat-x';
  scene.append(strand);
  animate(strand, [{ opacity: 0 }, { opacity: 1 }], 100, 500);
  return things.map(({ name, at, height, style = '', flip = false }, index) => {
    const tall = Math.min(height * room, (view.width * 0.3) / artWide(name));
    const box = fixedBox('season-prop sea-prop', view.width * at, cord + tall / 2, tall * artWide(name), tall);
    box.style.transformOrigin = '50% 0';
    box.innerHTML = seaArt(name, `${flip ? 'transform:scaleY(-1);transform-origin:50% 50%;' : ''}${style}`);
    scene.append(box);
    animate(box, [{ opacity: 0, transform: 'translateY(-40%)' }, { opacity: 1, transform: 'none' }], 150 + index * 60, 500, 'ease-out');
    const beat = 3000 + (index % 3) * 350;
    animate(box, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], index * 130, beat, 'ease-in-out', times(beat));
    return box;
  });
}
