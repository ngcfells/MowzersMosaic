/**
 * Pride, in June (owner, 2026-12-23: "Add a Pride set... With an Ally flag"). A celebration: no slogans, and no joke at
 * anybody's cost.
 *
 * - New puzzle: cats march by with the flags of Pride, the Ally flag among them, and the tiles dance along; or four cats run
 *   with a giant rainbow flag over the whole board.
 * - Win: a parade with a float; or two couples and an ally under a rainbow of confetti. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catSideSvg, sitShoulder, type FaceCoat } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { glide, seaPile, standStill } from '../../ui/sea-art';
import {
  BEARING, WORDS_Y, bearing, boardOf, crossingPlan, dressedCat, fall, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg, trot,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import { SEA_FOLK, type SeaFolk } from '../../ui/reef';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { planCrowd, playCrowd, wave, type CrowdRow } from './june-crowd';
import { FLAG_INK as INK, PRIDE_FLAGS, RAINBOW, STRIPES, billow, prideFlag, weedPrideFlag, type PrideFlag } from './pride-flags';

export type PrideMarchVariant = ShuffleVariant<'pride-march'>;
export type PrideMarchPlan = ScenePlan<PrideMarchVariant>;

const GREETING = 'Happy Pride!';
const BEAT = 420;
const drums = (from: number, count: number): SoundCue[] =>
  Array.from({ length: count }, (_, beat) => ({ at: from + beat * BEAT, sound: beat % 4 === 1 ? 'horn' : beat % 2 === 0 ? 'drum-low' : 'snare' }));

/* ---------- The cats ---------- */

