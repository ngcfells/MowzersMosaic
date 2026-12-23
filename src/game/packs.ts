import { measureDepth } from './depth';
import { SEASONS, type HolidayId } from '../seasons';
import { fnv1a, fnv1aMixed } from './hash';
import { makeBoardFromPicture } from './mosaic-maker';
import { isRelaxing } from './premium';
import { isPictureComplete, loadPackProgress } from './pack-progress';
import { sfc32, type Random } from './random';
import { buildNeighborhoods } from './solver';
import type { Puzzle } from './types';
import { ANIMALS } from './packs/animals';
import { CATS } from './packs/cats';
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

/**
 * The everyday packs, each with twelve or thirteen 10x16 pictures. No pack is paused: Space and Spooky were redrawn from their old
 * 10x10 pictures on 2026-12-21, and Cats, the last, was added the same day. A pack's pictures must all pass
 * tests/packs.test.ts.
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
  SPOOKY,
  CATS,
];

/** The packs of the seasons fetched so far (seasons/load.ts), shown or not: a saved game may be from any of them. */
const seasonPacks = new Map<string, PuzzlePack>();

export function registerPacks(packs: readonly PuzzlePack[]): void {
  for (const pack of packs) seasonPacks.set(pack.id, pack);
}

/** The packs of the checked holidays that are here, in the order of the seasons. */
export function holidayPacks(holidays: readonly HolidayId[]): PuzzlePack[] {
  return SEASONS.flatMap((season) => season.holidays)
    .filter((holiday) => holidays.includes(holiday.id))
    .flatMap((holiday) => seasonPacks.get(holiday.pack) ?? []);
}

/** The packs in the menu: those of the checked holidays first. */
export function shownPacks(holidays: readonly HolidayId[]): readonly PuzzlePack[] {
  return [...holidayPacks(holidays), ...PUZZLE_PACKS];
}

export function findPack(id: string): PuzzlePack | undefined {
  return PUZZLE_PACKS.find((pack) => pack.id === id) ?? seasonPacks.get(id);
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
    if (isRelaxing(measureDepth(made.clues, width, height, neighborhoods))) {
      return { clues: made.clues, clueCount: made.clueCount };
    }
  }
  const gentle = makeBoardFromPicture(filled, width, height, streamFor(`${packId}/${picture.id}`), false, neighborhoods);
  if (gentle && isRelaxing(measureDepth(gentle.clues, width, height, neighborhoods))) {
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
