/**
 * May the Fourth: a space saga of our own, played by cats, the two crabs and the snail cat (owner, 2026-12-24: "with kitties...
 * undersea grumpy crab as the Emperor... pearl as Princess"). A wink at the films and no more: no names, sayings, logos, music or
 * sounds of theirs, and the costumes, ships and places are our own. The glowing swords are laser pointers, and the moon base is a
 * ball of yarn. The sea folk may be on land here; ordinary cats are never under water.
 *
 * The dogs are troopers in white armor of our own: clumsy, with toys in their paws, and on land only. The aliens are animals of the sea.
 *
 * - New puzzle: a cat tree on mechanical legs stomps over the board, two dogs with it; a kitten and a cat in a helmet cross laser pointers; the snail cat, a wise old master, lifts the tiles without
 *   touching them; the crab in his hood throws lightning; star ships fly over; or a robot butler vacuums, with a kitten after it.
 * - Win: star ships against the yarn moon, which comes undone; a band in a far-off tavern; two suns over the dunes; the throne room,
 *   where a kitten is not impressed; medals in the great hall; and medals under the sea, while the Emperor sulks.
 */
import type { SoundCue } from '../../audio/engine';
import { beatOf, tune } from '../../audio/tunes';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { SEA_FOLK, addSea, placeFolk, type SeaActor, type SeaFolk } from '../../ui/reef';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import {
  WORDS_Y, boardOf, crossingPlan, fall, openScene, passBox, playHits, riseUp, roomUnder, spotPlan, stand,
  type Hit, type Random, type ScenePlan,
} from '../../ui/season-kit';
import { showMood } from '../../ui/moods';
import { playSeaStory } from '../../ui/sea-story';
import type { Point, Size } from '../../ui/sweep';
import { OUT, SOFT } from '../../ui/track';
import type { ShuffleVariant } from '../../ui/variants';
import { FOURTH_ART, armed, artBox, layout, painted, type FourthArt, type Placed } from './fourth-art';
import { castOf, type CastOf } from './fourth-casts';

export type SagaVariant = ShuffleVariant<'space-saga'>;
/** `cast` is who comes along, in the scenes that roll for it: the size of the box depends on them. */
export type SagaPlan = ScenePlan<SagaVariant> & { cast?: string };

const GREETING = 'Happy May the Fourth!';
const TRAILS = ['#ff7ab0', '#ffd23f', '#4fb8ff'] as const;
const KITTENS = ['kitten-robe', 'kitten-robe-2'] as const;
const SHIPS = ['ship-1', 'ship-2', 'ship-3'] as const;

const COSTUMES: Record<SeaFolk, FourthArt> = { grumpy: 'folk-emperor', pearl: 'folk-princess', snail: 'folk-master' };

/** What one of the sea folk wears lies over its picture, and turns and bobs with it. */
export function dressFolk(element: Element | null | undefined, folk: SeaFolk): void {
  const face = element?.querySelector('.reef-face');
  if (!face) return;
  const costume = document.createElement('div');
  costume.className = 'fourth-costume';
  costume.innerHTML = painted(COSTUMES[folk]);
  face.append(costume);
}

/** One of the sea folk in its costume that stays where it is, `x` its middle and `y` its foot. */
function standFolk(scene: HTMLElement, folk: SeaFolk, x: number, y: number, width: number, facing: 1 | -1, at: number, ms: number): HTMLElement {
  const element = placeFolk(scene, { folk, width, path: [{ at: 0, x, y }, { at: ms, x, y }], facing, ridesOn: null, hat: false }, ms);
  dressFolk(element, folk);
  animate(element, [{ opacity: 0 }, { opacity: 1 }], at, 600);
  return element;
}

/** Arms that swing about the shoulder, back and forth. */
function swingArms(root: Element, from: number, ms: number, beat: number, turns: readonly number[]): void {
  for (const arm of root.querySelectorAll('.fourth-arm')) animate(arm, turns.map((turn) => ({ transform: `rotate(${turn}deg)` })), from, beat, 'ease-in-out', Math.ceil(ms / beat));
}

/* ---------- New puzzle ---------- */

/** The two who duel, with their feet on one line and their beams crossed: 756 x 432. */
const duelHtml = (kitten: FourthArt): string => layout(756, 432, [{ name: kitten, x: 0, y: 29, arms: true, beam: true }, { name: 'cat-helmet', x: 449, y: 0, arms: true, beam: true }]);
/** Three ships one after another, the middle one lower: 700 x 236. */
const squadronHtml = (): string => layout(700, 236, SHIPS.map((name, index): Placed => ({ name, x: 480 - index * 238, y: index === 1 ? 72 : index * 10, flame: TRAILS[index]! })));
/** The butler on its round and the kitten after it: 560 x 320. */
const sweepHtml = (kitten: FourthArt): string => layout(560, 320, [{ name: kitten, x: 0, y: 0, scale: 0.79, arms: true }, { name: 'butler', x: 270, y: 105 }]);

/** The walking cat tree, 379 x 472: its far legs, its near legs, and the tree on them. */
const walkerHtml = (): string => {
  const leg = (name: 'cat-tree-walker-leg-far' | 'cat-tree-walker-leg-near', x: number, y: number, step: 0 | 1): string => {
    const { w, h, pivot = [0, 0] } = FOURTH_ART[name];
    return `<div class="fourth-leg" data-step="${step}" style="${artBox(x, y, w, h, 379, 472)};transform-origin:${((pivot[0] / w) * 100).toFixed(1)}% ${((pivot[1] / h) * 100).toFixed(1)}%">${painted(name)}</div>`;
  };
  return `<div class="fourth-layers">${leg('cat-tree-walker-leg-far', 92, 269, 1)}${leg('cat-tree-walker-leg-far', 288, 269, 0)}${leg('cat-tree-walker-leg-near', 49, 270, 0)}${leg('cat-tree-walker-leg-near', 245, 270, 1)}<div class="fourth-tree" style="${artBox(0, 0, 379, 312, 379, 472)}">${painted('cat-tree-walker')}</div></div>`;
};
/** The tree with one dog behind it and one in front, 700 x 472. */
const patrolHtml = (behind: FourthArt, front: FourthArt): string => {
  const dog = (name: FourthArt, x: number, scale: number): string => {
    const own = FOURTH_ART[name];
    return `<div class="fourth-figure" style="${artBox(x, 472 - own.h * scale, own.w * scale, own.h * scale, 700, 472)}">${armed(name)}</div>`;
  };
  return `<div class="fourth-layers">${dog(behind, 6, 0.56)}<div style="${artBox(134, 0, 379, 472, 700, 472)}">${walkerHtml()}</div>${dog(front, 556, 0.6)}</div>`;
};
const STRIDE_MS = 1100;

/**
 * The Emperor and the princess fence with eels, 1000 x 600. The claws hold them near the tail, at (105, 82) of 605 x 147, so the crabs
 * lie over them. Each eel has two poses, with its wave one way and the other: it wriggles (owner, 2026-12-24: large, and plainly eels).
 */
const eelDuelHtml = (): string => {
  const folk = (who: SeaFolk, x: number): string => {
    const { w, h } = FOURTH_ART[COSTUMES[who]];
    return `<div class="fourth-figure" style="${artBox(x, 180, w, h, 1000, 600)}"><img class="fourth-art" src="${SEA_FOLK[who].src}" alt="" draggable="false" style="display:block;width:100%;height:100%"><div class="fourth-costume">${painted(COSTUMES[who])}</div></div>`;
  };
  const eel = (name: 'eel-red' | 'eel-blue', x: number, y: number): string =>
    `<div class="fourth-eel" style="${artBox(x - 105, y - 82, 605, 147, 1000, 600)};transform-origin:17.4% 55.8%"><div class="fourth-pose">${painted(name)}</div><div class="fourth-pose">${painted(`${name}-2`)}</div></div>`;
  return `<div class="fourth-layers">${eel('eel-red', 325, 395)}${eel('eel-blue', 660, 400)}${folk('grumpy', 0)}${folk('pearl', 617)}</div>`;
};

/** A manta ray in a box of 353 x 275, its wings under its body. */
const mantaHtml = (): string => {
  const wing = (name: 'manta-ship-wing-far' | 'manta-ship-wing-near'): string => {
    const { w, h, offset = [0, 0], pivot = [0, 0] } = FOURTH_ART[name];
    return `<div class="fourth-wing" style="${artBox(offset[0], offset[1] + 86, w, h, 353, 275)};transform-origin:${((pivot[0] / w) * 100).toFixed(1)}% ${((pivot[1] / h) * 100).toFixed(1)}%">${painted(name)}</div>`;
  };
  return `<div class="fourth-layers">${wing('manta-ship-wing-far')}${wing('manta-ship-wing-near')}<div style="${artBox(0, 86, 353, 72, 353, 275)}">${painted('manta-ship')}</div></div>`;
};
/** The cuttlefish in some of its skins, one over the other. They are one drawing, so it changes color where it is. */
const cuttleHtml = (skins: readonly FourthArt[]): string => `<div class="fourth-layers">${skins.map((name) => `<div class="fourth-pose fourth-skin">${painted(name)}</div>`).join('')}</div>`;
/** Its skins take turns, softly: each lies over the one before. */
function changeSkins(root: Element, from: number, ms: number): void {
  const skins = [...root.querySelectorAll('.fourth-skin')].slice(1);
  for (const [index, skin] of skins.entries()) {
    const shows = (index + 1) / (skins.length + 1);
    animate(skin, [{ opacity: 0 }, { opacity: 0, offset: shows - 0.06 }, { opacity: 1, offset: shows + 0.06 }, { opacity: 1 }], from, ms);
  }
}
/** Three mantas in a wedge, 900 x 520. With the cuttlefish after them it is 1180 x 520. */
const wedgeHtml = (spied: boolean): string => {
  const wide = spied ? 1180 : 900;
  const mantas = ([[500, 120], [210, 0], [130, 245]] as const).map(([x, y]) => `<div class="fourth-figure" style="${artBox(x + wide - 900, y, 353, 275, wide, 520)}">${mantaHtml()}</div>`).join('');
  const spy = spied ? `<div class="fourth-spy" style="${artBox(0, 130, 378, 261, wide, 520)}">${cuttleHtml(['cuttle-1', 'cuttle-2', 'cuttle-3'])}</div>` : '';
  return `<div class="fourth-layers">${mantas}${spy}</div>`;
};

/** The wings of mantas beat slowly, seen from above: they get shorter and longer. */
function flap(root: Element, from: number, ms: number): void {
  for (const [index, wing] of [...root.querySelectorAll('.fourth-wing')].entries()) {
    const beat = 1100 + Math.floor(index / 2) * 90;
    animate(wing, [{ transform: 'scaleY(1)' }, { transform: `scaleY(0.62) rotate(${index % 2 ? 7 : -7}deg)` }, { transform: 'scaleY(1)' }], from, beat, 'ease-in-out', Math.ceil(ms / beat));
  }
}

