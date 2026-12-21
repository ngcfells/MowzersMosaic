import { FNV_OFFSET, fnvMixWord } from './hash';
import type { OverlapRecipe } from './overlaps';
import { isBoardSide } from './types';

/**
 * A seed is a size and 30 hexadecimal characters, like
 * "10x16#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3". The characters alone rebuild the
 * board. The length and the letters keep it clearly apart from the decimal
 * seeds the Android Mosaic app shows.
 */
export const SEED_LENGTH = 30;

const SEED_PATTERN = new RegExp(`^[0-9a-f]{${SEED_LENGTH}}$`);

/**
 * Boards that need overlaps (Thoughtful and up) carry a one-letter recipe code after the size, like
 * "10x16e#3a7f…". The same seed text gives a different board with each recipe, so the code is part of the seed.
 * The letters are the initials of the level names the recipes had first; they stay, so old seeds keep working.
 * The newer recipes have letters of their own.
 * Seeds without a code (every seed made before overlap boards, and Relaxing boards) rebuild as they always did.
 */
const SEED_RECIPE_CODES: Record<OverlapRecipe, string> = {
  light: 't',
  steady: 'c',
  heavy: 'e',
  gap: 'i',
  near: 'p',
  chain: 'q',
  bridge: 'r',
  span: 's',
  // Benchmark 3. Not a to f (hex) or x (the size), so a seed always reads one way.
  ease: 'u',
  climb: 'v',
  stride: 'w',
  summit: 'y',
  // Benchmark 4.
  glide: 'g',
  hike: 'h',
  jolt: 'j',
  knot: 'k',
};

export function formatSeed(width: number, height: number, seed: string, recipe?: OverlapRecipe): string {
  return `${width}x${height}${recipe ? SEED_RECIPE_CODES[recipe] : ''}#${seed}`;
}

export interface ParsedSeed {
  width: number;
  height: number;
  seed: string;
  /** Present when the seed text carries a recipe code. */
  recipe?: OverlapRecipe;
}

/** Read "10x16#3a7f…" or "10x16e#3a7f…". Bare hex means a 10x16 board. */
export function parseSeedText(text: string): ParsedSeed | null {
  const trimmed = text.trim().toLowerCase();
  const match = /^(\d{1,2})x(\d{1,2})([tceipqrsuvwyghjk]?)#([0-9a-f]{30})$/.exec(trimmed);
  if (match) {
    const width = Number(match[1]);
    const height = Number(match[2]);
    if (!isBoardSide(width) || !isBoardSide(height)) return null;
    const code = match[3] ?? '';
    const recipe = (Object.keys(SEED_RECIPE_CODES) as OverlapRecipe[]).find((key) => SEED_RECIPE_CODES[key] === code);
    return { width, height, seed: match[4] ?? '', ...(recipe ? { recipe } : {}) };
  }
  if (SEED_PATTERN.test(trimmed)) {
    return { width: 10, height: 16, seed: trimmed };
  }
  return null;
}

const toHex = (value: number) => (value >>> 0).toString(16).padStart(8, '0');

/**
 * The next seed to try. It is a scramble of the last one, so seeds in a search
 * look unrelated to each other and to the seed the caller gave.
 */
export function nextSeedText(seed: string): string {
  let a = FNV_OFFSET;
  let b = 0x9e3779b9;
  let c = 0x85ebca6b;
  let d = 0xc2b2ae35;
  for (let index = 0; index < seed.length; index += 1) {
    const code = seed.charCodeAt(index);
    a = fnvMixWord(a, code);
    b = Math.imul(b + code, 0x7feb352d) ^ (b >>> 13);
    c = Math.imul(c ^ (code + index), 0x27d4eb2f) ^ (c >>> 11);
    d = Math.imul(d + (code << index % 8), 0x165667b1) ^ (d >>> 15);
  }
  a ^= a >>> 16;
  b ^= b >>> 15;
  c ^= c >>> 13;
  d ^= d >>> 14;
  return `${toHex(a)}${toHex(b)}${toHex(c)}${toHex(d)}`.slice(0, SEED_LENGTH);
}

/** Turn a 32-bit numeric seed into a stable 30-character hex seed. */
export function seedTextFromNumber(seed: number): string {
  return nextSeedText((seed >>> 0).toString(16).padStart(8, '0'));
}

/** A fresh 30 character seed from the device's secure random source. */
export function randomSeedText(): string {
  const bytes = new Uint8Array(SEED_LENGTH / 2);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  let text = '';
  for (const byte of bytes) text += byte.toString(16).padStart(2, '0');
  return text;
}
