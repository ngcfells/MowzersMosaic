/**
 * The Mid-Autumn Festival, under the full moon of the eighth month of the Chinese calendar: family, mooncakes, lanterns, and the rabbit
 * that people see in the moon.
 *
 * - New puzzle: rabbits go by with lanterns on sticks, and the tiles after them; or the full moon rolls over the board.
 * - Win: a lantern walk under the moon; or mooncakes and tea. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSideSvg, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift, type Lantern } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg, trot,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type RabbitVariant = ShuffleVariant<'moon-rabbits'>;
export type RabbitPlan = ScenePlan<RabbitVariant>;

const LINE = '#4a3a56';

/** A white rabbit hopping to our right, 80 x 70. */
const RABBIT = `<g stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"><circle cx="8" cy="46" r="7" fill="#ffffff"/><path d="M8 50 C8 32 26 26 42 30 C54 32 58 42 56 52 C54 62 44 64 32 64 C16 64 8 60 8 50 Z" fill="#fbf8ff"/><path d="M14 62 C10 54 20 46 30 52 C36 56 34 66 26 66 H14 C10 66 10 63 14 62 Z M46 58 L54 66 H44 L40 60 Z" fill="#ffffff"/><path d="M54 22 C46 8 48 -4 54 -4 C60 -2 60 10 60 18 Z M62 18 C62 4 68 -4 73 -1 C77 4 70 16 67 22 Z" fill="#ffffff"/><ellipse cx="62" cy="30" rx="13" ry="11.5" fill="#fbf8ff"/></g><path d="M55 14 C52 8 52 2 54 0 M66 14 C68 8 70 4 72 3" stroke="#f3a9bd" stroke-width="3" stroke-linecap="round"/><circle cx="66" cy="28" r="2.3" fill="#7a1f3c"/><path d="M74 32 l-3 2.6 M70 37 C67 39 64 39 62 37" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round"/><circle cx="59" cy="34" r="2.6" fill="#ffc9d6"/>`;

/** A round lantern hung from (20, 0), 40 x 56. */
const roundLantern = (index: number): string => {
  const [body, rib] = [['#ff5a3c', '#a3201c'], ['#ffb52e', '#a8650c'], ['#ff8ab0', '#a32c5e'], ['#8fd36b', '#3a7a2c']][index % 4]!;
  return `<path d="M20 0 V10" stroke="#6b4a12" stroke-width="1.8"/><ellipse cx="20" cy="26" rx="18" ry="15.5" fill="${body}" stroke="${rib}" stroke-width="2"/><path d="M20 10.5 C12 16 12 36 20 41.5 M20 10.5 C28 16 28 36 20 41.5" fill="none" stroke="${rib}" stroke-width="1.6"/><path d="M13 8 H27 V12 H13 Z M13 40 H27 V44 H13 Z" fill="#ffd75e" stroke="#8a5c10" stroke-width="1.2"/><path d="M20 44 V55 M17 44 V52 M23 44 V52" stroke="#ffd75e" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="20" cy="27" rx="8" ry="8" fill="#fff3c4" opacity="0.550"/>`;
};

/** Two rabbits with lanterns on sticks, 210 x 90. */
const rabbitsSvg = (turn: number): string => {
  const one = (x: number, index: number) => `<g class="rabbit-hop"><svg x="${x}" y="20" width="80" height="70" overflow="visible">${svg('0 0 80 70', RABBIT)}</svg><path d="M${x + 50} 70 L${x + 88} 20" stroke="#6b431c" stroke-width="2.8" stroke-linecap="round"/><g class="rabbit-lamp" style="transform-origin:${x + 88}px 20px"><svg x="${x + 72}" y="20" width="32" height="45" viewBox="0 0 40 56" overflow="visible">${roundLantern(index)}</svg></g></g>`;
  return svg('0 0 210 90', one(0, turn) + one(104, turn + 1));
};

/** The full moon with its rabbit, 100 x 100. */
const MOON = svg('0 0 100 100', '<circle cx="50" cy="50" r="48" fill="#ffe9a8" stroke="#e8c25e" stroke-width="2"/><g fill="#f0cf7a"><circle cx="24" cy="34" r="8"/><circle cx="76" cy="66" r="9"/><circle cx="70" cy="24" r="5"/><circle cx="28" cy="74" r="5"/></g><g fill="#d9ae52"><path d="M38 40 C34 28 36 18 40 18 C44 20 45 30 45 38 Z M47 38 C48 28 53 20 57 22 C59 26 54 36 51 41 Z"/><ellipse cx="45" cy="45" rx="10" ry="9"/><path d="M40 50 C34 56 32 70 38 76 H60 C66 68 62 54 52 50 Z"/><path d="M58 62 L66 52 M62 76 H76 L73 64 H65 Z" stroke="#d9ae52" stroke-width="4" stroke-linecap="round"/></g>');

