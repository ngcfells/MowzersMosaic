import { plural } from '../game/text';
import { formatRatio, normalizeHex } from './contrast';
import { byId } from './dom';
import { iconSvg } from './icons';
import {
  autoFixTheme,
  checkTheme,
  cloneTheme,
  normalizeTheme,
  themeIsAccessible,
  themeVariables,
  type Theme,
} from './theme';

type ColorField =
  | 'page'
  | 'board'
  | 'filled'
  | 'clear'
  | 'grid'
  | 'accent'
  | 'numberColor';

const COLOR_FIELDS: ColorField[] = [
  'page',
  'board',
  'filled',
  'clear',
  'grid',
  'accent',
  'numberColor',
];

interface ColorRole {
  field: Exclude<ColorField, 'numberColor'>;
  label: string;
}

const COLOR_ROLES: ColorRole[] = [
  { field: 'page', label: 'Page background' },
  { field: 'board', label: 'Unknown tiles' },
  { field: 'filled', label: 'Filled tiles' },
  { field: 'clear', label: 'Clear tiles' },
  { field: 'grid', label: 'Grid lines' },
  { field: 'accent', label: 'Accent buttons' },
];

/** What the theme editor needs from the app around it. */
export interface ThemeEditorDeps {
  /** The theme the player has saved. */
  savedTheme(): Theme;
  openDialog(dialog: HTMLDialogElement, focusSelector: string): void;
  announce(message: string): void;
  /** Store and apply a theme that passed every contrast check. */
  save(theme: Theme): void;
}

/** The custom colors dialog: color pickers, a live preview and contrast checks. */
export class ThemeEditor {
  private readonly dialog = byId<HTMLDialogElement>('theme-dialog');
  private readonly preview = byId<HTMLDivElement>('theme-preview');
  private readonly colorBlindSelect = byId<HTMLSelectElement>('color-blind-preview');
  private readonly themeColorList = byId<HTMLDivElement>('theme-color-list');
  private readonly numberModeRadios = Array.from(
    document.querySelectorAll<HTMLInputElement>('input[name="number-mode"]'),
  );
  private readonly customNumberRow = byId<HTMLDivElement>('custom-number-row');
  private readonly themeNumber = byId<HTMLInputElement>('theme-number');
  private readonly themeNumberHex = byId<HTMLInputElement>('theme-number-hex');
  private readonly contrastList = byId<HTMLUListElement>('contrast-list');
  private readonly themeError = byId<HTMLParagraphElement>('theme-error');
  private readonly themeSaveButton = byId<HTMLButtonElement>('theme-save-button');
  private draft: Theme;
  private origin: Theme;

  constructor(private readonly deps: ThemeEditorDeps) {
    this.draft = cloneTheme(deps.savedTheme());
    this.origin = cloneTheme(deps.savedTheme());
    this.themeNumber.dataset.colorField = 'numberColor';
    this.themeNumberHex.dataset.colorField = 'numberColor';
    this.buildColorRows();
    this.dialog.addEventListener('close', () => {
      this.draft = cloneTheme(this.deps.savedTheme());
      this.preview.style.filter = '';
      this.colorBlindSelect.value = 'none';
    });
    this.dialog.addEventListener('input', (event) => this.onInput(event));
    this.dialog.addEventListener('change', (event) => this.onChange(event));
    this.colorBlindSelect.addEventListener('change', () => this.applyColorBlindPreview());
    byId('theme-autofix-button').addEventListener('click', () => this.autoFixColors());
    byId('theme-reset-button').addEventListener('click', () => this.resetColors());
    byId('theme-cancel-button').addEventListener('click', () => this.dialog.close());
    this.themeSaveButton.addEventListener('click', () => this.save());
    this.themeSaveButton.setAttribute('aria-describedby', 'theme-error');
  }

  /** Open the editor on a copy of the saved theme. */
  open(): void {
    this.origin = cloneTheme(this.deps.savedTheme());
    this.draft = cloneTheme(this.deps.savedTheme());
    this.colorBlindSelect.value = 'none';
    this.preview.style.filter = '';
    this.render();
    this.deps.openDialog(this.dialog, '#theme-title');
  }

  private render(): void {
    for (const field of COLOR_FIELDS) this.syncColorField(field);
    for (const radio of this.numberModeRadios) {
      radio.checked = radio.value === this.draft.numberMode;
    }
    this.customNumberRow.hidden = this.draft.numberMode !== 'custom';
    this.renderPreview();
    this.renderContrast();
  }

  private syncColorField(field: ColorField): void {
    const value =
      field === 'numberColor' ? this.draft.numberColor : this.draft[field];
    for (const input of this.dialog.querySelectorAll<HTMLInputElement>(
      `input[data-color-field="${field}"]`,
    )) {
      if (input.type === 'color') {
        input.value = value;
      } else if (document.activeElement !== input) {
        input.value = value;
        input.removeAttribute('aria-invalid');
      }
    }
  }

  private setDraftColor(field: ColorField, value: string): boolean {
    const normalized = normalizeHex(value);
    if (!normalized) return false;
    if (field === 'numberColor') this.draft.numberColor = normalized;
    else this.draft[field] = normalized;
    return true;
  }

  private onInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const field = input.dataset.colorField as ColorField | undefined;
    if (!field) return;

    if (input.type === 'color') {
      this.setDraftColor(field, input.value);
      this.syncColorField(field);
      this.refreshLive();
      return;
    }