const beats = (count: number, first: number, step: number, name: (beat: number) => SoundCue['sound']) => ({ enterAt, exitAt }: { enterAt: number; exitAt: number }): SoundCue[] =>
  Array.from({ length: count }, (_, beat) => ({ at: lerp(enterAt, exitAt, first + beat * step), sound: name(beat) }));

const withCast = (cast: string, plan: (alone: boolean) => SagaPlan): SagaPlan => ({ ...plan(cast === 'alone'), cast });

export function planSaga(stage: SceneStage, random: Random = Math.random, variant: SagaVariant = 'laser-duel'): SagaPlan {
  switch (variant) {
    case 'laser-duel':
      return crossingPlan(stage, random, variant, { aspect: 432 / 756, widest: 0.62, ms: 3000, every: 1700 }, beats(5, 0.12, 0.17, (beat) => (beat % 2 ? 'whoosh' : 'zap')), 0.5);
    case 'star-chase':
      return crossingPlan(stage, random, variant, { aspect: 236 / 700, widest: 0.86, ms: 2500, every: 1500 }, beats(5, 0.08, 0.16, (beat) => (beat ? 'pew' : 'whoosh')), 0.5);
    case 'butler-sweep':
      return crossingPlan(stage, random, variant, { aspect: 320 / 560, widest: 0.56, ms: 3000, every: 1700 }, beats(4, 0.12, 0.2, (beat) => (beat % 2 ? 'cheep' : 'whoosh')), 0.5);
    case 'cat-tree-walker':
      return withCast(castOf(variant, random), (alone) => crossingPlan(stage, random, variant, { aspect: alone ? 472 / 379 : 472 / 700, widest: alone ? 0.42 : 0.76, ms: 3000, every: 1700 }, beats(6, 0.08, 0.15, () => 'stomp'), 0.5));
    case 'eel-duel':
      return crossingPlan(stage, random, variant, { aspect: 600 / 1000, widest: 0.8, ms: 3000, every: 1700 }, beats(5, 0.12, 0.17, (beat) => (beat % 2 ? 'bubble' : 'zap')), 0.5);
    case 'manta-squadron':
      return withCast(castOf(variant, random), (alone) => crossingPlan(stage, random, variant, { aspect: alone ? 520 / 900 : 520 / 1180, widest: alone ? 0.66 : 0.86, ms: 2800, every: 1600 }, beats(4, 0.1, 0.2, (beat) => (beat % 2 ? 'pew' : 'whoosh')), 0.5));
    case 'paw-power':
      return spotPlan(stage, random, variant, { count: 9, per: 8, reach: 2.7, first: 1000, wait: 350 }, 'theremin');
    default:
      return spotPlan(stage, random, variant, { count: 8, per: 9, reach: 2.8, first: 1200, wait: 120 }, 'crackle');
  }
}

/** A bolt from one point to another, in corners that are the same each time. */
export function boltPath(from: Point, to: Point, seed: number): string {
  const steps = 7;
  const far = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const [nx, ny] = [-(to.y - from.y) / far, (to.x - from.x) / far];
  return Array.from({ length: steps + 1 }, (_, step) => {
    const share = step / steps;
    const off = step === 0 || step === steps ? 0 : Math.sin(seed * 12.9 + step * 78.2) * far * 0.09;
    return `${step === 0 ? 'M' : 'L'}${(lerp(from.x, to.x, share) + nx * off).toFixed(1)} ${(lerp(from.y, to.y, share) + ny * off).toFixed(1)}`;
  }).join(' ');
}

/** Lightning that comes and goes softly, once: far fewer than three flashes a second. */
function lightning(layer: HTMLElement, from: Point, to: Point, wide: number, seed: number, at: number): void {
  const bolt = document.createElement('div');
  bolt.className = 'fourth-bolt';
  const d = boltPath(from, to, seed);
  const line = (stroke: string, width: number, opacity: number) => `<path d="${d}" stroke="${stroke}" stroke-width="${width.toFixed(1)}" opacity="${opacity}"/>`;
  bolt.innerHTML = `<svg width="100%" height="100%" aria-hidden="true" focusable="false"><g fill="none" stroke-linejoin="round" stroke-linecap="round">${line('#7a5cff', wide, 0.4)}${line('#a99bff', wide * 0.45, 0.9)}${line('#ffffff', wide * 0.16, 1)}</g></svg>`;
  layer.append(bolt);
  animate(bolt, [{ opacity: 0 }, { opacity: 0.95, offset: 0.25 }, { opacity: 0.7, offset: 0.6 }, { opacity: 0 }], at, 560, 'ease-in-out');
}

/** Where the butler's brushes are when a tile goes: the tile is drawn in there. */
export function sweptHits(plan: SagaPlan, stage: SceneStage): Hit[] {
  return plan.hits.map((hit) => {
    const tile = stage.tiles[hit.tile];
    const pass = plan.passes.find(({ floor, lane, enterAt, exitAt }) => tile && tile.y <= floor && tile.y > floor - lane && hit.at >= enterAt && hit.at <= exitAt);
    if (!pass) return hit;
    const share = clamp((hit.at + 380 - pass.enterAt) / (pass.exitAt - pass.enterAt), 0, 1);
    return { ...hit, to: { x: lerp(pass.from, pass.to, share) + pass.way * pass.width * 0.42, y: pass.floor - pass.height * 0.12 } };
  });
}

export function playSaga(layer: HTMLElement, plan: SagaPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const { variant, passes, spots } = plan;
  const size = stage.tiles[0]?.size ?? 30;
  if (passes.length > 0) {
    const taken = playHits(layer, stage, cells, variant === 'butler-sweep' ? sweptHits(plan, stage) : plan.hits, variant === 'butler-sweep' ? 'gather' : 'toss');
    if (variant === 'eel-duel' || variant === 'manta-squadron') addSea(layer, stage.table, plan.duration, Math.random, { fish: 0, bubbles: 14, beams: 4, depth: 0.9 });
    for (const [turn, pass] of passes.entries()) {
      const span = pass.exitAt - pass.enterAt;
      const kitten = KITTENS[(plan.paint + turn) % 2]!;
      if (variant === 'star-chase') {
        const box = passBox(layer, pass, 'fourth-squadron', squadronHtml(), 2, 0.05);
        flicker(box, pass.enterAt, span);
        for (const [index, ship] of [...box.querySelectorAll('.fourth-figure')].entries()) animate(ship, [{ transform: 'rotate(-3deg)' }, { transform: 'translateY(-6%) rotate(2deg)' }, { transform: 'rotate(-3deg)' }], pass.enterAt, 900 + index * 130, 'ease-in-out', 4);
        for (let shot = 0; shot < 6; shot += 1) {
          const share = lerp(0.1, 0.7, shot / 5);
          const long = pass.width * 0.09;
          const beam = fixedBox('season-spot fourth-shot', lerp(pass.from, pass.to, share) + pass.way * pass.width * 0.52, pass.floor - pass.height * (shot % 2 ? 0.45 : 0.7), long, Math.max(3, pass.height * 0.04));
          beam.style.background = TRAILS[shot % 3]!;
          layer.append(beam);
          const far = pass.way * pass.width * 0.8;
          animate(beam, [{ opacity: 0, transform: 'none' }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: `translateX(${far.toFixed(0)}px)` }], pass.enterAt + share * span, 460);
        }
        continue;
      }
      if (variant === 'eel-duel') {
        const box = passBox(layer, pass, 'fourth-eels', eelDuelHtml(), 4, 0.04);
        const [red, blue] = box.querySelectorAll('.fourth-eel');
        const swing = (eel: Element | undefined, look: string, turns: readonly number[]) => {
          if (eel) animate(eel, turns.map((each) => ({ transform: `${look} rotate(${each}deg)` })), pass.enterAt, 1100, 'ease-in-out', Math.ceil(span / 1100));
        };
        swing(red, 'scaleX(1)', [-46, -30, -50, -34, -46]);
        swing(blue, 'scaleX(-1)', [-34, -48, -32, -46, -34]);
        for (const [index, pose] of [...box.querySelectorAll('.fourth-pose')].entries()) {
          const [first, second] = index % 2 ? [0, 1] : [1, 0];
          animate(pose, [{ opacity: first }, { opacity: first, offset: 0.35 }, { opacity: second, offset: 0.5 }, { opacity: second, offset: 0.85 }, { opacity: first }], pass.enterAt, 640, 'linear', Math.ceil(span / 640));
        }
        for (const [index, one] of [...box.querySelectorAll('.fourth-figure')].entries()) animate(one, [{ transform: 'none' }, { transform: `rotate(${index ? -4 : 4}deg)` }, { transform: 'none' }], pass.enterAt, 550, 'ease-in-out', Math.ceil(span / 550));
        continue;
      }
      if (variant === 'manta-squadron') {
        const box = passBox(layer, pass, 'fourth-mantas', wedgeHtml(plan.cast !== 'alone'), 1, 0.05);
        flap(box, pass.enterAt, span);
        const spy = box.querySelector('.fourth-spy');
        if (spy) {
          animate(spy, [{ transform: 'translateY(4%) rotate(2deg)' }, { transform: 'translateY(-5%) rotate(-2deg)' }, { transform: 'translateY(4%) rotate(2deg)' }], pass.enterAt, 1000, 'ease-in-out', Math.ceil(span / 1000));
          changeSkins(spy, pass.enterAt + span * 0.1, span * 0.7);
        }
        for (const [index, manta] of [...box.querySelectorAll('.fourth-figure')].entries()) animate(manta, [{ transform: 'translateY(3%)' }, { transform: 'translateY(-4%)' }, { transform: 'translateY(3%)' }], pass.enterAt, 1300 + index * 140, 'ease-in-out', 3);
        continue;
      }
      if (variant === 'cat-tree-walker') {
        const box = passBox(layer, pass, 'fourth-walker', plan.cast === 'alone' ? walkerHtml() : plan.cast === 'captain-and-bulldog' ? patrolHtml('dog-bulldog', 'dog-captain') : patrolHtml('dog-corgi', 'dog-beagle'), 0);
        for (const [index, dog] of [...box.querySelectorAll('.fourth-figure')].entries()) {
          const step = 360 + index * 40;
          animate(dog, [{ transform: 'rotate(-3deg)' }, { transform: 'translateY(-8%) rotate(2deg)' }, { transform: 'rotate(-3deg)' }], pass.enterAt, step, 'ease-in-out', Math.ceil(span / step));
          swingArms(dog, pass.enterAt, span, step * 2, [-7, 9, -7]);
        }
        const times = Math.ceil(span / STRIDE_MS) + 1;
        for (const leg of box.querySelectorAll<HTMLElement>('.fourth-leg')) {
          const lean = leg.dataset['step'] === '1' ? 17 : -17;
          animate(leg, [{ transform: `rotate(${lean}deg)` }, { transform: `rotate(${-lean}deg)` }, { transform: `rotate(${lean}deg)` }], pass.enterAt, STRIDE_MS, 'ease-in-out', times);
        }
        // The tree is highest when the legs pass each other.
        for (const tree of box.querySelectorAll('.fourth-tree')) animate(tree, [{ transform: 'translateY(2.5%) rotate(-1deg)' }, { transform: 'translateY(-1%)' }, { transform: 'translateY(2.5%) rotate(1deg)' }], pass.enterAt, STRIDE_MS / 2, 'ease-in-out', times * 2);
        continue;
      }
      if (variant === 'laser-duel') {
        const box = passBox(layer, pass, 'fourth-duel', duelHtml(kitten), 4, 0.05);
        const [one, two] = box.querySelectorAll('.fourth-figure');
        if (one) swingArms(one, pass.enterAt, span, 1100, [-12, 10, -5, 13, -12]);
        if (two) swingArms(two, pass.enterAt, span, 1100, [10, -12, 7, -9, 10]);
        showMood(box, 'cat-narrow', pass.enterAt + span * 0.25, pass.exitAt);
        continue;
      }
      const box = passBox(layer, pass, 'fourth-sweep', sweepHtml(kitten), 0);
      const runner = box.querySelector('.fourth-figure');
      if (runner) {
        animate(runner, [{ transform: 'none' }, { transform: 'translateY(-9%) rotate(4deg)' }, { transform: 'none' }], pass.enterAt, 420, 'ease-in-out', Math.ceil(span / 420));
        swingArms(runner, pass.enterAt, span, 840, [-10, 10, -10]);
      }
    }
    return taken;
  }

  const power = variant === 'paw-power';
  const taken = playHits(layer, stage, cells, plan.hits, power ? 'lift' : 'toss');
  const actor = visitor(stage, power ? 'snail' : 'grumpy', power ? 1.15 : 1, plan.duration);
  const box = boardOf(stage);
  const tall = actor.width * SEA_FOLK[actor.folk].aspect;
  const middle = (box.left + box.right) / 2;
  const foot = actor.path[0]!.y;
  const claws = [{ x: middle - actor.width * 0.36, y: foot - tall * 0.42 }, { x: middle + actor.width * 0.26, y: foot - tall * 0.36 }];
  for (const [index, { x, y, at }] of spots.entries()) {
    if (power) {
      // A soft ring goes out where the tiles let go of the board.
      const ring = fixedBox('season-spot fourth-ring', x, y, size * 4.6, size * 4.6);
      layer.append(ring);
      animate(ring, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 0.9, offset: 0.25 }, { opacity: 0, transform: `scale(1) rotate(${index % 2 ? 40 : -40}deg)` }], at, 1300, 'ease-out');
    } else {
      lightning(layer, claws[x < middle ? 0 : 1]!, { x, y }, size * 0.42, index + 1, at);
    }
  }
  const element = placeFolk(layer, actor, plan.duration);
  dressFolk(element, actor.folk);
  // The master needs no eyes for it, and the Emperor enjoys it.
  showMood(element, power ? 'snail-content' : 'grumpy-smug', 900, plan.duration - 900);
  return taken;
}

