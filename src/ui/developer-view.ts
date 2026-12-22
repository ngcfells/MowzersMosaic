/**
 * Developer View (owner, 2026-12-22): extras for looking the game over, switched on in Settings, About and updates,
 * with a code. What it adds so far:
 * - the corner icon plays the animations by number (animation-tour.ts) instead of opening About;
 * - the picture packs show every picture and its name, solved or not. The counts stay the player's own.
 *
 * Something new for it: ask `isOn()` where it is drawn, or act in the `changed` callback.
 *
 * The code keeps players from switching it on by accident. It is no secret: it is in the page for anyone who looks.
 */
import { readJson, writeJson } from '../game/local-store';

const DEVELOPER_KEY = 'mosaic-plus-developer-view-v1';
const DEVELOPER_CODE = '2018';

export const isDeveloperCode = (text: string): boolean => text.trim() === DEVELOPER_CODE;

export interface DeveloperViewParts {
  toggle: HTMLInputElement;
  form: HTMLFormElement;
  code: HTMLInputElement;
  status: HTMLElement;
}

export class DeveloperView {
  private on = readJson(DEVELOPER_KEY) === true;

  constructor(
    private readonly parts: DeveloperViewParts,
    private readonly changed: (on: boolean) => void,
  ) {
    const { toggle, form, code, status } = parts;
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
      code.removeAttribute('aria-invalid');
      status.textContent = '';
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!isDeveloperCode(code.value)) {
        code.setAttribute('aria-invalid', 'true');
        status.textContent = 'That code is not right.';
        code.select();
        return;
      }
      this.closeQuestion();
      this.set(true);
      status.textContent = 'Developer View is on.';
      toggle.focus();
    });
  }

  isOn(): boolean {
    return this.on;
  }

  /** Puts the code question away, empty: when Settings closes, or the question is answered. */
  closeQuestion(): void {
    const { form, code, status } = this.parts;
    form.hidden = true;
    code.value = '';
    code.removeAttribute('aria-invalid');
    status.textContent = '';
  }

  private set(on: boolean): void {
    this.on = on;
    this.parts.toggle.checked = on;
    writeJson(DEVELOPER_KEY, on);
    this.changed(on);
  }
}
