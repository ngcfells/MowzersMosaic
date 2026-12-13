import { describe, expect, it } from 'vitest';
import { ScreenWake, type ScreenWakeState } from '../src/ui/wake-lock';

/** A stand-in for navigator.wakeLock that can refuse and can drop the lock. */
function fakeApi(refuse = false) {
  const made: Array<{ released: boolean; drop: () => void }> = [];
  const api = {
    requests: 0,
    made,
    async request() {
      api.requests += 1;
      if (refuse) throw new Error('NotAllowedError');
      const listeners: Array<() => void> = [];
      const sentinel = {
        released: false,
        async release() {
          if (sentinel.released) return;
          sentinel.released = true;
          for (const listener of listeners) listener();
        },
        addEventListener(_type: 'release', listener: () => void) {
          listeners.push(listener);
        },
        drop() {
          void sentinel.release();
        },
      };
      made.push(sentinel);
      return sentinel;
    },
  };
  return api;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('keep screen on', () => {
  it('holds the lock while on and lets it go when turned off', async () => {
    const api = fakeApi();
    const states: ScreenWakeState[] = [];
    const wake = new ScreenWake((state) => states.push(state), api);
    wake.setEnabled(true);
    await settle();
    expect(wake.state).toBe('on');
    expect(api.requests).toBe(1);

    wake.setEnabled(false);
    await settle();
    expect(wake.state).toBe('off');
    expect(api.made[0]?.released).toBe(true);
    expect(states).toContain('on');
  });

  it('asks again once the browser has dropped the lock', async () => {
    const api = fakeApi();
    const wake = new ScreenWake(() => {}, api);
    wake.setEnabled(true);
    await settle();
    api.made[0]?.drop();
    expect(wake.state).toBe('waiting');
    wake.setEnabled(true);
    await settle();
    expect(wake.state).toBe('on');
    expect(api.requests).toBe(2);
  });

  it('does not ask twice while it already holds the lock', async () => {
    const api = fakeApi();
    const wake = new ScreenWake(() => {}, api);
    wake.setEnabled(true);
    wake.setEnabled(true);
    await settle();
    wake.setEnabled(true);
    await settle();
    expect(api.requests).toBe(1);
  });

  it('copes with a refusal and with browsers that have no wake lock', async () => {
    const refused = new ScreenWake(() => {}, fakeApi(true));
    refused.setEnabled(true);
    await settle();
    expect(refused.state).toBe('waiting');

    const none = new ScreenWake(() => {}, null);
    none.setEnabled(true);
    expect(none.supported).toBe(false);
    expect(none.state).toBe('unsupported');
  });
});
