/**
 * First Responders Day, October 28: thanks to firefighters, police officers, ambulance crews and those who answer the calls,
 * paid and volunteer.
 *
 * - New puzzle: a fire engine drives over the board, a dog or a cat at the wheel and a cat behind; or an ambulance and a police car do.
 * - Win: a firefighter brings a kitten down from a tree; or all of them come out in front of the station and are thanked.
 *   Under the sea red and blue jellies light up in turn.
 *
 * The lamps come and go slowly, about once a second, for eyes that cannot bear flashes. No red cross anywhere: it is the sign
 * of the Red Cross and protected; the ambulance has a heart with a heartbeat.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, dogCoat, dogFace, sitShoulder } from '../../ui/pets';
import { animate, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, paintedHat, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg, type Random,
  type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { CAP_OVER, FIRE_HELMET, HEADSET, MEDIC, POLICE, TURNOUT, VEST, coatOf, crewCap, pawOnHeart, peakedCap, wave } from './caps';

export type RescueVariant = ShuffleVariant<'to-the-rescue'>;
export type RescuePlan = ScenePlan<RescueVariant>;

const THANKS = 'Thank you, first responders!';
const INK = '#1b1f2a';
/** One lamp takes this long to come and go. */
export const LAMP_MS = 1100;

const wheel = (x: number, y: number, r: number): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#23262e" stroke="#0e1016" stroke-width="2"/><g class="rescue-wheel" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${(r * 0.5).toFixed(1)}" fill="#cfd6df" stroke="#0e1016" stroke-width="1.6"/><path d="M${x - r * 0.3} ${y} H${x + r * 0.3} M${x} ${y - r * 0.3} V${y + r * 0.3}" stroke="#0e1016" stroke-width="1.8" stroke-linecap="round"/></g>`;
const lamps = (x: number, y: number): string =>
  `<g stroke="${INK}" stroke-width="1.6"><path d="M${x} ${y} v-6 q0 -4 4 -4 h7 v10 Z" fill="#7d1a1e"/><path d="M${x + 22} ${y} v-6 q0 -4 -4 -4 h-7 v10 Z" fill="#1c3a86"/></g><path class="rescue-lamp" d="M${x + 1} ${y - 1} v-5 q0 -3 3 -3 h6 v8 Z" fill="#ff6a5c"/><path class="rescue-lamp" d="M${x + 21} ${y - 1} v-5 q0 -3 -3 -3 h-6 v8 Z" fill="#7ab4ff"/>`;
/** A cat behind a window: its head and what is on it. */
const driver = (x: number, y: number, size: number, paint: number, hat: string): string =>
  `<svg x="${x}" y="${y}" width="${size}" height="${((size * 46) / 50).toFixed(1)}" viewBox="0 -12 50 46" style="overflow:hidden">${dressedCat(paint, hat, 'happy')}</svg>`;

