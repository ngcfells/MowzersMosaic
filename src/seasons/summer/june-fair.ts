/**
 * Juneteenth as a town keeps it (owner, 2026-12-23): a big public celebration, with cats of every color.
 *
 * - A market of makers: quilts, baskets, beads, red drinks and pictures under striped awnings, and shoppers everywhere.
 * - A party in the park: the brass band on its stand, a crowd that dances, flags and balloons.
 *
 * The flag is the Juneteenth flag: a white star in a burst, over a red horizon and a blue sky. The other colors are red, black,
 * green and gold. Nothing here is a joke at anybody's cost, and there is no watermelon.
 */
import type { SoundCue } from '../../audio/engine';
import { beatOf, tune } from '../../audio/tunes';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSideSvg } from '../../ui/pets';
import { animate, showWords } from '../../ui/scenes';
import { SITTING, WORDS_Y, fall, openScene, riseUp, roomUnder, stand, svg, trot, type Random } from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import { BLACK, BLUE, GOLD, GREEN, INK, RED, WHITE, planCrowd, playCrowd, starPath, townCat, wave, type CrowdRow } from './june-crowd';
import { BAND_ASPECT, JUNE_GREETING, bandSvg, playMusicians } from './juneteenth';

/** Small flags on a cord across the page, in two swags: every fifth is the Juneteenth flag, or its star. */
function bunting(scene: HTMLElement, width: number, y: number, sag: number, size: number): void {
  const count = Math.max(8, Math.round(width / (size * 1.25)));
  const drop = (share: number) => 4 * sag * ((share * 2) % 1) * (1 - ((share * 2) % 1));
  const half = width / 2;
  const pennants = Array.from({ length: count }, (_, index) => {
    const share = (index + 0.5) / count;
    const color = [RED, GOLD, GREEN, BLACK, WHITE, BLUE][index % 6]!;
    const x = share * width;
    const top = drop(share);
    const star = color === BLUE || color === RED ? `<path d="${starPath(0, size * 0.38, size * 0.22, size * 0.09)}" fill="#ffffff"/>` : '';
    return `<g transform="translate(${x.toFixed(1)} ${(top + 2).toFixed(1)})"><g class="june-pennant"><path d="M${(-size * 0.46).toFixed(1)} 0 H${(size * 0.46).toFixed(1)} L0 ${(size * 1.1).toFixed(1)} Z" fill="${color}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>${star}</g></g>`;
  }).join('');
  const cord = document.createElement('div');
  cord.className = 'june-bunting';
  cord.style.cssText = `left:0;top:${y.toFixed(1)}px;width:${width}px;height:${(sag + size * 1.4).toFixed(1)}px`;
  cord.innerHTML = `<svg width="${width}" height="${(sag + size * 1.4).toFixed(1)}" overflow="visible" aria-hidden="true" focusable="false"><path d="M0 2 Q${(half / 2).toFixed(1)} ${(sag * 2 + 2).toFixed(1)} ${half.toFixed(1)} 2 Q${(half * 1.5).toFixed(1)} ${(sag * 2 + 2).toFixed(1)} ${width} 2" fill="none" stroke="${INK}" stroke-width="2"/>${pennants}</svg>`;
  scene.append(cord);
  animate(cord, [{ transform: `translateY(${(-y - sag - size * 2).toFixed(0)}px)` }, { transform: 'none' }], 150, 700, 'ease-out');
  for (const [index, pennant] of [...cord.querySelectorAll('.june-pennant')].entries()) {
    animate(pennant, [{ rotate: '-8deg' }, { rotate: '8deg' }, { rotate: '-8deg' }], 0, 1500 + (index % 5) * 110, 'ease-in-out', 6);
  }
}

function ground(scene: HTMLElement, className: string, top: number, floor: number): void {
  const land = document.createElement('div');
  land.className = className;
  land.style.cssText = `left:0;right:0;top:${top.toFixed(1)}px;height:${(floor - top + 4).toFixed(1)}px`;
  scene.append(land);
}