/** A shirt with stripes over the chest. */
const tee = (base: string, stripes: readonly string[]): string => {
  const high = 13 / stripes.length;
  const bands = stripes.map((color, index) => {
    const y = 41 + (index + 0.5) * high;
    return `<path d="M10.6 ${y.toFixed(1)} C19 ${(y + 2.8).toFixed(1)} 31 ${(y + 2.8).toFixed(1)} 39.4 ${y.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${(high + 0.3).toFixed(1)}"/>`;
  });
  return `<path d="M14 33 C10 40 9 49 10 56 C18 59 32 59 40 56 C41 49 40 40 36 33 C30 36.5 20 36.5 14 33 Z" fill="${base}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>${bands.join('')}`;
};
/** Flowers round the head, in all the colors. */
const GARLAND = RAINBOW.map((color, index) => {
  const [x, y] = [13 + index * 4.8, 10.4 - Math.sin(((index + 0.5) / 6) * Math.PI) * 4.4];
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${[0, 72, 144, 216, 288].map((turn) => `<ellipse transform="rotate(${turn})" cy="-2" rx="1.5" ry="2" fill="${color}" stroke="${INK}" stroke-width="0.4"/>`).join('')}<circle r="1.2" fill="#fff6c8"/></g>`;
}).join('');
const SHADES = `<path d="M12.6 17 H37.4" stroke="${INK}" stroke-width="1.6"/><path d="M14 16.4 H23.6 C24 22 21.6 24 18.8 24 C16 24 13.6 22 14 16.4 Z M26.4 16.4 H36 C36.4 22 34 24 31.2 24 C28.4 24 26 22 26.4 16.4 Z" fill="#7a2fb0" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M16 18.4 L18.6 18.4 M28.4 18.4 L31 18.4" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>`;
/** Two hearts on springs. */
const HEARTS_BAND = `<path d="M14 11.6 C18 6.6 32 6.6 36 11.6" fill="none" stroke="#d6278c" stroke-width="2.4" stroke-linecap="round"/><path d="M20 8 L17 -1 M30 8 L33 -1" stroke="${INK}" stroke-width="1.2"/>${[17, 33].map((x) => `<path d="M${x} 1.6 C${x - 6.6} -3 ${x - 3.4} -8.6 ${x} -5 C${x + 3.4} -8.6 ${x + 6.6} -3 ${x} 1.6 Z" fill="#ff4f9a" stroke="${INK}" stroke-width="1"/>`).join('')}`;
const HEADS = [GARLAND, SHADES, '', HEARTS_BAND] as const;

const SLEEVES = ['#ffffff', '#ffe9f6', '#efe6ff', '#e4f6ff'] as const;
/** The arms of a cat with a pole, and the flag on it. */
const bearer = (coat: FaceCoat, flag: string, top: number): string =>
  bearing(coat, `<g class="june-wave"><path d="M46 47 V${top}" stroke="#6b4522" stroke-width="2.4" stroke-linecap="round"/><circle cx="46" cy="${top - 1}" r="2" fill="#f0b93a" stroke="${INK}" stroke-width="0.9"/>${flag}</g>`);

/** One of the crowd: a shirt in the colors of one of the flags, and maybe the flag itself. */
export function prideCat(paint: number, index: number, flag = false): string {
  const kind = PRIDE_FLAGS[index % PRIDE_FLAGS.length]!;
  const sleeve = SLEEVES[index % SLEEVES.length]!;
  const clothes = tee(sleeve, STRIPES[kind]) + HEADS[index % HEADS.length]!;
  if (!flag) return dressedCat(paint + index, clothes);
  return dressedCat(paint + index, clothes + bearer(catCoat(paint + index), prideFlag(kind, 46.6, -14, 36), -15), 'happy', 'up', BEARING);
}

/** Who marches together: each holds up its flag. */
const MARCHERS: readonly (readonly PrideFlag[])[] = [['rainbow', 'ally', 'progress'], ['trans', 'bi', 'lesbian'], ['pan', 'nonbinary', 'ace']];
export const MARCH_ASPECT = 108 / 186;

/** Three cats side by side that march to our right, 186 x 108, with their flags flying back over them. */
export function marchersSvg(paint: number, row: number): string {
  return svg(
    '0 0 186 108',
    MARCHERS[row % MARCHERS.length]!
      .map((kind, index) => {
        const coat = paint + row * 3 + index * 2;
        const sleeve = SLEEVES[(row + index) % SLEEVES.length]!;
        const extra = tee(sleeve, STRIPES[kind]) + HEADS[(row + index) % HEADS.length]! + bearer(catCoat(coat), prideFlag(kind, 45.4, -38, 53, -1), -40);
        return `<g class="band-cat"><svg x="${10 + index * 62}" y="44" width="50" height="64" overflow="visible">${dressedCat(coat, extra, 'happy', 'up', BEARING)}</svg></g>`;
      })
      .join(''),
  );
}

/* ---------- The new puzzle ---------- */

/** The giant flag with the cats that pull it: this many times as wide as the board, and the flag's share of it. */
const GIANT = 1.3;
const FLAG_SHARE = 1 / GIANT;
const PULLERS = [0.13, 0.38, 0.63, 0.88] as const;

export function planPrideMarch(stage: SceneStage, random: Random = Math.random, variant: PrideMarchVariant = 'march'): PrideMarchPlan {
  if (variant === 'giant-flag') {
    const box = boardOf(stage);
    const wide = box.width * GIANT;
    return crossingPlan(stage, random, variant, { aspect: box.height / wide, fill: 1, widest: GIANT, lanes: 1, ms: 6000, every: 0, start: 100 }, ({ enterAt }) => [{ at: enterAt + 500, sound: 'whoosh' }, ...drums(enterAt + 900, 9)], 0.46);
  }
  return crossingPlan(stage, random, variant, { aspect: MARCH_ASPECT, widest: 0.8, ms: 2800, every: 1800, start: 100 }, ({ enterAt }) => drums(enterAt + 400, 4));
}

/** The waves run back along a flag that billows, away from who pulls it: one wave in each `period`. */
function runBillow(root: ParentNode, from: number, ms: number, period = 1100): void {
  for (const flag of root.querySelectorAll('.pride-billow svg')) animate(flag, [{ transform: 'translateX(0)' }, { transform: 'translateX(-25%)' }], from, period, 'linear', Math.ceil(ms / period));
}

function giantFlag(paint: number, catHigh: number): string {
  const flag = (FLAG_SHARE * 100).toFixed(2);
  const catWide = 19;
  const cords = PULLERS.map((y) => `<path d="M${flag} ${y * 100 - 4} L${100 - catWide * 0.38} ${y * 100} M${flag} ${y * 100 + 6} L${100 - catWide * 0.38} ${y * 100}" stroke="${INK}" stroke-width="2.6" vector-effect="non-scaling-stroke"/>`).join('');
  const cats = PULLERS.map(
    (y, index) =>
      `<div class="pride-puller" style="left:${100 - catWide}%;width:${catWide}%;top:${(y * 100 - catHigh / 2).toFixed(1)}%;height:${catHigh.toFixed(1)}%">${catSideSvg(paint + index * 2 + 1).replace(/<\/svg>$/, `<path d="M59 21.6 C62.6 28 62.6 38 58.6 44" fill="none" stroke="${INK}" stroke-width="6"/><path d="M59 21.6 C62.6 28 62.6 38 58.6 44" fill="none" stroke="${RAINBOW[index]}" stroke-width="3.8"/></svg>`)}</div>`,
  ).join('');
  return `<div class="pride-giant" style="width:${flag}%">${billow(RAINBOW)}</div><svg class="pride-cords" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${cords}</svg>${cats}`;
}

export function playPrideMarch(layer: HTMLElement, plan: PrideMarchPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const giant = plan.variant === 'giant-flag';
  const taken = playHits(layer, stage, cells, plan.hits, giant ? 'toss' : 'follow');
  for (const [row, pass] of plan.passes.entries()) {
    const { enterAt, exitAt, width, height } = pass;
    const span = exitAt - enterAt;
    if (giant) {
      const box = passBox(layer, pass, 'pride-run', giantFlag(plan.paint, ((width * 0.19 * 0.6) / height) * 100));
      runBillow(box, enterAt, span);
      trot(box, enterAt, span, 330);
      for (const [index, cat] of [...box.querySelectorAll('.pride-puller')].entries()) animate(cat, [{ translate: '0 0' }, { translate: '0 -9%' }, { translate: '0 0' }], enterAt + index * 60, 330, 'ease-in-out', Math.ceil(span / 330));
      continue;
    }
    const box = passBox(layer, pass, 'pride-marchers', marchersSvg(plan.paint, row));
    for (const [index, cat] of [...box.querySelectorAll('.band-cat')].entries()) {
      animate(cat, [{ transform: 'none' }, { transform: 'translateY(-6px) rotate(-2deg)' }, { transform: 'none' }, { transform: 'translateY(-6px) rotate(2deg)' }, { transform: 'none' }], enterAt + index * 70, BEAT * 2, 'ease-in-out', Math.ceil(span / (BEAT * 2)));
      march(cat, enterAt + index * 70, span, BEAT);
    }
    wave(box, enterAt + span);
  }
  return taken;
}

/* ---------- What the wins share ---------- */

/** Every flag of Pride on a cord across the page, in two swags. */
function flagLine(scene: HTMLElement, width: number, y: number, sag: number, wide: number): void {
  const count = Math.max(6, Math.round(width / (wide * 1.35)));
  const drop = (share: number) => 4 * sag * ((share * 2) % 1) * (1 - ((share * 2) % 1));
  const half = width / 2;
  const flags = Array.from({ length: count }, (_, index) => {
    const share = (index + 0.5) / count;
    return `<g transform="translate(${(share * width).toFixed(1)} ${(drop(share) + 2).toFixed(1)})"><g class="june-pennant">${prideFlag(PRIDE_FLAGS[index % PRIDE_FLAGS.length]!, -wide / 2, 0, wide)}</g></g>`;
  }).join('');
  const high = sag + wide * 0.9;
  const cord = document.createElement('div');
  cord.className = 'pride-line';
  cord.style.cssText = `left:0;top:${y.toFixed(1)}px;width:${width}px;height:${high.toFixed(1)}px`;
  cord.innerHTML = `<svg width="${width}" height="${high.toFixed(1)}" overflow="visible" aria-hidden="true" focusable="false"><path d="M0 2 Q${(half / 2).toFixed(1)} ${(sag * 2 + 2).toFixed(1)} ${half.toFixed(1)} 2 Q${(half * 1.5).toFixed(1)} ${(sag * 2 + 2).toFixed(1)} ${width} 2" fill="none" stroke="${INK}" stroke-width="2"/>${flags}</svg>`;
  scene.append(cord);
  animate(cord, [{ transform: `translateY(${(-y - high).toFixed(0)}px)` }, { transform: 'none' }], 150, 700, 'ease-out');
  for (const [index, flag] of [...cord.querySelectorAll('.june-pennant')].entries()) animate(flag, [{ rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-5deg' }], 0, 1500 + (index % 5) * 110, 'ease-in-out', 6);
}

function ground(scene: HTMLElement, className: string, top: number, floor: number): void {
  const land = document.createElement('div');
  land.className = className;
  land.style.cssText = `left:0;right:0;top:${top.toFixed(1)}px;height:${(floor - top + 4).toFixed(1)}px`;
  scene.append(land);
}

const confetti = (scene: HTMLElement, view: Size, floor: number, random: Random, from: number, to: number): void =>
  fall(scene, floor, random, { count: clamp(Math.round(view.width / 18), 20, 60), size: [6, 11], from, to, ms: 2900 }, (index) => ({ className: 'june-paper', color: RAINBOW[index % RAINBOW.length]! }));

const heart = (x: number, y: number, size: number, color: string, line = INK): string =>
  `<path transform="translate(${x} ${y}) scale(${size})" d="M0 9 C-14 0 -8 -11 0 -4 C8 -11 14 0 0 9 Z" fill="${color}" stroke="${line}" stroke-width="${(1.6 / size).toFixed(2)}" stroke-linejoin="round"/>`;

/* ---------- The parade ---------- */

export const PARADE_MS = 9000;
/** The float, 260 x 168: it goes to our right. */
export const FLOAT_ASPECT = 168 / 260;

export function floatSvg(paint: number): string {
  const deck = 112;
  const arch = RAINBOW.map((color, index) => `<path d="M${46 + index * 8} ${deck} A${84 - index * 8} ${84 - index * 8} 0 0 1 ${214 - index * 8} ${deck}" fill="none" stroke="${color}" stroke-width="8.4"/>`).join('');
  const edges = `<path d="M41.8 ${deck} A88.2 88.2 0 0 1 218.2 ${deck} M90 ${deck} A40 40 0 0 1 170 ${deck}" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
  const cloud = (x: number) => `<path d="M${x - 32} ${deck} C${x - 40} ${deck - 14} ${x - 22} ${deck - 24} ${x - 14} ${deck - 16} C${x - 8} ${deck - 30} ${x + 14} ${deck - 28} ${x + 15} ${deck - 15} C${x + 27} ${deck - 21} ${x + 38} ${deck - 10} ${x + 30} ${deck} Z" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const rider = (x: number, y: number, coat: number, inside: (coat: FaceCoat) => string) =>
    `<g class="pride-rider"><svg x="${x}" y="${y}" width="40" height="51.2" viewBox="0 0 50 64" overflow="visible">${dressedCat(coat, inside(catCoat(coat)), 'happy', 'up', BEARING)}</svg></g>`;
  const hooray = (coat: FaceCoat) => catArm(coat, sitShoulder(-1), [3.4, 15], { elbow: [6, 29] }) + catArm(coat, sitShoulder(1), [46.6, 15], { elbow: [44, 29] });
  const ruffle = (y: number, shift: number) => Array.from({ length: 12 }, (_, index) => `<path d="M${4 + index * 21} ${y} h21 v9 a10.5 10.5 0 0 1 -21 0 Z" fill="${RAINBOW[(index + shift) % 6]}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`).join('');
  const wheel = (x: number) => `<g class="parade-wheel" style="transform-origin:${x}px 155px"><circle cx="${x}" cy="155" r="11" fill="#3a3346" stroke="${INK}" stroke-width="2"/><path d="M${x - 7} 155 H${x + 7} M${x} 148 V162" stroke="#cfc6de" stroke-width="2.4"/></g>`;
  return svg(
    '0 0 260 168',
    `${arch}${edges}${cloud(44)}${cloud(214)}` +
      rider(92, 63, paint, (coat) => tee('#ffffff', RAINBOW) + GARLAND + hooray(coat)) +
      rider(127, 63, paint + 2, (coat) => tee('#ffffff', STRIPES.trans) + HEARTS_BAND + hooray(coat)) +
      rider(24, 63, paint + 4, (coat) => tee('#ffffff', STRIPES.ally) + SHADES + bearer(coat, prideFlag('ally', 45.4, -46, 58, -1), -48)) +
      rider(190, 63, paint + 6, (coat) => tee('#ffffff', STRIPES.bi) + bearer(coat, prideFlag('progress', 45.4, -46, 58, -1), -48)) +
      `${wheel(52)}${wheel(204)}${ruffle(132, 3)}${ruffle(116, 0)}<path d="M2 ${deck} H258 V120 H2 Z" fill="#fff3fb" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${heart(130, 136, 1.7, '#ff4f9a')}`,
  );
}

export interface PrideParadePlan {
  street: number;
  float: { x: number; foot: number; width: number };
  /** Behind the float, and before it. */
  far: CrowdRow;
  near: CrowdRow;
}

export function planPrideParade(view: Size, floor: number): PrideParadePlan {
  const room = roomUnder(floor);
  const far = clamp(Math.min(room * 0.26, view.width * 0.17), 28, 120);
  const near = clamp(Math.min(room * 0.24, view.width * 0.18), 28, 116);
  return {
    street: floor - room * 0.34,
    float: { x: view.width / 2, foot: floor - room * 0.13, width: Math.min((room * 0.74) / FLOAT_ASPECT, view.width * 0.96, 640) },
    far: planCrowd(view.width, floor - room * 0.3, far, 1, 0)[0]!,
    near: planCrowd(view.width, floor + near * 0.18, near, 1, 0)[0]!,
  };
}

export function playPrideParade(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-pride-parade', PARADE_MS, (scene, view, floor) => {
    const { street, float, far, near } = planPrideParade(view, floor);
    const room = roomUnder(floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    playCrowd(scene, [far], paint, 300, PARADE_MS, 5, prideCat);
    ground(scene, 'pride-street', street, floor);
    flagLine(scene, view.width, floor - room, clamp(room * 0.05, 6, 32), clamp(room * 0.12, 20, 52));
    const { x, foot, width } = float;
    const box = stand(scene, 'pride-float', x, foot, width, width * FLOAT_ASPECT, floatSvg(paint + 1));
    const off = view.width / 2 + width * 0.6;
    // It comes in, slows down for the crowd in the middle, and goes on.
    animate(box, [{ transform: `translateX(${(-off).toFixed(0)}px)`, easing: 'ease-out' }, { transform: `translateX(${(-width * 0.03).toFixed(0)}px)`, offset: 0.42 }, { transform: `translateX(${(width * 0.03).toFixed(0)}px)`, offset: 0.8, easing: 'ease-in' }, { transform: `translateX(${(off * 0.5).toFixed(0)}px)` }], 300, PARADE_MS - 300);
    for (const wheel of box.querySelectorAll('.parade-wheel')) animate(wheel, [{ rotate: '0deg' }, { rotate: '620deg', offset: 0.42 }, { rotate: '680deg', offset: 0.8 }, { rotate: '980deg' }], 300, PARADE_MS - 300);
    for (const [seat, rider] of [...box.querySelectorAll('.pride-rider')].entries()) {
      const lean = seat % 2 === 0 ? 5 : -5;
      animate(rider, [{ transform: 'none' }, { transform: `translateY(-5px) rotate(${lean}deg)` }, { transform: 'none' }, { transform: `translateY(-5px) rotate(${-lean}deg)` }, { transform: 'none' }], seat * 110, 840, 'ease-in-out', Math.ceil(PARADE_MS / 840));
    }
    playCrowd(scene, [near], paint + 3, 700, PARADE_MS, 3, prideCat);
    confetti(scene, view, floor, random, 1500, 5600);
    wave(scene, PARADE_MS);
    showWords(scene, WORDS_Y, GREETING, '', 2300, PARADE_MS - 300, 'is-pride');
    return drums(800, 17);
  });
}

/* ---------- Two couples and an ally ---------- */

export const COUPLES_MS = 8600;
/** Two cats that hold paws, 84 x 64. */
export const COUPLE_WIDE = 84 / 64;

/** `look` 0: one long scarf round both. 1: flowers on their heads, and a scarf each. */
export function coupleSvg(paint: number, other: number, look: 0 | 1): string {
  // A knot in front and two loose ends with fringes, over the arms: a short band alone looked like a collar (owner, 2026-12-24).
  const scarf = (color: string, light: string) =>
    `<g stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"><path d="M22.6 38 L17.4 52.4 L23 54 L26.4 39 Z M25 39 L28.4 56.4 L34 55 L28.6 38 Z" fill="${color}"/><path d="M13.4 30.6 C19 36 31 36 36.6 30.6 L37.8 35.4 C31 42 19 42 12.2 35.4 Z" fill="${color}"/><path d="M21.6 36.6 C23 34.8 28 34.8 29.4 36.6 C30.4 39 29.6 41.4 28 42.2 H23 C21.4 41.4 20.6 39 21.6 36.6 Z" fill="${color}"/></g>` +
    `<path d="M19.6 48 L24.2 49.2 M18.8 50.2 L23.7 51.6 M27.4 51 L32.6 49.8 M27.9 53.4 L33.2 52.2 M16 34.4 L15.2 37.4 M34 34.4 L34.8 37.4" fill="none" stroke="${light}" stroke-width="1.3"/>` +
    `<path d="M17.4 52.6 l-.6 2.4 M19.3 53.2 l-.5 2.4 M21.2 53.7 l-.5 2.4 M23 54.1 l-.4 2.3 M28.4 56.5 l.5 2.3 M30.3 56.1 l.6 2.3 M32.2 55.6 l.6 2.3 M34 55.1 l.6 2.2" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`;
  const cat = (x: number, coat: number, side: 1 | -1) => {
    const arm = catArm(catCoat(coat), sitShoulder(side), [25 + side * 17, 45], { elbow: [25 + side * 13.4, 42.6] });
    // The paw on the outside waves.
    const free = catArm(catCoat(coat), sitShoulder(side === 1 ? -1 : 1), [25 - side * 21.6, 15], { elbow: [25 - side * 19, 29] });
    const own = look === 0 ? '' : side === 1 ? scarf('#ff4f9a', '#ffe08a') : scarf('#8a3fc4', '#9fe8ff');
    return `<g class="pride-lean" style="--lean:${side}"><svg x="${x}" y="0" width="50" height="64" overflow="visible">${dressedCat(coat, (look === 0 ? '' : GARLAND) + free + arm + own, 'happy', 'up', BEARING)}</svg></g>`;
  };
  // The long scarf goes round one neck, hangs between the two, and goes round the other.
  const long = look === 1 ? '' : RAINBOW.map((color, index) => `<path d="M13.6 ${(30.6 + index * 1.15).toFixed(2)} C20 ${(35.6 + index * 1.15).toFixed(2)} 30 ${(35.6 + index * 1.15).toFixed(2)} 36 ${(31 + index * 1.15).toFixed(2)} C39 ${(36 + index * 1.15).toFixed(2)} 45 ${(36 + index * 1.15).toFixed(2)} 48 ${(31 + index * 1.15).toFixed(2)} C54 ${(35.6 + index * 1.15).toFixed(2)} 64 ${(35.6 + index * 1.15).toFixed(2)} 70.4 ${(30.6 + index * 1.15).toFixed(2)}" fill="none" stroke="${color}" stroke-width="1.35"/>`).join('');
  return svg('0 0 84 64', cat(0, paint, 1) + cat(34, other, -1) + long);
}

/** The ally, 50 x 64: the big flag flies over its head. */
export const allyCatSvg = (paint: number): string =>
  dressedCat(paint, tee('#ffffff', STRIPES.ally) + heart(25, 38.4, 0.42, '#ff4f9a') + bearer(catCoat(paint), prideFlag('ally', 45.4, -43, 62, -1), -45), 'happy', 'up', BEARING);
/** How far the flag stands over the ally, in heights of the cat. */
export const ALLY_OVER = 48 / 64;

export interface CouplesPlan {
  lawn: number;
  rainbow: { x: number; y: number; radius: number };
  height: number;
  couples: { x: number }[];
  ally: { x: number };
  guests: CrowdRow;
}

export function planCouples(view: Size, floor: number): CouplesPlan {
  const room = roomUnder(floor);
  const lawn = floor - room * 0.2;
  const height = clamp(Math.min(room * 0.46, view.width / 3.9), 40, 220);
  const middle = view.width / 2;
  const aside = height * (0.39 + 0.06 + COUPLE_WIDE / 2);
  const guests = planCrowd(view.width, floor - room * 0.13, clamp(room * 0.2, 24, 86), 1, 0)[0]!;
  return {
    lawn,
    rainbow: { x: middle, y: lawn, radius: Math.min(room * 0.78, view.width * 0.47) },
    height,
    couples: [{ x: middle - aside }, { x: middle + aside }],
    ally: { x: middle },
    // None behind the five, who would show between them: on a phone there is no room for guests.
    guests: { ...guests, xs: guests.xs.filter((x) => Math.abs(x - middle) > aside + height) },
  };
}

/** A rainbow of paper: six bands of it in slices, which come one after another. 200 x 104, its foot at the bottom. */
export function paperRainbow(slices: number): string {
  return svg(
    '0 0 200 104',
    Array.from({ length: slices }, (_, slice) => {
      const pieces = RAINBOW.flatMap((color, band) =>
        [0.25, 0.75].map((part) => {
          const turn = Math.PI * (1 - (slice + part) / slices);
          const far = 96 - band * 7.4;
          const [x, y] = [100 + Math.cos(turn) * far, 102 - Math.sin(turn) * far];
          return `<rect x="-3.3" y="-2.8" width="6.6" height="5.6" rx="0.8" fill="${color}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((slice * 53 + band * 31 + part * 90) % 50) - 25})"/>`;
        }),
      );
      return `<g class="pride-slice">${pieces.join('')}</g>`;
    }).join(''),
  );
}

export function playCouples(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-pride-park', COUPLES_MS, (scene, view, floor) => {
    const { lawn, rainbow, height, couples, ally, guests } = planCouples(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const arc = fixedBox('season-prop pride-arc', rainbow.x, rainbow.y - rainbow.radius * 0.542, rainbow.radius * 2.083, rainbow.radius * 1.083);
    arc.innerHTML = paperRainbow(26);
    scene.append(arc);
    for (const [index, slice] of [...arc.querySelectorAll('.pride-slice')].entries()) animate(slice, [{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 1, transform: 'none' }], 700 + index * 85, 480, 'ease-out');
    ground(scene, 'june-lawn', lawn, floor);
    playCrowd(scene, [guests], paint + 1, 200, COUPLES_MS, 4, prideCat);
    for (const [index, { x }] of couples.entries()) {
      const pair = stand(scene, 'pride-couple', x, floor, height * COUPLE_WIDE, height, coupleSvg(paint + index * 2, paint + index * 2 + 3, index === 0 ? 0 : 1));
      riseUp(pair, 700 + index * 350, 650);
      for (const [side, cat] of [...pair.querySelectorAll('.pride-lean')].entries()) {
        const lean = side === 0 ? 4 : -4;
        animate(cat, [{ rotate: '0deg' }, { rotate: `${lean}deg` }, { rotate: '0deg' }], 1700 + index * 300, 1700, 'ease-in-out', 4);
      }
      for (let beat = 0; beat < 4; beat += 1) {
        const love = fixedBox('season-prop pride-heart', x + (beat % 2 === 0 ? -1 : 1) * height * 0.08, floor - height * 1.02, height * 0.26, height * 0.26);
        love.innerHTML = svg('0 0 30 30', heart(15, 15, 1.1, RAINBOW[(beat * 2 + index) % 6]!));
        scene.append(love);
        const at = 2300 + index * 420 + beat * 1300;
        animate(love, [{ transform: 'translateY(40%) scale(0.2)' }, { transform: 'translateY(-30%) scale(1)', offset: 0.3 }, { transform: `translate(${beat % 2 === 0 ? -30 : 30}%, -190%) scale(1.1)` }], at, 1900, 'ease-out');
        animate(love, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.65 }, { opacity: 0 }], at, 1900);
      }
    }
    const friend = stand(scene, 'pride-ally', ally.x, floor, height * (50 / 64), height, allyCatSvg(paint + 6));
    riseUp(friend, 1300, 700, ALLY_OVER);
    confetti(scene, view, floor, random, 2600, 5400);
    wave(scene, COUPLES_MS);
    showWords(scene, WORDS_Y, GREETING, '', 2300, COUPLES_MS - 300, 'is-pride');
    return [700, 1000, 1300, 1600, 1900, 2200].map((at): SoundCue => ({ at, sound: 'pluck' })).concat(drums(2700, 11));
  });
}

/* ---------- Under the sea ---------- */

/**
 * How each of the sea folk holds a flag (owner, 2026-12-24: held, not on the head), in the pixels of its picture: where the pole goes
 * through the claw or the paw, how it leans, which way the flag flies, and the part of the picture that lies over the pole again,
 * so that claw or toes close about it. The pole goes `below` under the grip.
 * The pearl crab's is `longer`: on a phone its flag would cover the face of the snail cat beside it.
 */
const GRIPS: Record<SeaFolk, { size: readonly [number, number]; at: readonly [number, number]; lean: number; way: 1 | -1; scale: number; below: number; longer: number; over: readonly (readonly [number, number])[] }> = {
  grumpy: { size: [411, 420], at: [335, 235], lean: 12, way: 1, scale: 1.35, below: 34, longer: 0, over: [[266, 215], [305, 183], [350, 172], [382, 200], [376, 248], [332, 272], [300, 292], [268, 270]] },
  pearl: { size: [383, 420], at: [46, 228], lean: -5, way: -1, scale: 1.35, below: 34, longer: 170, over: [[0, 202], [74, 202], [104, 232], [72, 270], [0, 256]] },
  snail: { size: [420, 364], at: [394, 100], lean: 8, way: 1, scale: 1.2, below: 22, longer: 0, over: [[362, 50], [420, 50], [420, 84], [394, 80], [362, 90]] },
};

/** A flag of weed in the claw or the paw. */
export function heldFlag(folk: SeaFolk, kind: PrideFlag): string {
  const { size: [w, h], at: [x, y], lean, way, scale, below, longer, over } = GRIPS[folk];
  const stick = (color: string, wide: number) => `<path d="M0 ${below} V${below - longer - 8}" stroke="${color}" stroke-width="${wide * scale}" stroke-linecap="round"/>`;
  const shape = over.map(([px, py]) => `${((px / w) * 100).toFixed(1)}% ${((py / h) * 100).toFixed(1)}%`).join(',');
  return (
    `<svg viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true" focusable="false"><g transform="translate(${x} ${y}) rotate(${lean}) scale(${way} 1)">${longer ? stick('#1d1410', 9) + stick('#7a5a44', 4) : ''}${weedPrideFlag(kind, 0, below - longer, scale)}</g></svg>` +
    `<img src="${SEA_FOLK[folk].src}" alt="" draggable="false" style="position:absolute;inset:0;filter:none;clip-path:polygon(${shape})">`
  );
}
/** Hearts of the sea in the order of the rainbow, from a picture that is pink. */
const HEART_COLORS = ['hue-rotate(20deg) saturate(1.9)', 'hue-rotate(52deg) saturate(1.8) brightness(1.15)', 'hue-rotate(85deg) saturate(1.7) brightness(1.55)', 'hue-rotate(160deg) saturate(1.5)', 'hue-rotate(240deg) saturate(1.6)', 'hue-rotate(300deg) saturate(1.5)'] as const;

export function playPrideSea(ctx: CelebrationContext, random: Random = Math.random): void {
  const banner = (kind: PrideFlag, way: 1 | -1) => `<svg viewBox="0 0 187 294" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true" focusable="false"><g transform="translate(93 22) scale(${way} 1)">${weedPrideFlag(kind, 0, 0, 1.7)}</g></svg>`;
  playUnderSea(ctx, {
    // Flags woven of weed stand on stones, the sea folk hold theirs, and jellies like hearts swim in the order of the rainbow.
    more: ({ scene, view, floor, room, cast }) => {
      for (const [index, { folk }] of cast.entries()) scene.querySelector(`.reef-folk.is-${folk} .reef-face`)?.insertAdjacentHTML('beforeend', heldFlag(folk, (['bi', 'rainbow', 'trans'] as const)[index % 3]!));
      standStill(scene, view, floor, room, [
        seaPile([{ name: 'sea-pillar', over: banner('rainbow', 1) }], 0.1, 0.3),
        seaPile([{ name: 'sea-pillar', over: banner('ally', -1) }], 0.9, 0.3),
      ]);
      for (const [index, flag] of [...scene.querySelectorAll('.pride-weed')].entries()) animate(flag, [{ transform: 'skewY(-4deg) scaleX(1)' }, { transform: 'skewY(5deg) scaleX(0.94)' }, { transform: 'skewY(-4deg) scaleX(1)' }], 0, 2300 + (index % 4) * 170, 'ease-in-out', 4);
      const size = clamp(Math.min(room * 0.17, view.width * 0.12), 24, 90);
      glide(scene, HEART_COLORS.map((style, index) => {
        const share = (index + 0.5) / 6;
        return { name: 'jelly-heart' as const, x: view.width * (0.24 + share * 0.52), y: floor - room * (0.62 + Math.sin(share * Math.PI) * 0.2), size, dx: 0, dy: -room * 0.05, pulse: 2300 + index * 90, at: 500 + index * 200, style: `filter:${style}` };
      }));
    },
    drift: { count: 24, size: [6, 11], up: true, make: (index) => ({ className: 'sea-bead', color: RAINBOW[index % 6]! }) },
    sounds: [1900, 2320, 2740, 3160, 3580, 4000].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
