import { clueValuesFromSolution } from './solver';
import type { Puzzle } from './types';
import { ANIMALS } from './packs/animals';
import { FOOD } from './packs/food';
import { HOME } from './packs/home';
import { MUSIC } from './packs/music';
import { NATURE } from './packs/nature';
import { SPACE } from './packs/space';
import { SPOOKY } from './packs/spooky';
import { SPORTS } from './packs/sports';
import { TRAVEL } from './packs/travel';
import { WEATHER } from './packs/weather';
import type { PackPicture, PuzzlePack } from './packs/types';

export type { PackPicture, PuzzlePack } from './packs/types';

/** Ten packs of ten pictures. Each picture is a 10 by 10 mosaic. */
export const PUZZLE_PACKS: readonly PuzzlePack[] = [
  NATURE,
  ANIMALS,
  FOOD,
  HOME,
  TRAVEL,
  SPOOKY,
  SPACE,
  SPORTS,
  MUSIC,
  WEATHER,
];

export function findPack(id: string): PuzzlePack | undefined {
  return PUZZLE_PACKS.find((pack) => pack.id === id);
}

export function findPicture(pack: PuzzlePack, id: string): PackPicture | undefined {
  return pack.pictures.find((picture) => picture.id === id);
}

/** A stable seed per picture, so the same picture makes the same board. */
function seedFor(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/**
 * A board whose solution is the picture. Every square keeps its clue, so the
 * picture itself is the answer and the clues are the puzzle.
 */
export function buildPackPuzzle(pack: PuzzlePack, picture: PackPicture): Puzzle {
  const height = picture.rows.length;
  const width = picture.rows[0]?.length ?? 10;
  const solution: number[] = [];
  for (const row of picture.rows) {
    for (let x = 0; x < width; x += 1) solution.push(row[x] === '#' ? 1 : 0);
  }
  const clues = clueValuesFromSolution(solution, width, height);
  return {
    width,
    height,
    clues,
    solution,
    seed: seedFor(`${pack.id}/${picture.id}`),
    difficulty: 'custom',
    clueRatio: 1,
    generatedAt: Date.now(),
    pack: pack.id,
    picture: picture.id,
    pictureName: picture.name,
  };
}
