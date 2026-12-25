/**
 * The version this device has. It stays until Check for updates is pressed, on every phone and browser alike (owner, 2026-12-25).
 *
 * The saved copy of the service worker does that by itself once it is whole. It is not whole on an iPhone when the game was
 * closed before all was saved, and some browsers keep no copy at all: there every open brought the newest version. So the
 * version is noted here. The first script of index.html goes to the page of that version, which the site keeps
 * (scripts/keep-seasons.mjs), and the service worker saves that version and not the newest (`ownPage` in public/sw.js).
 */
export const OWN_KEY = 'mosaic-plus-version';
/** The service worker cannot read localStorage: for it the note is in a cache of its own. */
export const OWN_CACHE = 'mosaic-plus-own';
const SENT_KEY = 'mosaic-plus-sent';

/** Notes the version that runs. Await it before the service worker is registered. */
export async function keepOwnVersion(version: string): Promise<void> {
  try {
    localStorage.setItem(OWN_KEY, version);
    sessionStorage.removeItem(SENT_KEY);
  } catch {
    // Nothing can be kept in this browser.
  }
  try {
    const cache = await caches.open(OWN_CACHE);
    await cache.put('own-version', new Response(version));
  } catch {
    // No caches: no service worker either.
  }
}

/** Check for updates was pressed: the next open may bring another version. */
export async function letVersionGo(): Promise<void> {
  try {
    localStorage.removeItem(OWN_KEY);
    sessionStorage.removeItem(SENT_KEY);
  } catch {
    // It was not kept either.
  }
  try {
    await caches.delete(OWN_CACHE);
  } catch {
    // As above.
  }
}