export function planRabbits(stage: SceneStage, random: Random = Math.random, variant: RabbitVariant = 'rabbits'): RabbitPlan {
  if (variant === 'rolling-moon') {
    return crossingPlan(stage, random, variant, { aspect: 1, widest: 0.42, fill: 0.95, ms: 2500, every: 1900 }, ({ enterAt, exitAt }) => [0.15, 0.5].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'rumble' })), 0.4);
  }
  return crossingPlan(stage, random, variant, { aspect: 90 / 210, widest: 0.72, ms: 2700, every: 1850 }, ({ enterAt, exitAt }) => [0.12, 0.3, 0.48, 0.66].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'hop' })), 0.42);
}

export function playRabbits(layer: HTMLElement, plan: RabbitPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const rolling = plan.variant === 'rolling-moon';
  const taken = playHits(layer, stage, cells, plan.hits, rolling ? 'knock' : 'follow');
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    if (rolling) {
      const box = passBox(layer, pass, 'rolling-moon', `<div class="season-fill moon-turn">${MOON}</div>`);
      // Once round for every width of three and a bit.
      animate(box.firstElementChild!, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${((Math.abs(pass.to - pass.from) / (pass.width * Math.PI)) * 360).toFixed(0)}deg)` }], pass.enterAt, span);
      continue;
    }
    const box = passBox(layer, pass, 'lantern-rabbits', rabbitsSvg(turn * 2));
    for (const [index, hop] of [...box.querySelectorAll('.rabbit-hop')].entries()) animate(hop, [{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-13px) rotate(-3deg)', easing: 'ease-in' }, { transform: 'none' }], pass.enterAt - index * 190, 480, 'linear', Math.ceil(span / 480) + 1);
    for (const lamp of box.querySelectorAll('.rabbit-lamp')) animate(lamp, [{ rotate: '-15deg' }, { rotate: '15deg' }, { rotate: '-15deg' }], pass.enterAt, 620, 'ease-in-out', Math.ceil(span / 620));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const WALK_MS = 8600;
export const TEA_MS = 8000;
const GREETING = 'Happy Mid-Autumn Festival!';

export interface WalkPlan {
  moon: { x: number; y: number; size: number };
  walkers: { behind: number; height: number; rabbit: boolean }[];
  from: number;
  to: number;
}

export function planWalk(view: Size, floor: number): WalkPlan {
  const room = roomUnder(floor);
  const size = clamp(Math.min(room * 0.6, view.width * 0.56), 56, 320);
  const height = clamp(Math.min(room * 0.27, view.width * 0.17), 26, 110);
  const gap = height * 2.3;
  const count = 5;
  return {
    moon: { x: view.width / 2, y: floor - room + size * 0.5, size },
    walkers: Array.from({ length: count }, (_, index) => ({ behind: index * gap, height: index % 2 ? height : height * 1.05, rabbit: index % 2 === 1 })),
    from: -gap * 0.7,
    to: view.width + gap * (count - 1) + gap * 0.7,
  };
}

export function playWalk(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-mid-autumn', WALK_MS, (scene, view, floor) => {
    const { moon, walkers, from, to } = planWalk(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const disc = fixedBox('season-prop autumn-moon', moon.x, moon.y, moon.size, moon.size);
    disc.innerHTML = MOON;
    scene.append(disc);
    animate(disc, [{ transform: `translateY(${(floor - moon.y).toFixed(0)}px)` }, { transform: 'none' }], 0, 2600, 'ease-out');
    const hill = document.createElement('div');
    hill.className = 'autumn-hill';
    hill.style.height = `${(walkers[0]!.height * 0.5).toFixed(1)}px`;
    scene.append(hill);
    const start = 900;
    const span = WALK_MS - 500 - start;
    for (const [index, { behind, height, rabbit }] of walkers.entries()) {
      const wide = height * 1.9;
      const body = rabbit ? `<svg x="0" y="14" width="80" height="70" overflow="visible">${svg('0 0 80 70', RABBIT)}</svg>` : `<svg x="0" y="26" width="98" height="59" overflow="visible">${catSideSvg(paint + index)}</svg>`;
      const hand = rabbit ? 60 : 84;
      const walker = stand(scene, 'lantern-walker', 0, floor, wide, height, svg('0 0 160 84', `${body}<path d="M${hand} 60 L${hand + 36} 12" stroke="#6b431c" stroke-width="2.8" stroke-linecap="round"/><g class="rabbit-lamp" style="transform-origin:${hand + 36}px 12px"><circle cx="${hand + 36}" cy="34" r="26" fill="#ffd98a" opacity="0.220"/><svg x="${hand + 20}" y="12" width="32" height="45" viewBox="0 0 40 56" overflow="visible">${roundLantern(index)}</svg></g>`));
      animate(walker, [{ transform: `translateX(${(from - behind).toFixed(1)}px)` }, { transform: `translateX(${(to - behind).toFixed(1)}px)` }], start, span);
      if (rabbit) animate(walker, [{ translate: '0 0' }, { translate: `0 ${(-height * 0.13).toFixed(1)}px` }, { translate: '0 0' }], start + index * 60, 520, 'ease-in-out', Math.ceil(span / 520));
      else trot(walker, start, span, 420);
      const lamp = walker.querySelector('.rabbit-lamp');
      if (lamp) animate(lamp, [{ rotate: '-10deg' }, { rotate: '10deg' }, { rotate: '-10deg' }], start, 900 + index * 70, 'ease-in-out', 9);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2300, WALK_MS - 300, 'is-mid-autumn-words');
    return [1500, 2400, 3300, 4200, 5100].map((at, index): SoundCue => ({ at, sound: index % 2 ? 'hop' : 'pluck' }));
  });
}

/** A mooncake from above and a little from the side, 60 x 48. */
export const MOONCAKE = svg('0 0 60 48', `<path d="M4 20 V32 C4 40 14 46 30 46 C46 46 56 40 56 32 V20 Z" fill="#b9702c" stroke="#5e3410" stroke-width="2.2"/><path d="M4 20 C2 14 8 12 10 9 C14 9 16 4 22 5 C26 2 34 2 38 5 C44 4 46 9 50 9 C52 12 58 14 56 20 C58 26 52 28 50 31 C46 31 44 35 38 34 C34 37 26 37 22 34 C16 35 14 31 10 31 C8 28 2 26 4 20 Z" fill="#e0a24a" stroke="#5e3410" stroke-width="2.2" stroke-linejoin="round"/><path d="M30 9 C34 13 40 13 44 13 C43 17 44 22 48 20 M30 31 C26 27 20 27 16 27 C17 23 16 18 12 20 M30 14 C24 14 21 17 21 20 C21 24 25 26 30 26 C36 26 39 23 39 20 C39 17 36 14 30 14 Z" fill="none" stroke="#a8611c" stroke-width="1.9" stroke-linecap="round"/><circle cx="30" cy="20" r="2.6" fill="#a8611c"/>`);
const TEAPOT = svg('0 0 80 60', '<path d="M62 24 C78 20 80 42 60 46" fill="none" stroke="#1f4a5e" stroke-width="5"/><path d="M18 34 C8 32 6 22 2 18 L8 14 C14 20 16 24 24 26 Z" fill="#4fa3b8" stroke="#1f4a5e" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 36 C16 20 28 14 42 14 C56 14 66 22 66 36 C66 50 56 57 42 57 C28 57 16 50 16 36 Z" fill="#6bbccc" stroke="#1f4a5e" stroke-width="2.4"/><path d="M28 15 C32 9 52 9 56 15 Z" fill="#4fa3b8" stroke="#1f4a5e" stroke-width="2.2"/><circle cx="42" cy="7" r="3.4" fill="#ffd75e" stroke="#1f4a5e" stroke-width="1.8"/><path d="M30 38 C36 30 48 30 54 38 C48 46 36 46 30 38 Z" fill="none" stroke="#fff6e6" stroke-width="2.2"/>');
const CUP = svg('0 0 40 30', '<path d="M4 6 H36 C36 20 30 28 20 28 C10 28 4 20 4 6 Z" fill="#6bbccc" stroke="#1f4a5e" stroke-width="2.2"/><ellipse cx="20" cy="6" rx="16" ry="4" fill="#d9a24a" stroke="#1f4a5e" stroke-width="2"/>');

export interface TeaPlan {
  table: { width: number; height: number };
  things: { x: number; y: number; width: number; height: number; kind: 'cake' | 'pot' | 'cup'; at: number }[];
  cats: { x: number; height: number }[];
  moon: { x: number; y: number; size: number };
}

export function planTea(view: Size, floor: number): TeaPlan {
  const room = roomUnder(floor);
  const height = clamp(room * 0.2, 18, 90);
  const width = Math.min(view.width * 0.7, room * 1.9);
  const cake = Math.min(width * 0.17, room * 0.24);
  const top = floor - height;
  const middle = view.width / 2;
  const at = (index: number) => 1200 + index * 300;
  const cakes = [[-0.5, 0], [0.5, 0], [1.5, 0], [0, 1], [1, 1], [0.5, 2]].map(([column, row], index) => ({ x: middle + column! * cake * 1.02, y: top + 2 - row! * cake * 0.5, width: cake, height: cake * 0.8, kind: 'cake' as const, at: at(index + 1) }));
  const cat = clamp(Math.min(room * 0.52, view.width * 0.2), 30, 160);
  const size = clamp(Math.min(room * 0.42, view.width * 0.4), 40, 220);
  return {
    table: { width, height },
    things: [{ x: middle - width * 0.34, y: top + 2, width: cake * 1.7, height: cake * 1.28, kind: 'pot', at: at(0) }, ...cakes, { x: middle + width * 0.4, y: top + 2, width: cake * 0.7, height: cake * 0.52, kind: 'cup', at: at(7) }],
    cats: [-1, 1].map((side) => ({ x: middle + side * Math.min(width / 2 + cat * 0.36, view.width / 2 - cat * SITTING * 0.5), height: cat })),
    moon: { x: middle + (view.width > room ? view.width * 0.2 : 0), y: floor - room + size * 0.5, size },
  };
}

export function playTea(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-mid-autumn', TEA_MS, (scene, view, floor) => {
    const { table, things, cats, moon } = planTea(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const disc = fixedBox('season-prop autumn-moon', moon.x, moon.y, moon.size, moon.size);
    disc.innerHTML = MOON;
    scene.append(disc);
    animate(disc, [{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }], 0, 1900, 'ease-out');
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'tea-cat', x, floor, height * SITTING, height, catSitSvg(paint + index * 2, 'happy'));
      riseUp(cat, 400 + index * 220);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index ? -5 : 5}deg` }, { rotate: '0deg' }], 4300 + index * 200, 1200, 'ease-in-out', 2);
    }
    riseUp(stand(scene, 'tea-table', view.width / 2, floor, table.width, table.height, ''), 200, 600);
    const sounds: SoundCue[] = [];
    for (const { x, y, width, height, kind, at } of things) {
      const thing = stand(scene, `tea-${kind}`, x, y, width, height, { cake: MOONCAKE, pot: TEAPOT, cup: CUP }[kind]);
      animate(thing, [{ opacity: 0, transform: 'translateY(-70%)' }, { opacity: 1, offset: 0.35 }, { transform: 'scale(1.060, 0.920)', offset: 0.8 }, { opacity: 1, transform: 'none' }], at, 460, 'ease-in');
      sounds.push({ at: at + 340, sound: kind === 'cake' ? 'tok' : 'thud' });
    }
    showWords(scene, WORDS_Y, GREETING, '', 2600, TEA_MS - 300, 'is-mid-autumn-words');
    return sounds.sort((a, b) => a.at - b.at);
  });
}

