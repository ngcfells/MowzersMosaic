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

export function markWelcomeSeen(): void {
  // The game still works when storage is disabled.
  writeText(WELCOME_KEY, 'seen');
}
