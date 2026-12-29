/**
 * The fish tank for the new-puzzle shuffle.
 *
 * Fish swim slowly across the board, bobbing as they go, and bubbles rise where they
 * pass. The tiles are nudged by the same wave that the leaf gust uses,
 * stretched to the tank's own length, so this effect only has to draw the water.
 *
 * Variants:
 * - staggered: the fish come in one after another, in no particular order of height.
 * - school: a school of small fish swims in together.
 * - parade: a few big fish cross in single file.
 * - both-ways: fish come in turn from both sides and pass each other.
 * - chase: small fish hurry across with a shark behind them.
 *
 * Every tank has one catfish: a fish with the head of a cat.
 *
 * The planner is pure (an area and a random source in, timings out) so it can be
 * tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { catCoat, catFace } from './pets';
import { clamp, type Box } from './sweep';
import type { ShuffleVariant } from './variants';

export type FishVariant = ShuffleVariant<'fish'>;
export type FishShape = 'classic' | 'angel' | 'puffer' | 'slim' | 'shark' | 'catfish';

/** How long each kind of tank runs. */
export const FISH_TANK_MS: Record<FishVariant, number> = {
  staggered: 6600,
  school: 5400,
  parade: 7000,
  'both-ways': 6600,
  chase: 6000,
};

export interface TankFish {
  /** Where the fish enters, in page pixels. */
  x: number;
  y: number;
  /** How far it swims: positive to the right, negative to the left. */
  travel: number;
  size: number;
  delay: number;
  duration: number;
  /** Which fish colour to use, 0 to 4. */
  color: number;
  shape: FishShape;
}

export interface TankBubble {
  x: number;
  y: number;
  /** How far the bubble climbs, in pixels; it is drawn as a negative translate. */
  rise: number;
  drift: number;
  size: number;
  delay: number;
  duration: number;
}

export interface FishTankPlan {
  variant: FishVariant;
  duration: number;
  fishes: TankFish[];
  bubbles: TankBubble[];
  sounds: SoundCue[];
}

const FISH_COLORS = 5;
const ROOMY_SCALE = 1.3;
const SMALL_SHAPES: readonly FishShape[] = ['classic', 'angel', 'puffer', 'slim'];

export function planFishTank(
  side: 'left' | 'right',
  area: Box,
  random: () => number = Math.random,
  variant: FishVariant = 'staggered',
  /** A computer's screen, where the fish are drawn a little larger. */
  roomy = false,
  /** The board's scale (sceneScale in scenes.ts): the big fish keep their size against the squares. */
  boardScale = 1,
): FishTankPlan {
  const width = Math.max(120, area.right - area.left);
  const height = Math.max(120, area.bottom - area.top);
  const duration = FISH_TANK_MS[variant];
  const fishes: TankFish[] = [];
  // The parade's fish and the shark are big already.
  // The board's scale too (sceneScale), held at 1.5 so the biggest fish still fit a Small board.
  const scale = (roomy && variant !== 'parade' && variant !== 'chase' ? ROOMY_SCALE : 1) * Math.min(boardScale, 1.5);

  /** One fish: `lane` is how far down the board it swims, 0 to 1. */
  const add = (
    from: 'left' | 'right',
    lane: number,
    baseSize: number,
    delay: number,
    crossing: number,
    shape: FishShape,
  ): void => {
    // It starts and ends well clear of the board, so it never pops in or out on it.
    const size = baseSize * scale;
    const off = size + 24;
    fishes.push({
      x: from === 'left' ? area.left - off : area.right + off - size,
      y: area.top + height * lane,
      travel: (from === 'left' ? 1 : -1) * (width + off * 2 - size),
      size,
      delay: Math.round(delay),
      // Every fish is off the board before the new one arrives.
      duration: Math.round(Math.min(crossing, duration - delay - 40)),
      color: Math.floor(random() * FISH_COLORS) % FISH_COLORS,
      shape,
    });
  };
  const anyShape = (): FishShape =>
    SMALL_SHAPES[Math.floor(random() * SMALL_SHAPES.length) % SMALL_SHAPES.length] ?? 'classic';
  const other = side === 'left' ? 'right' : 'left';
  const big = clamp(width / 4.5, 74, 130);

  if (variant === 'school') {
    const shape = anyShape();
    const count = Math.round(clamp(width / 55, 7, 12));
    for (let index = 0; index < count; index += 1) {
      const column = index % 3;
      add(
        side,
        clamp(0.2 + (index / (count - 1)) * 0.55 + (random() - 0.5) * 0.06, 0.06, 0.9),
        34 + random() * 14,
        column * 230 + random() * 180,
        4100 + random() * 400,
        shape,
      );
    }
    // The catfish tags along behind the school, as if it were not hungry at all.
    add(side, 0.42 + random() * 0.15, 92, 1000, 4200, 'catfish');
  } else if (variant === 'parade') {
    const lane = 0.35 + random() * 0.25;
    for (let index = 0; index < 4; index += 1) {
      add(side, lane + (index % 2 === 0 ? -0.05 : 0.05), big, 150 + index * 900, 3900, index === 1 ? 'catfish' : anyShape());
    }
  } else if (variant === 'chase') {
    const lane = 0.3 + random() * 0.3;
    for (let index = 0; index < 4; index += 1) {
      add(
        side,
        lane + (index - 1.5) * 0.09,
        38 + random() * 10,
        120 + index * 260,
        3500,
        'slim',
      );
    }
    add(side, lane, big * 1.5, 1900, 3800, 'shark');
    // Well out of the shark's way.
    add(side, lane > 0.45 ? lane - 0.3 : lane + 0.32, 92, 700, 4600, 'catfish');
  } else {
    // One after another. The order of the lanes is mixed, so it does not read as a staircase.
    const count = Math.round(clamp(width / 80, 6, 9));
    const step = (duration - 3900) / (count - 1);
    for (let index = 0; index < count; index += 1) {
      const lane = 0.08 + (((index * 5 + 2) % count) / (count - 1)) * 0.78;
      const cat = index === 2;
      add(
        variant === 'both-ways' && index % 2 === 1 ? other : side,
        lane,
        cat ? 96 : 52 + random() * 46,
        80 + index * step + random() * step * 0.4,
        3200 + random() * 600,
        cat ? 'catfish' : anyShape(),
      );
    }
  }

  const bubbles: TankBubble[] = [];
  const bubbleCount = Math.round(clamp(width / 40, 12, 26));
  for (let index = 0; index < bubbleCount; index += 1) {
    const delay = Math.round(150 + ((index + random()) / bubbleCount) * (duration - 1600));
    bubbles.push({
      x: area.left + width * (0.05 + random() * 0.9),
      y: area.top + height * (0.45 + random() * 0.5),
      rise: 90 + random() * height * 0.4,
      drift: (random() - 0.5) * 50,
      size: 6 + random() * 8,
      delay,
      duration: Math.min(1900, duration - delay - 60),
    });
  }

  const sounds: SoundCue[] = [{ at: Math.round(duration * 0.45), sound: 'swish' }];
  for (let at = 140; at < duration - 900; at += 900) sounds.push({ at, sound: 'bubble' });
  sounds.sort((a, b) => a.at - b.at);

  return { variant, duration, fishes, bubbles, sounds };
}

