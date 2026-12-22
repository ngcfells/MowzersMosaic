import { measureDepth } from './depth';
import { fnv1a, fnv1aMixed } from './hash';
import { makeBoardFromPicture } from './mosaic-maker';
import { LEVEL_TARGETS, mixFitsLevel } from './premium';
import { isPictureComplete, loadPackProgress } from './pack-progress';
import { sfc32, type Random } from './random';
import { buildNeighborhoods, type Neighborhoods } from './solver';
import type { Puzzle } from './types';
import { ANIMALS } from './packs/animals';
import { FOOD } from './packs/food';
import { HOLIDAY } from './packs/holiday';
import { HOME } from './packs/home';
import { MUSIC } from './packs/music';
import { NATURE } from './packs/nature';
import { SPACE } from './packs/space';
import { SPORTS } from './packs/sports';
import { TRAVEL } from './packs/travel';
import { WEATHER } from './packs/weather';
import type { PackPicture, PuzzlePack } from './packs/types';
// Paused (owner, 2026-12-20): Spooky still holds the old 10x10 pictures. Add it back to PUZZLE_PACKS once it has
// new 10x16 pictures that pass tests/packs.test.ts, the way Space came back on 2026-12-21.
// import { SPOOKY } from './packs/spooky';

export type { PackPicture, PuzzlePack } from './packs/types';

/**
 * The everyday packs of 10x16 pictures. Drawing stopped on 2026-12-20 (owner): the first three have ten pictures,
 * the next five have the ones finished by then (five to eight). Space, the last, was redrawn on 2026-12-21 and has
 * ten. Up to ten more can be added to any pack.
 */
export const PUZZLE_PACKS: readonly PuzzlePack[] = [
  NATURE,
  ANIMALS,
  FOOD,
  HOME,
  TRAVEL,
  SPORTS,
  MUSIC,
  WEATHER,
  SPACE,
];

/** Packs that show only while Holiday 2026 Theming is on. */
export const HOLIDAY_PACKS: readonly PuzzlePack[] = [HOLIDAY];

/** Every pack, shown or not: saved games and progress may name any of them. */
export const ALL_PACKS: readonly PuzzlePack[] = [...PUZZLE_PACKS, ...HOLIDAY_PACKS];

/** The packs in the menu: the holiday pack first while the holiday theme is on. */
export function shownPacks(holiday: boolean): readonly PuzzlePack[] {
  return holiday ? [...HOLIDAY_PACKS, ...PUZZLE_PACKS] : PUZZLE_PACKS;
}

export function findPack(id: string): PuzzlePack | undefined {
  return ALL_PACKS.find((pack) => pack.id === id);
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

/** A picture's place in its pack, counted from 1, or null when the pack no longer has it. */
export function pictureNumber(pack: PuzzlePack, pictureId: string): number | null {
  const index = pack.pictures.findIndex((picture) => picture.id === pictureId);
  return index < 0 ? null : index + 1;
}

/**
 * The next unsolved picture after the one named, in pack order and wrapping past
 * the end; from the start when none is named or the name is unknown. Null when
 * every picture in the pack is solved.
 */
export function nextUnsolved(
  pack: PuzzlePack,
  afterId?: string,
  saved: readonly string[] = loadPackProgress(),
): PackPicture | null {
  const count = pack.pictures.length;
  const at = afterId === undefined ? -1 : pack.pictures.findIndex((picture) => picture.id === afterId);
  for (let step = 1; step <= count; step += 1) {
    const picture = pack.pictures[(at + step + count) % count];
    if (picture && !isPictureComplete(pack.id, picture.id, saved)) return picture;
  }
  return null;
}