/** A leafy shade tree, 100 x 110. */
const TREE = svg('0 0 100 110', '<path d="M44 108 C46 90 44 78 40 66 L50 74 L60 64 C56 78 55 92 58 108 Z" fill="#7a5230" stroke="#3f2814" stroke-width="2" stroke-linejoin="round"/><path d="M50 4 C66 0 80 10 80 22 C94 24 100 40 92 52 C94 66 80 76 68 70 C60 80 42 80 34 71 C20 76 6 66 9 52 C-1 42 5 25 20 23 C20 9 36 0 50 4 Z" fill="#4d9a4a" stroke="#235a2c" stroke-width="2" stroke-linejoin="round"/><path d="M26 34 C30 26 40 24 46 28 M56 20 C64 18 72 24 72 32 M22 54 C28 60 38 60 42 55 M60 56 C68 60 78 56 80 48" fill="none" stroke="#8cc777" stroke-width="3" stroke-linecap="round"/>');

/* ---------- The market ---------- */

export const MARKET_MS = 8800;

/** What the makers sell. Each is drawn on the counter of the stall, whose top is at 72; some hang behind the maker. */
const quiltBlock = (x: number, y: number, size: number, ground: string, star: string) =>
  `<path d="M${x} ${y} h${size} v${size} h${-size} Z" fill="${ground}" stroke="${INK}" stroke-width="1"/><path d="${starPath(x + size / 2, y + size / 2, size * 0.46, size * 0.2, 8)}" fill="${star}"/>`;
