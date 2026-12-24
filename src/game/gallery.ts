import { browserStorage, readJson, removeKey, writeJson } from './local-store';
import { cleanText } from './text';
import {
  MAX_BOARD_SIZE,
  MAX_CLUE_COUNT,
  MIN_BOARD_SIZE,
  isDifficultyId,
  type DifficultyId,
} from './types';

export interface GalleryEntry {
  id: string;
  label: string;
  difficulty: DifficultyId;
  width: number;
  height: number;
  clueCount: number;
  timeMs: number;
  completedAt: number;
  /** A small image data URL, such as `data:image/png;base64,...`. */
  thumbnail: string;
}

export type GalleryCandidate = Omit<GalleryEntry, 'completedAt'> & {
  completedAt?: number;
};

export interface GalleryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

/** How many finished boards the player may keep, 0 for all of them (owner, 2026-12-24). They are kept by mosaic-store.ts. */
export const GALLERY_LIMITS = [24, 50, 100, 500, 1000, 0] as const;
export type GalleryLimit = (typeof GALLERY_LIMITS)[number];
export const DEFAULT_GALLERY_LIMIT: GalleryLimit = 24;
/**
 * The local store holds no more than this, where there is no database: a picture is about 5 KB, 13 KB for the biggest
 * boards, so these fit under the cap below and leave the room (about 5 MB) to the saved game.
 */
export const MAX_GALLERY_ENTRIES = 100;
export const MAX_THUMBNAIL_CHARS = 60_000;
export const MAX_GALLERY_TOTAL_CHARS = 1_400_000;

const MAX_LABEL_CHARS = 80;
const MAX_ID_CHARS = 80;
const GALLERY_KEY = 'mosaic-plus-gallery-v1';
const THUMBNAIL_PATTERN =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

function integerInRange(value: unknown, min: number, max: number): boolean {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

function validTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function validThumbnail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (value.length === 0 || value.length > MAX_THUMBNAIL_CHARS) return null;
  return THUMBNAIL_PATTERN.test(value) ? value : null;
}

/** A sound entry, or null: what is read back may be damaged, or come from a file. */
export function cleanMosaic(value: unknown): GalleryEntry | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<GalleryEntry>;
  const id = cleanText(raw.id, MAX_ID_CHARS);
  const label = cleanText(raw.label, MAX_LABEL_CHARS);
  const thumbnail = validThumbnail(raw.thumbnail);

  if (!id || !label || !thumbnail || !isDifficultyId(raw.difficulty)) return null;
  if (
    !integerInRange(raw.width, MIN_BOARD_SIZE, MAX_BOARD_SIZE) ||
    !integerInRange(raw.height, MIN_BOARD_SIZE, MAX_BOARD_SIZE)
  ) {
    return null;
  }
  if (!integerInRange(raw.clueCount, 0, MAX_CLUE_COUNT)) return null;
  if (!validTime(raw.timeMs) || !validTime(raw.completedAt)) return null;

  return {
    id,
    label,
    difficulty: raw.difficulty,
    width: raw.width as number,
    height: raw.height as number,
    clueCount: raw.clueCount as number,
    timeMs: Math.round(raw.timeMs),
    completedAt: Math.round(raw.completedAt),
    thumbnail,
  };
}

function compareEntries(left: GalleryEntry, right: GalleryEntry): number {
  if (left.completedAt !== right.completedAt) return right.completedAt - left.completedAt;
  if (left.label !== right.label) return left.label.localeCompare(right.label);
  return left.id.localeCompare(right.id);
}

/** Keep valid entries, newest first, within the count and storage caps. */
export function normalizeGallery(value: unknown): GalleryEntry[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const entries: GalleryEntry[] = [];

  for (const raw of value) {
    const entry = cleanMosaic(raw);
    if (!entry || seen.has(entry.id)) continue;
    seen.add(entry.id);
    entries.push(entry);
  }

  entries.sort(compareEntries);
  const kept: GalleryEntry[] = [];
  let totalChars = 0;
  for (const entry of entries) {
    if (kept.length >= MAX_GALLERY_ENTRIES) break;
    if (totalChars + entry.thumbnail.length > MAX_GALLERY_TOTAL_CHARS) continue;
    kept.push(entry);
    totalChars += entry.thumbnail.length;
  }
  return kept;
}

export function addGalleryEntry(
  entries: GalleryEntry[],
  candidate: GalleryCandidate,
  now = Date.now(),
): GalleryEntry[] {
  const filled: GalleryEntry = {
    ...candidate,
    completedAt: candidate.completedAt ?? now,
  };
  const added = cleanMosaic(filled);
  const current = normalizeGallery(entries);
  if (!added) return current;
  return normalizeGallery([...current.filter((entry) => entry.id !== added.id), added]);
}

export function loadGallery(
  storage: GalleryStorage | null = browserStorage(),
): GalleryEntry[] {
  return normalizeGallery(readJson(GALLERY_KEY, storage));
}

export function saveGallery(
  entries: GalleryEntry[],
  storage: GalleryStorage | null = browserStorage(),
): boolean {
  // A full or blocked store must not break the game.
  return writeJson(GALLERY_KEY, normalizeGallery(entries), storage);
}

export function clearGallery(
  storage: GalleryStorage | null = browserStorage(),
): boolean {
  return removeKey(GALLERY_KEY, '[]', storage);
}
