/**
 * Mardi Gras, as New Orleans keeps it: floats, beads, masks, music and king cake. Nothing about drinking.
 *
 * - New puzzle: a float rolls by and its cat throws beads, which knock the tiles off; or strings of beads come down over
 *   the board and carry tiles up with them.
 * - Win: masked cats on a balcony while beads fly; or a king cake, and a crown for the cat that finds the figurine. And
 *   under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { artWide, glide, type Glider, paintedHat, seaDrift } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type FloatsVariant = ShuffleVariant<'floats'>;
export type FloatsPlan = ScenePlan<FloatsVariant>;

const PURPLE = '#6b2a94';
const GREEN = '#1f8a4c';
const GOLD = '#f2b92e';
const THREE = [PURPLE, GREEN, GOLD] as const;
const EDGE = '#2a1140';

/** A string of beads, 40 x 52, in one of the three colors. */
export const beads = (index: number): string => {
  const color = THREE[index % 3]!;
  const around = Array.from({ length: 18 }, (_, step) => {
    const turn = (step / 18) * Math.PI * 2;
    return `<circle cx="${(20 + Math.sin(turn) * 15).toFixed(1)}" cy="${(24 - Math.cos(turn) * 20).toFixed(1)}" r="3.4"/>`;
  }).join('');
  return svg('0 0 40 52', `<g fill="${color}" stroke="${EDGE}" stroke-width="1">${around}<circle cx="20" cy="47" r="4.4"/></g><path d="M9 14 a14 18 0 0 1 6 -8" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>`);
};

/** A half mask with feathers for the sitting cat, whose eyes are at about (17, 21) and (33, 21). */
const mask = (index: number): string => {
  const color = THREE[index % 3]!;
  const other = THREE[(index + 1) % 3]!;
  return (
    `<g stroke="${EDGE}" stroke-width="1.2" stroke-linejoin="round"><path d="M39 17 C44 6 50 2 54 2 C53 9 48 16 41 21 Z" fill="${other}"/><path d="M40 20 C48 14 54 13 58 15 C54 20 47 23 41 23 Z" fill="${THREE[(index + 2) % 3]!}"/>` +
    `<path fill-rule="evenodd" d="M8 17 C14 12 21 14 25 17 C29 14 36 12 42 17 C42 26 35 28 30 26 C27 25 26 23 25 23 C24 23 23 25 20 26 C15 28 8 26 8 17 Z M13 20.5 A4 3.4 0 1 0 21 20.5 A4 3.4 0 1 0 13 20.5 Z M29 20.5 A4 3.4 0 1 0 37 20.5 A4 3.4 0 1 0 29 20.5 Z" fill="${color}"/></g>`
  );
};
const CROWN = `<path d="M13 13 L11 -2 L19 5 L25 -5 L31 5 L39 -2 L37 13 Z" fill="${GOLD}" stroke="#6b4a08" stroke-width="1.6" stroke-linejoin="round"/><g stroke="#6b4a08" stroke-width="0.6"><circle cx="18" cy="9" r="1.8" fill="${PURPLE}"/><circle cx="25" cy="8.5" r="2" fill="${GREEN}"/><circle cx="32" cy="9" r="1.8" fill="${PURPLE}"/></g>`;
/** A jester's hat with bells for the sitting cat: brim at (25, 12), 50 wide. */
const JESTER = `<g stroke="${EDGE}" stroke-width="1.4" stroke-linejoin="round"><path d="M10 12 C6 -6 -2 -10 -6 -2 C-2 -16 16 -16 20 0 Z" fill="${PURPLE}"/><path d="M40 12 C44 -6 52 -10 56 -2 C52 -16 34 -16 30 0 Z" fill="${GREEN}"/><path d="M14 12 C14 -8 20 -18 25 -20 C30 -18 36 -8 36 12 Z" fill="${GOLD}"/><path d="M8 9 H42 V15 H8 Z" fill="${PURPLE}"/><g fill="#ffe08a"><circle cx="-6" cy="0" r="3.4"/><circle cx="56" cy="0" r="3.4"/><circle cx="25" cy="-21" r="3.4"/></g></g>`;

