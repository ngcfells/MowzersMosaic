/**
 * Father’s Day: for everyone who fathers.
 *
 * - New puzzle: paper planes fly over the board and the tiles sail after them; or a big cat gives a kitten a ride on its back.
 * - Win: fishing from a dock, where the kitten pulls up an old boot and the fish jump for joy; or a fire at the camp, with
 *   marshmallows on sticks. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catHold, catSideSvg, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, lightFlame, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, paintedHat, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg, trot, type Random,
  type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type PlaneVariant = ShuffleVariant<'paper-planes'>;
export type PlanePlan = ScenePlan<PlaneVariant>;

const GREETING = 'Happy Father’s Day!';
const LINE = '#1f2f3d';

/** A folded paper plane to our right, 100 x 56, with the lines it leaves. */
const plane = (color: string, shade: string): string =>
  `<g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><path d="M98 22 L20 2 L38 26 Z" fill="${color}"/><path d="M98 22 L38 26 L34 52 Z" fill="${shade}"/><path d="M98 22 L38 26 L46 37 Z" fill="${color}"/></g><path d="M2 14 H14 M0 28 H20 M8 42 H22" stroke="${LINE}" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 5" opacity="0.5"/>`;
/** Three of them, one ahead: 230 x 130. */
export const PLANES_ASPECT = 130 / 230;
const PLANES = svg('0 0 230 130', ([[96, 32, 130, '#ffffff', '#cfdbe6'], [16, 4, 82, '#ffe08a', '#dcae3a'], [22, 82, 78, '#a6dcf5', '#5fa8cc']] as const).map(([x, y, wide, color, shade]) => `<svg class="fathers-plane" x="${x}" y="${y}" width="${wide}" height="${(wide * 0.56).toFixed(1)}" viewBox="0 0 100 56">${plane(color, shade)}</svg>`).join(''));

/** A big cat with a kitten on its back, to our right: 140 x 112. */
export const RIDE_ASPECT = 112 / 140;
function rideSvg(paint: number): string {
  const coat = catCoat(paint + 1);
  // One paw holds on, the other is in the air.
  const arms = catArm(coat, sitShoulder(-1), [3.4, 15], { elbow: [6, 29] }) + catArm(coat, sitShoulder(1), [41, 47], { elbow: [41, 40] });
  return svg('0 0 140 112', `<svg class="ride-kitten" x="32" y="7" width="44" height="56.3" viewBox="0 0 50 64">${dressedCat(paint + 1, arms, 'happy', 'up', BEARING)}</svg><svg x="0" y="28" width="140" height="84" viewBox="0 0 100 60">${catSideSvg(paint)}</svg>`);
}

export function planPlanes(stage: SceneStage, random: Random = Math.random, variant: PlaneVariant = 'paper-planes'): PlanePlan {
  if (variant === 'piggyback') {
    return crossingPlan(stage, random, variant, { aspect: RIDE_ASPECT, widest: 0.5, ms: 2800, every: 1750 }, ({ enterAt, exitAt }) => [0.2, 0.4, 0.6, 0.8].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'hop' })), 0.5);
  }
  return crossingPlan(stage, random, variant, { aspect: PLANES_ASPECT, widest: 0.6, ms: 2400, every: 1800 }, ({ enterAt, exitAt }) => [0.2, 0.55].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'swish' })), 0.45);
}

export function playPlanes(layer: HTMLElement, plan: PlanePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'follow');
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    if (plan.variant === 'piggyback') {
      const box = passBox(layer, pass, 'fathers-ride', rideSvg(plan.paint + turn * 2), 3, 0.05);
      trot(box, pass.enterAt, span, 400);
      animate(box.querySelector('.ride-kitten')!, [{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], pass.enterAt, 400, 'ease-in-out', Math.ceil(span / 400));
      continue;
    }
    const box = passBox(layer, pass, 'fathers-planes', PLANES);
    for (const [index, each] of [...box.querySelectorAll('.fathers-plane')].entries()) animate(each, [{ translate: '0 0' }, { translate: `0 ${index % 2 ? 12 : -12}px` }, { translate: '0 0' }], pass.enterAt, 1100 + index * 170, 'ease-in-out', Math.ceil(span / 1100));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const DOCK_MS = 9600;
/** The kitten's float goes under, and the boot is up. */
export const BITE_AT = 2500;
export const BOOT_AT = 3500;
export const CAMP_MS = 9000;

export interface DockPlan {
  /** Where the water begins, and where the boards of the dock are. */
  shore: number;
  deck: number;
  /** The end of the dock. */
  end: number;
  father: { x: number; height: number };
  kitten: { x: number; height: number };
  /** Where fish jump. */
  jumps: { x: number; size: number; at: number }[];
}

/** How far the rods reach out over their cats, for a height of one: up, and to our right of the middle. */
export const ROD = { up: 16 / 64, father: 97 / 64, kitten: 57 / 64 } as const;

export function planDock(view: Size, floor: number): DockPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.52, view.width * 0.3), 34, 230);
  const small = height * 0.6;
  const deck = floor - room * 0.2;
  const wide = height * SITTING + small * SITTING;
  const left = clamp(view.width * 0.36 - wide / 2, 4, 400);
  const kitten = { x: left + height * SITTING + (small * SITTING) / 2, height: small };
  const end = kitten.x + small * 0.5;
  const father = { x: left + (height * SITTING) / 2, height };
  const size = clamp(height * 0.36, 16, 70);
  return {
    shore: floor - room * 0.42,
    deck,
    end,
    father,
    kitten,
    jumps: [0, 1, 2].map((index) => ({ x: lerp(father.x + height * ROD.father + size * 0.8, view.width - size / 2, index / 2), size, at: BOOT_AT + 1300 + index * 480 })),
  };
}

