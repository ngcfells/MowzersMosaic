/**
 * FOR TESTING ONLY (owner, 2026-12-28): each time the installed game opens, it is as on the very first time. The game works with an
 * empty memory that is gone when it closes. What the device has saved (board, times, packs, mosaics, settings) is not read and not
 * changed, and is there again when this is off. The website in a browser goes on as ever, and so does a device with Developer View
 * on (owner, 2026-12-31).
 *
 * To go back to normal: set this to false.
 */
export const FIRST_TIME_AT_EACH_OPENING = true;

/** What the browser's store does, for as long as the page is there. */
export class PageStorage implements Storage {
  private readonly texts = new Map<string, string>();

  get length(): number {
    return this.texts.size;
  }

  key(place: number): string | null {
    return [...this.texts.keys()][place] ?? null;
  }

  getItem(key: string): string | null {
    return this.texts.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.texts.set(key, value);
  }

  removeItem(key: string): void {
    this.texts.delete(key);
  }

  clear(): void {
    this.texts.clear();
  }
}
