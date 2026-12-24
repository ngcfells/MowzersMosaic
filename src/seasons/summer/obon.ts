/**
 * Obon, in August (July in some places), when families in Japan remember their dead and welcome them home for a few days. It has
 * the care of Día de los Muertos: calm, nothing scary and nothing knocked over; the dance is a glad one.
 *
 * - New puzzle: paper lanterns float over the board and the tiles go with them; or dancers go round, and the tiles after them.
 * - Win: lanterns on the river, to light the way back; or the Bon dance under strings of lanterns. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { hangLanterns } from '../../ui/sea-art';
import { BEARING, waving,
  SITTING, crossingPlan, dressedCat, openScene, passBox, playHits, playRiver, playUnderSea, riseUp, roomUnder, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { catCoat, catHold, sitShoulder, type ArmLook } from '../../ui/pets';

export type ObonVariant = ShuffleVariant<'river-lanterns'>;
export type ObonPlan = ScenePlan<ObonVariant>;

/** A square paper lantern on its float, 60 x 60, lit from inside. */
export const riverLantern = (index = 0): string => {
  const paper = ['#fff0c4', '#ffd9c4', '#f3ecd6', '#ffe3a0'][index % 4]!;
  const picture = ['<path d="M30 22 C24 28 24 34 30 38 C36 34 36 28 30 22 Z M22 27 C18 32 22 38 30 38 M38 27 C42 32 38 38 30 38" fill="none" stroke="#c8664a" stroke-width="2"/>', '<path d="M22 34 C26 26 34 26 38 34 M26 38 C28 34 32 34 34 38" fill="none" stroke="#4a6b9b" stroke-width="2.2"/>', '<circle cx="30" cy="30" r="6" fill="none" stroke="#c8664a" stroke-width="2.2"/>', '<path d="M24 24 L36 38 M36 24 L24 38" stroke="#5e8a4a" stroke-width="2"/>'][index % 4]!;
  return svg('0 0 60 60', `<path d="M4 50 H56 L51 58 H9 Z" fill="#8a5a2c" stroke="#3f2411" stroke-width="2" stroke-linejoin="round"/><path d="M12 10 H48 V50 H12 Z" fill="${paper}" stroke="#6b431c" stroke-width="2.2"/><ellipse cx="30" cy="40" rx="13" ry="12" fill="#ffc85a" opacity="0.6"/>${picture}<path d="M9 8 H51 V13 H9 Z" fill="#a8703a" stroke="#3f2411" stroke-width="1.8"/>`);
};

export function planObon(stage: SceneStage, random: Random = Math.random, variant: ObonVariant = 'floating-lanterns'): ObonPlan {
  const calm = { aspect: 64 / 190, widest: 0.8, ms: 3300, every: 1500 } as const;
  if (variant === 'bon-dancers') {
    return crossingPlan(stage, random, variant, { ...calm, aspect: 70 / 170 }, ({ enterAt, exitAt }) => [0.1, 0.3, 0.5, 0.7].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index % 2 === 0 ? 'drum-low' : 'tok' })), 0.4);
  }
  return crossingPlan(stage, random, variant, calm, ({ enterAt, exitAt }) => [0.25, 0.6].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'candle' })), 0.4);
}

const ROBES = [['#2c4a8a', '#e0566b'], ['#7a3a6b', '#ffd05a'], ['#2f7a6b', '#ff9a5a'], ['#b0483a', '#8fd3f0']] as const;
/** An arm in the sleeve of the robe. */
const robeSleeve = (index: number): ArmLook => ({ sleeve: { fill: ROBES[index % 4]![0], line: '#1b1630' } });
/** A light cotton robe and its sash on the sitting cat. */
const robe = (index: number): string => {
  const [cloth, sash] = ROBES[index % 4]!;
  return `<g stroke="#1b1630" stroke-width="1.3" stroke-linejoin="round"><path d="M14 31 C8 40 6 52 8 61 H42 C44 52 42 40 36 31 L25 42 Z" fill="${cloth}"/><path d="M14 31 L25 43 L36 31" fill="none" stroke="#fff6e6" stroke-width="2.6"/><path d="M9 45 C18 49 32 49 41 45 L42 51 C32 55 18 55 8 51 Z" fill="${sash}"/></g><g fill="#fff6e6"><circle cx="14" cy="57" r="1.7"/><circle cx="25" cy="58.5" r="1.7"/><circle cx="36" cy="57" r="1.7"/></g>`;
};
/** The dancer: robe, one paw in the air, and a round fan in the other. That arm and the fan are the group `dance-fan`, which turns at the shoulder. */
const dancer = (paint: number, index: number): string => {
  const shoulder = sitShoulder(1);
  const fan = `<path d="M40.6 34 L48 22" stroke="#6b431c" stroke-width="2.4" stroke-linecap="round"/><circle cx="51" cy="14" r="10" fill="${['#ffffff', '#ffe3a0', '#ffd3e0', '#d3ecff'][index % 4]!}" stroke="#6b431c" stroke-width="1.6"/><path d="M46 12 C49 9 53 9 56 12 M46 17 C49 14 53 14 56 17" fill="none" stroke="#e0566b" stroke-width="1.7"/>`;
  return dressedCat(
    paint,
    `${robe(index)}${waving(catCoat(paint), robeSleeve(index))}<g class="dance-fan" style="transform-origin:${shoulder[0]}px ${shoulder[1]}px">${catHold(catCoat(paint), fan, [[1, [43, 30.4], [42.6, 40]]], robeSleeve(index))}</g>`,
    'happy',
    'up',
    BEARING,
  );
};