/** A dog in the same place, in a turnout coat. */
const dogDriver = (paint: number, hat: string): string => {
  const { fill, line } = TURNOUT;
  return `<svg viewBox="0 0 50 64" aria-hidden="true" focusable="false"><path d="M10 64 C8 44 14 32 25 32 C36 32 42 44 40 64 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>${dogFace(25, 20, 13, dogCoat(paint))}${hat}</svg>`;
};
/** The engine's front window, where the driver sits. */
const FRONT = 'M197 34 H213 C219 40 223 52 224 62 H197 Z';
/** Who drives: a dog and a cat take turns. Behind the wheel, and never outside of the window. */
const atTheWheel = (paint: number, turn: number): string =>
  `<clipPath id="engine-front"><path d="${FRONT}"/></clipPath><g class="engine-driver" clip-path="url(#engine-front)"><svg x="193" y="32.6" width="32" height="29.4" viewBox="0 -12 50 46" style="overflow:hidden">${turn % 2 ? dressedCat(paint, FIRE_HELMET, 'happy') : dogDriver(paint, FIRE_HELMET)}</svg><path d="M212 63 L219 54" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g><path d="${FRONT}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;

/** All of them drive to our right. The engine is 240 x 116, the ambulance 200 x 116, the police car 200 x 92. */
const ENGINE_ASPECT = 116 / 240;
const VAN_ASPECT = 116 / 200;
function engineSvg(paint: number, turn: number): string {
  const rungs = Array.from({ length: 12 }, (_, index) => `M${20 + index * 13} 20V30`).join('');
  return svg(
    '0 0 240 116',
    `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><path d="M10 20 H172 M10 30 H172" fill="none" stroke="#8b939d" stroke-width="4"/><path d="${rungs}" stroke="#8b939d" stroke-width="3"/><path d="M8 38 H158 V96 H8 Z" fill="#cf2a2a"/><path d="M158 26 H214 C224 26 230 40 232 60 V96 H158 Z" fill="#cf2a2a"/><path d="M8 72 H232 V80 H8 Z" fill="#fff8ea"/><path d="M163 34 H191 V62 H163 Z M197 34 H213 C219 40 223 52 224 62 H197 Z" fill="#cfe8f5"/><path d="M18 45 H48 V66 H18 Z M54 45 H84 V66 H54 Z" fill="#e6ebf0"/><path d="M22 51 H44 M22 56 H44 M22 61 H44 M58 51 H80 M58 56 H80 M58 61 H80" stroke="#8b939d" stroke-width="1.8"/><circle cx="106" cy="55" r="10" fill="#e8c25a"/><circle cx="106" cy="55" r="4" fill="#cf2a2a"/><circle cx="137" cy="55" r="10" fill="#e8c25a"/><path d="M137 48 V62 M130 55 H144" stroke-width="1.8"/><path d="M4 90 H236 V99 H4 Z" fill="#8b939d"/><circle cx="228" cy="84" r="4.5" fill="#fff3c0"/></g>` +
      `${driver(161, 32, 32, paint, FIRE_HELMET)}<path d="M163 34 H191 V62 H163 Z" fill="none" stroke="${INK}" stroke-width="2.2"/>${atTheWheel(paint + 3, turn)}${lamps(184, 26)}${wheel(48, 98, 17)}${wheel(190, 98, 17)}`,
  );
}
const HEARTBEAT = `<path d="M62 74 C40 60 40 44 51 42 C58 41 62 47 62 51 C62 47 66 41 73 42 C84 44 84 60 62 74 Z" fill="#d8394a" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M46 57 H56 L59 51 L64 63 L67 57 H78" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
function ambulanceSvg(paint: number): string {
  return svg(
    '0 0 200 116',
    `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><path d="M8 26 H128 V96 H8 Z" fill="#ffffff"/><path d="M128 42 H164 L184 66 C192 68 194 74 194 82 V96 H128 Z" fill="#ffffff"/><path d="M8 80 H194 V88 H8 Z" fill="#e2632f"/><path d="M134 48 H161 L176 66 H134 Z" fill="#cfe8f5"/><path d="M100 36 V80" fill="none" stroke-width="1.6"/><path d="M4 92 H197 V99 H4 Z" fill="#8b939d"/><circle cx="189" cy="77" r="4" fill="#fff3c0"/></g>` +
      `${HEARTBEAT}${driver(134, 42, 27, paint, crewCap('#2f6f8f'))}<path d="M134 48 H161 L176 66 H134 Z" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${lamps(98, 26)}${wheel(44, 99, 16)}${wheel(158, 99, 16)}`,
  );
}
function policeSvg(paint: number): string {
  return svg(
    '0 0 200 116',
    `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><path d="M52 66 L70 42 H124 L148 66 Z" fill="#f4f6f9"/><path d="M8 72 C8 66 14 65 24 65 H166 C184 66 194 72 194 84 V98 H8 Z" fill="#26355c"/><path d="M60 65 H140 V96 H60 Z" fill="#ffffff"/><path d="M64 63 L76 47 H97 V63 Z M103 47 H121 L138 63 H103 Z" fill="#cfe8f5"/><path d="M4 95 H197 V101 H4 Z" fill="#8b939d"/><circle cx="188" cy="80" r="4" fill="#fff3c0"/></g>` +
      `<path d="M100 69 L103 76 L110.5 76.7 L105 81.7 L106.6 89 L100 85.2 L93.4 89 L95 81.7 L89.5 76.7 L97 76 Z" fill="#f0c64c" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>${driver(103, 38, 27, paint, peakedCap('#26355c', '#1a2440'))}${lamps(86, 42)}${wheel(42, 101, 14)}${wheel(158, 101, 14)}`,
  );
}