/** A cat with a rod; its line hangs to the water, 8 under its feet. The end of the line is the group `rod-end`. */
function angler(paint: number, tip: number, catches: string): string {
  const coat = catCoat(paint);
  const rod = `<g class="fishing-rod"><path d="M36 48 L${tip} -14" stroke="#5a3a1e" stroke-width="2.4" stroke-linecap="round"/><path d="M36 48 L44 35" stroke="#2a1a10" stroke-width="4" stroke-linecap="round"/></g><g class="rod-end"><path d="M${tip} -14 V70" stroke="#f2f6fa" stroke-width="0.9"/>${catches}<circle cx="${tip}" cy="70" r="3" fill="#e2453c" stroke="${LINE}" stroke-width="1"/></g>`;
  return dressedCat(paint, catArm(coat, sitShoulder(-1), [20, 49], { elbow: [12, 45] }) + catHold(coat, rod, [[1, [42.4, 38]]]), 'happy', 'up', BEARING);
}
const BOOT = (x: number): string => `<path class="old-boot" d="M${x - 5} 74 h11 v13 h9 q5 1 4 8 h-24 Z" fill="#6b4a2c" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`;
const FISH = svg('0 0 60 36', `<g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><path d="M14 18 L2 6 C6 14 6 22 2 30 Z" fill="#e88a3c"/><path d="M12 18 C20 4 44 2 57 18 C44 34 20 32 12 18 Z" fill="#f5a352"/><path d="M28 7 C32 0 40 1 42 6" fill="#e88a3c"/></g><circle cx="47" cy="15" r="2.3" fill="${LINE}"/><path d="M36 10 q-4 8 0 16" fill="none" stroke="${LINE}" stroke-width="1.4" opacity="0.6"/>`);

/** A bucket hat for one who fishes. */
const FISHING_HAT = `<g stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"><path d="M14 8 C14 -7 36 -7 36 8 Z" fill="#b9a878"/><path d="M8 11.6 C13 4.6 37 4.6 42 11.6 C34 13.4 16 13.4 8 11.6 Z" fill="#cbbb8c"/></g><path d="M14.4 5 C21 2.6 29 2.6 35.6 5" fill="none" stroke="#6b5a34" stroke-width="2"/><path d="M31 3 l6 -5 l1 4 Z" fill="#e2453c" stroke="${LINE}" stroke-width="0.8"/>`;

