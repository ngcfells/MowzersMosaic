/**
 * Small 32-bit text hashes. Each one is part of a stored or shared value (a
 * board's seed number), so their outputs must never change.
 */

export const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/** Plain FNV-1a. Used for pack picture seeds. */
export function fnv1a(text: string): number {
  let hash = FNV_OFFSET;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return hash >>> 0;
}

/** FNV-1a with an extra shift-mix per character. Used for seed-text boards. */
export function fnv1aMixed(text: string): number {
  let hash = FNV_OFFSET;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), FNV_PRIME);
    hash ^= hash >>> 15;
  }
  return hash >>> 0;
}

/** One FNV-1a step on a 32-bit word, for mixing numbers rather than text. */
export function fnvMixWord(hash: number, word: number): number {
  return Math.imul(hash ^ word, FNV_PRIME);
}