export function planRescue(stage: SceneStage, random: Random = Math.random, variant: RescueVariant = 'fire-engine'): RescuePlan {
  const engine = variant === 'fire-engine';
  return crossingPlan(stage, random, variant, { aspect: engine ? ENGINE_ASPECT : VAN_ASPECT, widest: engine ? 0.74 : 0.62, ms: 2500, every: 1800 }, ({ enterAt, exitAt }) => [{ at: lerp(enterAt, exitAt, 0.15), sound: 'rumble' } as SoundCue, { at: lerp(enterAt, exitAt, 0.42), sound: engine ? 'horn' : 'honk' } as SoundCue], 0.48);
}

export function playRescue(layer: HTMLElement, plan: RescuePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'knock');
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const paint = plan.paint + turn;
    const drawing = plan.variant === 'fire-engine' ? engineSvg(paint, turn) : turn === 1 ? policeSvg(paint) : ambulanceSvg(paint);
    const box = passBox(layer, pass, 'rescue-car', `<div class="season-fill">${drawing}</div>`);
    animate(box.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-1.6%)' }, { transform: 'none' }], pass.enterAt, 260, 'ease-in-out', Math.ceil(span / 260));
    for (const each of box.querySelectorAll('.rescue-wheel')) animate(each, [{ rotate: '0deg' }, { rotate: '360deg' }], pass.enterAt, 560, 'linear', Math.ceil(span / 560));
    light(box, pass.enterAt, span);
  }
  return taken;
}

/** The lamps of a car or a house come and go softly, red and blue in turn. */
function light(box: Element, from: number, ms: number): void {
  for (const [index, lamp] of [...box.querySelectorAll('.rescue-lamp')].entries()) {
    const [first, second] = index % 2 ? [0, 1] : [1, 0];
    animate(lamp, [{ opacity: first }, { opacity: second }, { opacity: first }], from, LAMP_MS, 'ease-in-out', Math.ceil(ms / LAMP_MS));
  }
}

/* ---------- The wins ---------- */

export const TREE_MS = 10200;
export const STATION_MS = 9000;
/** The firefighter is up by the kitten now, and starts down with it then. */
export const UP_AT = 3400;
export const DOWN_AT = 4500;
const DOWN_MS = 2100;

export interface TreePlan {
  tree: { x: number; height: number };
  ladder: { x: number; height: number; width: number };
  climber: { height: number; up: number };
  /** Where the kitten sits: its foot. */
  kitten: { x: number; foot: number; height: number };
  crowd: { x: number; height: number }[];
}

export function planTree(view: Size, floor: number): TreePlan {
  const room = roomUnder(floor);
  const tall = clamp(Math.min(room, view.width * 1.02), 60, 440);
  const cat = clamp(Math.min(tall * 0.36, view.width * 0.2), 26, 150);
  const small = cat * 0.55;
  // The tree is on our right, its branch reaches to our left, and the ladder leans on the branch.
  const right = Math.min(view.width - tall * 0.3, view.width / 2 + tall * 0.55);
  const branch = tall * 0.5;
  const x = right - tall * 0.3;
  const step = cat * SITTING * 1.04;
  const free = x - cat * 0.75;
  const count = clamp(Math.floor(free / step), 1, 4);
  return {
    tree: { x: right, height: tall },
    ladder: { x, height: branch * 1.06, width: tall * 0.13 },
    climber: { height: cat, up: Math.max(0, branch - cat * 0.72) },
    kitten: { x: right - tall * 0.13, foot: floor - branch, height: small },
    crowd: Array.from({ length: count }, (_, index) => ({ x: free - step * (index + 0.5), height: cat })),
  };
}