/** The float, with a cat on it: 190 x 110. */
const FLOAT_ASPECT = 110 / 190;

function floatSvg(paint: number): string {
  const scallops = Array.from({ length: 9 }, (_, index) => `<path d="M${9 + index * 19} 72 a9.5 11 0 0 0 19 0 Z" fill="${THREE[index % 3]!}"/>`).join('');
  const wheels = [42, 148].map((x) => `<g class="float-wheel"><circle cx="${x}" cy="101" r="8.5" fill="#3a2b1c"/><circle cx="${x}" cy="101" r="5" fill="${GOLD}"/><path d="M${x - 6} 101 h12 M${x} 95 v12" stroke="#3a2b1c" stroke-width="1.6"/></g>`).join('');
  const rider = (x: number, coat: number, hat: string) => `<svg x="${x}" y="14" width="44" height="56.3" viewBox="0 0 50 64" overflow="visible">${catSitSvg(coat, 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}${hat}</svg>`;
  return svg(
    '0 0 190 110',
    // A great mask at the head of it, and a stair of three steps for the riders.
    `<g stroke="${EDGE}" stroke-width="2" stroke-linejoin="round"><path d="M8 70 H40 V58 H140 V70 H182 V94 H8 Z" fill="${PURPLE}"/><path d="M8 88 H182 V96 H8 Z" fill="${GOLD}"/>${scallops}` +
      `<path d="M146 70 C142 40 152 18 166 18 C180 18 188 40 184 70 Z" fill="${GOLD}"/><path d="M152 26 L146 6 L160 16 L166 0 L172 16 L186 6 L180 26 Z" fill="${GREEN}"/></g><g fill="${EDGE}"><ellipse cx="158" cy="42" rx="5" ry="3.6"/><ellipse cx="174" cy="42" rx="5" ry="3.6"/></g><path d="M155 55 C160 64 172 64 177 55 C172 58 160 58 155 55 Z" fill="#b3202c" stroke="${EDGE}" stroke-width="1.4"/>${wheels}` +
      rider(44, paint, mask(2)) + rider(92, paint + 3, JESTER),
  );
}

export function planFloats(stage: SceneStage, random: Random = Math.random, variant: FloatsVariant = 'float'): FloatsPlan {
  if (variant === 'beads') return spotPlan(stage, random, variant, { count: 13, per: 5, reach: 2, wait: 420 }, 'jingle');
  return crossingPlan(stage, random, variant, { aspect: FLOAT_ASPECT, widest: 0.72, ms: 2700, every: 1850 }, ({ enterAt, exitAt }) => [0.16, 0.34, 0.52, 0.7].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index % 2 === 0 ? 'horn' : 'snare' })), 0.5);
}

