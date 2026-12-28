import type { Page } from './fixtures';

/** What Android does with its back button: it asks the last watcher to close. Before the game is opened. */
export async function backButton(page: Page) {
  await page.addInitScript(() => {
    const open: EventTarget[] = [];
    class Watcher extends EventTarget {
      onclose: (() => void) | null = null;
      constructor() {
        super();
        open.push(this);
      }
      destroy(): void {
        if (open.includes(this)) open.splice(open.indexOf(this), 1);
      }
      close(): void {
        this.destroy();
        this.onclose?.();
      }
    }
    Object.assign(window, { CloseWatcher: Watcher, pressBack: () => (open.at(-1) as Watcher | undefined)?.close(), watching: () => open.length });
  });
  const back = () => page.evaluate(() => (window as unknown as { pressBack(): void }).pressBack());
  const watching = () => page.evaluate(() => (window as unknown as { watching(): number }).watching());
  return { back, watching };
}