/** A leafy tree with a branch to our left at half its height, 160 x 200; the trunk is in the middle. */
const TREE = (() => {
  const puffs: readonly (readonly [number, number, number])[] = [[44, 44, 28], [80, 30, 30], [118, 42, 30], [136, 66, 22], [98, 66, 24], [66, 60, 18]];
  const crown = (dy: number, scale: number, fill: string, dx = 0) => puffs.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${(r * scale).toFixed(1)}" fill="${fill}"/>`).join('');
  return svg(
    '0 0 160 200',
    '<path d="M72 112 C56 108 36 104 22 104 C18 100 20 97 24 98 C42 96 60 96 76 98 Z M64 202 C71 176 71 140 68 80 H92 C89 140 89 176 98 202 Z" fill="#7a4e2c" stroke="#3e2614" stroke-width="2.4" stroke-linejoin="round"/>' +
      `<g class="home-crown">${crown(1.6, 1.07, '#7d4a10')}${crown(0, 1, '#d99a2a')}${crown(-5, 0.64, '#f3c65a', -4)}</g><path d="M26 98 q-8 -10 -12 -2 q4 6 12 2 M38 97 q0 -10 8 -9 q1 7 -8 9" fill="#d99a2a" stroke="#7d4a10" stroke-width="1.4"/>`,
  );
})();