export function playFloats(layer: HTMLElement, plan: FloatsPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  if (plan.variant === 'beads') {
    const taken = playHits(layer, stage, cells, plan.hits, 'lift');
    const size = stage.tiles[0]?.size ?? 30;
    for (const [index, { x, y, at }] of plan.spots.entries()) {
      const tall = size * 2.7;
      const box = fixedBox('season-spot mardi-beads', x, y, tall * (40 / 52), tall);
      box.innerHTML = beads(index);
      layer.append(box);
      // Down over the tiles, and up again with them.
      animate(box, [
        { opacity: 0, transform: `translateY(${(-size * 3.4).toFixed(1)}px) rotate(-24deg)`, easing: 'ease-in' },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, transform: 'translateY(8%) rotate(6deg)', offset: 0.32, easing: 'ease-in-out' },
        { opacity: 1, transform: 'none', offset: 0.42, easing: 'ease-in' },
        { opacity: 1, offset: 0.8 },
        { opacity: 0, transform: `translateY(${(-size * 3.6).toFixed(1)}px) rotate(14deg)` },
      ], at, 1300);
    }
    return taken;
  }
  const taken = playHits(layer, stage, cells, plan.hits, 'knock');
  for (const pass of plan.passes) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'mardi-float', floatSvg(plan.paint), 6, 0.012);
    for (const wheel of box.querySelectorAll('.float-wheel')) animate(wheel, [{ rotate: '0deg' }, { rotate: '360deg' }], pass.enterAt, 900, 'linear', Math.ceil(span / 900));
    // The riders throw ahead and behind.
    for (let index = 0; index < 7; index += 1) {
      const at = pass.enterAt + span * lerp(0.1, 0.82, index / 6);
      const share = (at + 120 - pass.enterAt) / span;
      const x = lerp(pass.from, pass.to, share);
      const y = pass.floor - pass.height * 0.72;
      const wide = pass.width * 0.13;
      const throwTo = (index % 3 === 2 ? -1 : 1) * pass.way * pass.width * lerp(0.35, 0.6, (index % 4) / 3);
      const strand = fixedBox('mardi-throw', x, y, wide, wide * 1.3);
      strand.innerHTML = beads(index);
      layer.append(strand);
      animate(strand, [
        { opacity: 0, transform: 'scale(0.4)' },
        { opacity: 1, transform: `translate(${(throwTo * 0.4).toFixed(1)}px, ${(-pass.height * 0.36).toFixed(1)}px) rotate(150deg)`, offset: 0.35, easing: 'ease-in' },
        { opacity: 1, offset: 0.85 },
        { opacity: 0, transform: `translate(${throwTo.toFixed(1)}px, ${(pass.height * 0.5).toFixed(1)}px) rotate(400deg)` },
      ], at, 900, 'ease-out');
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const BALCONY_MS = 8000;
export const CAKE_MS = 8000;
const GREETING = 'Happy Mardi Gras!';

export interface BalconyPlan {
  /** The rail: its top, and how high it is. */
  rail: { y: number; height: number };
  cats: { x: number; height: number; at: number }[];
  bunting: { y: number; height: number; count: number };
}

export function planBalcony(view: Size, floor: number): BalconyPlan {
  const room = roomUnder(floor);
  const cat = clamp(Math.min(room * 0.52, view.width * 0.27), 34, 170);
  const height = cat * 0.62;
  const count = clamp(Math.floor(view.width / (cat * 1.05)), 3, 9);
  const gap = view.width / count;
  const flag = clamp(room * 0.13, 12, 46);
  return {
    rail: { y: floor - height, height },
    // They stand behind the rail and look over it.
    cats: Array.from({ length: count }, (_, index) => ({ x: gap * (index + 0.5), height: cat, at: 350 + ((index * 5) % count) * Math.min(260, 1700 / count) })),
    bunting: { y: floor - room, height: flag, count: Math.max(6, Math.round(view.width / (flag * 1.15))) },
  };
}

/** One bay of the wrought-iron rail, 60 x 60. */
const RAIL = '<g fill="none" stroke="#141019" stroke-width="3" stroke-linecap="round"><path d="M0 4 H60 M0 12 H60 M0 56 H60" stroke-width="4"/><path d="M4 12 V56 M56 12 V56"/><path d="M30 14 C16 18 16 32 30 34 C44 36 44 50 30 54 M30 14 C44 18 44 32 30 34 C16 36 16 50 30 54"/><path d="M12 20 C20 24 20 30 12 34 M48 20 C40 24 40 30 48 34 M12 48 C18 46 20 42 16 38 M48 48 C42 46 40 42 44 38" stroke-width="2.4"/></g><circle cx="30" cy="34" r="3.4" fill="#f2b92e"/>';

export function playBalcony(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-mardi-gras', BALCONY_MS, (scene, view, floor) => {
    const { rail, cats, bunting } = planBalcony(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    // The house behind: tall shutters, lit.
    const wall = document.createElement('div');
    wall.className = 'mardi-wall';
    wall.style.height = `${(roomUnder(floor) * 0.78).toFixed(1)}px`;
    scene.append(wall);
    const row = document.createElement('div');
    row.className = 'mardi-bunting';
    row.style.cssText = `top:${bunting.y.toFixed(1)}px;height:${bunting.height.toFixed(1)}px`;
    row.innerHTML = Array.from({ length: bunting.count }, (_, index) => `<i style="background:${THREE[index % 3]!}"></i>`).join('');
    scene.append(row);
    animate(row, [{ transform: 'translateY(-160%)' }, { transform: 'none' }], 150, 600, 'ease-out');
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'mardi-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, mask(index))}</div>`);
      riseUp(cat, at);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-6%) rotate(-5deg)' }, { transform: 'none' }, { transform: 'translateY(-6%) rotate(5deg)' }, { transform: 'none' }], at + 700, 1040, 'ease-in-out', 6);
    }
    const bays = Math.max(3, Math.round(view.width / rail.height));
    const iron = document.createElement('div');
    iron.className = 'mardi-rail';
    iron.style.cssText = `top:${rail.y.toFixed(1)}px;height:${(rail.height + 2).toFixed(1)}px`;
    iron.innerHTML = `<svg viewBox="0 0 ${bays * 60} 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">${Array.from({ length: bays }, (_, index) => `<g transform="translate(${index * 60} 0)">${RAIL}</g>`).join('')}</svg>`;
    scene.append(iron);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 26), 14, 44), size: [16, 30], from: 900, to: 5000, ms: 2500, turn: 260 }, (index) => ({ className: 'mardi-fall', html: beads(index) }));
    showWords(scene, WORDS_Y, GREETING, '', 1700, BALCONY_MS - 300, 'is-mardi');
    // A second line under the balcony: horns over a drum.
    return Array.from({ length: 16 }, (_, beat): SoundCue => ({ at: 500 + beat * 400, sound: beat % 4 === 0 ? 'drum-low' : beat % 4 === 2 ? 'horn' : 'snare' }));
  });
}