function dance(box: Element, from: number, ms: number): void {
  for (const [index, fan] of [...box.querySelectorAll('.dance-fan')].entries()) animate(fan, [{ transform: 'rotate(-20deg)' }, { transform: 'rotate(24deg)' }, { transform: 'rotate(-20deg)' }], from - index * 120, 1100, 'ease-in-out', Math.ceil(ms / 1100) + 1);
}

export function playObon(layer: HTMLElement, plan: ObonPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const dancing = plan.variant === 'bon-dancers';
  const taken = playHits(layer, stage, cells, plan.hits, dancing ? 'follow' : 'lift');
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const one = (x: number, html: string, y = 0, wide = 56, tall = 60) => `<svg x="${x}" y="${y}" width="${wide}" height="${tall}" overflow="visible">${html}</svg>`;
    if (dancing) {
      const box = passBox(layer, pass, 'obon-dancers', svg('0 0 170 70', [0, 1, 2].map((index) => one(4 + index * 56, dancer(plan.paint + index + turn, index + turn), 6, 50, 64)).join('')), 4, 0.03);
      dance(box, pass.enterAt, span);
      continue;
    }
    const box = passBox(layer, pass, 'obon-lanterns', svg('0 0 190 64', [0, 1, 2].map((index) => `<g class="lantern-bob">${one(6 + index * 62, riverLantern(index + turn), 4)}</g>`).join('')), 3, 0.03);
    for (const [index, bob] of [...box.querySelectorAll('.lantern-bob')].entries()) animate(bob, [{ translate: '0 0' }, { translate: '0 -4px' }, { translate: '0 0' }], pass.enterAt - index * 260, 1100, 'ease-in-out', 4);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const DANCE_MS = 8600;

/** Hills on the far shore. */
const HILLS = (color: string) => `<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 20 V12 C10 4 18 6 26 12 C34 2 48 0 58 10 C66 4 76 4 84 11 C90 7 96 8 100 11 V20 Z" fill="${color}"/></svg>`;

export function playObonRiver(ctx: CelebrationContext, random: Random = Math.random): void {
  playRiver(ctx, {
    look: 'is-obon',
    light: riverLantern,
    wide: 1,
    sounds: [600, 1500, 2600, 3700, 4800].map((at) => ({ at, sound: 'candle' as const })),
    more: (scene, view, { shore }, room) => {
      const tall = room * 0.2;
      const hills = fixedBox('river-hills', view.width / 2, shore - tall / 2 + 1, view.width, tall);
      hills.innerHTML = HILLS('#14203f');
      scene.append(hills);
    },
  }, random);
}

export interface DancePlan {
  tower: { x: number; width: number; height: number };
  dancers: { x: number; foot: number; height: number; at: number; behind: boolean }[];
  strings: { count: number; size: number; top: number; low: number };
}

export function planDance(view: Size, floor: number): DancePlan {
  const room = roomUnder(floor);
  // As high as it is wide for: it stands on the ground.
  const width = Math.min(room * 0.82 * 0.62, view.width * 0.5);
  const height = width / 0.62;
  const cat = clamp(Math.min(room * 0.42, view.width * 0.2), 30, 150);
  const around = clamp(Math.floor((view.width - cat) / (cat * 0.95)), 3, 9);
  return {
    tower: { x: view.width / 2, width, height },
    dancers: Array.from({ length: around }, (_, index) => {
      const share = around === 1 ? 0.5 : index / (around - 1);
      return { x: lerp(cat * 0.46, view.width - cat * 0.66, share), foot: floor, height: cat, at: 500 + ((index * 3) % around) * 130, behind: false };
    }),
    strings: { count: clamp(Math.round(view.width / 40), 8, 34), size: clamp(room * 0.075, 11, 34), top: floor - room * 0.98, low: room * 0.24 },
  };
}

/** The tower with its drummer: 124 x 200. */
const TOWER = (paint: number): string =>
  svg('0 0 124 200', `<g stroke="#3f1a14" stroke-width="2.6" stroke-linejoin="round"><path d="M20 34 L62 8 L104 34 Z" fill="#a8322c"/><path d="M26 34 V104 M98 34 V104" stroke="#6b431c" stroke-width="5"/><path d="M12 104 H112 V120 H12 Z" fill="#b9814a"/><path d="M18 120 V200 M106 120 V200" stroke="#6b431c" stroke-width="7"/><path d="M18 120 H106 V146 C92 154 78 146 62 154 C46 146 32 154 18 146 Z" fill="#ffffff"/></g>${Array.from({ length: 6 }, (_, index) => `<path d="M${18 + index * 14.7} 121 h7.350 v28 c-3 1 -5 0 -7.350 -1 Z" fill="#c8302c"/>`).join('')}<svg x="44" y="42" width="42" height="54" viewBox="0 0 50 64" overflow="visible">${dressedCat(paint, robe(0), 'happy', 'up', { front: 'left' })}</svg><ellipse cx="44" cy="90" rx="17" ry="14" fill="#8a3f1c" stroke="#3f1a14" stroke-width="2.2"/><ellipse cx="50" cy="90" rx="9" ry="13" fill="#fff3d6" stroke="#3f1a14" stroke-width="2"/><svg x="44" y="42" width="42" height="54" viewBox="0 0 50 64" overflow="visible"><g class="tower-stick" style="transform-origin:${sitShoulder(1)[0]}px ${sitShoulder(1)[1]}px">${catHold(catCoat(paint), '<path d="M35 42.6 L11.9 54.8" stroke="#e8c48a" stroke-width="4.2" stroke-linecap="round"/>', [[1, [31, 44.7], [39.2, 43.2]]], robeSleeve(0))}</g></svg>`);

export function playDance(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-bon-dance', DANCE_MS, (scene, view, floor) => {
    const { tower, dancers, strings } = planDance(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    // Two strings of lanterns, from the top of the tower to the corners.
    for (let index = 0; index < strings.count; index += 1) {
      const share = (index + 0.5) / strings.count;
      const far = Math.abs(share - 0.5) * 2;
      const y = strings.top + strings.size * 0.6 + (floor - tower.height - strings.top) * (1 - far) * 0.5 + Math.sin(far * Math.PI) * strings.low * 0.5;
      const lamp = fixedBox('season-prop bon-lamp', view.width * share, y, strings.size, strings.size * 1.150);
      lamp.style.setProperty('--lamp', index % 2 ? '#ff6b4a' : '#fff0c4');
      scene.append(lamp);
      animate(lamp, [{ opacity: 0.250 }, { opacity: 1 }], 300 + index * 40, 500);
      animate(lamp, [{ rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-5deg' }], 0, 1900 + (index % 4) * 130, 'ease-in-out', 5);
    }
    const stage = stand(scene, 'bon-tower', tower.x, floor, tower.width, tower.height, TOWER(paint + 4));
    riseUp(stage, 100, 800);
    const stick = stage.querySelector('.tower-stick');
    // The arm lifts the stick from the shoulder, and it comes down on the drum.
    if (stick) animate(stick, [{ transform: 'rotate(22deg)' }, { transform: 'none' }, { transform: 'rotate(22deg)' }], 1000, 600, 'ease-in', 11);
    for (const [index, { x, foot, height, at }] of dancers.entries()) {
      const cat = stand(scene, 'bon-dancer', x, foot, height * SITTING, height, `<div class="season-fill">${dancer(paint + index, index)}</div>`);
      riseUp(cat, at);
      dance(cat, at + 700, DANCE_MS - at);
      // All of them together: a step to one side, and back.
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateX(9%) rotate(3deg)' }, { transform: 'none' }, { transform: 'translateX(-9%) rotate(-3deg)' }, { transform: 'none' }], 1300, 2400, 'ease-in-out', 3);
    }
    return Array.from({ length: 11 }, (_, beat): SoundCue => ({ at: 1300 + beat * 600, sound: beat % 4 === 3 ? 'tok' : 'drum-low' }));
  });
}

export function playObonSea(ctx: CelebrationContext, random: Random = Math.random): void {
  // Where the lanterns went by up at the surface, moon jellies glow, pale as paper, seen from below. The sea folk look on,
  // with nothing on their heads.
  playUnderSea(ctx, {
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [0.1, 0.3, 0.5, 0.7, 0.9].map((at, index) => ({ name: 'jelly-moon', at, up: 0.76 - (index % 2) * 0.05, height: 0.17, light: '255 236 190', style: 'filter:sepia(0.3)', round: true })), 0.01);
    },
    drift: { count: 20, size: [3, 6], up: true, make: () => ({ className: 'sea-spark', color: '#ffe3a0' }) },
    sounds: [1500, 2500, 3500].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}