/** One of the sea folk on the board's floor: it comes in from the left, stays in the middle and leaves. */
function visitor(stage: SceneStage, folk: SeaFolk, share: number, until: number): SeaActor {
  const box = boardOf(stage);
  const width = Math.min(box.width * 0.5, box.height * 0.44) * share;
  const y = box.bottom - 4;
  const middle = (box.left + box.right) / 2;
  const path = [{ at: 0, x: box.left - width * 0.7, y }, { at: 900, x: middle, y }, { at: until - 900, x: middle, y }, { at: until, x: box.right + width * 0.7, y }];
  return { folk, width, path, facing: 1, ridesOn: null, hat: false };
}

/** The flames of the ships, which flutter gently. */
function flicker(root: Element, from: number, ms: number): void {
  for (const [index, flame] of [...root.querySelectorAll('.fourth-flame')].entries()) animate(flame, [{ transform: 'scaleX(0.8)' }, { transform: 'scaleX(1.15)' }, { transform: 'scaleX(0.8)' }], from, 420 + index * 60, 'ease-in-out', Math.ceil(ms / 420));
}

/* ---------- The wins ---------- */

export const MOON_MS = 8400;
export const TAVERN_MS = 8600;
export const SUNS_MS = 8400;
export const THRONE_MS = 8400;
export const HALL_MS = 8600;

type Backdrop = Extract<FourthArt, `bg-${string}`>;
/** A background is 1280 x 720 and covers the scene down to its foot: this says where one of its points is on the page. */
export function onBackdrop(view: Size, floor: number): { scale: number; at: (x: number, y: number) => Point } {
  const high = floor + 2;
  const scale = Math.max(view.width / 1280, high / 720);
  return { scale, at: (x, y) => ({ x: view.width / 2 + (x - 640) * scale, y: high - (720 - y) * scale }) };
}

function backdrop(scene: HTMLElement, view: Size, floor: number, name: Backdrop): HTMLElement {
  const { scale, at } = onBackdrop(view, floor);
  const middle = at(640, 360);
  const box = fixedBox('fourth-backdrop', middle.x, middle.y, 1280 * scale, 720 * scale);
  box.innerHTML = painted(name);
  scene.append(box);
  return box;
}

/** Where figures stand: a little up the painted floor. */
const footOf = (view: Size, floor: number): number => floor - Math.min(roomUnder(floor) * 0.05, 72 * onBackdrop(view, floor).scale);

/** A painted figure on its foot. `height` is that of its picture. */
function figure(scene: HTMLElement, name: FourthArt, x: number, foot: number, height: number, look: { arms?: boolean; beam?: boolean; mirrored?: boolean } = {}): HTMLElement {
  const { w, h } = FOURTH_ART[name];
  const width = (height * w) / h;
  return stand(scene, 'fourth-actor', x, foot, width, height, `<div class="fourth-turn"${look.mirrored ? ' style="transform:scaleX(-1)"' : ''}>${look.arms ? armed(name, look.beam ?? false) : painted(name)}</div>`);
}

export interface MoonPlan {
  moon: { x: number; y: number; size: number };
  ships: { size: number; at: number; y: number }[];
}
export const MOON_BREAKS = 4400;

export function planMoon(view: Size, floor: number): MoonPlan {
  const room = roomUnder(floor);
  const top = floor - room;
  const size = clamp(Math.min(room * 0.62, view.width * 0.56), 60, 340);
  return {
    moon: { x: view.width / 2, y: top + size * 0.56, size },
    ships: [0, 1, 2].map((index) => ({ size: clamp(Math.min(view.width * 0.28, room * 0.34), 50, 200), at: 500 + index * 950, y: floor - room * (0.3 + index * 0.16) })),
  };
}

export function playMoon(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fourth', MOON_MS, (scene, view, floor) => {
    const { moon, ships } = planMoon(view, floor);
    const room = roomUnder(floor);
    const { x, y, size } = moon;
    const sky = backdrop(scene, view, floor, 'bg-space');
    animate(sky, [{ transform: 'scale(1.02)' }, { transform: 'scale(1.09)' }], 0, MOON_MS);

    // The thread it becomes, from the moon down in loops over the foot of the page.
    const thread = document.createElement('div');
    thread.className = 'fourth-thread';
    const ground = floor - 12;
    const loops = Array.from({ length: 5 }, (_, index) => {
      const at = view.width * lerp(0.9, 0.08, index / 4);
      return `S${(at + size * 0.3).toFixed(0)} ${(ground - room * (index % 2 ? 0.05 : 0.2)).toFixed(0)} ${at.toFixed(0)} ${(ground - (index % 2 ? 0 : room * 0.08)).toFixed(0)}`;
    }).join(' ');
    const line = `M${x.toFixed(0)} ${y.toFixed(0)} C${(x + size).toFixed(0)} ${(y - size * 0.3).toFixed(0)} ${(x + size).toFixed(0)} ${(y + size * 0.6).toFixed(0)} ${(x + size * 0.4).toFixed(0)} ${(y + size * 0.7).toFixed(0)} ${loops}`;
    thread.innerHTML = `<svg width="100%" height="100%" aria-hidden="true" focusable="false">${[['#3a4666', 7], ['#a9b9dc', 4]].map(([stroke, wide]) => `<path pathLength="1" d="${line}" fill="none" stroke="${stroke}" stroke-width="${wide}" stroke-linecap="round" stroke-dasharray="1.05"/>`).join('')}</svg>`;
    scene.append(thread);
    for (const path of thread.querySelectorAll('path')) animate(path, [{ strokeDashoffset: '1.06' }, { strokeDashoffset: '0' }], MOON_BREAKS, 2300, 'ease-in-out');

    const ball = fixedBox('season-prop fourth-moon', x, y, size, (size * FOURTH_ART['yarn-moon'].h) / FOURTH_ART['yarn-moon'].w);
    ball.innerHTML = painted('yarn-moon');
    scene.append(ball);
    animate(ball, [
      { transform: 'scale(0.86)', opacity: 0, offset: 0 },
      { transform: 'none', opacity: 1, offset: 0.12 },
      { transform: 'rotate(-3deg)', opacity: 1, offset: MOON_BREAKS / MOON_MS },
      { transform: 'scale(1.06) rotate(18deg)', opacity: 1, offset: (MOON_BREAKS + 180) / MOON_MS },
      { transform: 'scale(0.6) rotate(400deg)', opacity: 1, offset: (MOON_BREAKS + 1400) / MOON_MS },
      { transform: 'scale(0.04) rotate(900deg)', opacity: 0, offset: (MOON_BREAKS + 2300) / MOON_MS },
      { transform: 'scale(0.04) rotate(900deg)', opacity: 0, offset: 1 },
    ], 0, MOON_MS);

    // Each ship flies by and shoots twice; when the moon is gone they come back together.
    for (const [index, { size: wide, at, y: line }] of ships.entries()) {
      const { w, h } = FOURTH_ART[SHIPS[index]!];
      const craft = fixedBox('season-prop fourth-ship', 0, 0, wide, (wide * h) / w);
      craft.innerHTML = layout(w, h, [{ name: SHIPS[index]!, x: 0, y: 0, flame: TRAILS[index]! }]);
      scene.append(craft);
      flicker(craft, 0, MOON_MS);
      const way = index % 2 === 0 ? 1 : -1;
      const [from, to] = way === 1 ? [-wide, view.width + wide] : [view.width + wide, -wide];
      const back = view.width / 2 + (index - 1) * wide * 0.98;
      const home = floor - room * (index === 1 ? 0.52 : 0.4);
      const spot = (px: number, py: number, facing: number, turn: number) => `translate(${px.toFixed(0)}px, ${py.toFixed(0)}px) scaleX(${facing}) rotate(${turn}deg)`;
      animate(craft, [{ transform: spot(from, line + room * 0.1, way, -8) }, { transform: spot(lerp(from, to, 0.5), line, way, -2), offset: 0.5 }, { transform: spot(to, line - room * 0.12, way, -12) }], at, 2500, 'ease-in-out');
      animate(craft, [{ transform: spot(-wide * (1.2 + index), home, 1, -6) }, { transform: spot(back, home, 1, 0) }], MOON_BREAKS + 1300 + index * 120, 1300, 'ease-out', 1, 'forwards');
      for (let shot = 0; shot < 2; shot += 1) {
        const bolt = fixedBox('season-prop fourth-shot', x, y, size * 0.16, 5);
        bolt.style.background = TRAILS[index]!;
        scene.append(bolt);
        const dx = -way * size * (0.95 - shot * 0.2);
        const dy = line - y;
        const turn = (Math.atan2(-dy, -dx) * 180) / Math.PI;
        const move = (share: number) => `translate(${(dx * share).toFixed(0)}px, ${(dy * share).toFixed(0)}px) rotate(${turn.toFixed(0)}deg)`;
        animate(bolt, [{ opacity: 0, transform: move(1) }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: move(0.3), offset: 0.85 }, { opacity: 0, transform: move(0.2) }], at + 850 + shot * 260, 420);
      }
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 16), 20, 70), size: [6, 12], from: MOON_BREAKS + 200, to: MOON_BREAKS + 1700, ms: 2100 }, (index) => ({ className: 'fourth-fluff', color: ['#a9b9dc', '#7f90b8', '#d5def2'][index % 3]! }));
    showWords(scene, WORDS_Y, GREETING, '', MOON_BREAKS + 900, MOON_MS - 300, 'is-fourth-words');
    return [
      ...ships.flatMap(({ at }): SoundCue[] => [{ at, sound: 'whoosh' }, { at: at + 850, sound: 'pew' }, { at: at + 1110, sound: 'pew' }]),
      { at: MOON_BREAKS, sound: 'boom' } as SoundCue,
      { at: MOON_BREAKS + 500, sound: 'spin' } as SoundCue,
      { at: MOON_BREAKS + 1700, sound: 'pop' } as SoundCue,
    ].sort((a, b) => a.at - b.at);
  });
}

