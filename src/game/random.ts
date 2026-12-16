import { FNV_OFFSET, fnvMixWord } from './hash';

export type Random = () => number;

/** Small fast seeded random number generator. */
export function mulberry32(seed: number): Random {
  let a = seed >>> 0;
  return function random(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A fresh 32-bit seed for a new board. It mixes 128 bits from the device's
 * secure random source with the clock, and uses Math.random only when secure
 * randomness is not available. Two boards made at the same moment still get
 * different seeds. The stored seed is 32 bits because the share code has a
 * 32-bit field.
 */
export function randomSeed(): number {
  let seed = FNV_OFFSET;
  let secure = false;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const words = crypto.getRandomValues(new Uint32Array(4));
    for (const word of words) {
      seed = fnvMixWord(seed, word);
      seed ^= seed >>> 15;
    }
    secure = true;
  }
  const now = Date.now() >>> 0;
  const clock = Math.floor(
    (typeof performance !== 'undefined' ? performance.now() : 0) * 1000,
  ) >>> 0;
  seed = Math.imul(seed ^ now, 0x85ebca6b);
  seed = Math.imul(seed ^ clock, 0xc2b2ae35);
  // Keep Math.random for the fallback only. Some effects use its sequence.
  if (!secure) seed ^= Math.floor(Math.random() * 0x100000000) >>> 0;
  seed ^= seed >>> 16;
  seed = Math.imul(seed, 0x7feb352d);
  seed ^= seed >>> 15;
  return seed >>> 0;
}

/**
 * A random stream from four 32 bit words: 128 bits of state in all. Different
 * words with the same low bits still give different streams, so a long seed can
 * feed every bit it has into the board.
 */
export function sfc32(a0: number, b0: number, c0: number, d0: number): Random {
  let a = a0 | 0;
  let b = b0 | 0;
  let c = c0 | 0;
  let d = d0 | 0;
  return function random(): number {
    const t = (a + b + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = ((c << 21) | (c >>> 11)) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], random: Random): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const value = result[i];
    const other = result[j];
    if (value !== undefined && other !== undefined) {
      result[i] = other;
      result[j] = value;
    }
  }
  return result;
}
