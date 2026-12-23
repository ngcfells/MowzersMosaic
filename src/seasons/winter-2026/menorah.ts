/**
 * Hanukkah's win effect: the menorah stands on the win sheet on the eighth night, and its candles are lit. It is shown
 * with respect: no cat comes to it and nothing touches it but its own helper candle.
 *
 * The helper candle (shamash) stands higher than the others and is lit first. It leaves its place, lights the eight from
 * our left to our right, the newest candle first, and goes back. (Chabad.org, My Jewish Learning, ReformJudaism.org.)
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import { animate, fixedBox, heldFrames, whenSheetOpens } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { lightFlame, showWords } from './candles';

/** The eight, by their place from our left, in the order they are lit. */
export const NIGHTS: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7];
export const HELPER_LIGHT = 700;
export const FIRST_NIGHT = 1700;
export const NIGHT_EVERY = 620;
const HELPER_BACK = FIRST_NIGHT + NIGHT_EVERY * 8 + 250;
export const MENORAH_MS = HELPER_BACK + 3200;
const FADE_MS = 700;

/** The drawing: 300 x 214, with the flames' room at the top. */
const DRAWING = { width: 300, height: 214 };
const GAP = 32;
const CANDLE = { width: 9, height: 34 };
/** The top of the eight candles' wicks, and of the helper's. */
export const WICK_Y = 58;
export const HELPER_WICK_Y = 34;
/** The words take this much height above the flames. */
const WORDS = 44;

/** Four on either side of the helper, which has the middle. */
export const nightX = (place: number): number => 150 + (place < 4 ? place - 4 : place - 3) * GAP;

export interface MenorahPlan {
  x: number;
  /** The top of the drawing, and its size. */
  top: number;
  width: number;
  height: number;
  wordsY: number;
}

/** `floor` is the top of the win sheet, which it stands on. */
export function planMenorah(view: Size, floor: number): MenorahPlan {
  const room = floor - WORDS - 8;
  const height = clamp(Math.min(room, (view.width * 0.9 * DRAWING.height) / DRAWING.width), 90, 310);
  const width = (height * DRAWING.width) / DRAWING.height;
  const top = Math.max(WORDS + 4, floor - height);
  return { x: view.width / 2, top, width, height, wordsY: Math.max(WORDS / 2 + 2, top - WORDS / 2) };
}

/** Where the helper candle is and how it leans, by its wick: it lights each candle with its flame at that candle's wick. */
export function helperWay(): { at: number; x: number; y: number; turn: number }[] {
  const home = { x: 150, y: HELPER_WICK_Y, turn: 0 };
  const way = [{ at: 0, ...home }, { at: HELPER_LIGHT + 500, ...home }];
  for (const place of NIGHTS) {
    const at = FIRST_NIGHT + place * NIGHT_EVERY;
    const there = { x: nightX(place) + 3, y: WICK_Y - 5, turn: -112 };
    way.push({ at: at - 60, ...there }, { at: at + 170, ...there });
    // Up and over to the next one.
    if (place < 7) way.push({ at: at + 330, x: there.x + GAP * 0.45, y: there.y - 12, turn: -104 });
  }
  way.push({ at: HELPER_BACK - 220, x: 190, y: HELPER_WICK_Y - 22, turn: -40 }, { at: HELPER_BACK + 150, ...home });
  return way;
}

function candle(x: number, wickY: number, wax: string): string {
  const top = wickY + 5;
  return (
    `<rect x="${x - CANDLE.width / 2}" y="${top}" width="${CANDLE.width}" height="${CANDLE.height}" rx="2" fill="${wax}" stroke="#2b3a6b" stroke-width="1.4"/>` +
    `<path d="M${x} ${top} v-5" stroke="#2b2724" stroke-width="1.6" stroke-linecap="round"/>`
  );
}

