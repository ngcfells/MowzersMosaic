/** A cookout under a string of lights, on a long evening of Midsummer. It was Juneteenth's at first; the owner moved it, without words (2026-12-23). */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { MOWZER, besideMowzer, catCoat } from '../../ui/pets';
import { animate, burst } from '../../ui/scenes';
import { SITTING, dressedCat, openScene, riseUp, roomUnder, stand, svg, type Random } from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import { AT_TABLE, TREATS, bitesHeard, eatTreat, treatInPaw, treatSvg } from '../../ui/treats';

export const COOKOUT_MS = 7800;

export interface CookoutPlan {
  lights: { left: number; width: number; y: number; sag: number; count: number; size: number };
  grill: { x: number; height: number };
  table: { x: number; width: number; height: number };
  /** They sit up behind the table, so that their faces are over the food: `foot` is where they sit. */
  cats: { x: number; height: number; foot: number }[];
}

export function planCookout(view: Size, floor: number): CookoutPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.6, view.width * 0.34), 50, 220);
  const table = { x: view.width * 0.64, width: Math.min(view.width * 0.62, height * 2.3), height: height * 0.5 };
  const cat = Math.min(height * 0.82, room * 0.98 - table.width * 0.3 * 0.72);
  const count = clamp(Math.round(table.width / (cat * 0.95)), 2, 4);
  return {
    lights: { left: -8, width: view.width + 16, y: floor - room, sag: clamp(room * 0.12, 8, 60), count: clamp(Math.round(view.width / 46), 7, 24), size: clamp(room * 0.06, 9, 20) },
    grill: { x: Math.max(height * 0.42, view.width * 0.17), height },
    table,
    cats: Array.from({ length: count }, (_, index) => ({ x: table.x + (index - (count - 1) / 2) * (table.width / count), height: cat, foot: floor - table.width * 0.3 * 0.72 })),
  };
}

const GRILL = svg('0 0 80 100', '<g stroke="#17191f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M22 66 L10 99 M58 66 L70 99 M40 70 V96" stroke-width="4"/><path d="M4 40 C5 62 22 72 40 72 C58 72 75 62 76 40 Z" fill="#c8232c"/><path d="M2 36 H78 V42 H2 Z" fill="#454b57"/></g><path d="M12 33 C12 28 24 28 24 33 V36 H12 Z M28 32 C28 27 40 27 40 32 V36 H28 Z" fill="#8a4a26" stroke="#3d1f0d" stroke-width="1.6"/><path d="M45 35 C45 30 68 30 68 35 Z" fill="#d9793a" stroke="#6d330f" stroke-width="1.6"/><path d="M12 48 C14 57 20 62 26 65" fill="none" stroke="#ff9a8f" stroke-width="3" stroke-linecap="round"/>');
/** A table with a cloth, a cake, red soda and a pie: 200 x 60. */
const TABLE = svg('0 0 200 60', '<path d="M18 20 L10 60 M182 20 L190 60" stroke="#5b3a1c" stroke-width="6" stroke-linecap="round"/><path d="M2 16 H198 L194 42 L182 34 L166 43 L150 34 L134 43 L118 34 L102 43 L86 34 L70 43 L54 34 L38 43 L22 34 L6 42 Z" fill="#fff8ea" stroke="#8a2028" stroke-width="2" stroke-linejoin="round"/><path d="M14 17 V37 M46 17 V38 M78 17 V38 M110 17 V38 M142 17 V38 M174 17 V38" stroke="#c8232c" stroke-width="7" opacity="0.8"/><g stroke="#5c0d14" stroke-width="1.8" stroke-linejoin="round"><path d="M78 16 V-4 C78 -8 118 -8 118 -4 V16 Z" fill="#a31824"/><path d="M78 -3 C84 3 90 -1 96 3 C103 -1 110 3 118 -3 C118 -10 78 -10 78 -3 Z" fill="#fff8ea"/><path d="M78 6 H118" stroke="#fff8ea" stroke-width="3"/></g><g stroke="#5c0d14" stroke-width="1.6"><path d="M30 16 V0 H40 V16 Z M46 16 V2 H56 V16 Z" fill="#e0313c"/><path d="M36 0 L39 -9 M52 2 L55 -7" stroke="#fff8ea" stroke-width="2"/></g><path d="M140 16 C138 6 176 6 174 16 Z" fill="#e0a94e" stroke="#6d480c" stroke-width="1.8"/><path d="M148 9 L156 16 M158 8 L166 16 M166 9 L156 16 M156 8 L148 16" stroke="#6d480c" stroke-width="1.4"/>');