export interface TavernPlan {
  players: { name: FourthArt; x: number; height: number; at: number }[];
  butler: number;
}

export function planTavern(view: Size, floor: number): TavernPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.52, view.width * 0.37), 46, 270);
  const gap = Math.min(view.width * 0.31, height * 1.05);
  return {
    players: (['band-horn', 'band-fiddle', 'band-horn-2'] as const).map((name, index) => ({ name, x: view.width / 2 + (index - 1) * gap, height, at: [540, 300, 780][index]! })),
    butler: height * 0.5,
  };
}

const PUFFS_AT = 4200;

/** The puffer fish about its middle: it comes, puffs up at `puffs`, stays cross for `cross` ms and is calm again. */
function playPuffer(scene: HTMLElement, at: Point, wide: number, comes: number, puffs: number, cross: number, until: number): HTMLElement {
  const fish = fixedBox('fourth-puffer', at.x, at.y, wide, wide);
  const pose = (name: 'puffer' | 'puffer-puffed', middle: Point): string => {
    const { w, h } = FOURTH_ART[name];
    return `<div class="fourth-puff" style="${artBox(120 - middle.x, 120 - middle.y, w, h, 240, 240)}">${painted(name)}</div>`;
  };
  fish.innerHTML = `<div class="fourth-layers">${pose('puffer', { x: 134, y: 86 })}${pose('puffer-puffed', { x: 136, y: 126 })}</div>`;
  scene.append(fish);
  const [calm, puffed] = fish.querySelectorAll('.fourth-puff');
  // It sees it coming.
  showMood(calm!, 'puffer-panic', puffs - 700, puffs + 300);
  animate(fish, [{ opacity: 0 }, { opacity: 1 }], comes, 500);
  animate(fish.firstElementChild!, [{ transform: 'translateY(4%)' }, { transform: 'translateY(-4%)' }, { transform: 'translateY(4%)' }], 0, 1500, 'ease-in-out', Math.ceil(until / 1500));
  const part = (ms: number) => clamp(ms / until, 0, 1);
  animate(calm!, [{ opacity: 1 }, { opacity: 1, offset: part(puffs + 60) }, { opacity: 0, offset: part(puffs + 120) }, { opacity: 0, offset: part(puffs + cross) }, { opacity: 1, offset: part(puffs + cross + 60) }, { opacity: 1 }], 0, until);
  animate(puffed!, [
    { opacity: 0, transform: 'scale(0.62)' }, { opacity: 0, transform: 'scale(0.62)', offset: part(puffs) }, { opacity: 1, transform: 'scale(0.8)', offset: part(puffs + 60) },
    { opacity: 1, transform: 'scale(1.12)', offset: part(puffs + 220) }, { opacity: 1, transform: 'none', offset: part(puffs + 380) }, { opacity: 1, transform: 'none', offset: part(puffs + cross - 200) },
    { opacity: 1, transform: 'scale(0.66)', offset: part(puffs + cross) }, { opacity: 0, transform: 'scale(0.62)', offset: part(puffs + cross + 80) }, { opacity: 0, transform: 'scale(0.62)' },
  ], 0, until);
  return fish;
}

/** A tennis ball bounces from one point to another, `times` times. Dogs forget everything over it. */
function bounceBall(scene: HTMLElement, from: Point, to: Point, wide: number, at: number, ms: number, times: number): void {
  const ball = fixedBox('fourth-guest fourth-ball', 0, -wide / 2, wide, wide);
  ball.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="18" fill="#b9bd4a" stroke="#1d1a12" stroke-width="2.6"/><path d="M4 26 C8 36 22 40 32 33 C26 34 12 34 4 26 Z" fill="#6f6f26"/><path d="M6 12 C15 16 16 28 9 35 M31 6 C24 13 26 25 36 28" fill="none" stroke="#e9e6cf" stroke-width="2.6" stroke-linecap="round"/><path d="M17 8 L20 11 M13 21 L15 25 M22 19 L24 23 M20 30 L23 32 M28 10 L30 13" stroke="#5c5c20" stroke-width="1.4" stroke-linecap="round"/></svg>';
  scene.append(ball);
  animate(ball, [{ transform: `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px)` }, { transform: `translate(${to.x.toFixed(1)}px, ${to.y.toFixed(1)}px)` }], at, ms);
  animate(ball, [{ opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.97 }, { opacity: 0 }], at, ms);
  const turn = to.x < from.x ? -200 : 200;
  animate(ball.firstElementChild!, [{ transform: 'none', easing: 'ease-out' }, { transform: `translateY(-260%) rotate(${turn}deg)`, easing: 'ease-in' }, { transform: `rotate(${turn * 2}deg)` }], at, ms / times, 'linear', times);
}
const BALL_AT = 5200;

/** The band's first beat. */
const TAVERN_FROM = 1200;
const TAVERN_BEAT = beatOf('space-port-band');

export function playTavern(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fourth-tavern', TAVERN_MS, (scene, view, floor) => {
    const cast = castOf('tavern', random);
    const { players, butler } = planTavern(view, floor);
    const { scale, at: on } = onBackdrop(view, floor);
    // The glass of the painted window is open: the two suns go down behind it.
    const middle = on(640, 325);
    const outside = fixedBox('fourth-dusk', middle.x, middle.y, 340 * scale, 180 * scale);
    scene.append(outside);
    for (const [name, x, y, wide, sink] of [['sun-big', 600, 322, 120, 40], ['sun-small', 710, 306, 70, 58]] as const) {
      const spot = on(x, y);
      const sun = fixedBox('fourth-sun', spot.x, spot.y, wide * scale, wide * scale);
      sun.innerHTML = painted(name);
      scene.append(sun);
      animate(sun, [{ transform: 'none' }, { transform: `translateY(${sink}%)` }], 0, TAVERN_MS);
    }
    backdrop(scene, view, floor, 'bg-tavern');
    // The bar is a wall for those behind it: they are cut off at its top.
    const bar = on(640, 471);
    const behind = fixedBox('fourth-sky fourth-behind', view.width / 2, bar.y / 2, view.width, bar.y);
    scene.append(behind);
    const guest = (parent: HTMLElement, name: FourthArt, x: number, y: number, wide: number, html = painted(name)): HTMLElement => {
      const { w, h } = FOURTH_ART[name];
      const spot = on(x, y);
      const tall = (wide * h) / w;
      const box = fixedBox('fourth-guest', spot.x, spot.y - (tall * scale) / 2, wide * scale, tall * scale);
      box.innerHTML = `<div class="fourth-turn">${html}</div>`;
      parent.append(box);
      return box;
    };
    // A narrow page shows only the middle of the bar, so its guests move together.
    const seen = view.width / 2 / scale;
    const seats = { puffer: Math.max(432, 640 - seen + 50), seahorse: 0, keeper: Math.min(790, 640 + seen - 122) };
    seats.seahorse = Math.max(535, seats.puffer + 84);
    // The barkeeper comes up behind the bar and offers what it has in its arms.
    const keeper = guest(behind, 'octo-barkeep', seats.keeper, 540, 236);
    riseUp(keeper, 900, 900);
    animate(keeper.firstElementChild!, [{ transform: 'rotate(-3deg)' }, { transform: 'translateY(-3%) rotate(3deg)' }, { transform: 'rotate(-3deg)' }], 0, 1680, 'ease-in-out', 6);
    // Not a word of it does it believe.
    const doubts = (from: number, to: number) => showMood(keeper, 'bar-brow', from, to);
    if (cast === 'guests') {
      doubts(PUFFS_AT + 300, PUFFS_AT + 2500);
      // The sea horse and the puffer fish are guests at the bar. A trumpet too near makes the puffer fish cross.
      const sipper = guest(scene, 'seahorse', seats.seahorse, 478, 74);
      animate(sipper, [{ opacity: 0, transform: 'translateY(-30%)' }, { opacity: 1, transform: 'none' }], 700, 700, 'ease-out');
      animate(sipper.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-3%) rotate(3deg)' }, { transform: 'none' }], 0, 1260, 'ease-in-out', 8);
      playPuffer(scene, on(seats.puffer, 440), 92 * scale, 1000, PUFFS_AT, 2300, TAVERN_MS);
    } else if (cast === 'spy') {
      // The spy has business with the barkeeper, and changes its skin so that nobody knows it.
      const spy = guest(behind, 'cuttle-1', Math.max(500, 640 - seen + 100), 500, 190, cuttleHtml(['cuttle-1', 'cuttle-3', 'cuttle-2']));
      riseUp(spy, 1300, 1100);
      animate(spy.firstElementChild!, [{ transform: 'rotate(-2deg)' }, { transform: 'translateY(-4%) rotate(2deg)' }, { transform: 'rotate(-2deg)' }], 0, 2100, 'ease-in-out', 5);
      changeSkins(spy, 2600, 4800);
      doubts(4000, 8000);
    } else {
      // Two troopers off duty, who nod to the music, until a ball comes by.
      const [ball, by] = [on(0, 471).y, view.width / 2];
      bounceBall(scene, { x: by + seen * scale, y: ball }, { x: by - seen * scale, y: ball }, 24 * scale, BALL_AT, 2200, 4);
      const first = Math.max(440, 640 - seen + 48);
      for (const [index, name] of (['dog-beagle', 'dog-corgi'] as const).entries()) {
        const dog = guest(behind, name, first + index * 100, 541, 100, armed(name));
        riseUp(dog, 700 + index * 350, 800);
        showMood(dog, index ? 'corgi-happy' : 'beagle-happy', BALL_AT + 300, TAVERN_MS - 300);
        animate(dog.firstElementChild!, [{ transform: 'rotate(-2deg)' }, { transform: 'translateY(-3%) rotate(3deg)' }, { transform: 'rotate(-2deg)' }], TAVERN_FROM + index * 200, TAVERN_BEAT * 2, 'ease-in-out', 9);
        swingArms(dog, TAVERN_FROM, TAVERN_MS - 1800, TAVERN_BEAT * 2, [-5, 7, -5]);
      }
    }
    const foot = footOf(view, floor);
    for (const [index, { name, x, height, at }] of players.entries()) {
      const cat = figure(scene, name, x, foot, height, { arms: name === 'band-fiddle' });
      riseUp(cat, at);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-3%) rotate(-3deg)' }, { transform: 'none' }, { transform: 'translateY(-3%) rotate(3deg)' }, { transform: 'none' }], TAVERN_FROM + index * 60, TAVERN_BEAT * 2, 'ease-in-out', 9);
      swingArms(cat, TAVERN_FROM, TAVERN_MS - TAVERN_FROM - 300, TAVERN_BEAT, [-7, 9, -7]);
    }
    const wide = (butler * FOURTH_ART.butler.w) / FOURTH_ART.butler.h;
    const waiter = figure(scene, 'butler', 0, floor - 2, butler);
    animate(waiter, [{ transform: `translateX(${(-wide).toFixed(0)}px)` }, { transform: `translateX(${(view.width + wide).toFixed(0)}px)` }], 1700, 5800);
    showWords(scene, WORDS_Y, GREETING, '', 1700, TAVERN_MS - 300, 'is-fourth-words');
    return [
      ...[2500, 4400, 6100].map((at): SoundCue => ({ at, sound: 'cheep' })),
      ...(cast === 'guests' ? [{ at: PUFFS_AT + 40, sound: 'pop' } as SoundCue] : []),
      ...(cast === 'troopers' ? [0, 1, 2, 3].map((hop): SoundCue => ({ at: BALL_AT + hop * 550, sound: 'tok' })) : []),
      tune('space-port-band', TAVERN_FROM),
    ].sort((a, b) => a.at - b.at);
  });
}