export function playDock(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fathers-lake', DOCK_MS, (scene, view, floor) => {
    const plan = planDock(view, floor);
    const { deck, end, father, kitten } = plan;
    const water = document.createElement('div');
    water.className = 'fathers-water';
    water.style.top = `${plan.shore.toFixed(1)}px`;
    scene.append(water);
    const dock = document.createElement('div');
    dock.className = 'fathers-dock';
    dock.style.cssText = `top:${deck.toFixed(1)}px;width:${end.toFixed(1)}px;height:${(floor - deck).toFixed(1)}px`;
    dock.innerHTML = '<i></i><b></b><b></b>';
    scene.append(dock);
    const paint = Math.floor(random() * CAT_FACES.length);
    const wide = (height: number) => height * SITTING;
    const small = stand(scene, 'fathers-kitten', kitten.x, deck, wide(kitten.height), kitten.height, `<div class="season-fill">${angler(paint + 1, 82, BOOT(82))}</div>`);
    const big = stand(scene, 'fathers-cat', father.x, deck, wide(father.height), father.height, `<div class="season-fill">${angler(paint, 122, '').replace(/<\/svg>$/, `${FISHING_HAT}</svg>`)}</div>`);
    // The floats bob; the kitten's goes under, and a boot comes up.
    animate(big.querySelector('.rod-end')!, [{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'none' }], 0, 1500, 'ease-in-out', 7);
    const line = small.querySelector('.rod-end')!;
    animate(line, [{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'none' }], 0, 1250, 'ease-in-out', 2);
    animate(line, [{ transform: 'none' }, { transform: 'translateY(9px)', offset: 0.18 }, { transform: 'translateY(4px)', offset: 0.32 }, { transform: 'translateY(10px)', offset: 0.5 }, { transform: 'translateY(-32px)', offset: 0.86 }, { transform: 'translateY(-28px)' }], BITE_AT, BOOT_AT - BITE_AT, 'ease-in-out');
    animate(small.querySelector('.old-boot')!, [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1, offset: 0.62 }, { opacity: 1 }], BITE_AT, BOOT_AT - BITE_AT);
    for (const [index, cat] of [small, big].entries()) animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `translateY(-4%) rotate(${index ? -2 : 2}deg)` }, { transform: 'none' }], BOOT_AT + 200, 460, 'ease-in-out', 6);
    for (const [index, { x, size, at }] of plan.jumps.entries()) {
      const fish = fixedBox('season-prop fathers-fish', x, deck, size, size * 0.6);
      fish.innerHTML = FISH;
      scene.append(fish);
      const high = roomUnder(floor) * (0.42 + index * 0.05);
      const way = view.width > 700 ? size * 1.1 : size * 0.4;
      animate(fish, [0, 0.25, 0.5, 0.75, 1].map((share) => ({ transform: `translate(${(way * (share * 2 - 1)).toFixed(1)}px, ${(size - high * 4 * share * (1 - share)).toFixed(1)}px) rotate(${lerp(-62, 62, share).toFixed(0)}deg)`, opacity: share === 0 || share === 1 ? 0 : 1 })), at, 1250);
    }
    showWords(scene, WORDS_Y, GREETING, '', BOOT_AT + 700, DOCK_MS - 300, 'is-fathers');
    return [{ at: BITE_AT, sound: 'bubble' }, { at: BITE_AT + 600, sound: 'splash' }, { at: BOOT_AT + 150, sound: 'twang' }, ...plan.jumps.map(({ at }): SoundCue => ({ at, sound: 'bubble' }))];
  });
}

export interface CampPlan {
  fire: { x: number; width: number };
  cats: { x: number; height: number; way: 1 | -1; at: number }[];
  tent: { x: number; height: number };
}

/** The stick of a cat at the fire reaches this far from its middle, for a height of one. */
export const STICK = 45 / 64;

export function planCamp(view: Size, floor: number): CampPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.52, view.width * 0.25), 32, 210);
  const width = height * 0.72;
  const cats: CampPlan['cats'] = [];
  for (const way of [-1, 1] as const) {
    let x = view.width / 2 + way * width * 0.6;
    // A big one next to the fire, and then a kitten, and so on.
    for (let index = 0; index < 4; index += 1) {
      const tall = height * (index % 2 ? 0.62 : 1);
      if (Math.abs(x - view.width / 2) + tall * SITTING * 1.04 > view.width / 2) break;
      cats.push({ x: x + (way * tall * SITTING * 1.04) / 2, height: tall, way, at: 300 + index * 220 });
      x += way * tall * SITTING * 1.04;
    }
  }
  return { fire: { x: view.width / 2, width }, cats, tent: { x: view.width * 0.82, height: Math.min(room * 0.74, view.width * 0.42) } };
}

const TENT = svg('0 0 140 100', `<g stroke="#152033" stroke-width="2.4" stroke-linejoin="round"><path d="M70 6 L4 98 H136 Z" fill="#d9793c"/><path d="M70 6 L44 98 H96 Z" fill="#5a2f1c"/><path d="M70 6 L44 98 H30 Z M70 6 L96 98 H110 Z" fill="#f0a05c"/></g>`);
const LOGS = svg('0 0 100 34', '<g stroke="#2a160a" stroke-width="2.4" stroke-linejoin="round"><path d="M8 22 L82 6 L86 16 L12 32 Z" fill="#7a4a26"/><path d="M92 22 L18 6 L14 16 L88 32 Z" fill="#96602f"/><circle cx="10" cy="27" r="5.4" fill="#d9a868"/><circle cx="90" cy="27" r="5.4" fill="#d9a868"/></g>');
/** A cat with a marshmallow on a stick: held to the fire on our right, or up before its own face, for one who sits behind another. */
function toaster(paint: number, near: boolean): string {
  const coat = catCoat(paint);
  const [x, y] = near ? [64, 25] : [42, 16];
  const stick = `<path d="${near ? 'M38 41 L68 29' : 'M42 45 L46 22'}" stroke="#7a5230" stroke-width="2" stroke-linecap="round"/><path class="marshmallow" d="M${x} ${y} h7 q2 0 2 2 v5 q0 2 -2 2 h-7 q-2 0 -2 -2 v-5 q0 -2 2 -2 Z" fill="#fffaf0" stroke="#6b4a2c" stroke-width="1.2"/>`;
  return dressedCat(paint, catArm(coat, sitShoulder(-1), [21, 49], { elbow: [12, 45] }) + catHold(coat, stick, [[1, [43.4, 38.6]]]), 'happy', 'up', BEARING);
}