export interface CakePlan {
  cake: { x: number; width: number };
  cats: { x: number; height: number }[];
  /** The cat that finds the figurine. */
  finder: number;
}

export function planCake(view: Size, floor: number, random: Random): CakePlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(view.width * 0.44, room * 1.1), 110, 420);
  const cat = clamp(Math.min(room * 0.6, view.width * 0.27), 38, 180);
  const wide = cat * SITTING;
  // As many on each side as there is room for.
  const free = (view.width - width) / 2;
  const each = clamp(Math.floor((free + wide * 0.12) / (wide * 1.08)), 1, 3);
  const cats = [-1, 1].flatMap((side) => Array.from({ length: each }, (_, index) => ({ x: view.width / 2 + side * (width / 2 + free * ((index + 0.5) / each)), height: cat })));
  return { cake: { x: view.width / 2, width }, cats, finder: Math.floor(random() * cats.length) };
}

/** The king cake on its plate, 200 x 100: a braided ring under icing, with sugar in the three colors. */
const CAKE_ASPECT = 0.5;
const sugar = (color: string, from: number, to: number, index: number): string => {
  const at = (turn: number, rx: number, ry: number) => `${(100 + Math.cos(turn) * rx).toFixed(1)} ${(46 + Math.sin(turn) * ry).toFixed(1)}`;
  return `<path class="cake-sugar" data-turn="${index}" d="M${at(from, 78, 32)} A78 32 0 0 1 ${at(to, 78, 32)} L${at(to, 40, 13)} A40 13 0 0 0 ${at(from, 40, 13)} Z" fill="${color}"/>`;
};
const KING_CAKE = svg(
  '0 0 200 100',
  `<ellipse cx="100" cy="82" rx="98" ry="16" fill="#e8e2f2" stroke="#5a4a78" stroke-width="2"/><path d="M10 48 C10 78 40 92 100 92 C160 92 190 78 190 48 Z" fill="#c98540" stroke="#5e3410" stroke-width="2.4"/><path fill-rule="evenodd" d="M10 48 A90 40 0 1 1 190 48 A90 40 0 1 1 10 48 Z M66 46 A34 10 0 1 0 134 46 A34 10 0 1 0 66 46 Z" fill="#dc9c54" stroke="#5e3410" stroke-width="2.4"/>` +
    '<path fill-rule="evenodd" d="M18 46 C18 22 56 12 100 12 C144 12 182 22 182 46 C182 54 176 50 172 58 C168 66 160 58 152 66 C146 74 138 68 128 72 C118 78 110 74 100 76 C90 78 80 74 72 72 C62 74 54 70 48 66 C40 64 34 68 28 58 C24 52 18 54 18 46 Z M62 46 A38 12 0 1 0 138 46 A38 12 0 1 0 62 46 Z" fill="#fffaf2" stroke="#cbbfae" stroke-width="1.6"/>' +
    Array.from({ length: 9 }, (_, index) => sugar(THREE[index % 3]!, (index / 9) * Math.PI * 2 + 0.05, ((index + 1) / 9) * Math.PI * 2 - 0.05, index)).join(''),
);