export interface DunesPlan {
  kitten: { x: number; height: number };
  butler: { x: number; height: number };
}

export function planDunes(view: Size, floor: number): DunesPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.56, view.width * 0.6), 60, 300);
  const reach = Math.min(view.width * 0.27, height * 1.2);
  return { kitten: { x: view.width / 2 - reach, height }, butler: { x: view.width / 2 + reach, height: height * 0.5 } };
}

/** The pointer is lit from 3600 on. */
const SPY_SEEN = 4350;

/** The dune nearest to us, along its crest, in the picture of the background. */
const CREST = [[0, 586], [180, 579], [300, 581], [450, 591], [672, 586], [850, 590], [1060, 603], [1280, 601]] as const;
/** How high the crest is at `x`. */
function crestAt(x: number): number {
  const next = clamp(CREST.findIndex(([each]) => each >= x), 1, CREST.length - 1);
  const [[x0, y0], [x1, y1]] = [CREST[next - 1]!, CREST[next]!];
  return lerp(y0, y1, clamp((x - x0) / (x1 - x0), 0, 1));
}

/** Four troopers march along behind the near dune, the captain in front, and do not see whom they are looking for. */
function playPatrol(scene: HTMLElement, view: Size, floor: number): void {
  const { scale, at: on } = onBackdrop(view, floor);
  const ridge = fixedBox('fourth-sky', view.width / 2, floor / 2, view.width, floor);
  ridge.style.clipPath = `polygon(0 0,100% 0,${[...CREST].reverse().map(([x, y]) => `${on(x, y).x.toFixed(1)}px ${on(x, y).y.toFixed(1)}px`).join(',')})`;
  scene.append(ridge);
  const seen = view.width / 2 / scale;
  const [from, to] = [Math.max(0, 640 - seen) - 60, Math.min(1280, 640 + seen) + 60];
  for (const [index, name] of (['dog-captain', 'dog-beagle', 'dog-corgi', 'dog-bulldog'] as const).entries()) {
    const { w, h } = FOURTH_ART[name];
    const wide = 64 * scale;
    const tall = (wide * h) / w;
    const dog = fixedBox('fourth-guest', 0, -tall / 2, wide, tall);
    dog.innerHTML = `<div class="fourth-turn">${armed(name)}</div>`;
    ridge.append(dog);
    // Their feet are a little under the crest, all the way along it.
    const steps = 12;
    const path = Array.from({ length: steps + 1 }, (_, step) => {
      const x = lerp(from, to, step / steps);
      const spot = on(x, crestAt(x) + 26);
      return { transform: `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)` };
    });
    const at = 1300 + index * 480;
    animate(dog, path, at, 5200);
    animate(dog.firstElementChild!, [{ transform: 'rotate(-3deg)' }, { transform: 'translateY(-7%) rotate(3deg)' }, { transform: 'rotate(-3deg)' }], at, 480, 'ease-in-out', 11);
    swingArms(dog, at, 5200, 960, [-6, 8, -6]);
  }
}

/** A spy in the color of the sand looks over a dune. When the pointer is lit it is seen, and leaves in a puff of ink. */
function playSpy(scene: HTMLElement, view: Size, floor: number): void {
  const { scale, at: on } = onBackdrop(view, floor);
  const crest = on(672, 586);
  const wide = 176 * scale;
  const { w: cw, h: ch } = FOURTH_ART['cuttle-1'];
  const dune = fixedBox('fourth-sky', view.width / 2, crest.y / 2, view.width, crest.y);
  scene.append(dune);
  const spy = fixedBox('fourth-guest', crest.x, crest.y - (wide * ch) / cw / 2 + wide * 0.29, wide, (wide * ch) / cw);
  spy.innerHTML = painted('cuttle-1');
  dune.append(spy);
  showMood(spy, 'cuttle-1-shock', SPY_SEEN - 60, SPY_SEEN + 500);
  const lasts = SPY_SEEN + 420 - 1500;
  animate(spy, [
    { transform: 'translate(-34%, 104%)' }, { transform: 'translate(-30%, 52%)', offset: 0.24 }, { transform: 'translate(-30%, 52%)', offset: 0.42 }, { transform: 'none', offset: 0.66 },
    { transform: 'none', offset: (SPY_SEEN - 1500) / lasts }, { transform: 'translate(-26%, 104%)' },
  ], 1500, lasts, 'ease-in-out');
  const inky = wide * 0.62;
  const puff = fixedBox('fourth-guest', crest.x + wide * 0.12, crest.y - wide * 0.16, inky, (inky * FOURTH_ART['ink-puff'].h) / FOURTH_ART['ink-puff'].w);
  puff.innerHTML = painted('ink-puff');
  scene.append(puff);
  animate(puff, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1)', offset: 0.18 }, { opacity: 0.9, transform: 'translateY(-10%) scale(1.15)', offset: 0.55 }, { opacity: 0, transform: 'translateY(-30%) scale(1.4)' }], SPY_SEEN, 1900, 'ease-out');
}

export function playTwoSuns(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fourth', SUNS_MS, (scene, view, floor) => {
    const { kitten, butler } = planDunes(view, floor);
    const cast = castOf('two-suns', random);
    const { scale, at: on } = onBackdrop(view, floor);
    backdrop(scene, view, floor, 'bg-dunes');
    // The suns are cut off at the horizon, so they go down behind it.
    const horizon = on(640, 476).y;
    const sky = fixedBox('fourth-sky', view.width / 2, horizon / 2, view.width, horizon);
    scene.append(sky);
    for (const [name, x, y, wide, sink] of [['sun-big', 600, 380, 190, 44], ['sun-small', 712, 412, 100, 58]] as const) {
      const spot = on(x, y);
      const sun = fixedBox('fourth-sun', spot.x, spot.y, wide * scale, wide * scale);
      sun.innerHTML = painted(name);
      sky.append(sun);
      animate(sun, [{ transform: 'translateY(-12%)' }, { transform: `translateY(${sink}%)` }], 0, SUNS_MS);
    }
    if (cast === 'spy') playSpy(scene, view, floor);
    if (cast === 'patrol') playPatrol(scene, view, floor);
    const foot = footOf(view, floor);
    const paint = Math.floor(random() * 2);
    const hero = figure(scene, KITTENS[paint]!, kitten.x, foot, kitten.height, { arms: true, beam: true });
    riseUp(hero, 300, 700);
    animate(hero.firstElementChild!, [{ transform: 'none' }, { transform: 'scale(1.012, 0.988)' }, { transform: 'none' }], 1000, 1900, 'ease-in-out', 4);
    // It lights its pointer to greet the evening.
    for (const beam of hero.querySelectorAll('.fourth-beam')) animate(beam, [{ opacity: 0, clipPath: 'inset(-300% 100% -300% 0)' }, { opacity: 1, clipPath: 'inset(-300% -20% -300% 0)' }], 3600, 700, 'ease-out');
    for (const arm of hero.querySelectorAll('.fourth-arm')) animate(arm, [{ transform: 'rotate(24deg)' }, { transform: 'rotate(24deg)', offset: 0.42 }, { transform: 'rotate(-14deg)', offset: 0.54 }, { transform: 'rotate(-10deg)' }], 0, SUNS_MS, 'ease-in-out');
    const helper = figure(scene, 'butler', butler.x, foot, butler.height, { mirrored: true });
    animate(helper, [{ transform: `translateX(${(view.width * 0.6).toFixed(0)}px)` }, { transform: 'none' }], 700, 2100, 'ease-out');
    animate(helper.firstElementChild!, [{ transform: 'scaleX(-1)' }, { transform: 'scaleX(-1) translateY(-5%) rotate(-2deg)' }, { transform: 'scaleX(-1)' }], 4200, 460, 'ease-in-out', 3);
    showWords(scene, WORDS_Y, GREETING, '', 1700, SUNS_MS - 300, 'is-fourth-words');
    return ([{ at: 500, sound: 'pluck' }, { at: 1500, sound: 'whoosh' }, { at: 2300, sound: 'pluck' }, { at: 3600, sound: 'zap' }, { at: 4250, sound: 'cheep' }, ...(cast === 'spy' ? [{ at: SPY_SEEN + 60, sound: 'pop' }] : []), { at: 4720, sound: 'cheep' }, { at: 5600, sound: 'pluck' }] as SoundCue[]);
  });
}

