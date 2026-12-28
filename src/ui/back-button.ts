/** The browser tells it that the back button was pressed, and nothing goes into the history. Not in Safari and Firefox yet. */
export interface BackWatcher {
  onclose: (() => void) | null;
  close(): void;
  destroy(): void;
}

export const { CloseWatcher: Watcher } = window as unknown as { CloseWatcher?: new () => BackWatcher };
