import { measureDepth } from './depth';
import { fnv1a, fnv1aMixed } from './hash';
import { makeBoardFromPicture } from './mosaic-maker';
import { LEVEL_TARGETS, mixFitsLevel } from './premium';
import { sfc32, type Random } from './random';
import { buildNeighborhoods, type Neighborhoods } from './solver';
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
const seedFor = fnv1a;

/** How many hiding orders are tried before the gentler pass. */
const PICTURE_ATTEMPTS = 40;

function pictureFilled(picture: PackPicture): { filled: number[]; width: number; height: number } {
  const height = picture.rows.length;
  const width = picture.rows[0]?.length ?? 10;
  const filled: number[] = [];
  for (const row of picture.rows) {
    for (let x = 0; x < width; x += 1) filled.push(row[x] === '#' ? 1 : 0);
  }
  return { filled, width, height };
}

/** A random stream that depends only on the text, so every player gets the same board. */
function streamFor(text: string): Random {
  return sfc32(fnv1aMixed(`${text}/a`), fnv1aMixed(`${text}/b`), fnv1aMixed(`${text}/c`), fnv1aMixed(`${text}/d`));
}

function isRelaxing(clues: number[], width: number, height: number, neighborhoods: Neighborhoods): boolean {
  return mixFitsLevel(measureDepth(clues, width, height, neighborhoods), LEVEL_TARGETS.relaxing).fits;
}

/**
 * The clues a pack picture is played with: clues hidden the way a Relaxing
 * board hides them, while plain counting still finishes the picture. Null when
 * the picture cannot make such a board (a test checks every picture).
 */
export function pictureBoard(
  packId: string,
  picture: PackPicture,
): { clues: number[]; clueCount: number } | null {
  const { filled, width, height } = pictureFilled(picture);
  const neighborhoods = buildNeighborhoods(width, height);
  for (let attempt = 0; attempt < PICTURE_ATTEMPTS; attempt += 1) {
    const random = streamFor(`${packId}/${picture.id}#${attempt}`);
    const made = makeBoardFromPicture(filled, width, height, random, true, neighborhoods);
    if (!made) return null;
    if (isRelaxing(made.clues, width, height, neighborhoods)) {
      return { clues: made.clues, clueCount: made.clueCount };
    }
  }
  const gentle = makeBoardFromPicture(filled, width, height, streamFor(`${packId}/${picture.id}`), false, neighborhoods);
  if (gentle && isRelaxing(gentle.clues, width, height, neighborhoods)) {
    return { clues: gentle.clues, clueCount: gentle.clueCount };
  }
  return null;
}

/**
 * A board whose solution is the picture, with Relaxing clues. The picture is
 * the answer, revealed as the player works.
 */
export function buildPackPuzzle(pack: PuzzlePack, picture: PackPicture): Puzzle {
  const { filled: solution, width, height } = pictureFilled(picture);
  const board = pictureBoard(pack.id, picture);
  if (!board) throw new Error(`Pack picture ${pack.id}/${picture.id} makes no Relaxing board.`);
  return {
    width,
    height,
    clues: board.clues,
    solution,
    seed: seedFor(`${pack.id}/${picture.id}`),
    difficulty: 'custom',
    clueRatio: board.clueCount / (width * height),
    generatedAt: Date.now(),
    pack: pack.id,
    picture: picture.id,
    pictureName: picture.name,
  };
}
