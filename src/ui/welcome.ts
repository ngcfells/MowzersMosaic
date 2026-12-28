import { browserStorage, writeText } from '../game/local-store';

const WELCOME_KEY = 'mosaic-plus-welcome-v1';

/** The tutorial opens by itself once on a new device. */
export function hasSeenWelcome(): boolean {
  // Without storage, do not open it every time.
  const storage = browserStorage();
  if (!storage) return true;
  try {
    return storage.getItem(WELCOME_KEY) === 'seen';
  } catch {
    return true;
  }
}

/** The first page was shown, and the tutorial was not left yet: it comes again at the next opening (owner, 2026-12-28). */
export function hasBegunWelcome(): boolean {
  try {
    return browserStorage()?.getItem(WELCOME_KEY) === 'begun';
  } catch {
    return false;
  }
}

export function markWelcomeBegun(): void {
  writeText(WELCOME_KEY, 'begun');
}

export function markWelcomeSeen(): void {
  // The game still works when storage is disabled.
  writeText(WELCOME_KEY, 'seen');
}
