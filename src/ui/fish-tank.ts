/**
 * The fish tank for the new-puzzle shuffle.
 *
 * Fish swim across the board from one side, bobbing as they go, and bubbles rise where
 * they pass. The tiles are nudged by the same wind wave that a plain flying-tiles
 * shuffle uses, so this effect only has to draw the water.
 *
 * The planner is pure (an area and a random source in, timings out) so it can be
 * tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { clamp, type Box } from './sweep';

export const FISH_TANK_MS = 2400;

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
  duration: number;
  fishes: TankFish[];
  bubbles: TankBubble[];
  sounds: SoundCue[];
}

const FISH_COLORS = 5;

export function planFishTank(
  side: 'left' | 'right',
  area: Box,
  random: () => number = Math.random,
): FishTankPlan {
  const width = Math.max(120, area.right - area.left);
  const height = Math.max(120, area.bottom - area.top);
  const toward = side === 'left' ? 1 : -1;
  const from = side === 'left' ? area.left - 90 : area.right + 90;
  const distance = width + 200;

  const count = Math.round(clamp(width / 150, 4, 7));
  const fishes: TankFish[] = [];
  for (let index = 0; index < count; index += 1) {
    const spread = index / Math.max(1, count - 1);
    const size = 52 + random() * 46;
    fishes.push({
      x: from,
      y: area.top + height * (0.12 + spread * 0.76) + (random() - 0.5) * 30,
      travel: toward * (distance * (0.8 + random() * 0.2)),
      size,
      delay: Math.round(random() * 600),
      duration: Math.round(1150 + random() * 650),
      color: Math.floor(random() * FISH_COLORS) % FISH_COLORS,
    });
  }

  const bubbles: TankBubble[] = [];
  const bubbleCount = Math.round(clamp(width / 70, 8, 16));
  for (let index = 0; index < bubbleCount; index += 1) {
    const delay = Math.round(150 + random() * 1100);
    bubbles.push({
      x: area.left + width * (0.05 + random() * 0.9),
      y: area.top + height * (0.45 + random() * 0.5),
      rise: 90 + random() * height * 0.4,
      drift: (random() - 0.5) * 50,
      size: 6 + random() * 8,
      delay,
      duration: Math.min(1100, FISH_TANK_MS - delay - 60),
    });
  }

  return {
    duration: FISH_TANK_MS,
    fishes,
    bubbles,
    sounds: [
      { at: 140, sound: 'bubble' },
      { at: 620, sound: 'bubble' },
      { at: 1120, sound: 'swish' },
      { at: 1380, sound: 'bubble' },
      { at: 1920, sound: 'bubble' },
    ],
  };
}

function fishColor(index: number): string {
  return (
    ['var(--tank-fish-1)', 'var(--tank-fish-2)', 'var(--tank-fish-3)', 'var(--tank-fish-4)', 'var(--tank-fish-5)'][
      index % FISH_COLORS
    ] ?? 'var(--tank-fish-1)'
  );
}

/** A fish seen from the side, facing right. CSS mirrors it when it swims left. */
function fishSvg(): string {
  return (
    '<svg class="tank-fish-svg" viewBox="0 0 120 64" preserveAspectRatio="xMidYMid meet" ' +
    'aria-hidden="true" focusable="false">' +
    '<path class="tank-fish-tail" d="M34 32 L8 10 L13 32 L8 54 Z"/>' +
    '<path class="tank-fish-fin" d="M52 15 L64 3 L75 15 Z"/>' +
    '<path class="tank-fish-fin" d="M50 50 L60 61 L70 50 Z"/>' +
    '<ellipse class="tank-fish-belly" cx="64" cy="32" rx="36" ry="20"/>' +
    '<path class="tank-fish-gill" d="M78 18 Q72 32 78 46"/>' +
    '<circle class="tank-fish-eye" cx="90" cy="26" r="4"/>' +
    '</svg>'
  );
}

/** Draw the tank on the shuffle layer. The CSS runs every animation from the values set here. */
export function playFishTank(layer: HTMLElement, plan: FishTankPlan): void {
  for (const fish of plan.fishes) {
    const element = document.createElement('span');
    element.className = 'tank-fish';
    element.classList.toggle('is-flipped', fish.travel < 0);
    element.style.left = `${Math.round(fish.x)}px`;
    element.style.top = `${Math.round(fish.y - fish.size * 0.26)}px`;
    element.style.setProperty('--size', `${Math.round(fish.size)}px`);
    element.style.setProperty('--travel', `${Math.round(fish.travel)}px`);
    element.style.setProperty('--delay', `${fish.delay}ms`);
    element.style.setProperty('--duration', `${fish.duration}ms`);
    element.style.setProperty('--fish', fishColor(fish.color));
    element.innerHTML = `<span class="tank-fish-wiggle">${fishSvg()}</span>`;
    layer.append(element);
  }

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