export interface ThronePlan {
  emperor: { x: number; y: number; width: number };
  guard: { x: number; height: number };
  kitten: { x: number; height: number };
  /** Who stands on either side of the throne, on the same step: on our left and on our right. */
  dogs: { name: FourthArt; x: number; height: number }[];
}

/** How tall they are beside the Emperor, in shares of his width. */
const GUARDS = { 'dog-captain': 1.2, 'dog-beagle': 1.06, 'dog-corgi': 1, 'dog-bulldog': 1, mantis: 0.68 } as const;
const HAPPY = { 'dog-captain': 'captain-happy', 'dog-beagle': 'beagle-happy', 'dog-corgi': 'corgi-happy', 'dog-bulldog': 'bulldog-happy' } as const;
const THRONE_GUARDS: Record<CastOf<'throne-room'>, readonly (keyof typeof GUARDS)[]> = {
  'captain-and-bulldog': ['dog-captain', 'dog-bulldog'],
  'beagle-and-corgi': ['dog-beagle', 'dog-corgi'],
  hunter: ['mantis', 'dog-captain'],
  alone: [],
};

export function planThrone(view: Size, floor: number, cast: CastOf<'throne-room'> = 'captain-and-bulldog'): ThronePlan {
  const room = roomUnder(floor);
  const unit = clamp(Math.min(room * 0.44, view.width * 0.36), 60, 250);
  const reach = Math.min(view.width * 0.34, unit * 2);
  return {
    emperor: { x: view.width / 2, y: floor - Math.min(room * 0.17, 130), width: unit },
    guard: { x: view.width / 2 + reach, height: unit * 1.24 },
    kitten: { x: view.width / 2 - reach, height: unit * 0.92 },
    dogs: THRONE_GUARDS[cast].map((name, index) => ({ name, x: view.width / 2 + (index ? 1 : -1) * unit * 0.98, height: unit * GUARDS[name] })),
  };
}

export function playThrone(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fourth', THRONE_MS, (scene, view, floor) => {
    const { emperor, guard, kitten, dogs } = planThrone(view, floor, castOf('throne-room', random));
    backdrop(scene, view, floor, 'bg-throne');
    const { x, y, width } = emperor;
    const tall = width * SEA_FOLK.grumpy.aspect;
    // His throne is a cat tree too, and he sits on its cushion.
    const { w, h } = FOURTH_ART.throne;
    const seat = width * 1.34;
    const chair = fixedBox('season-prop fourth-throne', x, y + (seat / w) * 98 - (seat * h) / w / 2, seat, (seat * h) / w);
    chair.innerHTML = painted('throne');
    scene.append(chair);
    animate(chair, [{ opacity: 0 }, { opacity: 1 }], 0, 500);
    const lord = standFolk(scene, 'grumpy', x, y, width, 1, 200, THRONE_MS);
    const foot = footOf(view, floor);
    const dark = figure(scene, 'cat-helmet', guard.x, foot, guard.height, { arms: true, beam: true });
    riseUp(dark, 500, 700);
    // On a narrow page it stands before the Emperor, and its beam with it.
    dark.style.zIndex = '7';
    // A short beam stays clear of the Emperor's face.
    for (const beam of dark.querySelectorAll<HTMLElement>('.fourth-beam')) beam.style.width = `${(parseFloat(beam.style.width) * 0.62).toFixed(1)}%`;
    swingArms(dark, 0, THRONE_MS, 3000, [3, 8, 3]);
    const small = figure(scene, 'kitten-bat', kitten.x, foot, kitten.height, { arms: true });
    riseUp(small, 900, 600);
    // He crackles as grandly as he can, and the kitten only wants to catch the sparks.
    const strikes = [2300, 3300, 4300];
    showMood(lord, 'grumpy-smug', 1500, strikes[2]! + 700);
    showMood(small, 'kitten-bat-unmoved', 1500, strikes[0]! + 100);
    showMood(small, 'kitten-bat-unmoved', strikes[2]! + 1100, THRONE_MS);
    showMood(dark, 'cat-narrow', strikes[0]!, 6200);
    // Two troopers march in and stand guard, or a hunter for hire with the captain. Each spark makes them jump.
    for (const [index, { name, x: post, height }] of dogs.entries()) {
      const side = index ? 1 : -1;
      const dog = figure(scene, name, post, y, height, { arms: true, mirrored: index === 1 });
      dog.style.zIndex = '4';
      if (name === 'mantis') {
        dog.firstElementChild!.innerHTML = mantisHtml();
        turnEyes(dog, 0, THRONE_MS);
      }
      const far = side * (view.width / 2 + height - Math.abs(post - x));
      animate(dog, Array.from({ length: 9 }, (_, step) => ({ transform: `translate(${((far * (8 - step)) / 8).toFixed(0)}px, ${step % 2 ? -height * 0.05 : 0}px)` })), 300, 1500);
      const jumps = document.createElement('div');
      jumps.className = 'fourth-layers';
      jumps.append(...dog.childNodes);
      dog.append(jumps);
      const until = strikes[2]! + 900;
      animate(jumps, [{ transform: 'none', offset: 0 }, ...strikes.flatMap((at) => [{ transform: 'none', offset: (at + 60) / until }, { transform: `translateY(-7%) rotate(${side * 3}deg)`, offset: (at + 200) / until }, { transform: 'none', offset: (at + 400) / until }]), { transform: 'none', offset: 1 }], 0, until, 'linear');
      swingArms(dog, 1800, THRONE_MS - 1800, 1400, index ? [0, -5, 0] : [-4, 5, -4]);
      const happy = HAPPY[name as keyof typeof HAPPY];
      if (happy) showMood(dog, happy, BALL_AT + 500, THRONE_MS);
    }
    for (const [index, at] of strikes.entries()) {
      lightning(scene, { x: x - width * 0.36, y: y - tall * 0.42 }, { x: kitten.x + kitten.height * (0.3 + index * 0.06), y: foot - kitten.height * (0.75 + (index % 2) * 0.22) }, width * 0.07, index + 3, at);
      lightning(scene, { x: x + width * 0.3, y: y - tall * 0.42 }, { x: x + width * (0.5 + index * 0.05), y: y - tall * (1 + index * 0.08) }, width * 0.05, index + 9, at + 160);
      animate(small.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-14%) rotate(5deg)' }, { transform: 'none' }], at + 180, 520, 'ease-in-out');
    }
    for (const arm of small.querySelectorAll('.fourth-arm')) animate(arm, [{ transform: 'rotate(12deg)' }, { transform: 'rotate(-34deg)' }, { transform: 'rotate(12deg)' }], strikes[0]! + 100, 500, 'ease-in-out', 6);
    // A ball comes by, and who guards him has eyes for nothing else.
    if (dogs.length > 0) bounceBall(scene, { x: 0, y: foot }, { x: view.width, y: foot }, width * 0.13, BALL_AT, 2600, 5);
    // In the end he sulks under a small cloud.
    const wide = width * 0.6;
    const cloud = fixedBox('season-prop fourth-cloud', x, y - tall * 1.02, wide, (wide * FOURTH_ART['storm-cloud'].h) / FOURTH_ART['storm-cloud'].w);
    cloud.innerHTML = painted('storm-cloud');
    scene.append(cloud);
    animate(cloud, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, transform: 'translateY(-6%)', offset: 0.6 }, { opacity: 1, transform: 'none' }], 5400, 2600, 'ease-out');
    showWords(scene, WORDS_Y, GREETING, '', 1700, THRONE_MS - 300, 'is-fourth-words');
    return [
      { at: 300, sound: 'theremin' } as SoundCue,
      { at: 700, sound: 'zap' } as SoundCue,
      ...strikes.flatMap((at): SoundCue[] => [{ at, sound: 'crackle' }, { at: at + 260, sound: 'hop' }]),
      { at: 5450, sound: 'pop' } as SoundCue,
      ...(dogs.length > 0 ? [1, 2, 3, 4].map((hop): SoundCue => ({ at: BALL_AT + hop * 520, sound: 'tok' })) : []),
    ].sort((a, b) => a.at - b.at);
  });
}

export interface HallPlan {
  princess: { x: number; y: number; width: number };
  heroes: { x: number; height: number }[];
  snail: { x: number; width: number };
}

export function planHall(view: Size, floor: number): HallPlan {
  const room = roomUnder(floor);
  const unit = clamp(Math.min(room * 0.4, view.width * 0.29), 50, 230);
  const spread = Math.min(view.width / 2, unit * 2.2);
  return {
    princess: { x: view.width / 2, y: floor - Math.min(room * 0.24, 190), width: unit * 0.95 },
    heroes: [{ x: view.width / 2 - spread * 0.76, height: unit * 1.18 }, { x: view.width / 2 - spread * 0.32, height: unit * 1.18 }],
    snail: { x: view.width / 2 + spread * 0.55, width: unit * 1.3 },
  };
}

/** The place of the medal on the chest of the snail cat, in the 420 x 364 of its picture. */
const CHEST = { x: 282, y: 186, w: 59, h: 104 };
/** Where that is on the page, for a snail cat that stands at `x` on `foot` and faces us with its picture turned by `way`. */
function snailChest(x: number, foot: number, width: number, way: 1 | -1): { spot: Point; tall: number } {
  const unit = width / 420;
  return { spot: { x: x + way * (CHEST.x + CHEST.w / 2 - 210) * unit, y: foot - (364 - CHEST.y - CHEST.h / 2) * unit }, tall: CHEST.h * unit };
}

/**
 * A medal flies from one to another in an arc and stays there until the scene ends. The sea folk lie over all props and never keep
 * quite still, so theirs is pinned on: when the flying medal lands on `wearer`, one in its own picture takes over.
 */
