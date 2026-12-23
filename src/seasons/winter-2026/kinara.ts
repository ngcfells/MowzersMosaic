/**
 * Kwanzaa's win effect: the kinara stands on the win sheet and its seven candles are lit one by one, as on the seven
 * days, each with the name of its principle. It is shown with respect: no cat comes to it and nothing touches it.
 *
 * The black candle, Umoja, is in the middle and is lit first. The three red ones are on its left and the three green
 * ones on its right. In the order of the principles red and green take turns, from the middle outwards.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import { animate, fixedBox, whenSheetOpens } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';

export interface Candle {
  principle: string;
  meaning: string;
  color: 'black' | 'red' | 'green';
  /** From -3, the far left, to 3, the far right. */
  place: number;
}

/** In the order they are lit. */
export const CANDLES: readonly Candle[] = [
  { principle: 'Umoja', meaning: 'Unity', color: 'black', place: 0 },
  { principle: 'Kujichagulia', meaning: 'Self-determination', color: 'red', place: -1 },
  { principle: 'Ujima', meaning: 'Collective work and responsibility', color: 'green', place: 1 },
  { principle: 'Ujamaa', meaning: 'Cooperative economics', color: 'red', place: -2 },
  { principle: 'Nia', meaning: 'Purpose', color: 'green', place: 2 },
  { principle: 'Kuumba', meaning: 'Creativity', color: 'red', place: -3 },
  { principle: 'Imani', meaning: 'Faith', color: 'green', place: 3 },
];

export const FIRST_LIGHT = 700;
export const LIGHT_EVERY = 950;
/** All seven burn for a while; then it goes, so the finished picture is in view. */
export const KINARA_MS = FIRST_LIGHT + LIGHT_EVERY * 7 + 3000;
const FADE_MS = 700;

/** The drawing: 260 x 190, with the flames' room at the top. */
const DRAWING = { width: 260, height: 190 };
const FLAME_Y = 40;
/** The words take this much height above the flames. */
const WORDS = 54;

export interface KinaraPlan {
  x: number;
  /** The top of the drawing, and its size. */
  top: number;
  width: number;
  height: number;
  /** The middle of the words, above the flames. */
  wordsY: number;
}

/** `floor` is the top of the win sheet, which it stands on. */
export function planKinara(view: Size, floor: number): KinaraPlan {
  const room = floor - WORDS - 8;
  const height = clamp(Math.min(room, (view.width * 0.86 * DRAWING.height) / DRAWING.width), 90, 300);
  const width = (height * DRAWING.width) / DRAWING.height;
  const top = Math.max(WORDS + 4, floor - height);
  return { x: view.width / 2, top, width, height, wordsY: Math.max(WORDS / 2 + 2, top + (height * FLAME_Y) / DRAWING.height - height * 0.17 - WORDS / 2) };
}

export function kinaraSounds(): SoundCue[] {
  return CANDLES.map((_, index) => ({ at: FIRST_LIGHT + index * LIGHT_EVERY, sound: 'candle' as const }));
}

const WAX = { black: ['#2b2724', '#55504b'], red: ['#c01f2e', '#e8606a'], green: ['#1f7a3d', '#58b077'] } as const;
const candleX = (place: number) => 130 + place * 34;
/** The holder steps up to the middle, so the candles do too. */
const candleFoot = (place: number) => 118 + Math.abs(place) * 9;

function kinaraSvg(): string {
  const candles = CANDLES.map(({ color, place }) => {
    const x = candleX(place);
    const foot = candleFoot(place);
    const [wax, shine] = WAX[color];
    return (
      `<rect x="${x - 6.5}" y="${foot - 60}" width="13" height="62" rx="2.5" fill="${wax}" stroke="#1c1613" stroke-width="1.6"/>` +
      `<path d="M${x - 2.8} ${foot - 55} V${foot - 8}" stroke="${shine}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${x} ${foot - 60} v-6" stroke="#1c1613" stroke-width="1.8" stroke-linecap="round"/>`
    );
  }).join('');
  const steps = [-3, -2, -1, 0, 1, 2, 3]
    .map((place) => {
      const x = candleX(place);
      const y = candleFoot(place);
      return `<path d="M${x - 14} ${y} H${x + 14} L${x + 11} ${y + 12} H${x - 11} Z" fill="#8a5227"/>`;
    })
    .join('');
  return (
    `<svg viewBox="0 0 ${DRAWING.width} ${DRAWING.height}" aria-hidden="true" focusable="false">${candles}` +
    '<g stroke="#2f1a0c" stroke-width="1.8" stroke-linejoin="round">' +
    // The holder: one carved piece of wood, with a woven pattern along it.
    '<path d="M18 154 L130 126 L242 154 L230 170 H150 L156 184 H104 L110 170 H30 Z" fill="#7a4520"/>' +
    `${steps}</g>` +
    '<path d="M40 161 L52 155 L64 161 L76 155 L88 161 L100 155 L112 161 L124 155 L136 161 L148 155 L160 161 L172 155 L184 161 L196 155 L208 161 L220 155" fill="none" stroke="#e8b531" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
    '</svg>'
  );
}

