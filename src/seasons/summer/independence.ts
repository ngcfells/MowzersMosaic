/**
 * Independence Day, July 4. Like Presidents' Day it keeps to the old times: no party, no slogan and nobody's likeness.
 *
 * - New puzzle: skyrockets go up through the board and take the tiles along; or a small-town parade goes by; or a big cat pulls
 *   a wagon of kittens who celebrate.
 * - Win: fireworks over the Statue of Liberty; or cats on a porch with sparklers. And under the sea.
 */
import type { SoundCue, VoiceCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { MOWZER, CAT_FACES, catArm, catCoat, catHold, catSideSvg, sitShoulder, type FaceCoat, type SitPose } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { } from '../../ui/sea-art';
import { BEARING, waving,
  GOING_MS, MOST_TILES, PLAN_MS, SITTING, WORDS_Y, boardOf, byTime, crossingPlan, dressedCat, firework, openScene, passBox, playHits, riseUp, roomUnder, stand, svg, trot,
  type Random, type ScenePlan
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type RocketVariant = ShuffleVariant<'rockets'>;

export interface Rocket {
  x: number;
  from: number;
  /** Where it bursts. */
  to: number;
  at: number;
  ms: number;
  color: string;
}

export interface RocketPlan extends ScenePlan<RocketVariant> {
  rockets: Rocket[];
}

const COLORS = ['#ff5b57', '#ffffff', '#6fa2ff', '#ffd75e'] as const;
/** The parade: a cat that pulls a wagon with another in it, 180 x 90. */
export const PARADE_ASPECT = 0.5;
/** A big cat that pulls a wagon of kittens, 250 x 122. */
export const KITTEN_WAGON_ASPECT = 122 / 250;

export function planRockets(stage: SceneStage, random: Random = Math.random, variant: RocketVariant = 'skyrockets'): RocketPlan {
  if (variant !== 'skyrockets') {
    const kittens = variant === 'kitten-wagon';
    const parade = crossingPlan(stage, random, variant, { aspect: kittens ? KITTEN_WAGON_ASPECT : PARADE_ASPECT, widest: kittens ? 0.92 : 0.76, ms: kittens ? 3000 : 2700, every: 1850, start: 100 }, ({ enterAt, exitAt }) =>
        Array.from({ length: 5 }, (_, beat): SoundCue => ({ at: lerp(enterAt + 300, exitAt - 300, beat / 4), sound: beat % 2 === 0 ? 'snare' : kittens ? 'squeak' : 'jingle' })), 0.5);
    // A kitten is heard from each wagon that goes by.
    const voices = kittens ? parade.passes.map(({ enterAt, exitAt }, index): VoiceCue => ({ at: lerp(enterAt, exitAt, 0.4), voice: 'kitten', rate: 1 + index * 0.05, level: 0.45 })) : [];
    return { ...parade, voices, rockets: [] };
  }
  const box = boardOf(stage);
  const plan: RocketPlan = { variant, duration: PLAN_MS, paint: 0, passes: [], spots: [], hits: [], sounds: [], rockets: [] };
  const count = clamp(Math.round(box.width / 42), 7, 12);
  const lane = box.width / count;
  const taken = new Set<number>();
  // Neighbors do not go up one after the other.
  const step = [5, 7, 3].find((each) => count % each !== 0) ?? 1;
  for (let turn = 0; turn < count; turn += 1) {
    const place = (turn * step) % count;
    const x = box.left + lane * (place + 0.5);
    const at = 350 + (turn / (count - 1)) * (PLAN_MS - 2700);
    const ms = 1100;
    const from = box.bottom + 30;
    const to = lerp(box.top + box.height * 0.04, box.top + box.height * 0.3, random());
    plan.rockets.push({ x, from, to, at, ms, color: COLORS[turn % COLORS.length]! });
    plan.sounds.push({ at, sound: 'whoosh' }, { at: at + ms, sound: 'pop' });
    for (const [tile, spot] of stage.tiles.entries()) {
      if (taken.size >= MOST_TILES || taken.has(tile) || Math.abs(spot.x - x) > lane * 0.5 + 1 || spot.y < to || random() > 0.5) continue;
      taken.add(tile);
      plan.hits.push({ tile, at: Math.min(at + ms * ((from - spot.y) / (from - to)) ** 0.8, PLAN_MS - GOING_MS), fromX: x + (random() - 0.5) * 2, way: random() < 0.5 ? 1 : -1 });
    }
  }
  byTime(plan.hits);
  plan.sounds.sort((a, b) => a.at - b.at);
  return plan;
}

const ROCKET = svg('0 0 30 80', '<path d="M15 44 V80" stroke="#8a5f36" stroke-width="3" stroke-linecap="round"/><g stroke="#1b2440" stroke-width="1.8" stroke-linejoin="round"><path d="M7 18 H23 V46 H7 Z" fill="#fff8ea"/><path d="M7 46 L1 54 L7 52 Z M23 46 L29 54 L23 52 Z" fill="#2c4a9a"/><path d="M15 0 L25 19 H5 Z" fill="#d1353c"/></g><path d="M7 26 L23 20 M7 34 L23 28 M7 42 L23 36" stroke="#d1353c" stroke-width="3"/>');

/** A tall hat with red and white stripes and a blue band. */
export const STRIPED_HAT =
  '<g stroke="#141b33" stroke-width="1.5" stroke-linejoin="round"><path d="M15 10 L13.5 -12 C20 -14 30 -14 36.5 -12 L35 10 Z" fill="#fff8ea"/><path d="M17.5 -13 L18.5 10 H22 L21.5 -13.5 Z M28.5 -13.5 L28 10 H31.5 L32.5 -13 Z" fill="#d1353c" stroke="none"/><path d="M14.8 2 C21 4.5 29 4.5 35.2 2 L35 10 H15 Z" fill="#2c4a9a"/><path d="M8.5 9 C17 13 33 13 41.5 9 C41.5 13.5 33 15.5 25 15.5 C17 15.5 8.5 13.5 8.5 9 Z" fill="#2c4a9a"/></g><path d="M20 7 h0.1 M25 7.6 h0.1 M30 7 h0.1" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>';
/** A sparkler held up in one front paw. The other waves: see `BEARING`. */
const SPARKLER = (coat: FaceCoat) =>
  waving(coat) + catHold(
    coat,
    '<path d="M39.4 39 L52 18" stroke="#6b6f78" stroke-width="1.8" stroke-linecap="round"/><g class="sparkler-star"><path d="M54 2 L55.5 11 L63 6 L58.5 14 L67 16 L58.5 18.5 L62 27 L55 21 L53 30 L51 21 L43 25 L48.5 17.5 L41 14 L49.5 12.5 L46 4 L52 10.5 Z" fill="#fff2b0" stroke="#ffb53d" stroke-width="1.2" stroke-linejoin="round"/></g>',
    [[1, [42.2, 34.2], [42.6, 43]]],
  );

export function paradeSvg(paint: number, rider = paint + 3): string {
  const wheel = (x: number) => `<g class="parade-wheel" style="transform-origin:${x}px 78px"><circle cx="${x}" cy="78" r="11" fill="#fff8ea" stroke="#141b33" stroke-width="2.4"/><path d="M${x - 11} 78 H${x + 11} M${x} 67 V89 M${x - 7.8} 70.2 L${x + 7.8} 85.8 M${x - 7.8} 85.8 L${x + 7.8} 70.2" stroke="#2c4a9a" stroke-width="2"/></g>`;
  return svg(
    '0 0 180 90',
    `<svg x="24" y="-6" width="54" height="69" overflow="visible">${dressedCat(rider, STRIPED_HAT + SPARKLER(catCoat(rider)), 'happy', 'up', BEARING)}</svg>` +
      '<path d="M98 66 C110 62 116 58 124 56" fill="none" stroke="#141b33" stroke-width="3" stroke-linecap="round"/><path d="M6 46 H98 L94 70 H10 Z" fill="#d1353c" stroke="#141b33" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 46 q11.5 14 23 0 q11.5 14 23 0 q11.5 14 23 0 q11.5 14 23 0" fill="#fff8ea" stroke="#141b33" stroke-width="1.8"/><path d="M12 46 q5.5 7 11 0 M35 46 q5.5 7 11 0 M58 46 q5.5 7 11 0 M81 46 q5.5 7 11 0" fill="#2c4a9a"/>' +
      wheel(26) + wheel(80) + `<svg x="98" y="40" width="82" height="49" overflow="visible">${catSideSvg(paint)}</svg>`,
  );
}

/** A small flag of stripes with a star, on its stick. */
const LITTLE_FLAG =
  '<path d="M44 44 V-6" stroke="#6b4522" stroke-width="2.6" stroke-linecap="round"/><g stroke="#141b33" stroke-width="1.6" stroke-linejoin="round"><path d="M44.6 -6 H76 V17 H44.6 Z" fill="#fff8ea"/></g><path d="M45.4 -1.4 H75.2 M45.4 8 H75.2 M45.4 14.4 H75.2" stroke="#d1353c" stroke-width="3.4"/><path d="M45 -5.4 H59 V7 H45 Z" fill="#2c4a9a"/><path d="M52 -3.4 L53.6 0 L57 0.4 L54.4 2.8 L55.2 6 L52 4.2 L48.8 6 L49.6 2.8 L47 0.4 L50.4 0 Z" fill="#ffffff"/>';
const BOW = (color: string) => `<path d="M25 9 C17 1 11 5 14 11 C17 15 22 12 25 9 C28 12 33 15 36 11 C39 5 33 1 25 9 Z" fill="${color}" stroke="#141b33" stroke-width="1.5" stroke-linejoin="round"/><circle cx="25" cy="9" r="2.6" fill="#ffffff" stroke="#141b33" stroke-width="1.2"/>`;

/** Three kittens that celebrate in a wagon, and the big cat in its striped hat that pulls them (owner, 2026-12-23). */
export function kittenWagonSvg(paint: number, puller = paint): string {
  const wheel = (x: number) => `<g class="parade-wheel" style="transform-origin:${x}px 106px"><circle cx="${x}" cy="106" r="14" fill="#fff8ea" stroke="#141b33" stroke-width="2.6"/><path d="M${x - 14} 106 H${x + 14} M${x} 92 V120 M${x - 9.9} 96.1 L${x + 9.9} 115.9 M${x - 9.9} 115.9 L${x + 9.9} 96.1" stroke="#2c4a9a" stroke-width="2.4"/><circle cx="${x}" cy="106" r="3.4" fill="#d1353c"/></g>`;
  const balloon = (x: number, y: number, color: string) => `<path d="M8 74 Q${x - 4} ${y + 34} ${x} ${y + 15}" fill="none" stroke="#5c6270" stroke-width="1.3"/><path d="M${x} ${y - 14} C${x + 11} ${y - 14} ${x + 13} ${y - 4} ${x + 10} ${y + 4} C${x + 7} ${y + 11} ${x + 3} ${y + 14} ${x} ${y + 15} C${x - 3} ${y + 14} ${x - 7} ${y + 11} ${x - 10} ${y + 4} C${x - 13} ${y - 4} ${x - 11} ${y - 14} ${x} ${y - 14} Z" fill="${color}" stroke="#141b33" stroke-width="1.6"/><path d="M${x - 6} ${y - 7} q-2.4 3.4 -1.4 7" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>`;
  const kitten = (x: number, coat: number, inside: (coat: FaceCoat) => string, pose: SitPose) =>
    `<g class="wagon-kitten"><svg x="${x}" y="35" width="38" height="48.6" viewBox="0 0 50 64" overflow="visible">${dressedCat(coat, inside(catCoat(coat)), 'happy', 'up', { ...pose, tail: false })}</svg></g>`;
  // Both paws in the air.
  const hooray = (coat: FaceCoat) => catArm(coat, sitShoulder(-1), [3.4, 15], { elbow: [6, 29] }) + catArm(coat, sitShoulder(1), [46.6, 15], { elbow: [44, 29] });
  const riders = [
    kitten(4, paint + 1, (coat) => BOW('#d1353c') + SPARKLER(coat), BEARING),
    kitten(40, paint + 3, (coat) => BOW('#2c4a9a') + hooray(coat), { front: 'none' }),
    kitten(74, paint + 5, (coat) => BOW('#ffd75e') + waving(coat) + catHold(coat, LITTLE_FLAG, [[1, [44, 33]]]), BEARING),
  ];
  const swags = [0, 1, 2, 3, 4].map((index) => `<path d="M${4 + index * 22.4} 69 q11.2 17 22.4 0" fill="${index % 2 === 0 ? '#fff8ea' : '#2c4a9a'}" stroke="#141b33" stroke-width="1.8" stroke-linejoin="round"/>`).join('');
  const pulls = `<svg x="118" y="42" width="132" height="79.2" viewBox="0 0 100 60" overflow="visible">${catSideSvg(puller)}<path d="M59 21.6 C62.6 28 62.6 38 58.6 44" fill="none" stroke="#141b33" stroke-width="5"/><path d="M59 21.6 C62.6 28 62.6 38 58.6 44" fill="none" stroke="#d1353c" stroke-width="3"/><svg x="57.6" y="0" width="41.3" height="53.3" viewBox="6 0 38 49" overflow="visible">${STRIPED_HAT}</svg></svg>`;
  return svg(
    '0 0 250 122',
    `<g class="wagon-balloons">${balloon(10, 20, '#d1353c')}${balloon(31, 13, '#fff8ea')}${balloon(-9, 34, '#2c4a9a')}</g>${[riders[2], riders[1], riders[0]].join('')}` +
      `<path d="M2 69 H118 L112 98 H8 Z" fill="#d1353c" stroke="#141b33" stroke-width="2.6" stroke-linejoin="round"/>${swags}<path d="M0 67 H120" stroke="#141b33" stroke-width="5.4" stroke-linecap="round"/><path d="M0.6 67 H119.4" stroke="#ffd75e" stroke-width="2.8" stroke-linecap="round"/>` +
      `${wheel(30)}${wheel(92)}${pulls}<path d="M113 88 C140 90 172 88 196 80" fill="none" stroke="#141b33" stroke-width="3.2" stroke-linecap="round"/>`,
  );
}

export function sparkle(root: ParentNode, from: number, ms: number): void {
  for (const star of root.querySelectorAll('.sparkler-star')) animate(star, [{ transform: 'rotate(0deg) scale(0.8)' }, { transform: 'rotate(24deg) scale(1.15)' }, { transform: 'rotate(48deg) scale(0.8)' }], from, 240, 'linear', Math.ceil(ms / 240));
}

export function playRockets(layer: HTMLElement, plan: RocketPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'skyrockets' ? 'toss' : 'follow');
  for (const [index, pass] of plan.passes.entries()) {
    // Mowzer pulls the first wagon, or has the sparkler: the others start behind him, and no cat is in two wagons.
    const others = MOWZER + 1 + (plan.paint % (CAT_FACES.length - 20));
    const kittens = plan.variant === 'kitten-wagon';
    const box = passBox(layer, pass, 'july-parade', kittens ? kittenWagonSvg(others + index * 6, index === 0 ? MOWZER : others + index * 6) : paradeSvg(others + index, index === 0 ? MOWZER : others + index + 4));
    const span = pass.exitAt - pass.enterAt;
    trot(box, pass.enterAt, span);
    sparkle(box, pass.enterAt, span);
    for (const [seat, kitten] of [...box.querySelectorAll('.wagon-kitten')].entries()) {
      const lean = seat % 2 === 0 ? 7 : -7;
      animate(kitten, [{ transform: 'none' }, { transform: `translateY(-9px) rotate(${lean}deg)` }, { transform: 'none' }, { transform: `translateY(-9px) rotate(${-lean}deg)` }, { transform: 'none' }], pass.enterAt + seat * 110, 620, 'ease-in-out', Math.ceil(span / 620));
    }
    for (const bunch of box.querySelectorAll('.wagon-balloons')) animate(bunch, [{ rotate: '-7deg' }, { rotate: '5deg' }, { rotate: '-7deg' }], pass.enterAt, 900, 'ease-in-out', Math.ceil(span / 900));
    for (const wheel of box.querySelectorAll('.parade-wheel')) animate(wheel, [{ rotate: '0deg' }, { rotate: `${((Math.abs(pass.to - pass.from) / (pass.width * (kittens ? 0.056 : 0.061))) * 57.3).toFixed(0)}deg` }], pass.enterAt, span);
  }
  const width = clamp((stage.tiles[0]?.size ?? 30) * 0.8, 20, 44);
  for (const { x, from, to, at, ms, color } of plan.rockets) {
    const height = (width * 80) / 30;
    const rocket = fixedBox('season-spot july-rocket', x, 0, width, height);
    rocket.innerHTML = `<i class="july-fire"></i>${ROCKET}`;
    layer.append(rocket);
    animate(rocket, Array.from({ length: 7 }, (_, step) => ({ transform: `translate(${step % 2 === 0 ? 1.5 : -1.5}px, ${lerp(from, to, (step / 6) ** 1.25).toFixed(1)}px)` })), at, ms);
    animate(rocket, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.97 }, { opacity: 0 }], at, ms);
    firework(layer, x, to, to, width * 5.5, color, at + ms);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const LIBERTY_MS = 7800;
export const PORCH_MS = 7600;
const GREETING = 'Happy Fourth of July!';

export interface LibertyPlan {
  statue: { x: number; height: number };
  rockets: { x: number; y: number; size: number; at: number; color: string }[];
}

export function planLiberty(view: Size, floor: number, random: Random = Math.random): LibertyPlan {
  const room = roomUnder(floor);
  const top = floor - room;
  const height = Math.min(room, 520, view.width * 1.1);
  const size = clamp(Math.min(room * 0.6, view.width * 0.46), 60, 320);
  return {
    statue: { x: view.width / 2, height },
    rockets: Array.from({ length: 8 }, (_, index) => ({
      // To the left and to the right of her, in turn.
      x: view.width * (index % 2 === 0 ? lerp(0.08, 0.32, random()) : lerp(0.68, 0.92, random())),
      y: top + room * lerp(0.2, 0.55, random()),
      size: size * lerp(0.75, 1, random()),
      at: 1300 + index * 620,
      color: COLORS[index % COLORS.length]!,
    })),
  };
}

/** The Statue of Liberty on her pedestal, 60 x 150. A shape, in the green of old copper. */
const STATUE = svg(
  '0 0 60 150',
  '<g stroke="#214a44" stroke-width="1.6" stroke-linejoin="round"><path d="M12 150 L16 112 H46 L50 150 Z" fill="#cbbd9c" stroke="#6b5f45"/><path d="M13 118 H49 V112 H13 Z M15 134 H47" fill="#e0d3b2" stroke="#6b5f45"/><path d="M15 26 L20 24 L25 47 L18 49 Z" fill="#7fc0ad"/><path d="M12 22 H23 L21 28 H15 Z" fill="#d6a43a"/>' +
    '<path d="M19 48 C24 42 39 42 43 49 C48 66 48 90 47 112 H17 C17 88 15 62 19 48 Z" fill="#7fc0ad"/><path d="M41 52 L49 58 L45 74 L36 70 Z" fill="#a5d8c8"/><path d="M27 32 C27 24 40 24 40 32 C40 41 36 44 33.5 44 C31 44 27 41 27 32 Z" fill="#8fccba"/>' +
    '<path d="M25 30 H42 L41 26 H26 Z" fill="#7fc0ad"/><path d="M27 26 L22 17 L30 24 L30 13 L34 24 L38 13 L38 24 L46 17 L41 26 Z" fill="#8fccba"/></g>' +
    '<path d="M24 52 C27 72 24 92 24 111 M31 48 C35 70 31 92 32 111 M39 74 C41 88 40 100 40 111" fill="none" stroke="#4f8d7e" stroke-width="1.5" stroke-linecap="round"/><path class="liberty-flame" d="M17.5 21 C12 16 16 11 17 4 C22 9 24 16 17.5 21 Z" fill="#ffd75e" stroke="#c9801c" stroke-width="1.2"/>',
);

export function playLiberty(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-july', LIBERTY_MS, (scene, view, floor) => {
    const { statue, rockets } = planLiberty(view, floor, random);
    for (const { x, y, size, at, color } of rockets) firework(scene, x, y, floor, size, color, at);
    const water = document.createElement('div');
    water.className = 'july-water';
    scene.append(water);
    const lady = stand(scene, 'july-statue', statue.x, floor, statue.height * 0.4, statue.height, STATUE);
    animate(lady, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 100, 1300, 'cubic-bezier(0.2, 0.7, 0.3, 1)');
    const flame = lady.querySelector('.liberty-flame');
    if (flame) animate(flame, [{ transform: 'none' }, { transform: 'scale(1.18, 1.25)' }, { transform: 'none' }], 1200, 520, 'ease-in-out', 11);
    showWords(scene, WORDS_Y, GREETING, '', 1700, LIBERTY_MS - 300, 'is-july');
    return rockets.flatMap(({ at }): SoundCue[] => [{ at: at - 480, sound: 'whoosh' }, { at, sound: 'pop' }]);
  });
}

