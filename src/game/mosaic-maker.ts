import { fnv1aMixed } from './hash';
import { sfc32, shuffle, type Random } from './random';
import { SEED_LENGTH } from './seeds';
import { buildNeighborhoods, clueValuesFromSolution, type Neighborhoods } from './solver';

/**
 * Our own Mosaic maker, built on the method used by Simon Tatham's Mosaic (the
 * game inside the Android app T. Fells plays), written from scratch for this
 * app. No source from that project is copied here.
 *
 * The method, in four steps:
 *  1. Pick a random picture: every square is filled or clear by one coin toss.
 *  2. Write a clue in every square: the count of filled squares in its 3x3 area.
 *  3. Keep the picture only when the board can be finished by plain counting
 *     (the two rules in solver.ts), and when at least one clue can be read at
 *     once on an empty board.
 *  4. Hide clues. First hide every clue that did no work in the count. Then, in
 *     the aggressive mode her app defaults to, try to hide the rest one at a
 *     time, and keep a clue hidden only when the board still finishes.
 *
 * The seed is the same text her app shows, "10x16#618184324877093", but the
 * random stream is this app's own, so a seed rebuilds one exact board here. It
 * will not rebuild her app's board, because the two apps use different streams.
 */

export interface MakerOptions {
  width: number;
  height: number;
  /** Try to hide every clue that can be hidden. Her app defaults to this. */
  aggressive: boolean;
  /** Stop hiding once this many clues remain. Omit to hide as many as possible. */
  minClues?: number;
}

export interface MadeBoard {
  width: number;
  height: number;
  /** Clue numbers, -1 where a square has no clue. */
  clues: number[];
  /** The picture: 1 is a filled square. */
  filled: number[];
  clueCount: number;
}

const FILLED_SHARE = 0.5;
const MAX_PICTURES = 4000;

/**
 * The four 32 bit words of a seed text. The 30 hex characters are cut into four
 * groups, so every character changes exactly one word: the full 120 bits reach
 * the random stream, and two seeds that differ only in the last character make
 * different boards.
 */
export function seedWords(text: string): [number, number, number, number] {
  const clean = text
    .toLowerCase()
    .replace(/[^0-9a-f]/g, '')
    .padEnd(SEED_LENGTH, '0')
    .slice(0, SEED_LENGTH);
  const word = (start: number, length: number) => parseInt(clean.slice(start, start + length), 16) >>> 0;
  return [word(0, 8), word(8, 8), word(16, 8), word(24, 6)];
}

/** Make one board from a seed text, with every character of the text in play. */
export function makeBoardFromSeedText(
  text: string,
  options: MakerOptions,
  neighborhoods?: Neighborhoods,
): MadeBoard {
  const [a, b, c, d] = seedWords(text);
  return makeBoard(options, sfc32(a, b, c, d), neighborhoods);
}

/** A 32 bit number for a seed text, so the same text always matches. */
export function seedFromText(text: string): number {
  return fnv1aMixed(text);
}

function pictureFor(random: Random, width: number, height: number): number[] {
  const filled: number[] = [];
  for (let index = 0; index < width * height; index += 1) {
    filled.push(random() < FILLED_SHARE ? 1 : 0);
  }
  return filled;
}

interface CountResult {
  solved: boolean;
  /** True for every clue that settled at least one square. */
  worked: boolean[];
}

/**
 * Finish the board with plain counting only: a clue whose filled count equals
 * its number clears the rest of its area, and a clue whose filled count plus
 * its unknown count equals its number fills that area. Each clue is noted when
 * it settles at least one square; those notes say which clues are worth
 * keeping.
 */
export function countToFinish(
  clues: number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): CountResult {
  const total = width * height;
  const known = new Int8Array(total).fill(-1);
  const worked = new Array<boolean>(clues.length).fill(false);

  for (;;) {
    let progress = false;
    for (let clueIndex = 0; clueIndex < total; clueIndex += 1) {
      const clue = clues[clueIndex];
      if (clue === undefined || clue < 0) continue;
      const area = neighborhoods[clueIndex] ?? [];
      let filled = 0;
      let unknown = 0;
      for (const cell of area) {
        if (known[cell] === 1) filled += 1;
        else if (known[cell] === -1) unknown += 1;
      }
      if (unknown === 0) continue;
      if (filled === clue) {
        for (const cell of area) if (known[cell] === -1) known[cell] = 0;
        worked[clueIndex] = true;
        progress = true;
      } else if (filled + unknown === clue) {
        for (const cell of area) if (known[cell] === -1) known[cell] = 1;
        worked[clueIndex] = true;
        progress = true;
      }
    }
    if (!progress) break;
  }

  let solved = true;
  for (let index = 0; index < total; index += 1) {
    if (known[index] === -1) {
      solved = false;
      break;
    }
  }
  return { solved, worked };
}