function fishColor(index: number): string {
  return `var(--tank-fish-${(index % FISH_COLORS) + 1})`;
}

const FISH_BODIES: Record<Exclude<FishShape, 'catfish'>, string> = {
  classic:
    '<path class="tank-fish-tail" d="M34 32 L8 10 L13 32 L8 54 Z"/>' +
    '<path class="tank-fish-fin" d="M52 15 L64 3 L75 15 Z"/>' +
    '<path class="tank-fish-fin" d="M50 50 L60 61 L70 50 Z"/>' +
    '<ellipse class="tank-fish-belly" cx="64" cy="32" rx="36" ry="20"/>' +
    '<path class="tank-fish-gill" d="M78 18 Q72 32 78 46"/>' +
    '<circle class="tank-fish-eye" cx="90" cy="26" r="4"/>',
  // Tall, with long swept fins and stripes.
  angel:
    '<path class="tank-fish-tail" d="M36 32 L16 16 L21 32 L16 48 Z"/>' +
    '<path class="tank-fish-fin" d="M78 14 L40 -14 L48 20 Z"/>' +
    '<path class="tank-fish-fin" d="M78 50 L40 78 L48 44 Z"/>' +
    '<path class="tank-fish-belly" d="M32 32 Q60 -4 98 32 Q60 68 32 32 Z"/>' +
    '<path class="tank-fish-stripe" d="M58 15 Q54 32 58 49 M74 16 Q70 32 74 48"/>' +
    '<circle class="tank-fish-eye" cx="87" cy="28" r="3.6"/>',
  // Round, with little spines.
  puffer:
    '<path class="tank-fish-tail" d="M32 32 L14 20 L18 32 L14 44 Z"/>' +
    '<path class="tank-fish-fin" d="M42 12 L38 0 L52 5 L58 -6 L66 4 L78 -3 L79 9 L92 8 L88 18 Z"/>' +
    '<path class="tank-fish-fin" d="M42 52 L38 64 L52 59 L58 70 L66 60 L78 67 L79 55 L92 56 L88 46 Z"/>' +
    '<circle class="tank-fish-belly" cx="64" cy="32" r="30"/>' +
    '<path class="tank-fish-fin" d="M58 34 L44 28 L46 44 Z"/>' +
    '<circle class="tank-fish-eye" cx="80" cy="24" r="5"/>' +
    '<path class="tank-fish-gill" d="M86 38 Q91 40 93 36"/>',
  slim:
    '<path class="tank-fish-tail" d="M24 32 L2 18 L9 32 L2 46 Z"/>' +
    '<path class="tank-fish-fin" d="M46 21 L58 10 L72 21 Z"/>' +
    '<path class="tank-fish-belly" d="M18 32 Q60 8 114 32 Q60 56 18 32 Z"/>' +
    '<path class="tank-fish-stripe" d="M30 32 L92 32"/>' +
    '<circle class="tank-fish-eye" cx="99" cy="29" r="3.2"/>',
  // A friendly shark, grey whatever colour it is given.
  shark:
    '<path class="tank-shark-fin" d="M18 32 L-4 4 L4 32 L-2 50 Z"/>' +
    '<path class="tank-shark-fin" d="M50 18 L58 -6 L76 18 Z"/>' +
    '<path class="tank-shark-back" d="M10 32 Q60 4 118 28 Q110 50 62 48 Q32 46 10 32 Z"/>' +
    '<path class="tank-shark-belly" d="M22 36 Q62 44 114 34 Q106 50 62 48 Q36 46 22 36 Z"/>' +
    '<path class="tank-shark-fin" d="M60 42 L46 62 L76 46 Z"/>' +
    '<path class="tank-fish-gill" d="M80 22 Q76 30 80 38 M86 22 Q82 30 86 38"/>' +
    '<path class="tank-shark-mouth" d="M94 39 Q103 42 110 35"/>' +
    '<circle class="tank-fish-eye" cx="99" cy="25" r="3"/>',
};