/** The lantern jelly is painted red; amber, pink and green come from it, as the round lanterns had them. Each with the color of its light. */
const LANTERN_JELLIES = [
  ['', '255 190 150'],
  ['filter:hue-rotate(28deg) saturate(1.1) brightness(1.1)', '255 220 130'],
  ['filter:hue-rotate(-32deg) brightness(1.12)', '255 170 200'],
  ['filter:hue-rotate(95deg) brightness(1.05)', '190 255 170'],
] as const;

export function playMoonSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-mid-autumn-words',
    // The moon of the sea is a great pale moon jelly, seen from above; the lanterns are small round jellies with a light of
    // their own; and where the mooncakes fell, sand dollars sink slowly: round, patterned, with a fluted edge.
    more: ({ scene, view, floor, room }) => {
      // The sand dollars first, so that they sink behind the lights.
      seaDrift(scene, view, floor, room, random, [{ name: 'sand-dollar' }], { count: 9, size: [0.055, 0.08], band: [0.2, 0.66], sink: [0.05, 0.16], turn: 24 });
      hangLanterns(scene, view, floor, room, [
        ...[0.08, 0.25, 0.75, 0.92].map((at, index): Lantern => ({ name: 'jelly-lantern', at, up: 0.56 - (index % 2) * 0.07, height: 0.27, light: LANTERN_JELLIES[index]![1], style: LANTERN_JELLIES[index]![0] })),
        { name: 'jelly-moon', at: 0.5, up: 0.54, height: 0.37, light: '255 246 214', round: true },
      ]);
    },
    sounds: [1700, 2200, 2700, 3200].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
