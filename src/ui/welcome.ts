const WELCOME_KEY = 'mosaic-plus-welcome-v1';

/** The welcome screen is shown once on a new device. */
export function hasSeenWelcome(): boolean {
  try {
    return localStorage.getItem(WELCOME_KEY) === 'seen';
  } catch {
    // Without storage, do not show the same welcome on every open.
    return true;
  }
}

export function markWelcomeSeen(): void {
  try {
    localStorage.setItem(WELCOME_KEY, 'seen');
  } catch {
    // The game still works when storage is disabled.
  }
}