export function playCake(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-mardi-gras', CAKE_MS, (scene, view, floor) => {
    const { cake, cats, finder } = planCake(view, floor, random);
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [];
    const found = 4300;
    for (const [index, { x, height }] of cats.entries()) {
      const at = 400 + index * 160;
      const cat = stand(scene, 'cake-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, index === finder ? `<g class="cake-crown">${CROWN}</g>` : '')}</div>`);
      riseUp(cat, at);
      sounds.push({ at: at + 200, sound: 'tok' });
      const inner = cat.firstElementChild!;
      if (index === finder) {
        // The crown comes down on it, and it is very pleased.
        animate(cat.querySelector('.cake-crown')!, [{ opacity: 0, transform: 'translateY(-46px) rotate(-16deg)' }, { opacity: 1, offset: 0.25 }, { opacity: 1, transform: 'translateY(2px)', offset: 0.8 }, { opacity: 1, transform: 'none' }], found, 800, 'ease-in');
        animate(inner, [{ transform: 'none' }, { transform: 'translateY(-16%)' }, { transform: 'none' }], found + 850, 460, 'ease-in-out', 4);
      } else {
        animate(inner, [{ transform: 'none' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], found + 850, 900, 'ease-in-out', 2);
      }
    }
    const plate = stand(scene, 'king-cake', cake.x, floor, cake.width, cake.width * CAKE_ASPECT, KING_CAKE);
    riseUp(plate, 250, 700);
    sounds.push({ at: 700, sound: 'thud' });
    // The sugar goes on part by part.
    for (const [index, part] of [...plate.querySelectorAll('.cake-sugar')].entries()) {
      const at = 1300 + index * 200;
      animate(part, [{ opacity: 0 }, { opacity: 1 }], at, 260);
      if (index % 3 === 0) sounds.push({ at, sound: 'crackle' });
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 14), 24, 80), size: [5, 9], from: found, to: 6000, ms: 1900 }, (index) => ({ className: 'mardi-paper', color: THREE[index % 3]! }));
    sounds.push({ at: found + 640, sound: 'jingle' }, { at: found + 900, sound: 'trumpet' });
    showWords(scene, WORDS_Y, GREETING, '', 3000, CAKE_MS - 300, 'is-mardi');
    return sounds.sort((a, b) => a.at - b.at);
  });
}


/** The ring of beads is painted gold; purple and green come from it: the three colors of the day. */
const BEAD_TINTS = ['filter:hue-rotate(-140deg) saturate(1.25)', 'filter:hue-rotate(78deg) saturate(1.1)', ''] as const;

export function playMardiSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-mardi',
    hat: paintedHat('hat-jester'),
    // The strands of beads of the sea are chains of salps: clear beads, each with a bright heart, that hold together in a
    // ring and drift. Five hang where the strands hung, in purple, green and gold. The doubloons are the sea folk's own.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, BEAD_TINTS.map((style) => ({ name: 'coin-gold' as const, style })), { count: 14, size: [0.045, 0.07], band: [0.2, 0.62], sink: [0.05, 0.2], turn: 30 });
      const size = Math.min(room * 0.36, (view.width * 0.19) / artWide('bead-ring'));
      glide(scene, [0.1, 0.3, 0.5, 0.7, 0.9].map((at, index): Glider => ({
        name: 'bead-ring',
        x: view.width * at,
        y: floor - room * (0.7 - (index % 2) * 0.07),
        size,
        dx: index % 2 === 0 ? -8 : 8,
        dy: -room * 0.02,
        at: 300 + index * 170,
        style: BEAD_TINTS[index % BEAD_TINTS.length]!,
      })));
    },
    sounds: [1800, 2200, 2600, 3400, 3800].map((at, index) => ({ at, sound: index % 2 === 0 ? ('horn' as const) : ('snare' as const) })),
  }, random);
}
