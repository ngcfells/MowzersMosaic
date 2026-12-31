/**
 * Developer View (owner, 2026-12-22): extras for looking the game over, switched on in Settings, About and updates,
 * with a code. What it adds so far:
 * - the corner icon plays the animations by number (animation-tour.ts) instead of opening About;
 * - the picture packs show every picture and its name, solved or not. The counts stay the player's own.
 *
 * Something new for it: ask `isOn()` where it is drawn, or act in the `changed` callback.
 *
 * The code keeps players from switching it on by accident. Only a scrambled form of it is here (owner, 2026-12-25): it
 * cannot be read out of the page, but four digits can still be found by trying them all, so nothing private goes behind it.
 */
import { deviceStorage, readJson, writeJson } from '../game/local-store';

const DEVELOPER_KEY = 'mosaic-plus-developer-view-v1';
/** PBKDF2 of the code. A new code: put its own result here. */
export const DEVELOPER_HASH = 'fe226b5e11e669d813ffc4a6e7fdacb1c4c4cf5ac6b73d80c0c5bf10889d8437';

/**
 * Whether it was switched on here. The device itself remembers it, through updates and each new opening, until it is switched off; and
 * while it is on, the first page and the tutorial do not come by themselves (owner, 2026-12-31).
 */
export const developerRemembered = (): boolean => readJson(DEVELOPER_KEY, deviceStorage()) === true;

export async function isDeveloperCode(text: string): Promise<boolean> {
  const bytes = (value: string) => new TextEncoder().encode(value);
  const key = await crypto.subtle.importKey('raw', bytes(text.trim()), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes('mosaic-developer-view'), iterations: 600_000 },
    key,
    256,
  );
  return [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, '0')).join('') === DEVELOPER_HASH;
}

export interface DeveloperViewParts {
  toggle: HTMLInputElement;
  form: HTMLFormElement;
  code: HTMLInputElement;
  /** Lies over the code and shows a # for each character: the code itself never shows (owner, 2026-12-25). */
  hashes: HTMLElement;
  status: HTMLElement;
}

export class DeveloperView {
  private on = developerRemembered();
  private checking = false;

  constructor(
    private readonly parts: DeveloperViewParts,
    private readonly changed: (on: boolean) => void,
  ) {
    const { toggle, form, code, hashes, status } = parts;
    toggle.checked = this.on;
    toggle.addEventListener('change', () => {
      if (this.on) {
        this.set(false);
        status.textContent = 'Developer View is off.';
        return;
      }
      // The box stays clear until the code is right. Pressing it again puts the question away.
      toggle.checked = false;
      const ask = form.hidden;
      this.closeQuestion();
      if (!ask) return;
      form.hidden = false;
      code.focus();
    });
    code.addEventListener('input', () => {
      hashes.textContent = '#'.repeat(code.value.length);
      code.removeAttribute('aria-invalid');
      status.textContent = '';
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.answer();
    });
  }

  private async answer(): Promise<void> {
    const { toggle, form, code, status } = this.parts;
    if (this.checking) return;
    this.checking = true;
    const typed = code.value;
    // A browser that cannot check it says the code is not right.
    const right = await isDeveloperCode(typed).catch(() => false);
    this.checking = false;
    // Put away or typed over in the meantime: that answer no longer counts.
    if (form.hidden || code.value !== typed) return;
    if (!right) {
      code.setAttribute('aria-invalid', 'true');
      status.textContent = 'That code is not right.';
      code.select();
      return;
    }
    this.closeQuestion();
    this.set(true);
    status.textContent = 'Developer View is on.';
    toggle.focus();
  }

  isOn(): boolean {
    return this.on;
  }

  /** Puts the code question away, empty: when Settings closes, or the question is answered. */
  closeQuestion(): void {
    const { form, code, hashes, status } = this.parts;
    form.hidden = true;
    code.value = '';
    hashes.textContent = '';
    code.removeAttribute('aria-invalid');
    status.textContent = '';
  }

  private set(on: boolean): void {
    this.on = on;
    this.parts.toggle.checked = on;
    writeJson(DEVELOPER_KEY, on, deviceStorage());
    this.changed(on);
  }
}