function giveMedal(scene: HTMLElement, from: Point, to: Point, tall: number, at: number, wearer: Element | null = null): void {
  const { w, h } = FOURTH_ART.medal;
  const medal = fixedBox('season-prop fourth-medal', to.x, to.y, (tall * w) / h, tall);
  medal.innerHTML = painted('medal');
  scene.append(medal);
  const [dx, dy] = [from.x - to.x, from.y - to.y];
  animate(medal, [
    { opacity: 0, transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(0.4)` },
    { opacity: 1, transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px)`, offset: 0.25 },
    { opacity: 1, transform: `translate(${(dx / 2).toFixed(0)}px, ${(Math.min(0, dy) - tall * 0.8).toFixed(0)}px) rotate(12deg)`, offset: 0.62 },
    { opacity: 1, transform: 'none' },
  ], at, 1200, 'ease-in-out');
  const face = wearer?.querySelector('.reef-face');
  if (!face) return;
  medal.style.zIndex = '8';
  const pinned = document.createElement('div');
  pinned.className = 'fourth-pinned';
  pinned.style.cssText = artBox(CHEST.x, CHEST.y, CHEST.w, CHEST.h, 420, 364);
  pinned.innerHTML = painted('medal');
  face.append(pinned);
  animate(pinned, [{ opacity: 0 }, { opacity: 1 }], at + 1180, 20);
  animate(medal, [{ opacity: 1 }, { opacity: 0 }], at + 1200, 60, 'linear', 1, 'forwards');
}

export function playHall(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fourth-hall', HALL_MS, (scene, view, floor) => {
    const { princess, heroes, snail } = planHall(view, floor);
    backdrop(scene, view, floor, 'bg-hall');
    showMood(standFolk(scene, 'pearl', princess.x, princess.y, princess.width, -1, 200, HALL_MS), 'pearl-pleased', 1800, HALL_MS);
    const foot = footOf(view, floor);
    const hand = { x: princess.x, y: princess.y - princess.width * 0.5 };
    const chests: { spot: Point; tall: number }[] = [];
    for (const [index, { x, height }] of heroes.entries()) {
      const cat = figure(scene, KITTENS[index]!, x, foot, height, { arms: true });
      riseUp(cat, 500 + index * 200, 650);
      // All this pomp leaves them cold, until there is a medal in it.
      showMood(cat, index ? 'kitten-robe-2-unmoved' : 'kitten-robe-unmoved', 0, 3300 + index * 900);
      chests.push({ spot: { x: x + height * 0.06, y: foot - height * 0.36 }, tall: height * 0.25 });
    }
    const master = standFolk(scene, 'snail', snail.x, foot, snail.width, -1, 900, HALL_MS);
    chests.push(snailChest(snail.x, foot, snail.width, -1));
    const given = chests.map((_, index) => 2300 + index * 900);
    showMood(master, 'snail-content', given[2]! + 1200, given[2]! + 3200);
    for (const [index, { spot, tall }] of chests.entries()) giveMedal(scene, hand, spot, tall, given[index]!, index === heroes.length ? master : null);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 14), 24, 80), size: [6, 11], from: 5000, to: 6800, ms: 2200 }, (index) => ({ className: 'fourth-fluff', color: ['#ffd23f', '#4f86d8', '#ffffff'][index % 3]! }));
    showWords(scene, WORDS_Y, GREETING, '', 1500, HALL_MS - 300, 'is-fourth-words');
    return [
      ...[1300, 1600, 1900].map((at): SoundCue => ({ at, sound: 'trumpet' })),
      ...given.map((at): SoundCue => ({ at: at + 1150, sound: 'coin' })),
      ...[5400, 5650, 5900, 6300].map((at): SoundCue => ({ at, sound: 'trumpet' })),
    ].sort((a, b) => a.at - b.at);
  });
}

const SEA_SWIM_MS = 7200;

const NIGHT_SPY_LEAVES = 4700;

/** A puffer fish swims by, and the Emperor's ink makes it cross. */
function playPasser(scene: HTMLElement, view: Size, floor: number): void {
  const fish = clamp(Math.min(view.width * 0.2, roomUnder(floor) * 0.26), 40, 130);
  const swimmer = playPuffer(scene, { x: view.width / 2, y: 0 }, fish, 900, 2300, 2600, SEA_SWIM_MS);
  swimmer.style.top = `${(floor - roomUnder(floor) * 0.86).toFixed(1)}px`;
  const swim = document.createElement('div');
  swim.className = 'fourth-layers';
  swim.append(...swimmer.childNodes);
  swimmer.append(swim);
  const off = view.width / 2 + fish;
  animate(swim, [{ transform: `translateX(${(-off).toFixed(0)}px)` }, { transform: `translateX(${(-view.width * 0.08).toFixed(0)}px)`, offset: 0.34 }, { transform: `translateX(${(view.width * 0.06).toFixed(0)}px)`, offset: 0.72 }, { transform: `translateX(${off.toFixed(0)}px)` }], 700, 6100, 'ease-in-out');
}

/** The spy of the deep comes in from our left, puts on its night skin, and is off again behind a puff of ink. */
function playNightSpy(scene: HTMLElement, view: Size, floor: number): void {
  const room = roomUnder(floor);
  const wide = clamp(Math.min(view.width * 0.34, room * 0.4), 60, 200);
  const tall = (wide * FOURTH_ART['cuttle-1'].h) / FOURTH_ART['cuttle-1'].w;
  const x = Math.max(wide * 0.56, view.width * 0.24);
  const y = floor - room * 0.82;
  const spy = fixedBox('fourth-puffer', x, y, wide, tall);
  spy.innerHTML = cuttleHtml(['cuttle-1', 'cuttle-2']);
  scene.append(spy);
  const off = -(x + wide);
  const [from, leaves, until] = [900, NIGHT_SPY_LEAVES, NIGHT_SPY_LEAVES + 700];
  const part = (time: number) => (time - from) / (until - from);
  // It swims with its arms in front, and flees the other way, body first, as they do.
  animate(spy, [
    { transform: `translate(${off.toFixed(0)}px, ${(tall * 0.2).toFixed(0)}px) rotate(-6deg)`, offset: 0 }, { transform: 'none', offset: part(2400) }, { transform: 'translateY(-5%) rotate(2deg)', offset: part(3000) },
    { transform: 'none', offset: part(leaves) }, { transform: `translate(${off.toFixed(0)}px, ${(-tall * 0.2).toFixed(0)}px) rotate(5deg)`, offset: 1 },
  ], from, until - from, 'linear');
  changeSkins(spy, 2300, 1200);
  showMood(spy, 'cuttle-2-shock', leaves - 500, until);
  const inky = wide * 0.6;
  const puff = fixedBox('fourth-puffer', x + wide * 0.2, y, inky, (inky * FOURTH_ART['ink-puff'].h) / FOURTH_ART['ink-puff'].w);
  puff.innerHTML = painted('ink-puff');
  scene.append(puff);
  animate(puff, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1)', offset: 0.18 }, { opacity: 0.9, transform: 'translateY(-10%) scale(1.15)', offset: 0.55 }, { opacity: 0, transform: 'translateY(-30%) scale(1.4)' }], leaves, 2200, 'ease-out');
}

/** The Emperor is sure that the medal is for him. It is not. */
export function playFourthSea(ctx: CelebrationContext, random: Random = Math.random): void {
  const guest = castOf('under-the-sea', random);
  playSeaStory(ctx, { greeting: GREETING, words: 'is-fourth-words', wordsAt: 5200 }, (sea) => {
    const { scene, view, floor } = sea;
    backdrop(scene, view, floor, 'bg-deep').classList.add('is-deep');
    // Stars of the deep: small lights that rise.
    for (let index = 0; index < 26; index += 1) {
      const from = index * 190;
      sea.light(lerp(9, 20, random()), ['255 233 168', '159 216 255', '255 255 255'][index % 3]!, 0.95, 4)
        .go([from, { x: sea.x((((index * 11) % 26) + random()) / 26), y: floor, o: 0 }], [from + 500, { o: 1 }], [from + 3600, { y: sea.y(lerp(0.6, 1, random())), o: 0 }]);
    }
    const [emperor, pearl, snail] = [sea.folk('grumpy', 0.9, 6), sea.folk('pearl', 0.82, 7), sea.folk('snail', 0.8, 6)];
    for (const who of [emperor, pearl, snail]) dressFolk(who.box, who.folk!);
    const spots = { emperor: 0.5, pearl: 0.8, snail: 0.17 };
    const [passes, given] = [2300, 3300];
    // He is there first, in the middle, and makes himself tall. She comes with the medal, and goes on past him.
    emperor.go([200, { x: -sea.unit, y: floor }], [1300, { x: sea.x(spots.emperor) }, OUT], [1500, {}], [1800, { sy: 1.1, sx: 0.96 }, OUT], [given + 500, {}], [given + 900, { sy: 0.9, sx: 1.05 }, SOFT], [given + 1500, {}], [given + 2300, { x: sea.x(0.83), sx: 1, sy: 0.96 }, SOFT], [8000, {}]);
    emperor.face(1, given + 1000).walk(200, 1100).walk(given + 1500, 800);
    snail.go([500, { x: -sea.unit, y: floor }], [2300, { x: sea.x(spots.snail) }, OUT], [8000, {}]).face(1).walk(500, 1700).breathe();
    pearl.go([1100, { x: sea.width + sea.unit, y: floor }], [passes, { x: sea.x(spots.pearl) }, OUT], [passes + 250, {}], [given, { x: sea.x(0.52), y: floor + 2 }, SOFT], [8000, {}]);
    pearl.face(-1).walk(1100, 2100).hop(given + 1300, 3, 10).mood('pearl-pleased', given, 8000);
    snail.hop(given + 1300, 4, 12).mood('snail-content', given + 1250, given + 3000);
    emperor.mood('grumpy-smug', 1500, given + 500);
    const { spot, tall } = snailChest(sea.x(spots.snail), floor, snail.width, 1);
    giveMedal(scene, { x: sea.x(0.52) - pearl.width * 0.3, y: floor - pearl.height * 0.5 }, spot, tall, given + 100, snail.box);
    if (guest === 'puffer') playPasser(scene, view, floor);
    if (guest === 'spy') playNightSpy(scene, view, floor);
    // Then he sulks under a small cloud of ink of his own.
    const wide = emperor.width * 0.62;
    const ink = sea.add(painted('storm-cloud'), wide, (wide * FOURTH_ART['storm-cloud'].h) / FOURTH_ART['storm-cloud'].w, 'middle', 8);
    const over = floor - emperor.height * 1.35;
    ink.go([given + 800, { x: sea.x(spots.emperor), y: over, s: 0.3, o: 0 }], [given + 1300, { s: 1, o: 1 }, OUT], [given + 1500, {}], [given + 2400, { x: sea.x(0.83) }, SOFT], [8000, {}]);
    ink.does([{ transform: 'none' }, { transform: 'translateY(-8%) scale(1.04, 0.96)' }, { transform: 'none' }], given + 1300, 1100, 4, 'ease-in-out');
    sea.say('trumpet', 1400, 1750, 2100);
    if (guest !== 'alone') sea.say('pop', guest === 'spy' ? NIGHT_SPY_LEAVES : 2350);
    sea.say('coin', given + 1250);
  }, random);
}

