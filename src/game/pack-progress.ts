const PROGRESS_KEY = 'mosaic-plus-pack-progress-v1';

/** One key for a finished picture, such as 'nature/tree'. */
export function pictureKey(packId: string, pictureId: string): string {
  return `${packId}/${pictureId}`;
}

function readSaved(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string');
  } catch {
    return [];
  }
}

function writeSaved(keys: string[]): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(keys));
  } catch {
    // Play still works when storage is full or turned off.
  }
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

export function countPackComplete(
  packId: string,
  saved: readonly string[] = readSaved(),
): number {
  const prefix = `${packId}/`;
  return saved.filter((key) => key.startsWith(prefix)).length;
}

/** Adds one finished picture. It keeps the list clean if a picture repeats. */
export function markPictureComplete(packId: string, pictureId: string): void {
  const key = pictureKey(packId, pictureId);
  const saved = readSaved();
  if (saved.includes(key)) return;
  writeSaved([...saved, key]);
}
