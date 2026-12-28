/**
 * Keeps the bottom buttons clear of the phone's navigation buttons after an update.
 *
 * An installed app is drawn behind those buttons, and leaves room for them from what the phone
 * reports (safe-area-inset-bottom). After the reload that ends an update, a phone can leave that
 * out until the app is closed and opened again, and a page cannot reopen itself. So the room in
 * use is noted before the reload, and kept after it. `--safe-bottom` in styles.css takes the
 * larger of the two, so nothing is added twice once the phone reports it again.
 */
export interface BottomRoom {
  width: number;
  height: number;
  /** Space left free at the bottom, in pixels. */
  bottom: number;
}

const KEY = 'mosaic-plus-bottom-room';

/** Navigation buttons are about 48 px tall; a bigger change is something else, such as a split screen. */
const MOST = 80;

/** The space to leave at the bottom so the page ends where it ended before the reload. */
export function keptBottom(before: BottomRoom, width: number, height: number): number {
  if (width !== before.width) return 0;
  const kept = Math.round(height - (before.height - before.bottom));
  return kept > 0 && kept <= MOST ? kept : 0;
}

/** Only an installed app: in a browser tab the height also changes with the address bar. */
export function runsInstalled(): boolean {
  // An iPhone has a word of its own for it, too.
  if ((navigator as Navigator & { standalone?: boolean }).standalone === true) return true;
  return ['standalone', 'fullscreen', 'minimal-ui'].some(
    (mode) => window.matchMedia(`(display-mode: ${mode})`).matches,
  );
}

/** Call just before the reload of an update. */
export function rememberBottomRoom(): void {
  if (!runsInstalled()) return;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;padding-bottom:var(--safe-bottom)';
  document.body.append(probe);
  const bottom = parseFloat(getComputedStyle(probe).paddingBottom) || 0;
  probe.remove();
  const room: BottomRoom = { width: window.innerWidth, height: window.innerHeight, bottom };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(room));
  } catch {
    // Not remembered: the page trusts the phone, as before.
  }
}

/** Call at the start, before the board is measured. Does nothing unless an update just reloaded. */
export function keepBottomRoom(): void {
  let before: BottomRoom;
  try {
    const saved = sessionStorage.getItem(KEY);
    if (!saved) return;
    sessionStorage.removeItem(KEY);
    before = JSON.parse(saved) as BottomRoom;
  } catch {
    return;
  }
  const apply = () => {
    const kept = keptBottom(before, window.innerWidth, window.innerHeight);
    document.documentElement.style.setProperty('--kept-bottom', `${kept}px`);
  };
  apply();
  window.addEventListener('resize', apply);
}
