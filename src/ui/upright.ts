/**
 * The game does not turn with a phone or tablet: upright only, with no setting for it (owner, 2026-12-27). An installed game has that
 * from the manifest. A copy that was installed before gets its new manifest only later, so it asks for it as well.
 * A page in a browser's tab may not lock the screen, and an iPhone lets no web page do it: there it turns as the phone is set to.
 */
import { runsInstalled } from './bottom-room';

/** What TypeScript's own list does not have yet. */
interface LockableOrientation {
  lock?(orientation: 'portrait'): Promise<void>;
}

export function keepUpright(orientation: LockableOrientation | undefined = window.screen.orientation as LockableOrientation | undefined): void {
  // A computer's screen stays as it is.
  if (!runsInstalled() || !window.matchMedia('(pointer: coarse)').matches) return;
  // Refused, or not known here: it turns, as before.
  void orientation?.lock?.('portrait')?.catch(() => undefined);
}