const WARES: readonly { hung: string; laid: string }[] = [
  // Quilts: one hangs open, others lie folded.
  {
    hung: [0, 1, 2].flatMap((row) => [0, 1].map((column) => quiltBlock(10 + column * 13, 31 + row * 13, 13, [BLUE, RED, GREEN][(row + column) % 3]!, [GOLD, WHITE][(row + column) % 2]!))).join('') + [0, 1, 2].flatMap((row) => [0, 1].map((column) => quiltBlock(84 + column * 13, 31 + row * 13, 13, [GOLD, BLACK, RED][(row + column) % 3]!, [RED, GOLD, WHITE][(row + column) % 3]!))).join(''),
    laid: `<g stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"><path d="M14 66 h26 v6 h-26 Z" fill="${RED}"/><path d="M15 60 h24 v6 h-24 Z" fill="${GOLD}"/><path d="M16 54 h22 v6 h-22 Z" fill="${GREEN}"/><path d="M80 66 h26 v6 h-26 Z" fill="${BLUE}"/><path d="M81 60 h24 v6 h-24 Z" fill="${WHITE}"/></g>`,
  },
  // Coiled baskets and pots.
  {
    hung: '',
    laid: `<g stroke="#5b3a1c" stroke-width="1.4" stroke-linejoin="round"><path d="M10 56 H40 L36 72 H14 Z" fill="#d9a860"/><path d="M11 60 H39 M12.4 64.4 H37.6 M13.4 68.6 H36.6" stroke="#8a5a2c" stroke-width="2"/><path d="M12 56 C12 40 38 40 38 56" fill="none" stroke="#a8743f" stroke-width="3"/><path d="M80 72 C72 66 74 55 82 54 L81 49 H93 L92 54 C100 55 102 66 94 72 Z" fill="#b5502e"/><path d="M77 61 L81 57.6 L85 61 L89 57.6 L93 61 L97 58.4" fill="none" stroke="${GOLD}" stroke-width="1.8"/><path d="M101 72 C97 68 98 61 102 60 V57 H109 V60 C113 61 114 68 110 72 Z" fill="${BLACK}"/><path d="M99.6 65 H112" stroke="${RED}" stroke-width="2"/></g>`,
  },
  // Beads and earrings on a stand.
  {
    hung: `<path d="M8 36 H40 M80 36 H112" stroke="#6b4522" stroke-width="2.4" stroke-linecap="round"/>${[12, 21, 30, 38, 84, 93, 102, 110].map((x, index) => `<path d="M${x - 4} 36 C${x - 5} ${52 + (index % 3) * 4} ${x + 5} ${52 + (index % 3) * 4} ${x + 4} 36" fill="none" stroke="${[RED, GOLD, GREEN, BLACK][index % 4]}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 3.6"/>`).join('')}`,
    laid: `<g stroke="${INK}" stroke-width="1.2"><path d="M12 64 h28 v8 h-28 Z" fill="#3a2430"/><circle cx="18" cy="68" r="2.4" fill="${GOLD}"/><circle cx="26" cy="68" r="2.4" fill="${RED}"/><circle cx="34" cy="68" r="2.4" fill="${GREEN}"/><path d="M80 64 h28 v8 h-28 Z" fill="#3a2430"/><path d="M85 68 h4 M92 68 h4 M99 68 h4" stroke="${GOLD}" stroke-width="3"/></g>`,
  },
  // Red drinks, and red velvet cakes: red is the color of the day's food.
  {
    hung: '',
    laid: `<g stroke="#5c0d14" stroke-width="1.4" stroke-linejoin="round"><path d="M10 46 H28 L26 72 H12 Z" fill="#e0313c"/><path d="M10 46 H28 L27.6 51 H10.4 Z" fill="#f6d5d2"/><path d="M28 51 C36 51 36 64 27 64" fill="none" stroke-width="2.4"/><path d="M33 60 H41 L40 72 H34 Z" fill="#e0313c"/><path d="M38 60 L41 52" stroke="${WHITE}" stroke-width="2"/><path d="M80 64 L82 72 H90 L92 64 Z M94 64 L96 72 H104 L106 64 Z" fill="#a31824"/><path d="M79 64 C79 57 93 57 93 64 Z M93 64 C93 57 107 57 107 64 Z" fill="${WHITE}"/><circle cx="86" cy="57.6" r="1.9" fill="${RED}"/><circle cx="100" cy="57.6" r="1.9" fill="${RED}"/></g>`,
  },
  // Pictures and books.
  {
    hung: `<g stroke="#6b4522" stroke-width="2.4"><path d="M8 32 H38 V56 H8 Z" fill="#fbe3a4"/><path d="M82 32 H112 V56 H82 Z" fill="${BLUE}"/></g><circle cx="23" cy="44" r="6" fill="#7a4a1e"/>${Array.from({ length: 10 }, (_, index) => `<path transform="rotate(${index * 36} 23 44)" d="M23 38 C20.6 35 21.6 32.6 23 32 C24.4 32.6 25.4 35 23 38 Z" fill="${GOLD}"/>`).join('')}<path d="M83 50 C92 44 102 44 111 50 V55 H83 Z" fill="${RED}"/><path d="${starPath(97, 43, 7.5, 3)}" fill="#ffffff"/>`,
    laid: `<g stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"><path d="M14 67 h26 v5 h-26 Z" fill="${GREEN}"/><path d="M16 62 h22 v5 h-22 Z" fill="${RED}"/><path d="M13 57 h24 v5 h-24 Z" fill="${GOLD}"/><path d="M82 72 V56 H88 V72 Z M88 72 V54 H93 V72 Z M93 72 V57 H100 V72 Z M100 72 L105 56 L110 58 L106 72 Z" fill="${BLUE}"/></g>`,
  },
];
const AWNINGS = [[RED, WHITE], [GREEN, GOLD], [BLUE, WHITE], [BLACK, GOLD], [GOLD, RED]] as const;

