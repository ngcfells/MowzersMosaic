import { localDayKey } from './dates';
import { cleanMosaic, type GalleryEntry } from './gallery';
import { browserStorage, readText, removeKey, writeText, type TextStorage } from './local-store';

/**
 * The whole game in one file, for the player to keep where they like and to take to another device (owner, 2026-12-24).
 * A restore takes the place of what is there. The readers of each part repair what they load, as they do at every start.
 */
const APP = 'mowzers-mosaic';
/** Raise this only when an older version of the game could not read the file any more. */
const FORMAT = 1;

/**
 * What goes along. Left out: Developer View, the place in the animation tour, and what belongs to one device (the height of
 * its bottom bar, an update under way).
 */
export const BACKUP_KEYS = [
  'mosaic-plus-game-v1',
  'mosaic-plus-settings-v1',
  'mosaic-plus-scores-v1',
  'mosaic-plus-handle-v1',
  'mosaic-plus-pack-progress-v2',
  'mosaic-plus-daily-complete-v1',
  'mosaic-plus-daily-days-v1',
  'mosaic-plus-welcome-v1',
  'mosaic-plus-tips-v1',
] as const;
export type BackupKey = (typeof BACKUP_KEYS)[number];

export interface Backup {
  savedAt: number;
  saved: Partial<Record<BackupKey, string>>;
  mosaics: GalleryEntry[];
}

export const backupName = (now = new Date()): string => `mowzers-mosaic-backup-${localDayKey(now)}.json`;

export function makeBackup(mosaics: readonly GalleryEntry[], now = Date.now(), storage: TextStorage | null = browserStorage()): string {
  const saved: Backup['saved'] = {};
  for (const key of BACKUP_KEYS) {
    const text = readText(key, storage);
    if (text !== null) saved[key] = text;
  }
  return JSON.stringify({ app: APP, format: FORMAT, savedAt: now, saved, mosaics });
}

/** The backup in a file's text; 'newer' when a later version of the game made it, null when it is none. */
export function readBackup(text: string): Backup | 'newer' | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object') return null;
  const file = raw as { app?: unknown; format?: unknown; savedAt?: unknown; saved?: unknown; mosaics?: unknown };
  if (file.app !== APP || typeof file.format !== 'number') return null;
  if (file.format > FORMAT) return 'newer';
  if (!file.saved || typeof file.saved !== 'object' || !Array.isArray(file.mosaics)) return null;
  const saved: Backup['saved'] = {};
  for (const key of BACKUP_KEYS) {
    const value = (file.saved as Record<string, unknown>)[key];
    if (typeof value === 'string') saved[key] = value;
  }
  const mosaics = new Map<string, GalleryEntry>();
  for (const item of file.mosaics) {
    const entry = cleanMosaic(item);
    if (entry) mosaics.set(entry.id, entry);
  }
  // With nothing in it there is nothing to restore, and what is on the device would be lost for it.
  if (Object.keys(saved).length === 0 && mosaics.size === 0) return null;
  const savedAt = typeof file.savedAt === 'number' && Number.isFinite(new Date(file.savedAt).getTime()) ? file.savedAt : 0;
  return { savedAt, saved, mosaics: [...mosaics.values()] };
}

/** Puts the saved parts in place, all of them or none. Gives what takes them back, or null when there was no room. */
export function putSaved(saved: Backup['saved'], storage: TextStorage | null = browserStorage()): (() => void) | null {
  const before = BACKUP_KEYS.map((key) => [key, readText(key, storage)] as const);
  const put = (key: string, value: string | null | undefined) =>
    typeof value === 'string' ? writeText(key, value, storage) : removeKey(key, '', storage);
  const undo = () => {
    for (const [key] of before) put(key, null);
    for (const [key, value] of before) put(key, value);
  };
  // All out first: the old parts and the new ones need not fit beside each other.
  for (const key of BACKUP_KEYS) put(key, null);
  for (const key of BACKUP_KEYS) {
    if (put(key, saved[key])) continue;
    undo();
    return null;
  }
  return undo;
}