export function playCookout(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-cookout', COOKOUT_MS, (scene, view, floor) => {
    const plan = planCookout(view, floor);
    const { lights, grill, table } = plan;
    const cord = document.createElement('div');
    cord.className = 'june-lights';
    cord.style.cssText = `left:${lights.left}px;top:${lights.y.toFixed(1)}px;width:${lights.width.toFixed(1)}px;height:${(lights.sag * 2 + 30).toFixed(1)}px`;
    // Two swags, so the lights hang as over a yard.
    const half = lights.width / 2;
    const hang = (share: number) => 4 * lights.sag * ((share * 2) % 1) * (1 - ((share * 2) % 1));
    cord.innerHTML = `<svg width="${lights.width.toFixed(1)}" height="${(lights.sag * 2 + 30).toFixed(1)}" aria-hidden="true" focusable="false"><path d="M0 2 Q${(half / 2).toFixed(1)} ${(lights.sag * 2 + 2).toFixed(1)} ${half.toFixed(1)} 2 Q${(half * 1.5).toFixed(1)} ${(lights.sag * 2 + 2).toFixed(1)} ${lights.width.toFixed(1)} 2" fill="none" stroke="#17191f" stroke-width="2.2"/></svg>`;
    scene.append(cord);
    const sounds: SoundCue[] = [];
    for (let index = 0; index < lights.count; index += 1) {
      const share = (index + 0.5) / lights.count;
      const bulb = document.createElement('i');
      bulb.className = 'june-bulb';
      bulb.style.cssText = `left:${(lights.width * share - lights.size / 2).toFixed(1)}px;top:${(hang(share) + 3).toFixed(1)}px;width:${lights.size.toFixed(1)}px;height:${(lights.size * 1.2).toFixed(1)}px;--bulb:${['#ffd75e', '#ff6b5e', '#ffffff', '#8fb4ff'][index % 4]}`;
      cord.append(bulb);
      const at = 500 + index * Math.min(130, 2000 / lights.count);
      animate(bulb, [{ opacity: 0.25, filter: 'brightness(0.5)' }, { opacity: 1, filter: 'brightness(1.3)', offset: 0.5 }, { opacity: 1, filter: 'none' }], at, 380);
      if (index % 4 === 0) sounds.push({ at, sound: 'candle' });
    }
    const paint = besideMowzer(2 * plan.cats.length, random) - 1;
    const flying: (() => void)[] = [];
    for (const [index, { x, height, foot }] of plan.cats.entries()) {
      const cat = stand(scene, 'june-cat', x, foot, height * SITTING, height, dressedCat(paint + 1 + index * 2, treatInPaw(catCoat(paint + 1 + index * 2), TREATS[index % 2]!, AT_TABLE), 'happy', 'up', { front: 'left' }));
      riseUp(cat, 700 + index * 170, 600, (floor - foot) / height);
      // Off the grill and into its paw, which it holds up for it (owner, 2027-01-01).
      const caught = 2500 + index * 420;
      const bites = [caught + 800 + index * 120, caught + 2000 + index * 120];
      eatTreat(cat, bites, COOKOUT_MS, caught);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index % 2 === 0 ? 4 : -4}deg` }, { rotate: '0deg' }], caught + 250, 1300, 'ease-in-out', 3);
      const size = (height / 64) * 0.42;
      const paw = { x: x + ((AT_TABLE[0] - 25) / 50) * height * SITTING, y: foot - height + (AT_TABLE[1] / 64) * height };
      const top = { x: grill.x - grill.height * 0.12 + ((index + 0.5) / plan.cats.length - 0.5) * grill.height * 0.36, y: floor - grill.height * 0.6 * 0.66 };
      flying.push(() => {
        // Its paw end is where the box turns: 82 of 110 down.
        const box = stand(scene, 'cookout-treat', paw.x, paw.y + 28 * size, 60 * size, 110 * size, treatSvg(TREATS[index % 2]!));
        box.style.transformOrigin = '50% 74.5%';
        const from = `translate(${(top.x - paw.x).toFixed(1)}px, ${(top.y - paw.y).toFixed(1)}px)`;
        const high = `translate(${((top.x - paw.x) * 0.45).toFixed(1)}px, ${(Math.min(0, top.y - paw.y) - height * 0.55).toFixed(1)}px)`;
        animate(box, [
          { transform: `${from} rotate(-78deg) scale(0.9)`, opacity: 0 },
          { transform: `${from} rotate(-78deg) scale(0.9)`, opacity: 1, offset: 0.12 },
          { transform: `${from} rotate(-78deg) scale(0.9)`, opacity: 1, offset: 0.66, easing: 'cubic-bezier(0.2, 0.6, 0.6, 1)' },
          { transform: `${high} rotate(160deg)`, opacity: 1, offset: 0.84, easing: 'cubic-bezier(0.4, 0, 0.8, 0.4)' },
          { transform: 'translate(0, 0) rotate(360deg)', opacity: 1, offset: 0.999 },
          { transform: 'translate(0, 0) rotate(360deg)', opacity: 0 },
        ], 1000 + index * 60, caught - 1000 - index * 60);
      });
      sounds.push({ at: caught - 480, sound: 'swish' }, { at: caught, sound: 'pop' }, ...bitesHeard(bites).map((at): SoundCue => ({ at, sound: 'chomp' })));
    }
    riseUp(stand(scene, 'june-table', table.x, floor, table.width, table.width * 0.3, TABLE), 300, 700, 0.3);
    const cook = stand(scene, 'june-cat', grill.x + grill.height * 0.1, floor, grill.height * 0.9 * SITTING, grill.height * 0.9, dressedCat(MOWZER, '<path d="M14 8 C8 6 8 -5 16 -5 C18 -12 32 -12 34 -5 C42 -5 42 6 36 8 L35 13 H15 Z" fill="#ffffff" stroke="#8f98a8" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 36 C13 44 13 52 15 58 H35 C37 52 37 44 35 36 Z" fill="#ffffff" stroke="#8f98a8" stroke-width="1.4"/>'));
    riseUp(cook, 500, 600, 0.2);
    animate(cook, [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 1500, 1500, 'ease-in-out', 4);
    const tall = grill.height * 0.6;
    riseUp(stand(scene, 'june-grill', grill.x - grill.height * 0.12, floor, tall * 0.8, tall, GRILL), 300);
    for (const fly of flying) fly();
    for (let puff = 0; puff < 9; puff += 1) {
      burst(scene, 'june-smoke', { x: grill.x - grill.height * 0.12 + (random() - 0.5) * tall * 0.4, y: floor - tall * lerp(0.95, 1.5, random()) }, tall * 0.5, 1200 + puff * 650, 1500, [0.3, 0.8, 1.5]);
    }
    for (let at = 1100; at < COOKOUT_MS - 1500; at += 1500) sounds.push({ at, sound: 'crackle' });
    // They smell what is on the grill.
    return [...sounds.sort((a, b) => a.at - b.at), { at: 3100, voice: 'meow', rate: 1, level: 0.5 }, { at: 4700, voice: 'trill', rate: 1, level: 0.45 }];
  });
}