function menorahSvg(): string {
  const cupY = WICK_Y + 5 + CANDLE.height;
  const helperCup = HELPER_WICK_Y + 5 + CANDLE.height;
  const arms = [4, 3, 2, 1]
    .map((step) => `<path d="M${150 - step * GAP} ${cupY + 5} A${step * GAP} ${step * 21} 0 0 0 ${150 + step * GAP} ${cupY + 5}"/>`)
    .join('');
  const cup = (x: number, y: number) => `<path d="M${x - 9} ${y - 2} H${x + 9} L${x + 5} ${y + 8} H${x - 5} Z"/>`;
  return (
    `<svg viewBox="0 0 ${DRAWING.width} ${DRAWING.height}" aria-hidden="true" focusable="false">` +
    NIGHTS.map((place) => candle(nightX(place), WICK_Y, place % 2 === 0 ? '#f7faff' : '#5f8ee0')).join('') +
    // Each arm is drawn twice, so it has an outline.
    `<g fill="none" stroke="#6b4d0b" stroke-width="9.4" stroke-linecap="round">${arms}<path d="M150 ${helperCup + 6} V198"/></g>` +
    `<g fill="none" stroke="#dcae33" stroke-width="6.4" stroke-linecap="round">${arms}<path d="M150 ${helperCup + 6} V198"/></g>` +
    `<g fill="#dcae33" stroke="#6b4d0b" stroke-width="1.6" stroke-linejoin="round">${NIGHTS.map((place) => cup(nightX(place), cupY)).join('')}${cup(150, helperCup)}` +
    '<circle cx="150" cy="188" r="7"/><path d="M104 213 C108 201 130 197 150 197 C170 197 192 201 196 213 Z"/></g>' +
    '<path d="M118 207 C128 203 138 202 150 202" fill="none" stroke="#fbe9a8" stroke-width="2.4" stroke-linecap="round"/></svg>'
  );
}

/** Draws it and lights the candles. `sound` plays a cue at once. */
export function playMenorah(layer: HTMLElement, view: Size, sound: (name: SoundCue['sound']) => void): void {
  whenSheetOpens(layer, (sheet) => {
    const plan = planMenorah(view, sheet ? sheet.top : view.height * 0.72);
    const unit = plan.width / DRAWING.width;
    const left = plan.x - plan.width / 2;
    const group = document.createElement('div');
    group.className = 'menorah';
    layer.append(group);
    const glow = fixedBox('season-glow', plan.x, plan.top + plan.height * 0.3, plan.width * 1.4, plan.height * 1.4);
    const stand = fixedBox('menorah-stand', plan.x, plan.top + plan.height / 2, plan.width, plan.height);
    stand.innerHTML = menorahSvg();
    group.append(glow, stand);
    animate(stand, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 0, 500, 'ease-out');
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], HELPER_LIGHT, HELPER_BACK - HELPER_LIGHT, 'ease-in');

    const lit = (at: number) => {
      window.setTimeout(() => {
        if (group.isConnected) sound('candle');
      }, at);
    };
    for (const place of NIGHTS) {
      const at = FIRST_NIGHT + place * NIGHT_EVERY;
      const flame = fixedBox('season-flame', left + nightX(place) * unit, plan.top + (WICK_Y - 11) * unit, 14 * unit, 24 * unit);
      group.append(flame);
      lightFlame(flame, at, MENORAH_MS, place);
      lit(at);
    }

    // The helper: its box is as wide as its candle, with the wick at the top middle, and turns about the wick.
    const helper = fixedBox('menorah-helper', left, plan.top + (CANDLE.height * unit) / 2, 12 * unit, (CANDLE.height + 6) * unit);
    helper.style.left = `${(left - 6 * unit).toFixed(1)}px`;
    helper.style.top = `${plan.top.toFixed(1)}px`;
    helper.innerHTML = `<svg viewBox="0 0 12 ${CANDLE.height + 6}" aria-hidden="true" focusable="false">${candle(6, 0, '#f7faff')}</svg>`;
    const fire = document.createElement('div');
    fire.className = 'season-flame menorah-helper-flame';
    fire.style.cssText = `width:${(14 * unit).toFixed(1)}px;height:${(24 * unit).toFixed(1)}px;left:${(-unit).toFixed(1)}px;top:${(-23 * unit).toFixed(1)}px`;
    helper.append(fire);
    group.append(helper);
    lightFlame(fire, HELPER_LIGHT, MENORAH_MS, 8);
    lit(HELPER_LIGHT);
    const way = helperWay();
    animate(
      helper,
      heldFrames(way.map(({ at, x, y, turn }) => ({
        offset: at / MENORAH_MS,
        transform: `translate(${(x * unit).toFixed(1)}px, ${(y * unit).toFixed(1)}px) rotate(${turn}deg)`,
        easing: 'ease-in-out',
      }))),
      0,
      MENORAH_MS,
    );
    // Its flame burns upwards however it leans.
    animate(fire, heldFrames(way.map(({ at, turn }) => ({ offset: at / MENORAH_MS, rotate: `${-turn}deg`, easing: 'ease-in-out' }))), 0, MENORAH_MS);
    animate(helper, [{ opacity: 0 }, { opacity: 1 }], 0, 500, 'ease-out');
    showWords(group, plan.wordsY, 'Happy Hanukkah!', '', HELPER_BACK + 100, MENORAH_MS, 'is-hanukkah');
    animate(group, [{ opacity: 1 }, { opacity: 0 }], MENORAH_MS - FADE_MS, FADE_MS, 'ease-in', 1, 'forwards');
  });
}