const ladderSvg = (width: number, height: number): string => {
  const rungs = Math.max(4, Math.round(height / 16));
  const path = Array.from({ length: rungs }, (_, index) => `M2 ${((height * (index + 0.6)) / rungs).toFixed(1)}H${(width - 2).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${width.toFixed(1)} ${height.toFixed(1)}" aria-hidden="true" focusable="false"><path d="${path}" stroke="#5d6672" stroke-width="3"/><path d="M2 0V${height.toFixed(1)}M${(width - 2).toFixed(1)} 0V${height.toFixed(1)}" stroke="#3a414b" stroke-width="5"/><path d="M2 0V${height.toFixed(1)}M${(width - 2).toFixed(1)} 0V${height.toFixed(1)}" stroke="#c4ccd6" stroke-width="2.6"/></svg>`;
};

type Role = (paint: number, arms: typeof wave) => string;
const firefighter: Role = (paint, arms) => coatOf(TURNOUT) + FIRE_HELMET + arms(catCoat(paint), TURNOUT);
const officer: Role = (paint, arms) => coatOf(POLICE) + peakedCap('#26355c', '#1a2440') + arms(catCoat(paint), POLICE);
const medic: Role = (paint, arms) => coatOf(MEDIC) + crewCap('#2f6f8f') + arms(catCoat(paint), MEDIC);
const dispatcher: Role = (paint, arms) => HEADSET + arms(catCoat(paint));
const volunteer: Role = (paint, arms) => coatOf(VEST) + crewCap('#b8481e') + arms(catCoat(paint), VEST);
/** One of each, those that a narrow page has first. */
export const ROLES = [firefighter, medic, officer, dispatcher, volunteer] as const;
const responder = (role: Role, paint: number, arms: typeof wave): string => dressedCat(paint, role(paint, arms), 'happy', 'up', BEARING);

export function playTree(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-responders-day', TREE_MS, (scene, view, floor) => {
    const { tree, ladder, climber, kitten, crowd } = planTree(view, floor);
    const lawn = document.createElement('div');
    lawn.className = 'responders-lawn';
    lawn.style.top = `${(floor - roomUnder(floor) * 0.12).toFixed(1)}px`;
    scene.append(lawn);
    stand(scene, 'rescue-tree', tree.x, floor, tree.height * 0.8, tree.height, TREE);
    const steps = stand(scene, 'rescue-ladder', ladder.x, floor, ladder.width, ladder.height, ladderSvg(ladder.width, ladder.height));
    animate(steps, [{ transform: `translateY(${(ladder.height * 1.05).toFixed(0)}px)` }, { transform: 'none' }], 300, 700, 'ease-out');
    const paint = Math.floor(random() * CAT_FACES.length);
    const guests: Role[] = [(own, arms) => arms(catCoat(own)), medic, officer, volunteer];
    for (const [index, { x, height }] of crowd.entries()) {
      const cat = stand(scene, 'rescue-cat', x, floor, height * SITTING, height, `<div class="season-fill">${responder(guests[index]!, paint + index + 2, wave)}</div>`);
      riseUp(cat, 200 + index * 120, 600, CAP_OVER);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], DOWN_AT + DOWN_MS + index * 90, 600, 'ease-in-out', 4, 'none');
    }
    const width = climber.height * SITTING;
    const coat = catCoat(paint);
    // Both arms reach up while it climbs, and are round the kitten on the way down.
    const sleeve = { fill: TURNOUT.fill, line: TURNOUT.line };
    const reach = coatOf(TURNOUT) + FIRE_HELMET + catArm(coat, sitShoulder(-1), [7, 18], { sleeve, elbow: [7, 30] }) + catArm(coat, sitShoulder(1), [43, 18], { sleeve, elbow: [43, 30] });
    const hold = catArm(coat, sitShoulder(-1), [23, 50], { sleeve, elbow: [10, 48] }) + catArm(coat, sitShoulder(1), [28, 51], { sleeve, elbow: [40, 48] });
    const small = kitten.height / climber.height;
    const baby = `<svg x="${(25 - 25 * small).toFixed(1)}" y="${(56 - 64 * small).toFixed(1)}" width="${(50 * small).toFixed(1)}" height="${(64 * small).toFixed(1)}" viewBox="0 0 50 64" overflow="visible">${dressedCat(paint + 1, '', 'happy', 'up', { front: 'none', tail: false })}</svg>`;
    const box = stand(
      scene, 'rescue-climber', ladder.x, floor, width, climber.height,
      `<div class="season-fill climb-up">${dressedCat(paint, reach, 'happy', 'up', BEARING)}</div><div class="season-fill climb-down">${dressedCat(paint, coatOf(TURNOUT) + FIRE_HELMET + baby + hold, 'happy', 'up', BEARING)}</div>`,
    );
    const rungs = 8;
    const climb = (down: boolean): Keyframe[] => Array.from({ length: rungs * 2 + 1 }, (_, index) => {
      const share = Math.ceil(index / 2) / rungs;
      const y = -climber.up * (down ? 1 - share : share);
      return { transform: `translateY(${y.toFixed(1)}px) rotate(${index === rungs * 2 || index === 0 ? 0 : index % 4 < 2 ? -3 : 3}deg)` };
    });
    animate(box, climb(false), 1300, UP_AT - 1300);
    animate(box, climb(true), DOWN_AT, DOWN_MS);
    const [up, down] = [box.querySelector('.climb-up')!, box.querySelector('.climb-down')!];
    animate(up, [{ opacity: 1 }, { opacity: 0 }], DOWN_AT - 340, 10);
    animate(down, [{ opacity: 0 }, { opacity: 1 }], DOWN_AT - 340, 10);
    // The kitten waits on the branch and hops over.
    const waits = stand(scene, 'rescue-kitten', kitten.x, kitten.foot, kitten.height * SITTING, kitten.height, `<div class="season-fill">${dressedCat(paint + 1, '', 'scared')}</div>`);
    animate(waits.firstElementChild!, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }], 0, 620, 'ease-in-out', Math.ceil(UP_AT / 620));
    const [dx, dy] = [ladder.x - kitten.x, floor - climber.up - climber.height * (8 / 64) - kitten.foot];
    animate(waits, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(Math.min(dy, 0) - kitten.height * 0.4).toFixed(1)}px)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`, opacity: 1, offset: 0.99 }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`, opacity: 0 }], UP_AT + 250, DOWN_AT - 330 - UP_AT - 250, 'ease-in-out');
    showWords(scene, WORDS_Y, THANKS, '', DOWN_AT + DOWN_MS + 150, TREE_MS - 200, 'is-responders');
    return [...Array.from({ length: 5 }, (_, index): SoundCue => ({ at: 1400 + index * 400, sound: 'tok' })), { at: UP_AT + 300, sound: 'hop' }, ...Array.from({ length: 5 }, (_, index): SoundCue => ({ at: DOWN_AT + 100 + index * 400, sound: 'tok' })), { at: DOWN_AT + DOWN_MS + 100, sound: 'trumpet' }];
  });
}

export interface StationPlan {
  house: { width: number; height: number };
  crew: { x: number; height: number; at: number }[];
}

export function planStation(view: Size, floor: number): StationPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.6, view.width * 0.245), 34, 210);
  const step = Math.min(height * SITTING * 1.1, (view.width * 0.98) / ROLES.length);
  const tall = Math.min(room, view.width * 0.75, height * 2.1);
  return {
    house: { width: Math.min(view.width * 0.98, tall * 1.9), height: tall },
    crew: ROLES.map((_, index) => ({ x: view.width / 2 + (index - (ROLES.length - 1) / 2) * step, height, at: 700 + index * 430 })),
  };
}