/** The catfish: a fish's scales, fins and tail, and a cat's head looking out at us. */
function catfishBody(paint: number): string {
  const coat = catCoat(paint);
  const stroke = `stroke="${coat.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const fin = coat.mark ?? coat.tabby?.stripe ?? coat.line;
  return (
    `<path d="M26 32 L2 10 Q10 32 2 56 Z" fill="${fin}" ${stroke}/>` +
    `<path d="M38 17 Q50 -4 72 10 L70 20 Z" fill="${fin}" ${stroke}/>` +
    `<path d="M48 48 L44 63 L64 52 Z" fill="${fin}" ${stroke}/>` +
    `<path d="M18 32 Q44 4 92 14 L94 50 Q46 62 18 32 Z" fill="${coat.fur}" ${stroke}/>` +
    `<path d="M36 25 q6 7 0 14 M48 20 q7 6 0 12 q7 6 0 12 M60 18 q7 7 0 14 q7 7 0 14" fill="none" stroke="${coat.line}" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>` +
    catFace(92, 32, 23, coat)
  );
}

/** A fish seen from the side, facing right. CSS mirrors it when it swims left. */
export function fishSvg(shape: FishShape, paint = 0): string {
  return (
    '<svg class="tank-fish-svg" viewBox="0 0 120 64" preserveAspectRatio="xMidYMid meet" ' +
    `aria-hidden="true" focusable="false">${shape === 'catfish' ? catfishBody(paint) : FISH_BODIES[shape]}</svg>`
  );
}

/** One fish on its way across; the CSS swims it from the values set here. */
export function tankFishElement(fish: TankFish): HTMLElement {
  const element = document.createElement('span');
  element.className = 'tank-fish';
  element.dataset.shape = fish.shape;
  element.classList.toggle('is-flipped', fish.travel < 0);
  element.style.left = `${Math.round(fish.x)}px`;
  element.style.top = `${Math.round(fish.y - fish.size * 0.26)}px`;
  element.style.setProperty('--size', `${Math.round(fish.size)}px`);
  element.style.setProperty('--travel', `${Math.round(fish.travel)}px`);
  element.style.setProperty('--delay', `${fish.delay}ms`);
  element.style.setProperty('--duration', `${fish.duration}ms`);
  element.style.setProperty('--fish', fishColor(fish.color));
  element.innerHTML = `<span class="tank-fish-wiggle">${fishSvg(fish.shape, fish.color)}</span>`;
  return element;
}

/** Draw the tank on the shuffle layer. */
export function playFishTank(layer: HTMLElement, plan: FishTankPlan): void {
  for (const fish of plan.fishes) layer.append(tankFishElement(fish));

  for (const bubble of plan.bubbles) {
    const element = document.createElement('span');
    element.className = 'tank-bubble';
    element.style.left = `${Math.round(bubble.x)}px`;
    element.style.top = `${Math.round(bubble.y)}px`;
    element.style.setProperty('--size', `${bubble.size.toFixed(1)}px`);
    element.style.setProperty('--rise', `${Math.round(bubble.rise)}px`);
    element.style.setProperty('--drift', `${Math.round(bubble.drift)}px`);
    element.style.setProperty('--delay', `${bubble.delay}ms`);
    element.style.setProperty('--duration', `${Math.round(bubble.duration)}ms`);
    layer.append(element);
  }
}
