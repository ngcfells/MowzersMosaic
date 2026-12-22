import { readJson, writeJson } from './local-store';

const PROGRESS_KEY = 'mosaic-plus-pack-progress-v2';

/** One key for a finished picture, such as 'nature/tree'. */
export function pictureKey(packId: string, pictureId: string): string {
  return `${packId}/${pictureId}`;
}

function readSaved(): string[] {
  const parsed = readJson(PROGRESS_KEY);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((value): value is string => typeof value === 'string');
}

function writeSaved(keys: string[]): void {
  // Play still works when storage is full or turned off.
  writeJson(PROGRESS_KEY, keys);
}

export function loadPackProgress(): string[] {
  return readSaved();
}

export function isPictureComplete(
  packId: string,
  pictureId: string,
  saved: readonly string[] = readSaved(),
): boolean {
  return saved.includes(pictureKey(packId, pictureId));
}

/**
 * How many of a pack's pictures are solved. Only pictures it still has count: one that was replaced or moved to another
 * pack leaves its key behind, and must not finish the pack for a picture the player has not seen.
 */
export function countPackComplete(
  pack: { id: string; pictures: readonly { id: string }[] },
  saved: readonly string[] = readSaved(),
): number {
  return pack.pictures.filter((picture) => isPictureComplete(pack.id, picture.id, saved)).length;
}

/** Adds one finished picture. It keeps the list clean if a picture repeats. */
export function markPictureComplete(packId: string, pictureId: string): void {
  const key = pictureKey(packId, pictureId);
  const saved = readSaved();
  if (saved.includes(key)) return;
  writeSaved([...saved, key]);
}

/** Forgets every finished picture of one pack, so it can be played again from the start. Other packs keep theirs. */
export function clearPackProgress(packId: string): void {
  const prefix = `${packId}/`;
  writeSaved(readSaved().filter((key) => !key.startsWith(prefix)));
}