/** The station, 380 x 200: two wide doors, a clock, and a lamp on each corner. */
const STATION = svg(
  '0 0 380 200',
  `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M10 60 H370 V202 H10 Z" fill="#b4553c"/><path d="M130 60 V24 H250 V60 Z" fill="#c46a4c"/><path d="M122 24 H258 V14 H122 Z M2 62 H378 V50 H2 Z" fill="#f2e6d2"/><path d="M36 202 V92 H172 V202 Z M208 202 V92 H344 V202 Z" fill="#8a2a24"/><path d="M36 112 H172 M36 134 H172 M36 156 H172 M36 178 H172 M208 112 H344 M208 134 H344 M208 156 H344 M208 178 H344" fill="none" stroke-width="1.6"/><path d="M48 96 H78 V109 H48 Z M89 96 H119 V109 H89 Z M130 96 H160 V109 H130 Z M220 96 H250 V109 H220 Z M261 96 H291 V109 H261 Z M302 96 H332 V109 H302 Z" fill="#ffe9a8"/><circle cx="190" cy="42" r="13" fill="#fffdf2"/></g><path d="M190 42 V33.5 M190 42 L196.5 45" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M20 76 H30 M50 76 H60 M330 76 H340 M356 76 H366 M184 110 H196 M184 140 H196 M184 170 H196" stroke="#8f3f2a" stroke-width="3"/>${lamps(34, 50)}${lamps(324, 50)}`,
);

export function playStation(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-responders-evening', STATION_MS, (scene, view, floor) => {
    const { house, crew } = planStation(view, floor);
    const station = stand(scene, 'rescue-station', view.width / 2, floor, house.width, house.height, STATION);
    light(station, 0, STATION_MS);
    const street = document.createElement('div');
    street.className = 'responders-street';
    street.style.top = `${(floor - house.height * 0.08).toFixed(1)}px`;
    scene.append(street);
    const paint = Math.floor(random() * CAT_FACES.length);
    // The first ones stand in the middle.
    const places = [2, 1, 3, 0, 4];
    for (const [index, role] of ROLES.entries()) {
      const { x, height } = crew[places[index]!]!;
      const { at } = crew[index]!;
      const cat = stand(scene, 'rescue-cat', x, floor, height * SITTING, height, `<div class="season-fill">${responder(role, paint + index, index === 3 ? pawOnHeart : wave)}</div>`);
      riseUp(cat, at, 560, CAP_OVER);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `translateY(-5%) rotate(${index % 2 ? 2.5 : -2.5}deg)` }, { transform: 'none' }], 3400 + index * 120, 760, 'ease-in-out', 6);
    }
    showWords(scene, WORDS_Y, THANKS, 'Paid and volunteer, day and night', 3100, STATION_MS - 200, 'is-responders');
    return [...crew.map(({ at }): SoundCue => ({ at, sound: 'hop' })), { at: 3100, sound: 'trumpet' }];
  });
}

/* ---------- Under the sea ---------- */

export function playRespondersSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: THANKS,
    words: 'is-responders',
    hat: paintedHat('hat-cap'),
    props: [seaGrowth('sea-lily', 0.12, 0.52, 1, 'filter:hue-rotate(-14deg) saturate(1.5)'), seaGrowth('sea-lily', 0.88, 0.52, 3, 'filter:hue-rotate(200deg) saturate(1.3)')],
    // Moon jellies in place of the lamps, red and blue.
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, ([[0.18, 0.6], [0.4, 0.7], [0.62, 0.6], [0.84, 0.7]] as const).map(([at, up], index) => ({ name: 'jelly-moon' as const, at, up, height: 0.18, round: true, light: index % 2 ? '110 160 255' : '255 110 100', style: index % 2 ? 'filter:brightness(0.66) sepia(1) saturate(6) hue-rotate(178deg);' : 'filter:brightness(0.62) sepia(1) saturate(7) hue-rotate(-58deg);' })));
    },
    sounds: [{ at: 1900, sound: 'horn' }],
  }, random);
}