const FLAME_SVG =
  '<svg viewBox="0 0 20 34" aria-hidden="true" focusable="false">' +
  '<path d="M10 1 C11 9 18 14 18 23 C18 30 14.4 33 10 33 C5.6 33 2 30 2 23 C2 15 9 11 10 1 Z" fill="#f5a623"/>' +
  '<path d="M10 13 C11 18 14.6 21 14.6 26 C14.6 30 12.6 32 10 32 C7.4 32 5.4 30 5.4 26 C5.4 21 9.4 19 10 13 Z" fill="#fff0b0"/></svg>';

/** Draws it and lights the candles. `sound` plays a cue at once. */
export function playKinara(layer: HTMLElement, view: Size, sound: (name: SoundCue['sound']) => void): void {
  whenSheetOpens(layer, (sheet) => {
    const plan = planKinara(view, sheet ? sheet.top : view.height * 0.72);
    const unit = plan.width / DRAWING.width;
    const group = document.createElement('div');
    group.className = 'kinara';
    layer.append(group);
    const glow = fixedBox('kinara-glow', plan.x, plan.top + plan.height * 0.35, plan.width * 1.5, plan.height * 1.5);
    const stand = fixedBox('kinara-stand', plan.x, plan.top + plan.height / 2, plan.width, plan.height);
    stand.innerHTML = kinaraSvg();
    group.append(glow, stand);
    animate(stand, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 0, 500, 'ease-out');
    const lit = CANDLES.length * LIGHT_EVERY;
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], FIRST_LIGHT, lit, 'ease-in');

    const words = (principle: string, meaning: string, from: number, to: number) => {
      const card = document.createElement('div');
      card.className = 'kinara-words';
      card.style.top = `${plan.wordsY.toFixed(1)}px`;
      const name = document.createElement('strong');
      name.textContent = principle;
      card.append(name);
      if (meaning) {
        const line = document.createElement('span');
        line.textContent = meaning;
        card.append(line);
      }
      group.append(card);
      const soft = Math.min(0.2, 140 / (to - from));
      animate(card, [{ opacity: 0 }, { opacity: 1, offset: soft }, { opacity: 1, offset: 1 - soft }, { opacity: 0 }], from, to - from);
    };

    for (const [index, { principle, meaning, place }] of CANDLES.entries()) {
      const at = FIRST_LIGHT + index * LIGHT_EVERY;
      const flame = fixedBox('kinara-flame', plan.x + (candleX(place) - 130) * unit, plan.top + (candleFoot(place) - 80) * unit, 17 * unit, 29 * unit);
      flame.innerHTML = FLAME_SVG;
      group.append(flame);
      animate(flame, [{ opacity: 0, scale: '0.2' }, { opacity: 1, scale: '1.25', offset: 0.6 }, { opacity: 1, scale: '1' }], at, 420, 'ease-out');
      // It flickers, each a little out of step with the others.
      animate(
        flame.firstElementChild!,
        [{ transform: 'scaleY(1) skewX(0deg)' }, { transform: 'scaleY(1.07) skewX(2.5deg)' }, { transform: 'scaleY(0.95) skewX(-2deg)' }, { transform: 'scaleY(1) skewX(0deg)' }],
        at,
        620 + ((index * 97) % 240),
        'ease-in-out',
        Math.ceil((KINARA_MS - at) / 620),
      );
      words(principle, meaning, at, at + LIGHT_EVERY);
      window.setTimeout(() => {
        if (group.isConnected) sound('candle');
      }, at);
    }
    words('Happy Kwanzaa!', '', FIRST_LIGHT + lit, KINARA_MS);
    animate(group, [{ opacity: 1 }, { opacity: 0 }], KINARA_MS - FADE_MS, FADE_MS, 'ease-in', 1, 'forwards');
  });
}