    if (normalizeHex(input.value)) {
      this.setDraftColor(field, input.value);
      input.removeAttribute('aria-invalid');
      this.syncColorField(field);
      this.refreshLive();
    } else {
      input.setAttribute('aria-invalid', 'true');
    }
  }

  private onChange(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;

    if (input.type === 'radio' && input.name === 'number-mode') {
      this.draft.numberMode = input.value === 'custom' ? 'custom' : 'auto';
      this.customNumberRow.hidden = this.draft.numberMode !== 'custom';
      this.refreshLive();
      return;
    }

    const field = input.dataset.colorField as ColorField | undefined;
    if (field && input.type === 'text' && !normalizeHex(input.value)) {
      this.syncColorField(field);
    }
  }

  private refreshLive(): void {
    this.renderPreview();
    this.renderContrast();
  }

  private renderPreview(): void {
    const variables = themeVariables(this.draft);
    for (const [name, value] of Object.entries(variables)) {
      this.preview.style.setProperty(name, value);
    }

    const pattern = [
      [1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 2, 0, 0],
      [0, 0, 0, 1, 0],
      [0, 0, 0, 0, 1],
    ];
    const clues: Record<string, number> = {
      '0,0': 3,
      '1,1': 5,
      '2,2': 2,
      '3,3': 4,
      '4,4': 1,
      '0,4': 0,
      '4,0': 2,
    };

    const wrap = document.createElement('div');
    wrap.className = 'preview-wrap';
    const board = document.createElement('div');
    board.className = 'preview-board';

    for (let y = 0; y < 5; y += 1) {
      const row = document.createElement('div');
      row.className = 'preview-row';
      for (let x = 0; x < 5; x += 1) {
        const state = pattern[y]?.[x] ?? 0;
        const cell = document.createElement('span');
        cell.className = 'preview-cell';
        if (state === 1) cell.classList.add('is-filled');
        if (state === 2) cell.classList.add('is-clear');
        const clue = clues[`${y},${x}`];
        if (clue !== undefined) {
          const number = document.createElement('span');
          number.className = 'preview-clue';
          number.textContent = String(clue);
          cell.append(number);
        }
        row.append(cell);
      }
      board.append(row);
    }

    const chip = document.createElement('span');
    chip.className = 'preview-chip';
    chip.textContent = 'Fill';
    wrap.append(board, chip);
    this.preview.replaceChildren(wrap);
  }

  private renderContrast(): void {
    const checks = checkTheme(this.draft);
    this.contrastList.innerHTML = checks
      .map((check) => {
        const badge = check.pass
          ? `<span class="contrast-badge pass">${iconSvg('check')}Clear</span>`
          : `<span class="contrast-badge fail">${iconSvg('close')}Not clear</span>`;
        return `
          <li class="contrast-item ${check.pass ? 'is-clear' : 'is-not-clear'}">
            <span class="contrast-swatches" aria-hidden="true">
              <span style="background:${check.foreground}"></span>
              <span style="background:${check.background}"></span>
            </span>
            <span class="contrast-copy">
              <span class="contrast-label">${check.label}</span>
              <span class="contrast-ratio">${formatRatio(check.ratio)} · needs ${check.required}:1</span>
            </span>
            ${badge}
          </li>
        `;
      })
      .join('');

    const failing = checks.filter((check) => check.essential && !check.pass).length;
    this.themeError.textContent =
      failing === 0
        ? 'All color pairs are Clear.'
        : `${failing} ${plural(failing, 'color pair needs', 'color pairs need')} attention. Use Auto-fix or adjust the colors.`;
    this.themeError.dataset.state = failing === 0 ? 'pass' : 'fail';
    this.themeSaveButton.disabled = failing > 0;
  }

  private applyColorBlindPreview(): void {
    const filters: Record<string, string> = {
      none: '',
      protanopia: 'url(#cb-protanopia)',
      deuteranopia: 'url(#cb-deuteranopia)',
      tritanopia: 'url(#cb-tritanopia)',
    };
    this.preview.style.filter = filters[this.colorBlindSelect.value] ?? '';
  }

  private autoFixColors(): void {
    this.draft = autoFixTheme(this.draft);
    this.render();
    this.deps.announce('Colors adjusted for contrast.');
  }

  private resetColors(): void {
    this.draft = cloneTheme(this.origin);
    this.render();
    this.deps.announce('Colors reset to the saved color palette.');
  }

  private save(): void {
    const normalized = normalizeTheme(this.draft);
    if (!themeIsAccessible(normalized)) {
      this.renderContrast();
      this.deps.announce('This color palette still has a low-contrast pair.');
      return;
    }
    this.deps.save(normalized);
    this.origin = cloneTheme(normalized);
    this.dialog.close();
    this.deps.announce('Color palette saved.');
  }


  private buildColorRows(): void {
    const theme = this.deps.savedTheme();
    this.themeColorList.replaceChildren();
    for (const role of COLOR_ROLES) {
      const row = document.createElement('div');
      row.className = 'color-row';
      row.dataset.role = role.field;
      row.innerHTML = `
        <label for="theme-${role.field}">${role.label}</label>
        <div class="color-controls">
          <input
            id="theme-${role.field}"
            type="color"
            value="${theme[role.field]}"
            data-color-field="${role.field}"
            aria-label="${role.label} color"
          />
          <input
            id="theme-${role.field}-hex"
            class="hex-input"
            type="text"
            value="${theme[role.field]}"
            maxlength="7"
            spellcheck="false"
            data-color-field="${role.field}"
            aria-label="${role.label} hex value"
          />
        </div>
      `;
      this.themeColorList.append(row);
    }
  }
}
