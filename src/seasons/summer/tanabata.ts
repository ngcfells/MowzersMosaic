/**
 * Tanabata, the Japanese star festival on July 7 (in August in some places): Orihime the weaver, who is the star Vega, and
 * Hikoboshi the cowherd, who is Altair, may meet over the Milky Way once a year. People hang wishes on bamboo.
 *
 * - New puzzle: strips of paper with wishes rise with the tiles; or shooting stars go by.
 * - Win: the two stars meet, on a bridge of magpies; or bamboo gets its wishes, one by one. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { hangFromKelp, seaDrift } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type WishVariant = ShuffleVariant<'wishes'>;
export type WishPlan = ScenePlan<WishVariant>;

const PAPERS = ['#ff8fb0', '#ffd75e', '#8fd3f0', '#a8d98a', '#c9a8f0', '#ffffff'] as const;

/** A strip with a wish on it, 26 x 78, on a thread. The writing is only lines. */
const wish = (index: number): string =>
  svg('0 0 26 78', `<path d="M13 0 V10" stroke="#8a7a5a" stroke-width="1.6"/><path d="M2 9 H24 V76 H2 Z" fill="${PAPERS[index % 6]!}" stroke="#4a4a6b" stroke-width="1.4"/><circle cx="13" cy="14" r="1.8" fill="#4a4a6b"/><path d="M13 22 V${46 + (index % 3) * 6} M18.5 24 V${40 + (index % 4) * 5} M7.5 26 V${50 + (index % 2) * 8}" stroke="#3a3a5e" stroke-width="1.9" stroke-dasharray="4 2.6" stroke-linecap="round"/>`);

/** A star with a warm middle, 60 x 60. */
export const star = (color: string, edge = '#7a5a10'): string => svg('0 0 60 60', `<path d="M30 3 L38 21 L57 23 L42.5 35.5 L47 55 L30 44.5 L13 55 L17.5 35.5 L3 23 L22 21 Z" fill="${color}" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 26 C26 22 29 18 30 15" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>`);

export function planWishes(stage: SceneStage, random: Random = Math.random, variant: WishVariant = 'paper-wishes'): WishPlan {
  if (variant === 'shooting-stars') {
    return crossingPlan(stage, random, variant, { aspect: 70 / 200, widest: 0.7, lanes: 4, ms: 1500, every: 1300 }, ({ enterAt }) => [{ at: enterAt + 100, sound: 'whoosh' }, { at: enterAt + 700, sound: 'jingle' }], 0.4);
  }
  return spotPlan(stage, random, variant, { count: 17, per: 4, reach: 2.1, wait: 500 }, 'pluck');
}