function startsAtOnce(
  clues: number[],
  neighborhoods: Neighborhoods,
): boolean {
  for (let index = 0; index < clues.length; index += 1) {
    const clue = clues[index];
    if (clue === undefined || clue < 0) continue;
    const area = neighborhoods[index]?.length ?? 0;
    if (clue === 0 || clue === area) return true;
  }
  return false;
}

/**
 * Hide clues with the method's two passes and return the kept board. Clues that
 * never settled a square are dropped, because the count never needs them. In
 * the aggressive mode the rest are tried one at a time in a random order, and a
 * clue is kept hidden only when the board still finishes without it. When a
 * minimum clue count is set, hiding stops once that count is reached.
 */
function hideClues(
  clues: number[],
  worked: boolean[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods,
  random: Random,
  aggressive: boolean,
  minClues?: number,
): number[] {
  const shown = clues.slice();
  let visible = shown.filter((clue) => clue >= 0).length;
  const unusedOrder = shuffle(
    worked.map((used, index) => (used ? -1 : index)).filter((index) => index >= 0),
    random,
  );
  for (const index of unusedOrder) {
    if (minClues !== undefined && visible <= minClues) return shown;
    if ((shown[index] ?? -1) < 0) continue;
    shown[index] = -1;
    visible -= 1;
  }
  if (!aggressive || (minClues !== undefined && visible <= minClues)) return shown;

  const order = shuffle(
    worked.map((used, index) => (used ? index : -1)).filter((index) => index >= 0),
    random,
  );
  for (const index of order) {
    if (minClues !== undefined && visible <= minClues) break;
    const old = shown[index];
    if (old === undefined || old < 0) continue;
    shown[index] = -1;
    if (!countToFinish(shown, width, height, neighborhoods).solved) shown[index] = old;
    else visible -= 1;
  }
  return shown;
}

/**
 * Steps 2 to 4 for a picture that is already chosen (a pack picture). Null when
 * plain counting cannot finish the picture even with every clue shown.
 */
export function makeBoardFromPicture(
  filled: number[],
  width: number,
  height: number,
  random: Random,
  aggressive: boolean,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): MadeBoard | null {
  const clues = clueValuesFromSolution(filled, width, height, neighborhoods);
  if (!startsAtOnce(clues, neighborhoods)) return null;
  const count = countToFinish(clues, width, height, neighborhoods);
  if (!count.solved) return null;
  const shown = hideClues(clues, count.worked, width, height, neighborhoods, random, aggressive);
  return {
    width,
    height,
    clues: shown,
    filled: filled.slice(),
    clueCount: shown.filter((clue) => clue >= 0).length,
  };
}

/** Make one board from a random stream, with the method above. */
export function makeBoard(
  options: MakerOptions,
  random: Random,
  neighborhoods: Neighborhoods = buildNeighborhoods(options.width, options.height),
): MadeBoard {
  for (let attempt = 0; attempt < MAX_PICTURES; attempt += 1) {
    const filled = pictureFor(random, options.width, options.height);
    const clues = clueValuesFromSolution(filled, options.width, options.height, neighborhoods);
    if (!startsAtOnce(clues, neighborhoods)) continue;
    const count = countToFinish(clues, options.width, options.height, neighborhoods);
    if (!count.solved) continue;
    const shown = hideClues(
      clues,
      count.worked,
      options.width,
      options.height,
      neighborhoods,
      random,
      options.aggressive,
      options.minClues,
    );
    return {
      width: options.width,
      height: options.height,
      clues: shown,
      filled,
      clueCount: shown.filter((clue) => clue >= 0).length,
    };
  }

  throw new Error('Could not make a board with plain counting. Try a smaller board.');
}
