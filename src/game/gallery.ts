import type { DifficultyId } from './types';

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

export const MAX_GALLERY_ENTRIES = 24;
export const MAX_THUMBNAIL_CHARS = 60_000;
export const MAX_GALLERY_TOTAL_CHARS = 1_200_000;

const MAX_LABEL_CHARS = 80;
const MAX_ID_CHARS = 80;
const GALLERY_KEY = 'mosaic-plus-gallery-v1';
const THUMBNAIL_PATTERN =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

const DIFFICULTIES: DifficultyId[] = [
  'small',
  'medium',
  'large',
  'extra-large',
  'gentle',
  'easy',
  'hard',
  'expert',
  'master',
  'custom',
];

function browserStorage(): GalleryStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function isDifficulty(value: unknown): value is DifficultyId {
  return typeof value === 'string' && DIFFICULTIES.includes(value as DifficultyId);
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  const withoutControls = value.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ');
  return Array.from(withoutControls.replace(/\s+/g, ' ').trim())
    .slice(0, maxLength)
    .join('');
}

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

function normalizeEntry(value: unknown): GalleryEntry | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<GalleryEntry>;
  const id = cleanText(raw.id, MAX_ID_CHARS);
  const label = cleanText(raw.label, MAX_LABEL_CHARS);
  const thumbnail = validThumbnail(raw.thumbnail);

  if (!id || !label || !thumbnail || !isDifficulty(raw.difficulty)) return null;
  if (!integerInRange(raw.width, 5, 30) || !integerInRange(raw.height, 5, 30)) {
    return null;
  }
  if (!integerInRange(raw.clueCount, 0, 900)) return null;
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
    const entry = normalizeEntry(raw);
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
  const added = normalizeEntry(filled);
  const current = normalizeGallery(entries);
  if (!added) return current;
  return normalizeGallery([...current.filter((entry) => entry.id !== added.id), added]);
}

export function loadGallery(
  storage: GalleryStorage | null = browserStorage(),
): GalleryEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(GALLERY_KEY);
    if (!raw) return [];
    return normalizeGallery(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveGallery(
  entries: GalleryEntry[],
  storage: GalleryStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(GALLERY_KEY, JSON.stringify(normalizeGallery(entries)));
    return true;
  } catch {
    // A full or blocked store must not break the game.
    return false;
  }
}

export function clearGallery(
  storage: GalleryStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    if (typeof storage.removeItem === 'function') {
      storage.removeItem(GALLERY_KEY);
    } else {
      storage.setItem(GALLERY_KEY, '[]');
    }
    return true;
  } catch {
    return false;
  }
}