export function playWishes(layer: HTMLElement, plan: WishPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'shooting-stars' ? 'knock' : 'lift');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const tall = size * 2.5;
    const paper = fixedBox('season-spot tanabata-wish', x, y, tall / 3, tall);
    paper.innerHTML = wish(index);
    layer.append(paper);
    animate(paper, [
      { opacity: 0, transform: `translateY(${(size * 1.6).toFixed(1)}px) rotate(-14deg)` },
      { opacity: 1, transform: 'rotate(9deg)', offset: 0.28, easing: 'ease-in-out' },
      { opacity: 1, transform: `translateY(${(-size * 0.7).toFixed(1)}px) rotate(-8deg)`, offset: 0.55, easing: 'ease-in' },
      { opacity: 0, transform: `translateY(${(-size * 4.4).toFixed(1)}px) rotate(12deg)` },
    ], at, 1750);
  }
  for (const pass of plan.passes) {
    const tail = `<path d="M4 44 C60 40 110 36 158 34 C112 46 62 52 12 56 Z" fill="#8fd3f0" opacity="0.550"/><path d="M22 36 C70 32 120 30 158 32 C116 38 74 42 30 44 Z" fill="#fff3c4" opacity="0.850"/><g fill="#ffe89a"><circle cx="38" cy="28" r="2.6"/><circle cx="82" cy="24" r="3"/><circle cx="58" cy="58" r="2.6"/><circle cx="112" cy="52" r="3"/></g>`;
    const box = passBox(layer, pass, 'tanabata-star', svg('0 0 200 70', `${tail}<svg class="star-turn" x="136" y="4" width="62" height="62" overflow="visible">${star('#ffe26b')}</svg>`), 0);
    const turning = box.querySelector('.star-turn');
    if (turning) animate(turning, [{ rotate: '-12deg' }, { rotate: '12deg' }, { rotate: '-12deg' }], pass.enterAt, 420, 'ease-in-out', 4);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const MEETING_MS = 8400;
export const BAMBOO_MS = 8400;
const GREETING = 'Happy Tanabata!';

export interface MeetingPlan {
  middle: { x: number; y: number };
  stars: { from: number; to: number; size: number }[];
  /** The magpies of the bridge, from both ends to the middle. */
  birds: { x: number; y: number; size: number; at: number; side: 1 | -1 }[];
  cats: { x: number; height: number }[];
  dust: { x: number; y: number; size: number }[];
}

export function planMeeting(view: Size, floor: number, random: Random): MeetingPlan {
  const room = roomUnder(floor);
  const size = clamp(Math.min(room * 0.26, view.width * 0.18), 26, 120);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.2), 28, 130);
  const y = floor - room + room * 0.36;
  const middle = { x: view.width / 2, y };
  const bird = size * 0.5;
  const reach = Math.min(view.width * 0.5 - size * 0.7, room * 1.1);
  const each = Math.max(3, Math.round(reach / (bird * 0.9)));
  return {
    middle,
    stars: [-1, 1].map((side) => ({ from: view.width / 2 + side * (reach + size * 0.2), to: view.width / 2 + side * size * 0.5, size })),
    birds: ([-1, 1] as const).flatMap((side) => Array.from({ length: each }, (_, index) => {
      const share = (index + 0.5) / each;
      return { x: middle.x + side * reach * (1 - share), y: y + size * 0.62 - Math.sin(share * Math.PI * 0.5) * size * 0.2, size: bird, at: 1100 + index * (1500 / each), side };
    })),
    cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * cat * 0.44, height: cat })),
    // The Milky Way runs over the page aslant.
    dust: Array.from({ length: clamp(Math.round(view.width / 9), 50, 110) }, () => {
      const along = random();
      const off = (random() + random() + random() - 1.5) * room * 0.24;
      return { x: view.width * along, y: Math.max(floor - room - 30, floor - room * lerp(0.44, 0.98, along) + off), size: lerp(1.4, 4.4, random() ** 2) };
    }),
  };
}

const MAGPIE = svg('0 0 60 40', '<g class="magpie-wing"><path d="M24 20 C18 8 24 0 34 -2 C38 6 36 16 32 22 Z" fill="#1f2a4a" stroke="#0c1226" stroke-width="1.6"/><path d="M28 12 C30 7 32 5 34 3" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></g><path d="M2 26 C10 20 16 19 22 19 C30 14 42 13 48 18 L58 20 L49 23 C46 31 32 33 22 28 Z" fill="#1f2a4a" stroke="#0c1226" stroke-width="1.6" stroke-linejoin="round"/><path d="M26 28 C32 31 40 30 45 25 C38 22 30 23 26 28 Z" fill="#ffffff"/><circle cx="47" cy="19" r="1.5" fill="#ffffff"/>');

