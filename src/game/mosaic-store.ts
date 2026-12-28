import { startedEmpty } from './local-store';
import { MAX_GALLERY_ENTRIES, addGalleryEntry, cleanMosaic, clearGallery, loadGallery, saveGallery, type GalleryEntry } from './gallery';

/**
 * The finished mosaics, in the browser's database (IndexedDB): it has room for thousands of them, where the local store
 * holds about 5 MB for the whole game (owner, 2026-12-24). The pictures of older versions move over at the first use.
 * Where there is no database (some private windows), the local store of gallery.ts goes on holding the last hundred.
 */
const DATABASE = 'mosaic-plus';
const MOSAICS = 'mosaics';
const BY_DATE = 'completedAt';
/** Some browsers never answer an open: the game does not wait for them longer than this. */
const OPEN_TIMEOUT_MS = 4000;

let opened: Promise<IDBDatabase | null> | null = null;

function connect(): Promise<IDBDatabase | null> {
  // The mosaics of the device are left alone too: gallery.ts keeps the new ones for as long as the page is there.
  if (startedEmpty()) return Promise.resolve(null);
  return new Promise((resolve) => {
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(DATABASE, 1);
    } catch {
      resolve(null);
      return;
    }
    let late = false;
    const timer = setTimeout(() => {
      late = true;
      resolve(null);
    }, OPEN_TIMEOUT_MS);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(MOSAICS, { keyPath: 'id' }).createIndex(BY_DATE, BY_DATE);
    };
    request.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      const database = request.result;
      if (late) {
        database.close();
        return;
      }
      // Closed by the browser, or by a newer version in another tab: the next use opens it again.
      database.onclose = () => (opened = null);
      database.onversionchange = () => {
        database.close();
        opened = null;
      };
      resolve(database);
    };
  });
}

/** One transaction, done as a whole or not at all. Rejects when it fails. */
function transact(database: IDBDatabase, mode: IDBTransactionMode, work: (store: IDBObjectStore) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(MOSAICS, mode);
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('The transaction was stopped.'));
    work(transaction.objectStore(MOSAICS));
  });
}

async function open(): Promise<IDBDatabase | null> {
  opened ??= connect().then(async (database) => {
    if (!database) return null;
    const old = loadGallery();
    if (old.length === 0) return database;
    try {
      await transact(database, 'readwrite', (store) => old.forEach((entry) => store.put(entry)));
      // Only now, with every picture safe in its new place.
      clearGallery();
      return database;
    } catch {
      database.close();
      return null;
    }
  });
  const database = await opened;
  if (!database) opened = null;
  return database;
}

/** Works on the database; a connection the browser has dropped (iPhones do that) is opened once more. */
async function use(mode: IDBTransactionMode, work: (store: IDBObjectStore) => void): Promise<'done' | 'failed' | 'none'> {
  for (let tries = 0; tries < 2; tries += 1) {
    const database = await open();
    if (!database) return 'none';
    try {
      await transact(database, mode, work);
      return 'done';
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'InvalidStateError') return 'failed';
      opened = null;
    }
  }
  return 'failed';
}

/** Adds a finished board and lets the oldest go over the limit (0: no limit). False when there is no room for it. */
export async function addMosaic(entry: GalleryEntry, limit: number): Promise<boolean> {
  const clean = cleanMosaic(entry);
  if (!clean) return false;
  const result = await use('readwrite', (store) => {
    store.put(clean);
    if (limit <= 0) return;
    const count = store.count();
    count.onsuccess = () => {
      let extra = count.result - limit;
      if (extra <= 0) return;
      const oldest = store.index(BY_DATE).openCursor();
      oldest.onsuccess = () => {
        const cursor = oldest.result;
        if (!cursor || extra <= 0) return;
        cursor.delete();
        extra -= 1;
        cursor.continue();
      };
    };
  });
  if (result !== 'none') return result === 'done';
  return saveGallery(addGalleryEntry(loadGallery(), clean).slice(0, limit > 0 ? limit : MAX_GALLERY_ENTRIES));
}

export async function countMosaics(): Promise<number> {
  let total = 0;
  const result = await use('readonly', (store) => {
    const count = store.count();
    count.onsuccess = () => (total = count.result);
  });
  return result === 'none' ? loadGallery().length : total;
}

/** Up to `count` finished boards, newest first, after the first `skip` of them. */
export async function readMosaics(count = Infinity, skip = 0): Promise<GalleryEntry[]> {
  let found: GalleryEntry[] = [];
  if (count <= 0) return found;
  const result = await use('readonly', (store) => {
    found = [];
    let toSkip = skip;
    const newest = store.index(BY_DATE).openCursor(null, 'prev');
    newest.onsuccess = () => {
      const cursor = newest.result;
      if (!cursor) return;
      if (toSkip > 0) {
        cursor.advance(toSkip);
        toSkip = 0;
        return;
      }
      const entry = cleanMosaic(cursor.value);
      if (entry) found.push(entry);
      if (found.length < count) cursor.continue();
    };
  });
  return result === 'none' ? loadGallery().slice(skip, skip + count) : found;
}

export async function clearMosaics(): Promise<boolean> {
  const result = await use('readwrite', (store) => store.clear());
  return result === 'none' ? clearGallery() : result === 'done';
}

/** Puts these in the place of all that is saved, as a whole or not at all. */
export async function replaceMosaics(entries: readonly GalleryEntry[]): Promise<boolean> {
  const result = await use('readwrite', (store) => {
    store.clear();
    for (const entry of entries) store.put(entry);
  });
  return result === 'none' ? saveGallery([...entries]) : result === 'done';
}
