import { browserStorage, writeText } from '../game/local-store';

const WELCOME_KEY = 'mosaic-plus-welcome-v1';

/** The welcome screen is shown once on a new device. */
export function hasSeenWelcome(): boolean {
  // Without storage, do not show the same welcome on every open.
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