export interface PorchPlan {
  cats: { x: number; height: number }[];
  porch: number;
}

export function planPorch(view: Size, floor: number): PorchPlan {
  const room = roomUnder(floor);
  // The hat and the sparkler stand over the cat.
  const height = clamp(Math.min(room / 1.62, view.width * 0.3), 34, 170);
  const count = clamp(Math.floor((view.width * 0.96) / (height * 1.15)), 2, 5);
  const gap = Math.min((view.width * 0.94) / count, height * 1.5);
  return { porch: height * 0.24, cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * gap - height * 0.08, height })) };
}

export function playPorch(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-july is-porch', PORCH_MS, (scene, view, floor) => {
    const plan = planPorch(view, floor);
    const stars = clamp(Math.round(view.width / 18), 18, 60);
    for (let index = 0; index < stars; index += 1) {
      const star = document.createElement('i');
      const size = 1.4 + random() * 2;
      star.className = 'july-star';
      star.style.cssText = `left:${(((index + random()) / stars) * 100).toFixed(1)}%;top:${(random() * floor * 0.7).toFixed(1)}px;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px`;
      scene.append(star);
      animate(star, [{ opacity: 0.3 }, { opacity: 1 }, { opacity: 0.3 }], random() * 900, 1600, 'ease-in-out', 5);
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    const foot = floor - plan.porch * 0.55;
    for (const [index, { x, height }] of plan.cats.entries()) {
      const glow = fixedBox('season-glow', x + height * 0.45, foot - height * 0.75, height * 2.2, height * 2.2);
      scene.append(glow);
      const at = 1100 + index * 260;
      animate(glow, [{ opacity: 0 }, { opacity: 0.9 }], at, 500);
      const cat = stand(scene, 'july-cat', x, foot, height * SITTING, height, dressedCat(paint + index, (index % 2 === 0 ? STRIPED_HAT : '') + SPARKLER(catCoat(paint + index)), 'happy', 'up', BEARING));
      riseUp(cat, 300 + index * 140, 600, 0.3);
      animate(cat, [{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], at, 1500, 'ease-in-out', 4);
      const star = cat.querySelector('.sparkler-star');
      if (star) animate(star, [{ opacity: 0 }, { opacity: 1 }], at, 260);
      sparkle(cat, at, PORCH_MS - at);
    }
    const porch = document.createElement('div');
    porch.className = 'july-porch';
    porch.style.height = `${plan.porch.toFixed(1)}px`;
    scene.append(porch);
    showWords(scene, WORDS_Y, GREETING, '', 1900, PORCH_MS - 300, 'is-july');
    return Array.from({ length: 9 }, (_, index): SoundCue => ({ at: 1200 + index * 600, sound: 'crackle' }));
  });
}
