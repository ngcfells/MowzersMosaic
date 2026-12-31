/**
 * Safe access to the browser's local store. Every call here survives a store
 * that is missing, full or blocked: reads give null and writes report false,
 * so the game stays playable either way.
 */
import { PageStorage } from './first-time';

export type TextStorage = Pick<Storage, 'getItem' | 'setItem'> &
  Partial<Pick<Storage, 'removeItem'>>;

/** In place of the browser's store while the game is to act as on its first time (first-time.ts). */
let empty: PageStorage | null = null;

/** Call before anything is read. The saves of the device stay as they are. */
export function startEmpty(): void {
  empty = new PageStorage();
}

export const startedEmpty = (): boolean => empty !== null;

/** The page's local store, or null where there is none or it is blocked. */
export function browserStorage(): Storage | null {
  return empty ?? deviceStorage();
}

/** What the device itself has saved, also while the game is to act as on its first time. */
export function deviceStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function readText(
  key: string,
  storage: TextStorage | null = browserStorage(),
): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeText(
  key: string,
  value: string,
  storage: TextStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Parsed JSON at a key, or undefined when it is missing, blocked or broken. */
export function readJson(
  key: string,
  storage: TextStorage | null = browserStorage(),
): unknown {
  const raw = readText(key, storage);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

export function writeJson(
  key: string,
  value: unknown,
  storage: TextStorage | null = browserStorage(),
): boolean {
  let text: string;
  try {
    text = JSON.stringify(value);
  } catch {
    return false;
  }
  return writeText(key, text, storage);
}

/** Remove a key; a store without removeItem gets the fallback text instead. */
export function removeKey(
  key: string,
  fallback: string,
  storage: TextStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    if (typeof storage.removeItem === 'function') storage.removeItem(key);
    else storage.setItem(key, fallback);
    return true;
  } catch {
    return false;
  }
}