export function playMeeting(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-tanabata', MEETING_MS, (scene, view, floor) => {
    const { middle, stars, birds, cats, dust } = planMeeting(view, floor, random);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, y, size }] of dust.entries()) {
      const speck = fixedBox('season-prop star-dust', x, y, size, size);
      scene.append(speck);
      animate(speck, [{ opacity: 0.3 }, { opacity: 1 }, { opacity: 0.3 }], (index % 9) * 160, 1500 + (index % 5) * 200, 'ease-in-out', 5);
    }
    for (const { x, y, size, at, side } of birds) {
      const bird = fixedBox('season-prop magpie', x, y, size, size * (2 / 3));
      bird.innerHTML = `<div class="season-fill" style="transform:scaleX(${-side})">${MAGPIE}</div>`;
      scene.append(bird);
      animate(bird, [{ opacity: 0, transform: `translate(${(side * size * 4).toFixed(0)}px, ${(-size * 2.4).toFixed(0)}px)` }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], at, 900, 'ease-out');
      const wing = bird.querySelector('.magpie-wing');
      if (wing) animate(wing, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.5)' }, { transform: 'scaleY(1)' }], at, 340, 'ease-in-out', 14);
    }
    const meet = 4500;
    for (const [index, { from, to, size }] of stars.entries()) {
      const box = fixedBox('season-prop tanabata-lover', 0, middle.y, size, size);
      box.innerHTML = star(index === 0 ? '#ffb3cf' : '#a8dcff', index === 0 ? '#8a2c52' : '#1f4f7a');
      scene.append(box);
      animate(box, [{ opacity: 0, transform: `translateX(${from.toFixed(1)}px) scale(0.5)` }, { opacity: 1, transform: `translateX(${from.toFixed(1)}px)`, offset: 0.2 }, { opacity: 1, transform: `translateX(${from.toFixed(1)}px)`, offset: 0.52, easing: 'ease-in-out' }, { opacity: 1, transform: `translateX(${to.toFixed(1)}px)` }], 300, meet - 300);
      animate(box, [{ scale: '1' }, { scale: '1.120' }, { scale: '1' }], meet, 900, 'ease-in-out', 4);
    }
    const glow = fixedBox('season-glow', middle.x, middle.y, stars[0]!.size * 5, stars[0]!.size * 4);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], meet - 200, 800);
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'tanabata-cat', x, floor, height * SITTING, height, catSitSvg(paint + index * 2, 'happy'));
      riseUp(cat, 400 + index * 200);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index ? -7 : 7}deg` }], meet + 200, 900, 'ease-in-out');
    }
    showWords(scene, WORDS_Y, GREETING, '', meet - 1200, MEETING_MS - 300, 'is-tanabata');
    return [...birds.filter((_, index) => index % 3 === 0).map(({ at }): SoundCue => ({ at, sound: 'cheep' })), { at: meet, sound: 'jingle' } as SoundCue, { at: meet + 500, sound: 'jingle' } as SoundCue].sort((a, b) => a.at - b.at);
  });
}

export interface BambooPlan {
  stalks: { x: number; height: number; lean: number }[];
  wishes: { x: number; y: number; height: number; at: number }[];
  cats: { x: number; height: number }[];
}

export function planBamboo(view: Size, floor: number): BambooPlan {
  const room = roomUnder(floor);
  const height = room * 0.96;
  const count = clamp(Math.round(view.width / (height * 0.62)), 2, 9);
  const stalks = Array.from({ length: count }, (_, index) => ({ x: (view.width * (index + 0.5)) / count, height: height * (index % 2 ? 0.88 : 1), lean: index % 2 ? -5 : 5 }));
  const tall = clamp(room * 0.17, 20, 92);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.2), 28, 130);
  const wishes = stalks.flatMap(({ x, height: high, lean }, index) => [0.86, 0.68, 0.5].map((share, place) => ({ x: x + (place % 2 ? -1 : 1) * tall * 0.6 + Math.sin((lean * Math.PI) / 180) * high * share, y: floor - high * share + tall * 0.5, height: tall, at: 1100 + ((index * 3 + place * 2) % (count * 3)) * Math.min(260, 3800 / (count * 3)) })));
  return { stalks, wishes, cats: Array.from({ length: Math.max(1, count - 1) }, (_, index) => ({ x: (view.width * (index + 1)) / count, height: cat })) };
}

/** A stalk of bamboo with leaves, 60 x 200. */
const BAMBOO = svg('0 0 60 200', `<path d="M30 200 V6" stroke="#2f6b2c" stroke-width="8"/><path d="M30 200 V6" stroke="#6bb04f" stroke-width="5"/>${[170, 135, 100, 66, 34].map((y) => `<path d="M25 ${y} H35" stroke="#2f6b2c" stroke-width="3"/>`).join('')}<g fill="#58a044" stroke="#2f6b2c" stroke-width="1.2" stroke-linejoin="round">${[[30, 134, 1], [30, 100, -1], [30, 66, 1], [30, 34, -1], [30, 10, 1], [30, 10, -1]].map(([x, y, side]) => `<path d="M${x} ${y} C${x! + side! * 12} ${y! - 14} ${x! + side! * 22} ${y! - 12} ${x! + side! * 29} ${y! - 2} C${x! + side! * 18} ${y! - 3} ${x! + side! * 10} ${y! - 2} ${x} ${y} Z M${x} ${y} C${x! + side! * 8} ${y! + 2} ${x! + side! * 18} ${y! + 10} ${x! + side! * 20} ${y! + 20} C${x! + side! * 12} ${y! + 14} ${x! + side! * 4} ${y! + 8} ${x} ${y} Z"/>`).join('')}</g>`);

export function playBamboo(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-tanabata is-bamboo', BAMBOO_MS, (scene, view, floor) => {
    const { stalks, wishes, cats } = planBamboo(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (let index = 0; index < clamp(Math.round(view.width / 14), 24, 90); index += 1) {
      const size = lerp(1.6, 3.8, random());
      const speck = fixedBox('season-prop star-dust', view.width * random(), lerp(6, floor * 0.7, random()), size, size);
      scene.append(speck);
      animate(speck, [{ opacity: 0.250 }, { opacity: 1 }, { opacity: 0.250 }], (index % 9) * 150, 1700, 'ease-in-out', 5);
    }
    for (const [index, { x, height, lean }] of stalks.entries()) {
      const stalk = stand(scene, 'bamboo-stalk', x, floor, height * 0.3, height, BAMBOO);
      riseUp(stalk, 150 + (index % 3) * 120, 800);
      animate(stalk, [{ rotate: `${lean - 1}deg` }, { rotate: `${lean + 1.2}deg` }, { rotate: `${lean - 1}deg` }], 0, 2600 + index * 130, 'ease-in-out', 4);
    }
    for (const [index, { x, y, height, at }] of wishes.entries()) {
      const paper = fixedBox('season-prop tanabata-hung', x, y, height / 3, height);
      paper.innerHTML = wish(index);
      scene.append(paper);
      animate(paper, [{ opacity: 0, transform: `translateY(${(height * 1.2).toFixed(0)}px)` }, { opacity: 1, transform: 'none' }], at, 520, 'ease-out');
      animate(paper, [{ rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '-9deg' }], at, 1500 + (index % 4) * 170, 'ease-in-out', 5);
    }
    for (const [index, { x, height }] of cats.entries()) riseUp(stand(scene, 'tanabata-cat', x, floor, height * SITTING, height, catSitSvg(paint + index, 'happy')), 500 + index * 140);
    showWords(scene, WORDS_Y, GREETING, '', 2600, BAMBOO_MS - 300, 'is-tanabata');
    return wishes.filter((_, index) => index % 2 === 0).map(({ at }): SoundCue => ({ at: at + 200, sound: 'pluck' })).sort((a, b) => a.at - b.at);
  });
}

/** The blade of kelp is painted gold: the turns that give the ribbons the colors of the wish strips. */
const RIBBON_TINTS = [
  'filter:hue-rotate(-70deg) saturate(1.3) brightness(1.15)',
  '',
  'filter:hue-rotate(60deg)',
  'filter:hue-rotate(160deg) brightness(1.1)',
  'filter:hue-rotate(-130deg) brightness(1.1)',
  'filter:hue-rotate(-40deg) saturate(1.4)',
] as const;

export function playTanabataSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-tanabata',
    // The wish strips of the sea are long ribbons of weed in the strips' colors: blades of kelp that hang by their floats
    // from a strand of kelp, and sway. The stars are sea stars in gold, pink and blue, which rise slowly.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'sea-star' }, { name: 'sea-star', style: 'filter:hue-rotate(-60deg) brightness(1.15)' }, { name: 'sea-star', style: 'filter:hue-rotate(170deg) brightness(1.2)' }], { count: 12, size: [0.045, 0.08], band: [0.28, 0.6], sink: [-0.12, -0.03], turn: 30 });
      hangFromKelp(scene, view, floor - room * 0.9, room, [0.08, 0.24, 0.4, 0.6, 0.76, 0.92].map((at, index) => ({ name: 'kelp-blade', at, height: 0.3 + (index % 3) * 0.04, style: RIBBON_TINTS[index]! })));
    },
    sounds: [1800, 2300, 2800, 3300, 3800].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