/** A stall, 120 x 112: its maker looks out between the wares, under a striped awning. */
export function stallSvg(kind: number, paint: number): string {
  const { hung, laid } = WARES[kind % WARES.length]!;
  const [first, second] = AWNINGS[kind % AWNINGS.length]!;
  const strip = 120 / 8;
  const awning = Array.from({ length: 8 }, (_, index) => {
    const x = index * strip;
    return `<path d="M${(6 + index * 13.5).toFixed(1)} 4 H${(6 + (index + 1) * 13.5).toFixed(1)} L${(x + strip).toFixed(1)} 22 a${strip / 2} 6 0 0 1 ${-strip} 0 Z" fill="${index % 2 === 0 ? first : second}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
  }).join('');
  const cloth = Array.from({ length: 6 }, (_, index) => `<path d="${starPath(14 + index * 18.4, 92, 5.4, 2.2)}" fill="${second}"/>`).join('');
  return svg(
    '0 0 120 112',
    `<path d="M8 10 V110 M112 10 V110" stroke="#7a5230" stroke-width="4.4" stroke-linecap="round"/><path d="M8 22 H112 V74 H8 Z" fill="#3b2c3a" opacity="0.28"/>${hung}` +
      `<svg x="37" y="25" width="46" height="59" viewBox="0 0 50 64" overflow="visible">${townCat(paint, kind)}</svg>` +
      `<path d="M4 72 H116 V110 H4 Z" fill="${first}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 70 H118 V76 H2 Z" fill="#e2bd84" stroke="#5b3a1c" stroke-width="1.6" stroke-linejoin="round"/>${cloth}${laid}${awning}`,
  );
}

/** What a shopper carries home, over its back. The walking cat is 100 x 60. */
const BAGS = [RED, GREEN, GOLD, BLUE, BLACK].map((color, index) => {
  const trim = color === GOLD ? RED : GOLD;
  const goods = [
    `<path d="M36 17 C32 8 40 4 42 12 C44 4 52 6 48 17 Z" fill="${GREEN}"/><circle cx="37" cy="8" r="4" fill="${RED}"/><circle cx="46" cy="6" r="4" fill="${GOLD}"/><circle cx="52" cy="10" r="3.6" fill="${WHITE}"/>`,
    `<path d="M34 6 H52 V18 H34 Z" fill="${BLUE}"/><path d="${starPath(43, 12, 5.4, 2.4, 8)}" fill="${GOLD}"/>`,
    `<path d="M36 18 L33 4 H39 L41 18 Z M43 18 L46 2 H51 L49 18 Z" fill="#b5502e"/>`,
  ][index % 3]!;
  return `<g stroke="${INK}" stroke-width="1.3" stroke-linejoin="round">${goods}<path d="M30 17 H56 L54 40 H32 Z" fill="${color}"/></g><path d="M31 23 H55" stroke="${trim}" stroke-width="2.6"/><path d="${starPath(43, 31.5, 5.6, 2.3)}" fill="${trim}"/>`;
});
export const shopperSvg = (paint: number, bag: number): string => catSideSvg(paint).replace(/<\/svg>$/, `${BAGS[bag % BAGS.length]}</svg>`);

export interface MarketPlan {
  /** The top of the street. */
  street: number;
  stalls: { x: number; foot: number; width: number }[];
  /** They walk by before the stalls, the far ones first; the first half of them are behind the second. */
  shoppers: { foot: number; width: number; way: 1 | -1; at: number; ms: number }[];
  /** They sit at the front and look, some with a flag. */
  lookers: CrowdRow;
}

export function planMarket(view: Size, floor: number): MarketPlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(room * 0.72, view.width * 0.46), 70, 330);
  const count = Math.max(2, Math.round(view.width / (width * 1.08)));
  const lane = view.width / count;
  const foot = floor - room * 0.24;
  const front = clamp(Math.min(room * 0.25, view.width * 0.19), 34, 120);
  const walkers = clamp(Math.round(view.width / 85), 9, 15);
  return {
    street: foot - width * 0.16,
    stalls: Array.from({ length: count }, (_, index) => ({ x: lane * (index + 0.5), foot, width: Math.min(width, lane * 0.97) })),
    shoppers: Array.from({ length: walkers }, (_, index) => {
      const near = index >= walkers / 2;
      return { foot: floor - room * (near ? 0.09 : 0.17), width: front * (near ? 1.42 : 1.2), way: index % 2 === 0 ? (1 as const) : (-1 as const), at: 200 + ((index * 0.618) % 1) * 4000, ms: clamp(view.width * 4.2, 3700, 5000) };
    }),
    lookers: { foot: floor, height: front, xs: Array.from({ length: Math.max(4, Math.round(view.width / (front * 1.35))) }, (_, index, all = Math.max(4, Math.round(view.width / (front * 1.35)))) => (view.width * (index + 0.5)) / all) },
  };
}

export function playMarket(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-june-market', MARKET_MS, (scene, view, floor) => {
    const { street, stalls, shoppers, lookers } = planMarket(view, floor);
    const room = roomUnder(floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const tree = clamp(Math.min(room * 0.5, view.width * 0.52), 60, 330);
    for (const share of [0.02, 0.33, 0.68, 0.99]) stand(scene, 'june-tree', view.width * share, street + 6, tree * 0.91, tree, TREE);
    ground(scene, 'june-street', street, floor);
    // Who walks by or looks on has no stall.
    const others = paint + WARES.length + stalls.length * 4;
    const kinds = Math.floor(random() * WARES.length);
    for (const [index, { x, foot, width }] of stalls.entries()) {
      const stall = stand(scene, 'june-stall', x, foot, width, (width * 112) / 120, stallSvg(kinds + index, paint + index * 3));
      riseUp(stall, 250 + index * 150, 650);
    }
    bunting(scene, view.width, floor - room, clamp(room * 0.07, 8, 44), clamp(room * 0.06, 13, 30));
    for (const [index, { foot, width, way, at, ms }] of shoppers.entries()) {
      const walker = stand(scene, 'june-walker', view.width / 2, foot, width, width * 0.6, shopperSvg(others + index, index));
      const far = view.width / 2 + width;
      animate(walker, [{ transform: `translateX(${(-far * way).toFixed(0)}px) scaleX(${way})` }, { transform: `translateX(${(far * way).toFixed(0)}px) scaleX(${way})` }], at, ms);
      trot(walker, at, ms, 420);
    }
    for (const [index, x] of lookers.xs.entries()) {
      const cat = stand(scene, 'june-cat', x, lookers.foot, lookers.height * SITTING, lookers.height, townCat(others + shoppers.length, index, index % 2 === 0));
      riseUp(cat, 1300 + index * 130, 600, 0.9);
      animate(cat, [{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], 2100 + index * 120, 1500, 'ease-in-out', 4);
    }
    wave(scene, MARKET_MS);
    showWords(scene, WORDS_Y, JUNE_GREETING, '', 2300, MARKET_MS - 300, 'is-juneteenth');
    const tune = Array.from({ length: 14 }, (_, beat): SoundCue => ({ at: 900 + beat * 420, sound: beat % 4 === 1 ? 'horn' : beat % 2 === 0 ? 'drum-low' : 'snare' }));
    return [...tune, { at: 2650, sound: 'coin' } as SoundCue, { at: 4350, sound: 'coin' } as SoundCue, { at: 5950, sound: 'coin' } as SoundCue].sort((a, b) => a.at - b.at);
  });
}

/* ---------- The party in the park ---------- */

export const PARTY_MS = 9000;

export interface PartyPlan {
  /** The top of the lawn. */
  lawn: number;
  stage: { x: number; foot: number; width: number };
  crowd: CrowdRow[];
}

export function planParty(view: Size, floor: number): PartyPlan {
  const room = roomUnder(floor);
  const front = clamp(Math.min(room * 0.27, view.width * 0.2), 34, 132);
  const crowd = planCrowd(view.width, floor, front, 3, room * 0.105);
  const foot = floor - room * 0.36;
  return { lawn: foot - room * 0.05, stage: { x: view.width / 2, foot, width: clamp(Math.min(room * 0.92, view.width * 0.74), 90, 460) }, crowd };
}

/** The bandstand: its floor and steps, 200 x 26, and its roof on four posts, 200 x 130. */
const STAND_FLOOR = svg('0 0 200 26', `<path d="M4 2 H196 V24 H4 Z" fill="#fff8ea" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${Array.from({ length: 12 }, (_, index) => `<path d="M${10 + index * 16} 7 h10 v12 h-10 Z" fill="${[RED, GREEN, GOLD, BLACK][index % 4]}"/>`).join('')}`);
const STAND_ROOF = svg('0 0 200 130', `<path d="M14 34 V128 M186 34 V128" stroke="#ffffff" stroke-width="7"/><path d="M14 34 V128 M186 34 V128" stroke="#b9b3a6" stroke-width="1.6"/><path d="M4 38 C34 26 74 12 100 4 C126 12 166 26 196 38 Z" fill="${RED}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M52 21.6 L42 38 M100 4 V38 M148 21.6 L158 38" stroke="${WHITE}" stroke-width="4"/><path d="M4 38 ${'q12 11 24 0 '.repeat(8)}Z" fill="${WHITE}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);

const BALLOON = (color: string) => svg('0 0 30 64', `<path d="M15 36 C13 46 18 54 15 64" fill="none" stroke="#6b6b74" stroke-width="1.2"/><path d="M15 2 C25 2 29 10 28 18 C27 27 20 33 15 34 C10 33 3 27 2 18 C1 10 5 2 15 2 Z M12.4 37 L15 33 L17.6 37 Z" fill="${color}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 9 C6.4 12 6.4 15 7 17" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>`);

export function playParty(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-june-party', PARTY_MS, (scene, view, floor) => {
    const { lawn, stage, crowd } = planParty(view, floor);
    const room = roomUnder(floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const tree = clamp(Math.min(room * 0.66, view.width * 0.62), 70, 440);
    for (const [index, share] of [0.03, 0.22, 0.8, 0.98].entries()) {
      const size = tree * (index % 3 === 0 ? 1 : 0.78);
      stand(scene, 'june-tree', view.width * share, lawn + 8, size * 0.91, size, TREE);
    }
    ground(scene, 'june-lawn', lawn, floor);
    // The band plays on its stand, over the heads of the crowd.
    const { x, foot, width } = stage;
    stand(scene, 'june-stand', x, foot, width, width * 0.13, STAND_FLOOR);
    const wide = width * 0.8;
    const band = stand(scene, 'june-band', x, foot - width * 0.115, wide, wide * BAND_ASPECT, bandSvg(paint));
    playMusicians(band, 400, PARTY_MS - 700, beatOf('brass-band'));
    stand(scene, 'june-stand', x, foot - width * 0.1, width, width * 0.65, STAND_ROOF);
    bunting(scene, view.width, floor - room, clamp(room * 0.06, 8, 40), clamp(room * 0.055, 12, 28));
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 70), 6, 16), size: [22, 34], from: 1300, to: 4600, ms: 4200, up: true, turn: 14, drift: 40 }, (index) => ({ className: 'june-balloon', html: BALLOON([RED, GOLD, GREEN, BLUE, WHITE][index % 5]!) }));
    playCrowd(scene, crowd, paint + 5, 500, PARTY_MS, 4, townCat, 5);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 20), 18, 52), size: [6, 11], from: 1500, to: 5400, ms: 2900 }, (index) => ({ className: 'june-paper', color: [RED, GOLD, GREEN, WHITE, BLUE][index % 5]! }));
    wave(scene, PARTY_MS);
    showWords(scene, WORDS_Y, JUNE_GREETING, '', 2300, PARTY_MS - 300, 'is-juneteenth');
    return [tune('brass-band', 400)];
  });
}