/** The mantis shrimp, 343 x 270: its eyes turn on their own, and its arm has two pictures, folded and struck out. */
const mantisHtml = (): string => {
  const part = (name: 'mantis-eye-far' | 'mantis-eye-near' | 'mantis-arm' | 'mantis-arm-out'): string => {
    const { w, h, offset = [0, 0], pivot = [0, 0] } = FOURTH_ART[name];
    return `<div class="fourth-${name}" style="${artBox(offset[0], offset[1], w, h, 343, 270)};transform-origin:${((pivot[0] / w) * 100).toFixed(1)}% ${((pivot[1] / h) * 100).toFixed(1)}%${name === 'mantis-arm-out' ? ';opacity:0' : ''}">${painted(name)}</div>`;
  };
  return `<div class="fourth-layers"><div class="fourth-pose">${painted('mantis')}</div>${part('mantis-eye-far')}${part('mantis-eye-near')}${part('mantis-arm')}${part('mantis-arm-out')}</div>`;
};
/** Each eye looks about on its own. */
function turnEyes(body: Element, from: number, ms: number): void {
  const eye = (which: 'far' | 'near', turns: readonly number[], beat: number) => animate(body.querySelector(`.fourth-mantis-eye-${which}`)!, turns.map((turn) => ({ transform: `rotate(${turn}deg)` })), from, beat, 'ease-in-out', Math.ceil(ms / beat));
  eye('far', [-20, 6, 14, -8, -20], 1700);
  eye('near', [18, -10, 8, -20, 18], 1300);
}
/** Where the club is when it has struck, in the picture of the body. */
const CLUB: Point = { x: 364, y: 97 };

/** How wide the mantis shrimp is, and where its middle is when its club is on the shell of the urchin. */
export function planMantis(view: Size, floor: number): { x: number; y: number; width: number } {
  const { moon } = planMoon(view, floor);
  const shell = moon.x - moon.size * 0.42;
  // On a narrow page a little of its tail may be off the page.
  const width = clamp(Math.min(moon.size * 0.9, (shell * 343) / CLUB.x + view.width * 0.05), 50, 260);
  const unit = width / 343;
  return { x: shell - (CLUB.x - 343 / 2) * unit, y: moon.y + moon.size * 0.08 - (CLUB.y - 135) * unit, width };
}

/** It swims up to the moon base, looks it over, strikes once at `at`, and swims off as if nothing had happened. */
function playMantis(scene: HTMLElement, view: Size, floor: number, at: number): void {
  const { x, y, width } = planMantis(view, floor);
  const tall = (width * 270) / 343;
  const body = fixedBox('season-prop fourth-mantis', x, y, width, tall);
  body.innerHTML = mantisHtml();
  scene.append(body);
  const [from, to] = [at - 2300, at + 2600];
  const part = (time: number) => (time - from) / (to - from);
  const off = -(x + width);
  animate(body, [
    { transform: `translate(${off.toFixed(0)}px, ${(tall * 0.5).toFixed(0)}px) rotate(-10deg)`, offset: 0 },
    { transform: `translate(${(-width * 0.12).toFixed(0)}px, 0) rotate(0deg)`, offset: part(at - 1000) },
    { transform: `translate(${(-width * 0.18).toFixed(0)}px, 0) rotate(-3deg)`, offset: part(at - 90) },
    { transform: 'none', offset: part(at) },
    { transform: 'none', offset: part(at + 260) },
    { transform: `translate(${(-width * 0.2).toFixed(0)}px, ${(tall * 0.06).toFixed(0)}px) rotate(3deg)`, offset: part(at + 900) },
    { transform: `translate(${off.toFixed(0)}px, ${(tall * 0.7).toFixed(0)}px) rotate(-8deg)`, offset: 1 },
  ], from, to - from);
  turnEyes(body, from, to - from);
  const out = (shown: 0 | 1) => [{ opacity: 1 - shown, offset: 0 }, { opacity: 1 - shown, offset: part(at - 40) }, { opacity: shown, offset: part(at - 20) }, { opacity: shown, offset: part(at + 300) }, { opacity: 1 - shown, offset: part(at + 340) }, { opacity: 1 - shown, offset: 1 }];
  animate(body.querySelector('.fourth-mantis-arm')!, out(0), from, to - from);
  animate(body.querySelector('.fourth-mantis-arm-out')!, out(1), from, to - from);
}

/**
 * Manta rays and a nautilus against a moon base that is a sea urchin. Some of the time they only tickle it, and the punch of a mantis shrimp opens it. Its
 * spines fly off, and what is left is a great pearl.
 */
export function playUrchin(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fourth', MOON_MS, (scene, view, floor) => {
    const { moon, ships } = planMoon(view, floor);
    const hunted = castOf('urchin-moon', random) === 'hunter';
    const room = roomUnder(floor);
    const { x, y, size } = moon;
    backdrop(scene, view, floor, 'bg-deep');
    const round = (name: 'urchin-moon' | 'pearl-moon', wide: number): HTMLElement => {
      const ball = fixedBox('season-prop fourth-moon', x, y, wide, wide);
      ball.innerHTML = painted(name);
      scene.append(ball);
      return ball;
    };
    // The pearl lies in the urchin, a little smaller, and shines when it is free.
    const pearl = round('pearl-moon', size * 0.95);
    animate(pearl, [{ opacity: 0 }, { opacity: 1 }], MOON_BREAKS, 500);
    animate(pearl, [{ transform: 'scale(0.96)' }, { transform: 'scale(1.05)' }, { transform: 'scale(0.96)' }], MOON_BREAKS, 2000, 'ease-in-out', 3);
    const urchin = round('urchin-moon', size);
    animate(urchin, [
      { transform: 'scale(0.86)', opacity: 0, offset: 0 },
      { transform: 'none', opacity: 1, offset: 0.12 },
      { transform: 'rotate(-5deg)', opacity: 1, offset: MOON_BREAKS / MOON_MS },
      { transform: 'scale(1.06) rotate(-2deg)', opacity: 1, offset: (MOON_BREAKS + 250) / MOON_MS },
      { transform: 'scale(1.14) rotate(4deg)', opacity: 0, offset: (MOON_BREAKS + 1300) / MOON_MS },
      { transform: 'scale(1.14) rotate(4deg)', opacity: 0, offset: 1 },
    ], 0, MOON_MS);
    if (hunted) playMantis(scene, view, floor, MOON_BREAKS);
    const spines = 18;
    for (let index = 0; index < spines; index += 1) {
      const long = size * 0.24;
      const spine = fixedBox('season-prop fourth-spine', x, y, long, (long * FOURTH_ART['urchin-spine'].h) / FOURTH_ART['urchin-spine'].w);
      spine.innerHTML = painted('urchin-spine');
      scene.append(spine);
      const turn = (index / spines) * 360 + random() * 12;
      const go = (far: number) => `rotate(${turn.toFixed(0)}deg) translateX(${far.toFixed(0)}px)`;
      animate(spine, [{ opacity: 0, transform: go(size * 0.42) }, { opacity: 1, transform: go(size * 0.5), offset: 0.1 }, { opacity: 1, transform: go(size * (0.85 + random() * 0.4)), offset: 0.7 }, { opacity: 0, transform: go(size * 1.4) }], MOON_BREAKS + random() * 250, 2100, 'ease-out');
    }

    for (const [index, { size: wide, at, y: line }] of ships.entries()) {
      const nautilus = index === 1;
      const w = nautilus ? FOURTH_ART['nautilus-ship'].w : 353;
      const h = nautilus ? FOURTH_ART['nautilus-ship'].h : 275;
      const craft = fixedBox('season-prop fourth-ship', 0, 0, wide * (nautilus ? 0.8 : 1.1), (wide * (nautilus ? 0.8 : 1.1) * h) / w);
      craft.innerHTML = nautilus ? painted('nautilus-ship') : mantaHtml();
      scene.append(craft);
      flap(craft, 0, MOON_MS);
      // A nautilus swims backward, its shell first: it goes to our right each time, with its arms behind it (owner, 2026-12-24).
      const way = index === 2 ? -1 : 1;
      const [from, to] = way === 1 ? [-wide, view.width + wide] : [view.width + wide, -wide];
      const back = view.width / 2 + (index - 1) * wide * 1.06;
      const home = floor - room * (nautilus ? 0.2 : 0.3);
      const spot = (px: number, py: number, facing: number, turn: number) => `translate(${px.toFixed(0)}px, ${py.toFixed(0)}px) scaleX(${facing}) rotate(${turn}deg)`;
      animate(craft, [{ transform: spot(from, line + room * 0.1, way, -8) }, { transform: spot(lerp(from, to, 0.5), line, way, -2), offset: 0.5 }, { transform: spot(to, line - room * 0.12, way, -12) }], at, 2500, 'ease-in-out');
      animate(craft, [{ transform: spot(-wide * (1.2 + index), home, 1, -6) }, { transform: spot(back, home, 1, 0) }], MOON_BREAKS + 1100 + index * 150, 1700, 'ease-out', 1, 'forwards');
      for (let shot = 0; shot < 2; shot += 1) {
        const bolt = fixedBox('season-prop fourth-shot', x, y, size * 0.16, 5);
        bolt.style.background = ['#7fe3ff', '#ffd9a0', '#9dffcf'][index]!;
        scene.append(bolt);
        const dx = -way * size * (0.95 - shot * 0.2);
        const dy = line - y;
        const turn = (Math.atan2(-dy, -dx) * 180) / Math.PI;
        const move = (share: number) => `translate(${(dx * share).toFixed(0)}px, ${(dy * share).toFixed(0)}px) rotate(${turn.toFixed(0)}deg)`;
        animate(bolt, [{ opacity: 0, transform: move(1) }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: move(0.4), offset: 0.85 }, { opacity: 0, transform: move(0.3) }], at + 850 + shot * 260, 420);
      }
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 18), 18, 60), size: [5, 10], from: 0, to: 4500, ms: 3800, up: true }, (index) => ({ className: 'sea-bead', color: ['#ffe9a8', '#9fd8ff', '#ffffff'][index % 3]! }));
    showWords(scene, WORDS_Y, GREETING, '', MOON_BREAKS + 900, MOON_MS - 300, 'is-fourth-words');
    return [
      ...ships.flatMap(({ at }): SoundCue[] => [{ at, sound: 'whoosh' }, { at: at + 850, sound: 'pew' }, { at: at + 1110, sound: 'pew' }]),
      ...(hunted ? [{ at: MOON_BREAKS - 60, sound: 'tok' } as SoundCue] : []),
      { at: MOON_BREAKS, sound: 'boom' } as SoundCue,
      { at: MOON_BREAKS + 500, sound: 'bubble' } as SoundCue,
      { at: MOON_BREAKS + 1300, sound: 'theremin' } as SoundCue,
    ].sort((a, b) => a.at - b.at);
  });
}