export function playCamp(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fathers-camp', CAMP_MS, (scene, view, floor) => {
    const { fire, cats, tent } = planCamp(view, floor);
    const room = roomUnder(floor);
    for (let index = 0; index < 34; index += 1) {
      const size = 2 + (index % 3);
      const star = fixedBox('fathers-star', view.width * ((index * 0.618) % 1), WORDS_Y + room * (0.06 + ((index * 0.37) % 1) * 0.55), size, size);
      scene.append(star);
      animate(star, [{ opacity: 0.25 }, { opacity: 1 }, { opacity: 0.25 }], -index * 170, 1900 + (index % 5) * 300, 'ease-in-out', 7);
    }
    const ground = document.createElement('div');
    ground.className = 'fathers-ground';
    ground.style.top = `${(floor - room * 0.2).toFixed(1)}px`;
    scene.append(ground);
    stand(scene, 'fathers-tent', tent.x, floor - room * 0.14, tent.height * 1.4, tent.height, TENT);
    const glow = fixedBox('season-glow', fire.x, floor - fire.width * 0.4, fire.width * 4.6, fire.width * 3.6);
    scene.append(glow);
    animate(glow, [{ opacity: 0.6 }, { opacity: 1 }, { opacity: 0.7 }, { opacity: 0.95 }, { opacity: 0.6 }], 0, 1300, 'ease-in-out', 8);
    for (const [index, [dx, tall]] of ([[-0.2, 0.7], [0.2, 0.76], [0, 1.06]] as const).entries()) {
      const height = fire.width * tall;
      const flame = fixedBox('season-flame', fire.x + dx * fire.width, floor - fire.width * 0.12 - height / 2, height * 0.59, height);
      scene.append(flame);
      lightFlame(flame, 150 + index * 120, CAMP_MS, index);
    }
    stand(scene, 'fathers-logs', fire.x, floor, fire.width, fire.width * 0.34, LOGS);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, way, at }] of cats.entries()) {
      const cat = stand(scene, 'fathers-cat', x, floor, height * SITTING, height, `<div class="season-fill">${toaster(paint + index, Math.abs(x - fire.x) < fire.width * 1.5)}</div>`);
      // The sticks point to the fire from both sides.
      if (way === 1) cat.style.scale = '-1 1';
      riseUp(cat, at, 600);
      animate(cat.querySelector('.marshmallow')!, [{ fill: '#fffaf0' }, { fill: '#e0a860' }], 1500 + index * 260, 3600);
      animate(cat.firstElementChild!, [{ transform: 'rotate(-1.4deg)' }, { transform: 'rotate(1.4deg)' }, { transform: 'rotate(-1.4deg)' }], 1200, 1700 + index * 90, 'ease-in-out', 5);
    }
    const trail = fixedBox('fathers-shooting-star', view.width * 0.25, WORDS_Y + room * 0.16, 70, 3);
    scene.append(trail);
    animate(trail, [{ opacity: 0, transform: 'rotate(18deg) translateX(0)' }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: `rotate(18deg) translateX(${(view.width * 0.42).toFixed(0)}px)` }], 4300, 1100, 'ease-in');
    showWords(scene, WORDS_Y, GREETING, '', 2600, CAMP_MS - 300, 'is-fathers');
    return [200, 1500, 2900, 4300, 5700, 7100].map((at): SoundCue => ({ at, sound: 'crackle' }));
  });
}

/* ---------- Under the sea ---------- */

export function playFathersSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-fathers',
    hat: `<div style="position:absolute;inset:0;filter:hue-rotate(120deg) saturate(0.8)">${paintedHat('hat-cap')}</div>`,
    // Green weed like the shore of a lake, and lantern jellies as at a camp.
    props: [seaGrowth('weed-dulse', 0.1, 0.36, 0, 'filter:hue-rotate(110deg)'), seaGrowth('sea-lily', 0.24, 0.5, 1, 'filter:hue-rotate(20deg)'), seaGrowth('sea-lily', 0.78, 0.54, 2, 'filter:hue-rotate(20deg)'), seaGrowth('weed-dulse', 0.92, 0.38, 3, 'filter:hue-rotate(110deg)')],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, ([[0.2, 0.64], [0.5, 0.7], [0.8, 0.64]] as const).map(([at, up]) => ({ name: 'jelly-lantern' as const, at, up, height: 0.2, light: '255 206 110' })));
    },
    sounds: [{ at: 1900, sound: 'twang' }, { at: 2700, sound: 'bubble' }],
  }, random);
}
