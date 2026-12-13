/**
 * Keeps the screen on while the game is open, so a phone does not dim or lock while
 * the player is thinking. Uses the Screen Wake Lock API where the browser has it.
 *
 * The browser drops the lock whenever the page is hidden (another app, the tab in the
 * background, the screen turned off by hand); it is taken again as soon as the page is
 * visible. Some browsers refuse it without a recent tap or key press, or in battery
 * saver, so a refused request is tried again on the next tap or key.
 */

interface Sentinel {
  released: boolean;
  release(): Promise<void>;
  addEventListener(type: 'release', listener: () => void): void;
}

interface WakeLockApi {
  request(type: 'screen'): Promise<Sentinel>;
}

export type ScreenWakeState = 'unsupported' | 'off' | 'waiting' | 'on';

export class ScreenWake {
  private sentinel: Sentinel | null = null;
  private wanted = false;
  private pending = false;
  private readonly api: WakeLockApi | null;

  constructor(
    private readonly onChange: (state: ScreenWakeState) => void = () => {},
    api: WakeLockApi | null = typeof navigator !== 'undefined' && 'wakeLock' in navigator
      ? (navigator as unknown as { wakeLock: WakeLockApi }).wakeLock
      : null,
  ) {
    this.api = api;
    if (typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void this.acquire();
    });
    const retry = () => void this.acquire();
    document.addEventListener('pointerdown', retry, { passive: true });
    document.addEventListener('keydown', retry);
  }

  get supported(): boolean {
    return this.api !== null;
  }

  get state(): ScreenWakeState {
    if (!this.api) return 'unsupported';
    if (!this.wanted) return 'off';
    return this.sentinel && !this.sentinel.released ? 'on' : 'waiting';
  }

  setEnabled(enabled: boolean): void {
    this.wanted = enabled;
    if (enabled) void this.acquire();
    else void this.release();
    this.onChange(this.state);
  }

  private async acquire(): Promise<void> {
    if (!this.api || !this.wanted || this.pending) return;
    if (this.sentinel && !this.sentinel.released) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    this.pending = true;
    try {
      const sentinel = await this.api.request('screen');
      if (!this.wanted) {
        await sentinel.release();
        return;
      }
      this.sentinel = sentinel;
      sentinel.addEventListener('release', () => {
        if (this.sentinel === sentinel) this.sentinel = null;
        this.onChange(this.state);
      });
    } catch {
      // Refused (no recent tap, battery saver, or a policy). The next tap or key tries again.
      this.sentinel = null;
    } finally {
      this.pending = false;
      this.onChange(this.state);
    }
  }

  private async release(): Promise<void> {
    const sentinel = this.sentinel;
    this.sentinel = null;
    if (sentinel && !sentinel.released) {
      try {
        await sentinel.release();
      } catch {
        // Already gone.
      }
    }
  }
}
