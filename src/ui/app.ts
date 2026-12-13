import { AudioEngine } from '../audio/engine';
import { MUSIC_TRACKS, findMusicTrack, pickRandomTrack } from '../audio/music';
import { MusicPlayer, type MusicPlayerState } from '../audio/music-player';
import type { GenerateProgress } from '../game/generator';
import { randomSeed } from '../game/random';
import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  GameState,
  desiredStateForTap,
  stateName,
  type CellState,
  type TapAction,
} from '../game/state';
import {
  addScore,
  cleanHandle,
  formatScoreTime,
  loadHandle,
  loadScores,
  qualifiesForBoard,
  saveHandle,
  saveScores,
  scoreGroups,
  type ScoreBoard,
  type ScoreEntry,
} from '../game/scores';
import { loadGame, saveGame } from '../game/storage';
import {
  DIFFICULTY_PRESETS,
  clampBoardSize,
  clampCluePercent,
  difficultyName,
  getPreset,
  type DifficultyId,
  type Puzzle,
} from '../game/types';
import { formatRatio, normalizeHex } from './contrast';
import { hydrateIcons, iconSvg, setIcon } from './icons';
import {
  CLUE_FEEDBACK_LABELS,
  WIN_EFFECT_LABELS,
  applyMotionPreference,
  difficultyLabel,
  generationParams,
  loadSettings,
  normalizeClueFeedback,
  normalizeWinEffect,
  saveSettings,
  type GenerationParams,
  type Settings,
} from './settings';
import {
  THEME_PRESETS,
  applyTheme,
  autoFixTheme,
  checkTheme,
  cloneTheme,
  normalizeTheme,
  themeIsAccessible,
  themePresetId,
  themeVariables,
  type Theme,
} from './theme';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}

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

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface ActiveGeneration {
  worker: Worker;
  token: number;
  overlayTimer: number;
  timeout: number;
}

type WorkerReply =
  | { type: 'progress'; progress: GenerateProgress }
  | { type: 'done'; puzzle: Puzzle }
  | { type: 'error'; message: string };

interface ColorRole {
  field: Exclude<ColorField, 'numberColor'>;
  label: string;
}

const COLOR_ROLES: ColorRole[] = [
  { field: 'page', label: 'Page background' },
  { field: 'board', label: 'Unknown squares' },
  { field: 'filled', label: 'Filled squares' },
  { field: 'clear', label: 'Clear squares' },
  { field: 'grid', label: 'Grid lines' },
  { field: 'accent', label: 'Accent buttons' },
];

export class MosaicApp {
  private settings: Settings;
  private readonly audio = new AudioEngine();
  private game: GameState | null = null;
  private activeGeneration: ActiveGeneration | null = null;
  private generationToken = 0;
  private lastParams: GenerationParams | null = null;
  private activeIndex = 0;
  private zoom = 1;
  private locked = false;
  private winShown = false;
  private focusAfterGeneration = true;
  private solveTimeMs = 0;
  private solveClockStartedAt: number | null = null;
  private solveTimerStarted = false;
  private timerTracked = true;
  private finalTimeMs = 0;
  private scoreSaved = false;
  private pendingScore: ScoreBoard | null = null;
  private installPrompt: BeforeInstallPromptEvent | null = null;
  private offlineReady = false;
  private offlineUnavailable = false;
  private pendingAction: (() => void) | null = null;
  private themeDraft: Theme;
  private themeOrigin: Theme;
  private selectedDifficulty: DifficultyId = 'gentle';
  private customDraft = { width: 12, height: 12, cluePercent: 36 };
  private resizeTimer = 0;
  private announceTimer = 0;
  private readonly dialogReturnFocus = new WeakMap<HTMLDialogElement, HTMLElement>();

  private readonly board = byId<HTMLDivElement>('board');
  private readonly viewport = byId<HTMLDivElement>('board-viewport');
  private readonly statusText = byId<HTMLParagraphElement>('status-text');
  private readonly liveRegion = byId<HTMLDivElement>('live-region');
  private readonly difficultyChip = byId<HTMLButtonElement>('difficulty-button');
  private readonly difficultyChipLabel = byId<HTMLSpanElement>('difficulty-label');
  private readonly undoButton = byId<HTMLButtonElement>('undo-button');
  private readonly redoButton = byId<HTMLButtonElement>('redo-button');
  private readonly newPuzzleButton = byId<HTMLButtonElement>('new-puzzle-button');
  private readonly zoomOutButton = byId<HTMLButtonElement>('zoom-out');
  private readonly zoomResetButton = byId<HTMLButtonElement>('zoom-reset');
  private readonly zoomInButton = byId<HTMLButtonElement>('zoom-in');
  private readonly toolButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-tool]'),
  );

  private readonly overlay = byId<HTMLDivElement>('generating-overlay');
  private readonly overlayTitle =
    this.overlay.querySelector<HTMLParagraphElement>('.generating-title')!;
  private readonly overlayDetail = byId<HTMLParagraphElement>('generating-detail');
  private readonly overlayProgress = byId<HTMLProgressElement>('generating-progress');
  private readonly overlaySpinner =
    this.overlay.querySelector<HTMLSpanElement>('.spinner')!;
  private readonly cancelGenerationButton = byId<HTMLButtonElement>('cancel-generation');
  private readonly retryGenerationButton = byId<HTMLButtonElement>('retry-generation');

  private readonly settingsDialog = byId<HTMLDialogElement>('settings-dialog');
  private readonly tapSelect = byId<HTMLSelectElement>('tap-action');
  private readonly clueSizeSelect = byId<HTMLSelectElement>('clue-size');
  private readonly clueFeedbackSelect = byId<HTMLSelectElement>('clue-feedback');
  private readonly patternToggle = byId<HTMLInputElement>('pattern-toggle');
  private readonly presetStrip = byId<HTMLDivElement>('preset-strip');
  private readonly musicToggle = byId<HTMLInputElement>('music-toggle');
  private readonly musicVolume = byId<HTMLInputElement>('music-volume');
  private readonly musicVolumeOutput = byId<HTMLOutputElement>('music-volume-output');
  private readonly musicTrackSelect = byId<HTMLSelectElement>('music-track');
  private readonly musicModeSelect = byId<HTMLSelectElement>('music-mode');
  private readonly musicTrackChoices = byId<HTMLDivElement>('music-track-choices');
  private readonly musicRandomButton = byId<HTMLButtonElement>('music-random-button');
  private readonly musicNowPlaying = byId<HTMLParagraphElement>('music-now-playing');
  private readonly musicAudio = byId<HTMLAudioElement>('music-audio');
  private readonly musicCreditsList = byId<HTMLUListElement>('music-credit-list');
  private readonly musicPlayer: MusicPlayer;
  private readonly soundToggle = byId<HTMLInputElement>('sound-toggle');
  private readonly soundVolume = byId<HTMLInputElement>('sound-volume');
  private readonly soundVolumeOutput = byId<HTMLOutputElement>('sound-volume-output');
  private readonly winEffectSelect = byId<HTMLSelectElement>('win-effect');
  private readonly motionToggle = byId<HTMLInputElement>('motion-toggle');
  private readonly installButton = byId<HTMLButtonElement>('install-button');
  private readonly installStatus = byId<HTMLParagraphElement>('install-status');
  private readonly installHelp = byId<HTMLParagraphElement>('install-help');
  private readonly gameTimer = byId<HTMLSpanElement>('game-timer');
  private readonly gameTimerValue = byId<HTMLSpanElement>('game-timer-value');
  private readonly scoreRunButton = byId<HTMLButtonElement>('score-run-button');

  private readonly themeDialog = byId<HTMLDialogElement>('theme-dialog');
  private readonly themePreview = byId<HTMLDivElement>('theme-preview');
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

  private readonly difficultyDialog = byId<HTMLDialogElement>('difficulty-dialog');
  private readonly difficultyPresetList = byId<HTMLDivElement>('difficulty-preset-list');
  private readonly customDifficultyField = byId<HTMLFieldSetElement>('custom-difficulty-field');
  private readonly customWidthInput = byId<HTMLInputElement>('custom-width');
  private readonly customWidthOutput = byId<HTMLOutputElement>('custom-width-output');
  private readonly customHeightInput = byId<HTMLInputElement>('custom-height');
  private readonly customHeightOutput = byId<HTMLOutputElement>('custom-height-output');
  private readonly customCluesInput = byId<HTMLInputElement>('custom-clues');
  private readonly customCluesOutput = byId<HTMLOutputElement>('custom-clues-output');
  private readonly difficultyNote = byId<HTMLParagraphElement>('difficulty-note');
  private readonly startPuzzleButton = byId<HTMLButtonElement>('start-puzzle-button');

  private readonly helpDialog = byId<HTMLDialogElement>('help-dialog');
  private readonly scoresDialog = byId<HTMLDialogElement>('scores-dialog');
  private readonly scoresContent = byId<HTMLDivElement>('scores-content');
  private readonly scoresEmpty = byId<HTMLParagraphElement>('scores-empty');
  private readonly creditsDialog = byId<HTMLDialogElement>('credits-dialog');
  private readonly helpWinEffect = byId<HTMLElement>('help-win-effect');
  private readonly helpClueFeedback = byId<HTMLElement>('help-clue-feedback');
  private readonly winDialog = byId<HTMLDialogElement>('win-dialog');
  private readonly winDetail = byId<HTMLParagraphElement>('win-detail');
  private readonly winTime = byId<HTMLElement>('win-time');
  private readonly winScoreNote = byId<HTMLParagraphElement>('win-score-note');
  private readonly scoreForm = byId<HTMLFormElement>('score-form');
  private readonly scoreName = byId<HTMLInputElement>('score-name');
  private readonly scoreSaveButton = byId<HTMLButtonElement>('score-save-button');
  private readonly scoreStatus = byId<HTMLParagraphElement>('score-status');
  private readonly celebrationLayer = byId<HTMLDivElement>('celebration-layer');
  private readonly confirmDialog = byId<HTMLDialogElement>('confirm-dialog');

  constructor() {
    this.settings = loadSettings();
    this.themeDraft = cloneTheme(this.settings.theme);
    this.themeOrigin = cloneTheme(this.settings.theme);

    hydrateIcons();
    applyTheme(this.settings.theme);
    applyMotionPreference(this.settings);
    this.applyGameClasses();

    this.musicPlayer = new MusicPlayer(this.musicAudio, (state) =>
      this.onMusicStateChange(state),
    );
    this.audio.setSfxEnabled(this.settings.sound);
    this.audio.setSfxVolume(this.settings.soundVolume);

    this.themeNumber.dataset.colorField = 'numberColor';
    this.themeNumberHex.dataset.colorField = 'numberColor';

    this.buildPresetStrip();
    this.buildDifficultyList();
    this.buildThemeColorRows();
    this.buildMusicControls();
    this.buildMusicCredits();
    this.wireDialogs();
    this.wireEvents();
    this.setupAudioUnlock();
    this.setupInstallPrompt();
    this.syncSettingsControls();
    this.musicPlayer.setEnabled(this.settings.music);
    this.loadOrCreate();
    this.updateZoomButtons();
    window.setInterval(() => this.renderSolveTimer(), 500);
  }

  private loadOrCreate(): void {
    const saved = loadGame();
    if (saved) {
      this.game = new GameState(saved.puzzle, saved.cells);
      this.activeIndex = 0;
      this.zoom = 1;
      this.locked = false;
      this.winShown = false;
      this.solveTimeMs = saved.elapsedMs;
      this.finalTimeMs = saved.elapsedMs;
      this.timerTracked = saved.timerTracked;
      this.scoreSaved = saved.scoreSaved;
      this.solveTimerStarted = this.timerTracked && saved.elapsedMs > 0;
      this.solveClockStartedAt = null;
      this.renderBoard();
      this.updateUndoRedo();
      this.updateDifficultyChip();
      this.updateZoomButtons();
      this.updateStatus();
      if (this.game.isComplete()) {
        this.locked = true;
        this.winShown = true;
        this.statusText.textContent = 'Puzzle complete. Every clue is met.';
        this.updateUndoRedo();
        this.finalTimeMs = Math.max(1, saved.elapsedMs);
        if (this.timerTracked && !this.scoreSaved) {
          this.prepareScorePanel(saved.puzzle, this.finalTimeMs);
          window.setTimeout(() => {
            if (
              this.game?.isComplete() &&
              this.pendingScore &&
              !this.scoreSaved &&
              !this.winDialog.open
            ) {
              this.dialogReturnFocus.set(this.winDialog, this.scoreRunButton);
              this.viewport.scrollIntoView({ block: 'start', inline: 'nearest' });
              this.openDialog(this.winDialog, '#win-title');
              this.winDialog
                .querySelector<HTMLElement>('.win-content')
                ?.scrollTo({ top: 0 });
              this.updateScoreRunButton();
            }
          }, 80);
        }
        this.updateScoreRunButton();
      } else if (this.solveTimerStarted) {
        this.startSolveClock();
      }
      this.renderSolveTimer();
      return;
    }

    this.startNewPuzzle(generationParams(this.settings), false);
  }

  private buildPresetStrip(): void {
    this.presetStrip.replaceChildren();
    const activeId = themePresetId(this.settings.theme);
    for (const preset of THEME_PRESETS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'preset-button';
      button.dataset.preset = preset.id;
      button.setAttribute('aria-pressed', String(activeId === preset.id));
      button.innerHTML = `
        <span class="preset-swatches" aria-hidden="true">
          <span style="background:${preset.theme.page}"></span>
          <span style="background:${preset.theme.board}"></span>
          <span style="background:${preset.theme.filled}"></span>
          <span style="background:${preset.theme.clear}"></span>
          <span style="background:${preset.theme.accent}"></span>
        </span>
        <span class="preset-name">${preset.name}</span>
      `;
      this.presetStrip.append(button);
    }
  }

  private syncPresetStrip(): void {
    const activeId = themePresetId(this.settings.theme);
    for (const button of this.presetStrip.querySelectorAll<HTMLButtonElement>(
      '[data-preset]',
    )) {
      button.setAttribute('aria-pressed', String(button.dataset.preset === activeId));
    }
  }

  private buildDifficultyList(): void {
    this.difficultyPresetList.replaceChildren();
    for (const preset of DIFFICULTY_PRESETS) {
      const clues = Math.round(preset.width * preset.height * preset.clueRatio);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'difficulty-card';
      button.dataset.difficulty = preset.id;
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `
        <span class="difficulty-card-name">${preset.name}</span>
        <span class="difficulty-card-size">${preset.width} × ${preset.height}</span>
        <span class="difficulty-card-blurb">${preset.blurb}</span>
        <span class="difficulty-card-clues">About ${clues} clues</span>
      `;
      this.difficultyPresetList.append(button);
    }
  }

  private buildThemeColorRows(): void {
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
            value="${this.settings.theme[role.field]}"
            data-color-field="${role.field}"
            aria-label="${role.label} color"
          />
          <input
            id="theme-${role.field}-hex"
            class="hex-input"
            type="text"
            value="${this.settings.theme[role.field]}"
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

  private wireDialogs(): void {
    const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog'));
    for (const dialog of dialogs) {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog === this.winDialog) this.updateScoreRunButton();
        const previous = this.dialogReturnFocus.get(dialog);
        if (previous && previous.isConnected && !previous.hidden) {
          previous.focus({ preventScroll: previous !== this.scoreRunButton });
        } else if (dialog === this.winDialog) {
          this.focusCell(this.activeIndex);
        }
      });
    }

    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-close]')) {
      button.addEventListener('click', () => {
        const id = button.dataset.close;
        const dialog = id ? document.getElementById(id) : null;
        if (dialog instanceof HTMLDialogElement) dialog.close();
      });
    }

    this.themeDialog.addEventListener('close', () => {
      this.themeDraft = cloneTheme(this.settings.theme);
      this.themePreview.style.filter = '';
      this.colorBlindSelect.value = 'none';
    });

    this.winDialog.addEventListener('close', () => {
      this.celebrationLayer.replaceChildren();
      this.updateScoreRunButton();
    });

    this.confirmDialog.addEventListener('close', () => {
      this.pendingAction = null;
    });
  }

  private wireEvents(): void {
    byId('settings-button').addEventListener('click', () => this.openSettings());
    byId('scores-button').addEventListener('click', () => this.openScores());
    this.scoreRunButton.addEventListener('click', () => this.openWinResult());
    byId('help-button').addEventListener('click', () =>
      this.openDialog(this.helpDialog, '#help-title'),
    );
    byId('credits-button').addEventListener('click', () => this.openCredits());
    byId('settings-credits-button').addEventListener('click', () => this.openCredits());
    byId('help-credits-button').addEventListener('click', () => this.openCredits());
    byId('customize-theme-button').addEventListener('click', () => this.openThemeEditor());
    byId('high-contrast-button').addEventListener('click', () => this.applyPreset('contrast'));

    this.difficultyChip.addEventListener('click', () => this.openDifficulty());
    this.newPuzzleButton.addEventListener('click', () => this.requestNewPuzzle());
    this.undoButton.addEventListener('click', () => this.undo());
    this.redoButton.addEventListener('click', () => this.redo());
    this.zoomInButton.addEventListener('click', () => this.setZoom(0.15));
    this.zoomOutButton.addEventListener('click', () => this.setZoom(-0.15));
    this.zoomResetButton.addEventListener('click', () => this.resetZoom());

    for (const button of this.toolButtons) {
      button.addEventListener('click', () => {
        const action = button.dataset.tool as TapAction | undefined;
        if (action) this.setTapAction(action);
      });
    }

    this.presetStrip.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('[data-preset]');
      if (button?.dataset.preset) this.applyPreset(button.dataset.preset);
    });

    this.tapSelect.addEventListener('change', () => {
      this.setTapAction(this.tapSelect.value as TapAction);
    });
    this.clueSizeSelect.addEventListener('change', () => {
      this.settings.clueSize = this.clueSizeSelect.value === 'large' ? 'large' : 'normal';
      this.applyGameClasses();
      saveSettings(this.settings);
    });
    this.clueFeedbackSelect.addEventListener('change', () => {
      this.settings.clueFeedback = normalizeClueFeedback(this.clueFeedbackSelect.value);
      this.applyGameClasses();
      this.updateHelpPreferences();
      saveSettings(this.settings);
      this.announce(`${CLUE_FEEDBACK_LABELS[this.settings.clueFeedback]} selected.`);
    });
    this.patternToggle.addEventListener('change', () => {
      this.settings.patterns = this.patternToggle.checked;
      this.applyGameClasses();
      saveSettings(this.settings);
    });
    this.winEffectSelect.addEventListener('change', () => {
      this.settings.winEffect = normalizeWinEffect(this.winEffectSelect.value);
      this.updateHelpPreferences();
      saveSettings(this.settings);
      this.announce(`${WIN_EFFECT_LABELS[this.settings.winEffect]} selected for a win.`);
    });
    this.motionToggle.addEventListener('change', () => {
      this.settings.reduceMotion = this.motionToggle.checked;
      applyMotionPreference(this.settings);
      saveSettings(this.settings);
      this.announce(this.settings.reduceMotion ? 'Reduced motion on.' : 'Reduced motion off.');
    });

    this.musicToggle.addEventListener('change', () => {
      this.settings.music = this.musicToggle.checked;
      saveSettings(this.settings);
      this.musicPlayer.setEnabled(this.settings.music);
      if (this.settings.music) {
        this.musicPlayer.unlock();
        const track = findMusicTrack(this.settings.musicTrack);
        this.announce(track ? `Music on. ${track.title}.` : 'Music on.');
      } else {
        this.announce('Music off.');
      }
      this.renderMusicStatus();
    });
    this.musicVolume.addEventListener('input', () => {
      this.settings.musicVolume = Number(this.musicVolume.value) / 100;
      this.musicVolumeOutput.value = `${this.musicVolume.value}%`;
      this.musicPlayer.setVolume(this.settings.musicVolume);
      saveSettings(this.settings);
    });
    this.musicTrackSelect.addEventListener('change', () => {
      const track = findMusicTrack(this.musicTrackSelect.value);
      if (!track || !this.settings.musicTracks.includes(track.id)) return;
      this.settings.musicTrack = track.id;
      saveSettings(this.settings);
      this.musicPlayer.setTrack(track.id, false);
      this.musicPlayer.unlock();
      this.announce(`${track.title} selected.`);
      this.renderMusicStatus();
    });
    this.musicModeSelect.addEventListener('change', () => {
      this.settings.musicMode = this.musicModeSelect.value === 'loop' ? 'loop' : 'shuffle';
      saveSettings(this.settings);
      this.musicPlayer.setMode(this.settings.musicMode);
      this.announce(
        this.settings.musicMode === 'loop'
          ? 'The current track will loop.'
          : 'A random checked track will play when one ends.',
      );
      this.renderMusicStatus();
    });
    this.musicTrackChoices.addEventListener('change', (event) =>
      this.onMusicChoiceChange(event),
    );
    this.musicRandomButton.addEventListener('click', () => this.playRandomMusic());
    this.soundToggle.addEventListener('change', () => {
      this.settings.sound = this.soundToggle.checked;
      this.audio.setSfxEnabled(this.settings.sound);
      this.updateSoundIcon();
      saveSettings(this.settings);
      this.announce(this.settings.sound ? 'Sound effects on.' : 'Sound effects off.');
    });
    this.soundVolume.addEventListener('input', () => {
      this.settings.soundVolume = Number(this.soundVolume.value) / 100;
      this.soundVolumeOutput.value = `${this.soundVolume.value}%`;
      this.audio.setSfxVolume(this.settings.soundVolume);
      saveSettings(this.settings);
    });
    byId('test-sound-button').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playTest();
    });
    byId('test-win-button').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playWin(true);
    });

    this.cancelGenerationButton.addEventListener('click', () => this.cancelGeneration());
    this.retryGenerationButton.addEventListener('click', () => {
      this.overlay.hidden = true;
      this.startNewPuzzle(this.lastParams ?? generationParams(this.settings));
    });

    this.board.addEventListener('click', (event) => this.onBoardClick(event));
    this.board.addEventListener('keydown', (event) => this.onBoardKey(event));
    this.board.addEventListener('focusin', (event) => this.onBoardFocusIn(event));
    this.board.addEventListener('focus', () => {
      if (document.activeElement === this.board) this.focusCell(this.activeIndex);
    });
    document.addEventListener('keydown', (event) => this.onDocumentKey(event));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.pauseSolveClock();
        this.renderSolveTimer();
        this.persist();
        return;
      }
      if (this.game && !this.locked && this.solveTimerStarted) {
        this.startSolveClock();
        this.renderSolveTimer();
      }
    });
    window.addEventListener('resize', () => {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.updateBoardSize(), 120);
    });
    window.addEventListener('pagehide', () => {
      this.pauseSolveClock();
      this.persist();
    });
    this.scoreForm.addEventListener('submit', (event) => {
      event.preventDefault();
      this.saveWinScore();
    });
    this.scoreName.addEventListener('input', () => {
      if (this.scoreSaved) return;
      this.scoreName.removeAttribute('aria-invalid');
      if (this.scoreStatus.textContent) this.scoreStatus.textContent = '';
    });

    this.difficultyPresetList.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const card = target.closest<HTMLButtonElement>('[data-difficulty]');
      const difficulty = card?.dataset.difficulty as DifficultyId | undefined;
      if (!difficulty) return;
      this.selectedDifficulty = difficulty;
      this.syncDifficultySelection();
    });
    this.customWidthInput.addEventListener('input', () => {
      this.customDraft.width = clampBoardSize(Number(this.customWidthInput.value));
      this.selectedDifficulty = 'custom';
      this.syncDifficultySelection();
    });
    this.customHeightInput.addEventListener('input', () => {
      this.customDraft.height = clampBoardSize(Number(this.customHeightInput.value));
      this.selectedDifficulty = 'custom';
      this.syncDifficultySelection();
    });
    this.customCluesInput.addEventListener('input', () => {
      this.customDraft.cluePercent = clampCluePercent(Number(this.customCluesInput.value));
      this.selectedDifficulty = 'custom';
      this.syncDifficultySelection();
    });
    this.startPuzzleButton.addEventListener('click', () => this.startSelectedPuzzle());

    this.themeDialog.addEventListener('input', (event) => this.onThemeInput(event));
    this.themeDialog.addEventListener('change', (event) => this.onThemeChange(event));
    this.colorBlindSelect.addEventListener('change', () => this.applyColorBlindPreview());
    byId('theme-autofix-button').addEventListener('click', () => this.autoFixColors());
    byId('theme-reset-button').addEventListener('click', () => this.resetColors());
    byId('theme-cancel-button').addEventListener('click', () => this.themeDialog.close());
    this.themeSaveButton.addEventListener('click', () => this.saveTheme());
    this.themeSaveButton.setAttribute('aria-describedby', 'theme-error');

    byId('play-again-button').addEventListener('click', () => this.playAgain());
    byId('win-difficulty-button').addEventListener('click', () => {
      this.winDialog.close();
      this.openDifficulty();
    });
    byId('confirm-cancel').addEventListener('click', () => this.confirmDialog.close());
    byId('confirm-ok').addEventListener('click', () => {
      const action = this.pendingAction;
      this.pendingAction = null;
      this.confirmDialog.close();
      action?.();
    });
  }

  private syncSettingsControls(): void {
    this.tapSelect.value = this.settings.tapAction;
    this.clueSizeSelect.value = this.settings.clueSize;
    this.clueFeedbackSelect.value = this.settings.clueFeedback;
    this.patternToggle.checked = this.settings.patterns;
    this.winEffectSelect.value = this.settings.winEffect;
    this.syncMusicControls();
    this.soundToggle.checked = this.settings.sound;
    this.soundVolume.value = String(Math.round(this.settings.soundVolume * 100));
    this.soundVolumeOutput.value = `${this.soundVolume.value}%`;
    this.motionToggle.checked = this.settings.reduceMotion;
    this.updateSoundIcon();
    this.syncToolbar();
    this.syncPresetStrip();
    this.applyGameClasses();
    this.updateInstallUI();
    this.updateHelpPreferences();
  }

  private updateHelpPreferences(): void {
    this.helpWinEffect.textContent = WIN_EFFECT_LABELS[this.settings.winEffect];
    this.helpClueFeedback.textContent = CLUE_FEEDBACK_LABELS[this.settings.clueFeedback];
  }

  private buildMusicControls(): void {
    const fragment = document.createDocumentFragment();
    for (const track of MUSIC_TRACKS) {
      const label = document.createElement('label');
      label.className = 'music-choice';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = `music-choice-${track.id}`;
      input.value = track.id;
      input.dataset.musicTrack = track.id;
      input.checked = this.settings.musicTracks.includes(track.id);

      const copy = document.createElement('span');
      copy.className = 'music-choice-copy';
      const title = document.createElement('span');
      title.className = 'music-choice-title';
      title.textContent = `${track.title} · ${track.genre}`;
      const detail = document.createElement('span');
      detail.className = 'music-choice-detail';
      detail.textContent = `${track.duration} · ${track.artist}`;
      copy.append(title, detail);
      label.append(input, copy);
      fragment.append(label);
    }
    this.musicTrackChoices.replaceChildren(fragment);
    this.syncMusicTrackOptions();
  }

  private buildMusicCredits(): void {
    const fragment = document.createDocumentFragment();
    for (const track of MUSIC_TRACKS) {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = track.title;
      item.append(title, document.createTextNode(` — ${track.artist}`));
      const line = document.createElement('span');
      line.className = 'music-credit-line';
      line.textContent = track.creditLine;
      const code = document.createElement('span');
      code.className = 'music-credit-code';
      code.textContent = `License code: ${track.licenseCode}`;
      item.append(line, code);
      fragment.append(item);
    }
    this.musicCreditsList.replaceChildren(fragment);
  }

  private syncMusicControls(): void {
    this.musicToggle.checked = this.settings.music;
    this.musicVolume.value = String(Math.round(this.settings.musicVolume * 100));
    this.musicVolumeOutput.value = `${this.musicVolume.value}%`;
    this.musicModeSelect.value = this.settings.musicMode;
    for (const input of this.musicTrackChoices.querySelectorAll<HTMLInputElement>(
      'input[data-music-track]',
    )) {
      input.checked = this.settings.musicTracks.includes(input.value);
    }

    this.syncMusicTrackOptions();
    this.musicPlayer.setVolume(this.settings.musicVolume);
    this.musicPlayer.setLibrary(this.settings.musicTracks, this.settings.musicTrack);
    this.musicPlayer.setTrack(this.settings.musicTrack, false);
    this.musicPlayer.setMode(this.settings.musicMode);
    this.renderMusicStatus();
  }

  private syncMusicTrackOptions(): void {
    const checked = MUSIC_TRACKS.filter((track) =>
      this.settings.musicTracks.includes(track.id),
    );
    const options = checked.map((track) => {
      const option = document.createElement('option');
      option.value = track.id;
      option.textContent = `${track.title} · ${track.genre}`;
      return option;
    });
    this.musicTrackSelect.replaceChildren(...options);

    if (!checked.some((track) => track.id === this.settings.musicTrack)) {
      this.settings.musicTrack = checked[0]?.id ?? MUSIC_TRACKS[0]?.id ?? '';
      saveSettings(this.settings);
    }
    this.musicTrackSelect.value = this.settings.musicTrack;
    this.musicTrackSelect.disabled = options.length === 0;
  }

  private onMusicChoiceChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.musicTrack) return;
    const choices = Array.from(
      this.musicTrackChoices.querySelectorAll<HTMLInputElement>('input[data-music-track]'),
    );
    const ids = MUSIC_TRACKS.filter((track) =>
      choices.some((input) => input.checked && input.value === track.id),
    ).map((track) => track.id);
    const track = findMusicTrack(target.dataset.musicTrack);

    if (ids.length === 0) {
      target.checked = true;
      this.announce('Keep at least one track checked.');
      return;
    }

    this.settings.musicTracks = ids;
    if (!ids.includes(this.settings.musicTrack)) this.settings.musicTrack = ids[0]!;
    saveSettings(this.settings);
    this.musicPlayer.setLibrary(ids, this.settings.musicTrack);
    this.musicPlayer.setTrack(this.settings.musicTrack, true);
    this.musicPlayer.unlock();
    this.syncMusicTrackOptions();
    this.renderMusicStatus();
    this.announce(
      target.checked
        ? `${track?.title ?? 'Track'} added to random play.`
        : `${track?.title ?? 'Track'} removed from random play.`,
    );
  }

  private playRandomMusic(): void {
    const track = pickRandomTrack(this.settings.musicTracks, this.settings.musicTrack);
    if (!track) {
      this.announce('Keep at least one track checked.');
      return;
    }

    this.settings.music = true;
    this.settings.musicTrack = track.id;
    saveSettings(this.settings);
    this.musicToggle.checked = true;
    this.musicPlayer.setLibrary(this.settings.musicTracks, this.settings.musicTrack);
    this.musicPlayer.setTrack(track.id, false);
    this.musicPlayer.setEnabled(true);
    this.musicPlayer.unlock();
    this.musicTrackSelect.value = track.id;
    this.renderMusicStatus();
    this.announce(`Playing ${track.title}.`);
  }

  private onMusicStateChange(state: MusicPlayerState): void {
    if (
      state.trackId &&
      state.trackId !== this.settings.musicTrack &&
      this.settings.musicTracks.includes(state.trackId)
    ) {
      this.settings.musicTrack = state.trackId;
      saveSettings(this.settings);
    }
    const hasOption = Array.from(this.musicTrackSelect.options).some(
      (option) => option.value === state.trackId,
    );
    if (hasOption) this.musicTrackSelect.value = state.trackId;
    this.renderMusicStatus(state);
  }

  private renderMusicStatus(state: MusicPlayerState = this.musicPlayer.getState()): void {
    const track = findMusicTrack(state.trackId) ?? findMusicTrack(this.settings.musicTrack);
    let message: string;
    if (!this.settings.music) {
      message = 'Music is off.';
    } else if (state.error) {
      message = 'This track could not play. Choose another track.';
    } else if (state.blocked || !this.musicPlayer.isUnlocked()) {
      message = 'Music is on. Tap or press a key to start.';
    } else if (state.playing && track) {
      message = `Now playing: ${track.title} · ${track.genre}.`;
    } else if (track) {
      message = `Ready: ${track.title}.`;
    } else {
      message = 'Choose a track to start.';
    }
    if (this.musicNowPlaying.textContent !== message) {
      this.musicNowPlaying.textContent = message;
    }
  }

  private updateSoundIcon(): void {
    const slot = this.soundToggle.closest('label')?.querySelector<HTMLElement>('.icon-slot');
    if (!slot) return;
    slot.dataset.icon = this.settings.sound ? 'sound' : 'sound-off';
    setIcon(slot, this.settings.sound ? 'sound' : 'sound-off');
  }

  private applyGameClasses(): void {
    document.documentElement.classList.toggle('large-clues', this.settings.clueSize === 'large');
    document.documentElement.classList.toggle('pattern-fills', this.settings.patterns);
    document.documentElement.classList.toggle('clue-fade', this.settings.clueFeedback === 'fade');
    applyMotionPreference(this.settings);
  }

  private syncToolbar(): void {
    this.tapSelect.value = this.settings.tapAction;
    for (const button of this.toolButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.tool === this.settings.tapAction));
    }
  }

  private setTapAction(action: TapAction): void {
    this.settings.tapAction = action;
    saveSettings(this.settings);
    this.syncToolbar();
    this.announce(`${action[0]?.toUpperCase() ?? ''}${action.slice(1)} action selected.`);
  }

  private applyPreset(id: string): void {
    const preset = THEME_PRESETS.find((candidate) => candidate.id === id);
    if (!preset) return;
    this.settings.theme = cloneTheme(preset.theme);
    this.settings.themePreset = preset.id;
    saveSettings(this.settings);
    applyTheme(this.settings.theme);
    this.syncPresetStrip();
    this.announce(`${preset.name} theme applied.`);
  }

  private openSettings(): void {
    this.syncSettingsControls();
    this.openDialog(this.settingsDialog, '#settings-title');
  }

  private openCredits(): void {
    this.openDialog(this.creditsDialog, '#credits-title');
  }

  private openDialog(dialog: HTMLDialogElement, focusSelector: string): void {
    const active = document.activeElement;
    if (active instanceof HTMLElement) this.dialogReturnFocus.set(dialog, active);
    if (!dialog.open) dialog.showModal();
    const target = dialog.querySelector<HTMLElement>(focusSelector) ?? dialog;
    if (target !== dialog && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    if (target === dialog) dialog.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  private openDifficulty(): void {
    this.selectedDifficulty = this.game?.puzzle.difficulty ?? this.settings.difficulty;
    this.customDraft = {
      width: this.settings.customWidth,
      height: this.settings.customHeight,
      cluePercent: this.settings.customCluePercent,
    };
    this.customWidthInput.value = String(this.customDraft.width);
    this.customHeightInput.value = String(this.customDraft.height);
    this.customCluesInput.value = String(this.customDraft.cluePercent);
    this.syncDifficultySelection();
    this.openDialog(this.difficultyDialog, '#difficulty-title');
  }

  private syncDifficultySelection(): void {
    for (const card of this.difficultyPresetList.querySelectorAll<HTMLButtonElement>(
      '[data-difficulty]',
    )) {
      card.setAttribute(
        'aria-pressed',
        String(card.dataset.difficulty === this.selectedDifficulty),
      );
    }
    const custom = this.selectedDifficulty === 'custom';
    this.customDifficultyField.classList.toggle('is-selected', custom);
    this.customWidthOutput.value = String(this.customDraft.width);
    this.customHeightOutput.value = String(this.customDraft.height);
    this.customCluesOutput.value = `${this.customDraft.cluePercent}%`;

    if (custom) {
      const total = this.customDraft.width * this.customDraft.height;
      const clues = Math.round((total * this.customDraft.cluePercent) / 100);
      this.difficultyNote.textContent = `A ${this.customDraft.width} × ${this.customDraft.height} board with about ${clues} clues.`;
      return;
    }

    const preset = DIFFICULTY_PRESETS.find(
      (candidate) => candidate.id === this.selectedDifficulty,
    );
    if (preset) {
      const clues = Math.round(preset.width * preset.height * preset.clueRatio);
      this.difficultyNote.textContent = `${preset.blurb} About ${clues} clues.`;
    }
  }

  private startSelectedPuzzle(): void {
    let params: GenerationParams;
    const nextSettings: Settings = { ...this.settings, theme: cloneTheme(this.settings.theme) };

    if (this.selectedDifficulty === 'custom') {
      const width = clampBoardSize(this.customDraft.width);
      const height = clampBoardSize(this.customDraft.height);
      const percent = clampCluePercent(this.customDraft.cluePercent);
      params = {
        width,
        height,
        clueRatio: percent / 100,
        difficulty: 'custom',
        timeBudgetMs: 2200,
      };
      nextSettings.difficulty = 'custom';
      nextSettings.customWidth = width;
      nextSettings.customHeight = height;
      nextSettings.customCluePercent = percent;
    } else {
      const preset = getPreset(this.selectedDifficulty);
      if (!preset) return;
      params = {
        width: preset.width,
        height: preset.height,
        clueRatio: preset.clueRatio,
        difficulty: preset.id,
        timeBudgetMs: preset.timeBudgetMs,
      };
      nextSettings.difficulty = preset.id;
    }

    const begin = () => {
      this.settings = nextSettings;
      saveSettings(this.settings);
      this.startNewPuzzle(params);
    };

    this.difficultyDialog.close();
    if (this.shouldConfirmNew()) this.showConfirm(begin);
    else begin();
  }

  private requestNewPuzzle(): void {
    const params = this.paramsForCurrentGame() ?? generationParams(this.settings);
    if (this.shouldConfirmNew()) {
      this.showConfirm(() => this.startNewPuzzle(params));
    } else {
      this.startNewPuzzle(params);
    }
  }

  private paramsForCurrentGame(): GenerationParams | null {
    if (!this.game) return null;
    const puzzle = this.game.puzzle;
    return {
      width: puzzle.width,
      height: puzzle.height,
      clueRatio: puzzle.clueRatio,
      difficulty: puzzle.difficulty,
      timeBudgetMs: getPreset(puzzle.difficulty)?.timeBudgetMs ?? 2200,
    };
  }

  private shouldConfirmNew(): boolean {
    return (
      this.game !== null &&
      this.game.hasProgress() &&
      !this.game.isComplete() &&
      !this.winShown
    );
  }

  private showConfirm(action: () => void): void {
    this.pendingAction = action;
    this.openDialog(this.confirmDialog, '#confirm-cancel');
  }

  private startNewPuzzle(params: GenerationParams, focusAfterGeneration = true): void {
    this.focusAfterGeneration = focusAfterGeneration;
    if (this.activeGeneration) this.cancelGeneration(false);
    if (this.winDialog.open) this.winDialog.close();

    this.lastParams = params;
    this.pauseSolveClock();
    this.scoreRunButton.hidden = true;
    this.locked = true;
    this.winShown = false;
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'true');
    this.statusText.textContent = 'Building your mosaic…';
    this.newPuzzleButton.disabled = true;
    this.undoButton.disabled = true;
    this.redoButton.disabled = true;

    this.overlayTitle.textContent = 'Building your mosaic…';
    this.overlayDetail.textContent = 'Drawing a fresh mosaic…';
    this.overlayProgress.hidden = false;
    this.overlayProgress.value = 0;
    this.overlaySpinner.hidden = false;
    this.cancelGenerationButton.hidden = false;
    this.cancelGenerationButton.textContent = 'Cancel';
    this.retryGenerationButton.hidden = true;

    const token = ++this.generationToken;
    let worker: Worker;
    try {
      worker = new Worker(new URL('../game/generator.worker.ts', import.meta.url), {
        type: 'module',
      });
    } catch {
      this.handleGenerationFailure('The puzzle maker could not start.');
      return;
    }

    const overlayTimer = window.setTimeout(() => {
      if (token === this.generationToken) {
        this.overlay.hidden = false;
        if (this.focusAfterGeneration) {
          this.cancelGenerationButton.focus({ preventScroll: true });
        }
      }
    }, 260);
    const timeout = window.setTimeout(() => {
      if (token === this.generationToken) {
        this.handleGenerationFailure('This is taking longer than usual.');
      }
    }, 20_000);

    this.activeGeneration = { worker, token, overlayTimer, timeout };
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      if (token !== this.generationToken) return;
      const reply = event.data;
      if (reply.type === 'progress') this.updateGenerationProgress(reply.progress);
      else if (reply.type === 'done') this.finishGeneration(reply.puzzle);
      else this.handleGenerationFailure(reply.message);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (token === this.generationToken) {
        this.handleGenerationFailure('The puzzle maker stopped unexpectedly.');
      }
    };

    worker.postMessage({
      type: 'generate',
      width: params.width,
      height: params.height,
      clueRatio: params.clueRatio,
      difficulty: params.difficulty,
      seed: randomSeed(),
      timeBudgetMs: params.timeBudgetMs,
    });
  }

  private updateGenerationProgress(progress: GenerateProgress): void {
    this.overlayProgress.value = progress.percent;
    if (progress.phase === 'removing') {
      this.overlayDetail.textContent =
        progress.clueCount > progress.targetClues
          ? `Keeping ${progress.clueCount} clues · target ${progress.targetClues}…`
          : 'Checking that every clue agrees…';
    } else if (progress.phase === 'checking') {
      this.overlayDetail.textContent = 'Checking for one clear solution…';
    } else if (progress.phase === 'solution') {
      this.overlayDetail.textContent = 'Drawing the mosaic…';
    } else {
      this.overlayDetail.textContent = 'Finishing the mosaic…';
    }
  }

  private finishGeneration(puzzle: Puzzle): void {
    this.clearGeneration();
    this.timerTracked = true;
    this.resetSolveTimer();
    this.resetScorePanel();
    this.game = new GameState(puzzle);
    this.activeIndex = 0;
    this.zoom = 1;
    this.locked = false;
    this.winShown = false;
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'false');
    this.newPuzzleButton.disabled = false;
    this.overlayProgress.hidden = false;
    this.renderBoard();
    this.persist();
    this.updateUndoRedo();
    this.updateDifficultyChip();
    this.updateStatus();
    this.updateZoomButtons();
    const clueCount = puzzle.clues.filter((clue) => clue >= 0).length;
    this.announce(
      `New ${puzzle.width} by ${puzzle.height} puzzle with ${clueCount} ${plural(clueCount, 'clue', 'clues')}.`,
    );
    if (this.focusAfterGeneration) {
      requestAnimationFrame(() => this.focusCell(this.activeIndex));
    }
  }

  private clearGeneration(): void {
    const active = this.activeGeneration;
    if (!active) return;
    window.clearTimeout(active.overlayTimer);
    window.clearTimeout(active.timeout);
    active.worker.terminate();
    this.activeGeneration = null;
  }

  private cancelGeneration(announce = true): void {
    this.generationToken += 1;
    this.clearGeneration();
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'false');
    this.newPuzzleButton.disabled = false;
    this.overlayProgress.hidden = false;
    this.retryGenerationButton.hidden = true;
    this.locked = false;
    if (this.game) {
      if (this.solveTimerStarted && !this.game.isComplete()) this.startSolveClock();
      this.updateStatus();
      this.updateUndoRedo();
      this.updateScoreRunButton();
    } else {
      this.showPlaceholder('Choose a difficulty to begin.');
    }
    this.updateZoomButtons();
    if (announce) {
      this.announce('Puzzle cancelled.');
      if (this.game) {
        requestAnimationFrame(() => this.focusCell(this.activeIndex));
      } else {
        this.difficultyChip.focus({ preventScroll: true });
      }
    }
  }

  private handleGenerationFailure(message: string): void {
    this.generationToken += 1;
    this.clearGeneration();
    this.overlay.hidden = false;
    this.board.setAttribute('aria-busy', 'false');
    this.newPuzzleButton.disabled = false;
    this.locked = false;
    this.overlaySpinner.hidden = true;
    this.overlayTitle.textContent = 'Could not build this mosaic';
    this.overlayDetail.textContent = `${message} Try a smaller board or fewer clues.`;
    this.overlayProgress.hidden = true;
    this.cancelGenerationButton.textContent = 'Close';
    this.cancelGenerationButton.hidden = false;
    this.retryGenerationButton.hidden = false;
    this.statusText.textContent = this.game
      ? 'Your previous puzzle is still here.'
      : 'No puzzle yet.';
    if (this.game && this.solveTimerStarted && !this.game.isComplete()) {
      this.startSolveClock();
    }
    this.updateUndoRedo();
    this.updateScoreRunButton();
    this.announce(`Puzzle generation failed. ${message}`);
    requestAnimationFrame(() => this.retryGenerationButton.focus({ preventScroll: true }));
  }

  private showPlaceholder(message: string): void {
    this.board.replaceChildren();
    const placeholder = document.createElement('div');
    placeholder.className = 'board-placeholder';
    placeholder.innerHTML = `
      <span class="placeholder-mark" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </span>
      <span>${message}</span>
    `;
    this.board.append(placeholder);
    this.board.setAttribute('aria-busy', 'false');
    this.board.removeAttribute('aria-rowcount');
    this.board.removeAttribute('aria-colcount');
    this.board.style.removeProperty('--cols');
    this.statusText.textContent = message;
    this.updateZoomButtons();
  }

  private renderBoard(): void {
    const game = this.game;
    if (!game) return;
    const { width, height, clues } = game.puzzle;
    const fragment = document.createDocumentFragment();

    this.board.setAttribute('role', 'grid');
    this.board.setAttribute('aria-rowcount', String(height));
    this.board.setAttribute('aria-colcount', String(width));
    this.board.setAttribute(
      'aria-label',
      `${difficultyName(game.puzzle.difficulty, width, height)} mosaic, ${width} columns by ${height} rows`,
    );
    this.board.style.setProperty('--cols', String(width));

    for (let y = 0; y < height; y += 1) {
      const row = document.createElement('div');
      row.className = 'board-row';
      row.setAttribute('role', 'row');
      row.setAttribute('aria-rowindex', String(y + 1));
      for (let x = 0; x < width; x += 1) {
        const index = y * width + x;
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.id = `cell-${index}`;
        cell.dataset.index = String(index);
        cell.dataset.state = 'unknown';
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-rowindex', String(y + 1));
        cell.setAttribute('aria-colindex', String(x + 1));
        cell.innerHTML = `
          <span class="cell-clue" aria-hidden="true">${clues[index] !== undefined && clues[index]! >= 0 ? clues[index] : ''}</span>
          <span class="cell-badge" aria-hidden="true"></span>
          <span class="cell-state" aria-hidden="true"></span>
        `;
        row.append(cell);
      }
      fragment.append(row);
    }

    this.board.replaceChildren(fragment);
    this.activeIndex = clamp(this.activeIndex, 0, width * height - 1);
    this.updateAllCells();
    this.updateBoardSize();
  }

  private updateAllCells(): void {
    if (!this.game) return;
    for (let index = 0; index < this.game.size; index += 1) this.renderCell(index);
  }

  private renderCell(index: number): void {
    const game = this.game;
    if (!game) return;
    const cell = this.cellElement(index);
    if (!cell) return;
    const state = game.cellAt(index);
    const info = game.clueInfo(index);

    cell.classList.toggle('is-filled', state === CELL_FILLED);
    cell.classList.toggle('is-clear', state === CELL_CLEAR);
    cell.classList.toggle('is-unknown', state === CELL_UNKNOWN);
    cell.classList.toggle('has-clue', info.clue >= 0);
    const visibleStatus = info.active ? info.status : 'none';
    cell.classList.toggle('clue-met', visibleStatus === 'met');
    cell.classList.toggle('clue-warning', visibleStatus === 'warning');
    cell.dataset.state = stateName(state);

    const clueElement = cell.querySelector<HTMLSpanElement>('.cell-clue');
    if (clueElement) clueElement.textContent = info.clue >= 0 ? String(info.clue) : '';

    const badge = cell.querySelector<HTMLSpanElement>('.cell-badge');
    if (badge) {
      badge.textContent =
        visibleStatus === 'met' ? '✓' : visibleStatus === 'warning' ? '!' : '';
      badge.className = `cell-badge ${visibleStatus}`;
    }

    const stateMark = cell.querySelector<HTMLSpanElement>('.cell-state');
    if (stateMark) {
      stateMark.textContent = state === CELL_FILLED ? '•' : state === CELL_CLEAR ? '×' : '';
    }

    cell.setAttribute('aria-label', this.cellLabel(index));
    cell.tabIndex = index === this.activeIndex ? 0 : -1;
  }

  private cellLabel(index: number): string {
    const game = this.game;
    if (!game) return '';
    const width = game.puzzle.width;
    const x = index % width;
    const y = Math.floor(index / width);
    const state = game.cellAt(index);
    const info = game.clueInfo(index);
    let label = `Row ${y + 1}, column ${x + 1}, ${stateName(state)}`;
    if (info.clue >= 0) {
      label += `, clue ${info.clue}`;
      if (!info.active) {
        // A zero clue is true before play starts. Keep it quiet until a
        // neighboring square is marked.
      } else if (info.status === 'met') label += ', met';
      else if (info.status === 'warning') label += ', cannot be met';
      else {
        const remaining = Math.max(0, info.clue - info.filled);
        label += `, needs ${remaining} more`;
      }
    }
    return label;
  }

  private cellElement(index: number): HTMLElement | null {
    return this.board.querySelector<HTMLElement>(`.cell[data-index="${index}"]`);
  }

  private setActiveIndex(index: number): void {
    if (!this.game) return;
    const next = clamp(index, 0, this.game.size - 1);
    if (next === this.activeIndex) return;
    const previous = this.cellElement(this.activeIndex);
    if (previous) previous.tabIndex = -1;
    this.activeIndex = next;
    const current = this.cellElement(next);
    if (current) current.tabIndex = 0;
  }

  private focusCell(index: number): void {
    if (!this.game) return;
    this.setActiveIndex(index);
    const cell = this.cellElement(this.activeIndex);
    if (!cell) return;
    cell.focus({ preventScroll: true });
    this.ensureCellVisible(cell);
  }

  private ensureCellVisible(cell: HTMLElement): void {
    const view = this.viewport.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const padding = 10;
    if (rect.left < view.left + padding) {
      this.viewport.scrollLeft -= view.left + padding - rect.left;
    } else if (rect.right > view.right - padding) {
      this.viewport.scrollLeft += rect.right - (view.right - padding);
    }
    if (rect.top < view.top + padding) {
      this.viewport.scrollTop -= view.top + padding - rect.top;
    } else if (rect.bottom > view.bottom - padding) {
      this.viewport.scrollTop += rect.bottom - (view.bottom - padding);
    }
  }

  private onBoardFocusIn(event: FocusEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const cell = target.closest<HTMLElement>('.cell');
    if (!cell || !this.board.contains(cell)) return;
    const index = Number(cell.dataset.index);
    if (Number.isInteger(index)) this.setActiveIndex(index);
  }

  private onBoardClick(event: MouseEvent): void {
    if (this.locked || !this.game) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const cell = target.closest<HTMLElement>('.cell');
    if (!cell || !this.board.contains(cell)) return;
    const index = Number(cell.dataset.index);
    if (!Number.isInteger(index)) return;
    this.setActiveIndex(index);
    this.tapCell(index);
    cell.focus({ preventScroll: true });
    this.ensureCellVisible(cell);
  }

  private tapCell(index: number): void {
    const game = this.game;
    if (!game || this.locked) return;
    const next = desiredStateForTap(game.cellAt(index), this.settings.tapAction);
    this.applyCell(index, next);
  }

  private applyCell(index: number, next: CellState): void {
    const game = this.game;
    if (!game || this.locked) return;
    if (!game.setCell(index, next)) return;
    this.ensureSolveTimerStarted();
    this.setActiveIndex(index);
    if (next === CELL_FILLED) this.audio.playFill();
    else if (next === CELL_CLEAR) this.audio.playClear();
    else this.audio.playUndo();
    this.renderAffected(index);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(this.cellLabel(index));
    this.checkWin();
  }

  private renderAffected(index: number): void {
    const game = this.game;
    if (!game) return;
    const affected = new Set<number>([index, ...(game.neighborhoods[index] ?? [])]);
    for (const item of affected) this.renderCell(item);
  }

  private undo(): void {
    if (!this.game || this.locked) return;
    const move = this.game.undo();
    if (!move) return;
    this.setActiveIndex(move.index);
    this.audio.playUndo();
    this.renderAffected(move.index);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(`Undo. ${this.cellLabel(move.index)}`);
  }

  private redo(): void {
    if (!this.game || this.locked) return;
    const move = this.game.redo();
    if (!move) return;
    this.ensureSolveTimerStarted();
    this.setActiveIndex(move.index);
    if (move.to === CELL_FILLED) this.audio.playFill();
    else if (move.to === CELL_CLEAR) this.audio.playClear();
    this.renderAffected(move.index);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(`Redo. ${this.cellLabel(move.index)}`);
    this.checkWin();
  }

  private updateUndoRedo(): void {
    const locked = this.locked || !this.game;
    this.undoButton.disabled = locked || !this.game?.canUndo();
    this.redoButton.disabled = locked || !this.game?.canRedo();
  }

  private updateStatus(): void {
    const game = this.game;
    if (!game) {
      this.statusText.textContent = 'Choose a difficulty to begin.';
      return;
    }
    const { met, total, warnings } = game.clueTotals();
    if (game.isComplete()) {
      this.statusText.textContent = 'Puzzle complete. Every clue is met.';
    } else if (warnings > 0) {
      this.statusText.textContent = `${met} of ${total} clues met · ${warnings} ${plural(warnings, 'clue needs', 'clues need')} attention`;
    } else {
      this.statusText.textContent = `${met} of ${total} clues met`;
    }
  }

  private updateDifficultyChip(): void {
    const puzzle = this.game?.puzzle;
    if (puzzle) {
      const name = difficultyName(puzzle.difficulty, puzzle.width, puzzle.height);
      this.difficultyChipLabel.textContent = `${name} · ${puzzle.width}×${puzzle.height}`;
    } else {
      this.difficultyChipLabel.textContent = difficultyLabel(this.settings);
    }
  }

  private checkWin(): void {
    const game = this.game;
    if (!game || this.winShown || !game.isComplete()) return;
    this.winShown = true;
    const timed = this.timerTracked;
    const timeMs = timed ? this.finishSolveTimer() : 0;
    this.locked = true;
    this.scoreSaved = false;
    game.fillUnknown();
    this.updateAllCells();
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.audio.playWin();
    this.announce(
      timed
        ? `Puzzle complete in ${formatScoreTime(timeMs)}.`
        : 'Puzzle complete. This saved puzzle has no timed result.',
    );

    const puzzle = game.puzzle;
    this.setWinDetail(puzzle);
    if (timed) {
      this.prepareScorePanel(puzzle, timeMs);
    } else {
      this.pendingScore = null;
      this.winTime.textContent = '—';
      this.scoreForm.hidden = true;
      this.scoreStatus.textContent = '';
      this.winScoreNote.hidden = false;
      this.winScoreNote.textContent =
        'This saved puzzle began before speed scoring, so it has no timed result. Start a new puzzle to set a time.';
    }
    this.scoreRunButton.hidden = true;
    this.buildCelebration();

    const delay = this.reducedMotion() || this.settings.winEffect === 'none' ? 0 : 420;
    window.setTimeout(() => {
      if (this.winShown && !this.winDialog.open) {
        this.viewport.scrollIntoView({ block: 'start', inline: 'nearest' });
        this.openDialog(this.winDialog, '#win-title');
        this.winDialog
          .querySelector<HTMLElement>('.win-content')
          ?.scrollTo({ top: 0 });
        this.updateScoreRunButton();
      }
    }, delay);
  }

  private openWinResult(): void {
    const game = this.game;
    if (!game || !game.isComplete() || !this.pendingScore) return;
    this.setWinDetail(game.puzzle);
    this.viewport.scrollIntoView({ block: 'start', inline: 'nearest' });
    this.openDialog(this.winDialog, '#win-title');
    this.winDialog.querySelector<HTMLElement>('.win-content')?.scrollTo({ top: 0 });
    this.updateScoreRunButton();
  }

  private updateScoreRunButton(): void {
    this.scoreRunButton.hidden =
      !this.pendingScore ||
      this.scoreSaved ||
      this.scoreForm.hidden ||
      this.winDialog.open;
  }

  private buildCelebration(): void {
    this.celebrationLayer.replaceChildren();
    const effect = this.settings.winEffect;
    this.celebrationLayer.dataset.effect = effect;
    if (this.reducedMotion() || effect === 'none') return;
    if (effect === 'confetti') this.buildConfetti();
    else if (effect === 'stars') this.buildShootingStars();
    else if (effect === 'fireworks') this.buildFireworks();
    else this.buildSparkles();
  }

  private buildConfetti(): void {
    const colors = ['var(--accent)', 'var(--filled)', 'var(--board)', 'var(--ink)'];
    for (let index = 0; index < 28; index += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.setProperty('--x', `${Math.random() * 100}%`);
      piece.style.setProperty('--delay', `${Math.random() * 0.8}s`);
      piece.style.setProperty('--duration', `${2.4 + Math.random() * 1.8}s`);
      piece.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);
      piece.style.backgroundColor = colors[index % colors.length] ?? 'var(--accent)';
      this.celebrationLayer.append(piece);
    }
  }

  private buildShootingStars(): void {
    for (let index = 0; index < 14; index += 1) {
      const star = document.createElement('span');
      star.className = 'shooting-star';
      star.style.setProperty('--x', `${Math.random() * 80}%`);
      star.style.setProperty('--y', `${Math.random() * 55}%`);
      star.style.setProperty('--delay', `${Math.random() * 1.4}s`);
      star.style.setProperty('--duration', `${1.4 + Math.random() * 1.1}s`);
      this.celebrationLayer.append(star);
    }
  }

  private buildFireworks(): void {
    const colors = ['#f4b942', '#e76f51', '#2a9d8f', '#9b5de5', '#f15bb5', '#ffffff'];
    for (let burstIndex = 0; burstIndex < 4; burstIndex += 1) {
      const burst = document.createElement('span');
      burst.className = 'firework-burst';
      burst.style.setProperty('--x', `${12 + Math.random() * 76}%`);
      burst.style.setProperty('--y', `${15 + Math.random() * 45}%`);
      const color = colors[burstIndex % colors.length] ?? 'var(--accent)';
      for (let sparkIndex = 0; sparkIndex < 18; sparkIndex += 1) {
        const spark = document.createElement('span');
        spark.className = 'firework-spark';
        spark.style.setProperty('--angle', `${sparkIndex * 20}deg`);
        spark.style.setProperty('--distance', `${44 + Math.random() * 54}px`);
        spark.style.setProperty('--size', `${4 + Math.random() * 4}px`);
        spark.style.setProperty('--spark', color);
        spark.style.setProperty('--delay', `${burstIndex * 0.22 + Math.random() * 0.25}s`);
        spark.style.setProperty('--duration', `${0.9 + Math.random() * 0.6}s`);
        burst.append(spark);
      }
      this.celebrationLayer.append(burst);
    }
  }

  private buildSparkles(): void {
    const colors = ['var(--accent)', 'var(--ink)', 'var(--board)'];
    for (let index = 0; index < 36; index += 1) {
      const sparkle = document.createElement('span');
      sparkle.className = 'soft-sparkle';
      sparkle.style.setProperty('--x', `${4 + Math.random() * 92}%`);
      sparkle.style.setProperty('--y', `${5 + Math.random() * 85}%`);
      sparkle.style.setProperty('--delay', `${Math.random() * 1.2}s`);
      sparkle.style.setProperty('--duration', `${1.2 + Math.random() * 1.2}s`);
      sparkle.style.setProperty('--size', `${4 + Math.random() * 7}px`);
      sparkle.style.setProperty('--spark', colors[index % colors.length] ?? 'var(--accent)');
      this.celebrationLayer.append(sparkle);
    }
  }

  private playAgain(): void {
    const params = this.paramsForCurrentGame() ?? generationParams(this.settings);
    this.winDialog.close();
    this.startNewPuzzle(params);
  }

  private reducedMotion(): boolean {
    return (
      this.settings.reduceMotion ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  private persist(): void {
    if (!this.game) return;
    saveGame(this.game.puzzle, this.game.cells, this.currentSolveElapsedMs(), {
      timerTracked: this.timerTracked,
      scoreSaved: this.scoreSaved,
    });
  }

  private ensureSolveTimerStarted(): void {
    if (this.solveTimerStarted || !this.timerTracked || !this.game || this.locked) return;
    this.solveTimerStarted = true;
    this.startSolveClock();
    this.renderSolveTimer();
  }

  private startSolveClock(): void {
    if (
      !this.solveTimerStarted ||
      !this.timerTracked ||
      this.solveClockStartedAt !== null ||
      !this.game ||
      this.locked ||
      document.visibilityState === 'hidden'
    ) {
      return;
    }
    this.solveClockStartedAt = performance.now();
  }

  private pauseSolveClock(): void {
    if (this.solveClockStartedAt === null) return;
    this.solveTimeMs += performance.now() - this.solveClockStartedAt;
    this.solveClockStartedAt = null;
  }

  private currentSolveElapsedMs(): number {
    const running =
      this.solveClockStartedAt === null ? 0 : performance.now() - this.solveClockStartedAt;
    return Math.max(0, this.solveTimeMs + running);
  }

  private finishSolveTimer(): number {
    this.pauseSolveClock();
    this.solveTimerStarted = true;
    this.finalTimeMs = Math.max(1, Math.round(this.solveTimeMs));
    this.renderSolveTimer();
    return this.finalTimeMs;
  }

  private resetSolveTimer(): void {
    this.pauseSolveClock();
    this.solveTimeMs = 0;
    this.solveClockStartedAt = null;
    this.solveTimerStarted = false;
    this.finalTimeMs = 0;
    this.renderSolveTimer();
  }

  private renderSolveTimer(): void {
    this.gameTimer.hidden = !this.solveTimerStarted || !this.timerTracked;
    if (this.gameTimer.hidden) {
      this.gameTimerValue.textContent = '0:00';
      this.gameTimer.setAttribute(
        'aria-label',
        this.timerTracked ? 'Solve time' : 'Solve time unavailable',
      );
      return;
    }
    const elapsed =
      this.locked && this.winShown ? this.finalTimeMs : this.currentSolveElapsedMs();
    const value = formatScoreTime(elapsed, false);
    if (this.gameTimerValue.textContent !== value) {
      this.gameTimerValue.textContent = value;
    }
    this.gameTimer.setAttribute('aria-label', `Solve time ${value}`);
  }

  private openScores(): void {
    this.renderScores();
    this.openDialog(this.scoresDialog, '#scores-title');
  }

  private resetScorePanel(): void {
    this.pendingScore = null;
    this.scoreSaved = false;
    this.scoreRunButton.hidden = true;
    this.winTime.textContent = '—';
    this.scoreForm.hidden = true;
    this.scoreName.value = '';
    this.scoreName.disabled = false;
    this.scoreName.removeAttribute('aria-invalid');
    this.scoreSaveButton.disabled = false;
    this.scoreStatus.textContent = '';
    this.winScoreNote.textContent = '';
    this.winScoreNote.hidden = true;
  }

  private setWinDetail(puzzle: Puzzle): void {
    const clueCount = puzzle.clues.filter((clue) => clue >= 0).length;
    this.winDetail.textContent = `${difficultyName(puzzle.difficulty, puzzle.width, puzzle.height)} · ${puzzle.width} × ${puzzle.height} · ${clueCount} ${plural(clueCount, 'clue', 'clues')}`;
  }

  private prepareScorePanel(puzzle: Puzzle, timeMs: number): void {
    const board: ScoreBoard = {
      difficulty: puzzle.difficulty,
      width: puzzle.width,
      height: puzzle.height,
      clueCount: puzzle.clues.filter((clue) => clue >= 0).length,
    };
    this.pendingScore = board;
    this.finalTimeMs = timeMs;
    this.winTime.textContent = formatScoreTime(timeMs);
    this.setWinDetail(puzzle);

    const scores = loadScores();
    const qualifies = qualifiesForBoard(scores, board, timeMs);
    this.scoreForm.hidden = !qualifies;
    this.scoreName.disabled = false;
    this.scoreSaveButton.disabled = false;
    this.scoreName.removeAttribute('aria-invalid');
    this.scoreStatus.textContent = '';
    this.scoreName.value = qualifies ? loadHandle() : '';
    this.winScoreNote.hidden = qualifies;
    this.winScoreNote.textContent = qualifies
      ? ''
      : 'This time is outside the top 10 for this board. Only the fastest runs take a place.';
    this.updateScoreRunButton();
  }

  private saveWinScore(): void {
    const board = this.pendingScore;
    if (!board || this.scoreSaved) return;
    const name = cleanHandle(this.scoreName.value);
    if (!name) {
      this.scoreName.setAttribute('aria-invalid', 'true');
      this.scoreStatus.textContent = 'Enter a name or handle to save your score.';
      this.scoreName.focus();
      return;
    }

    const scores = loadScores();
    if (!qualifiesForBoard(scores, board, this.finalTimeMs)) {
      this.scoreForm.hidden = true;
      this.winScoreNote.hidden = false;
      this.winScoreNote.textContent =
        'This time is outside the top 10 for this board. Only the fastest runs take a place.';
      this.updateScoreRunButton();
      this.announce('This time did not reach the top 10.');
      return;
    }

    this.scoreName.removeAttribute('aria-invalid');
    const next = addScore(scores, {
      ...board,
      name,
      timeMs: this.finalTimeMs,
    });
    if (!saveScores(next)) {
      this.scoreStatus.textContent =
        'Could not save the score. Check that this browser allows storage, then try again.';
      this.announce('The score could not be saved.');
      return;
    }
    saveHandle(name);
    this.scoreSaved = true;
    this.scoreName.value = name;
    this.scoreName.disabled = true;
    this.scoreSaveButton.disabled = true;
    this.scoreStatus.textContent = 'Score saved on this device.';
    this.persist();
    this.updateScoreRunButton();
    this.announce(`Score saved for ${name}.`);
  }

  private renderScores(): void {
    const groups = scoreGroups(loadScores());
    this.scoresContent.replaceChildren();
    this.scoresEmpty.hidden = groups.length > 0;

    for (const group of groups) {
      const section = document.createElement('section');
      section.className = 'score-group';
      const heading = document.createElement('h3');
      heading.textContent = group.label;
      const list = document.createElement('ol');
      list.className = 'score-list';
      list.setAttribute('aria-label', `Fastest times for ${group.label}`);
      this.renderScoreRows(list, group.entries);
      section.append(heading, list);
      this.scoresContent.append(section);
    }
  }

  private renderScoreRows(list: HTMLOListElement, entries: ScoreEntry[]): void {
    const fragment = document.createDocumentFragment();
    entries.forEach((entry, index) => {
      const item = document.createElement('li');
      item.className = 'score-item';
      const rank = document.createElement('span');
      rank.className = 'score-rank';
      rank.textContent = `${index + 1}.`;
      rank.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'score-name';
      name.textContent = entry.name;
      const time = document.createElement('span');
      time.className = 'score-time';
      time.textContent = formatScoreTime(entry.timeMs);
      item.append(rank, name, time);
      fragment.append(item);
    });
    list.replaceChildren(fragment);
  }

  private announce(message: string): void {
    window.clearTimeout(this.announceTimer);
    this.liveRegion.textContent = '';
    this.announceTimer = window.setTimeout(() => {
      this.liveRegion.textContent = message;
    }, 30);
  }

  private onBoardKey(event: KeyboardEvent): void {
    if (!this.game) return;
    const target = event.target;
    if (!(target instanceof Element) || !target.closest('.cell')) return;
    const width = this.game.puzzle.width;
    const height = this.game.puzzle.height;
    const index = this.activeIndex;
    const x = index % width;
    const y = Math.floor(index / width);
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowLeft':
        if (x > 0) next = index - 1;
        break;
      case 'ArrowRight':
        if (x < width - 1) next = index + 1;
        break;
      case 'ArrowUp':
        if (y > 0) next = index - width;
        break;
      case 'ArrowDown':
        if (y < height - 1) next = index + width;
        break;
      case 'Home':
        next = event.ctrlKey || event.metaKey ? 0 : index - x;
        break;
      case 'End':
        next =
          event.ctrlKey || event.metaKey ? width * height - 1 : index - x + width - 1;
        break;
      default:
        break;
    }

    if (next !== null) {
      event.preventDefault();
      this.focusCell(next);
      return;
    }

    if (this.locked) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) this.tapCell(index);
      return;
    }

    const key = event.key.toLowerCase();
    if (key === 'f') {
      event.preventDefault();
      if (!event.repeat) this.applyCell(index, CELL_FILLED);
    } else if (key === 'c') {
      event.preventDefault();
      if (!event.repeat) this.applyCell(index, CELL_CLEAR);
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      if (!event.repeat) this.applyCell(index, CELL_UNKNOWN);
    }
  }

  private onDocumentKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.hasOpenDialog() || this.isTextEntry(event.target)) {
      return;
    }
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
    } else if (key === 'y') {
      event.preventDefault();
      this.redo();
    }
  }

  private hasOpenDialog(): boolean {
    return document.querySelector('dialog[open]') !== null;
  }

  private isTextEntry(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable) return true;
    return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
  }

  private setZoom(delta: number): void {
    if (!this.game) return;
    this.zoom = Math.round(clamp(this.zoom + delta, 1, 2.5) * 100) / 100;
    this.updateBoardSize();
    this.updateZoomButtons();
    this.announce(`Zoom ${Math.round(this.zoom * 100)} percent.`);
    this.focusCell(this.activeIndex);
  }

  private resetZoom(): void {
    if (!this.game) return;
    this.zoom = 1;
    this.updateBoardSize();
    this.updateZoomButtons();
    this.announce('Zoom reset.');
    this.focusCell(this.activeIndex);
  }

  private updateZoomButtons(): void {
    const hasGame = this.game !== null;
    this.zoomOutButton.disabled = !hasGame || this.zoom <= 1.001;
    this.zoomInButton.disabled = !hasGame || this.zoom >= 2.499;
    this.zoomResetButton.disabled = !hasGame || Math.abs(this.zoom - 1) < 0.001;
  }

  private updateBoardSize(): void {
    const game = this.game;
    if (!game) return;
    const width = game.puzzle.width;
    const height = game.puzzle.height;
    const availableWidth = Math.max(260, Math.min(this.viewport.clientWidth || 320, 820) - 20);
    const availableHeight = Math.max(240, Math.min(window.innerHeight * 0.58, 660) - 20);
    const gap = 2;
    const fitted = Math.floor(
      Math.min(
        (availableWidth - gap * (width - 1)) / width,
        (availableHeight - gap * (height - 1)) / height,
      ),
    );
    const base = clamp(fitted, 24, 58);
    const cell = Math.round(base * this.zoom);
    this.board.style.setProperty('--cell', `${cell}px`);
    this.board.style.setProperty('--cell-gap', `${gap}px`);
  }

  private openThemeEditor(): void {
    this.themeOrigin = cloneTheme(this.settings.theme);
    this.themeDraft = cloneTheme(this.settings.theme);
    this.colorBlindSelect.value = 'none';
    this.themePreview.style.filter = '';
    this.renderThemeEditor();
    this.openDialog(this.themeDialog, '#theme-title');
  }

  private renderThemeEditor(): void {
    for (const field of COLOR_FIELDS) this.syncColorField(field);
    for (const radio of this.numberModeRadios) {
      radio.checked = radio.value === this.themeDraft.numberMode;
    }
    this.customNumberRow.hidden = this.themeDraft.numberMode !== 'custom';
    this.renderThemePreview();
    this.renderContrast();
  }

  private syncColorField(field: ColorField): void {
    const value =
      field === 'numberColor' ? this.themeDraft.numberColor : this.themeDraft[field];
    for (const input of this.themeDialog.querySelectorAll<HTMLInputElement>(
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
    if (field === 'numberColor') this.themeDraft.numberColor = normalized;
    else this.themeDraft[field] = normalized;
    return true;
  }

  private onThemeInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const field = input.dataset.colorField as ColorField | undefined;
    if (!field) return;

    if (input.type === 'color') {
      this.setDraftColor(field, input.value);
      this.syncColorField(field);
      this.refreshThemeLive();
      return;
    }

    if (normalizeHex(input.value)) {
      this.setDraftColor(field, input.value);
      input.removeAttribute('aria-invalid');
      this.syncColorField(field);
      this.refreshThemeLive();
    } else {
      input.setAttribute('aria-invalid', 'true');
    }
  }

  private onThemeChange(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;

    if (input.type === 'radio' && input.name === 'number-mode') {
      this.themeDraft.numberMode = input.value === 'custom' ? 'custom' : 'auto';
      this.customNumberRow.hidden = this.themeDraft.numberMode !== 'custom';
      this.refreshThemeLive();
      return;
    }

    const field = input.dataset.colorField as ColorField | undefined;
    if (field && input.type === 'text' && !normalizeHex(input.value)) {
      this.syncColorField(field);
    }
  }

  private refreshThemeLive(): void {
    this.renderThemePreview();
    this.renderContrast();
  }

  private renderThemePreview(): void {
    const variables = themeVariables(this.themeDraft);
    for (const [name, value] of Object.entries(variables)) {
      this.themePreview.style.setProperty(name, value);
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
    this.themePreview.replaceChildren(wrap);
  }

  private renderContrast(): void {
    const checks = checkTheme(this.themeDraft);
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
    this.themePreview.style.filter = filters[this.colorBlindSelect.value] ?? '';
  }

  private autoFixColors(): void {
    this.themeDraft = autoFixTheme(this.themeDraft);
    this.renderThemeEditor();
    this.announce('Colors adjusted for contrast.');
  }

  private resetColors(): void {
    this.themeDraft = cloneTheme(this.themeOrigin);
    this.renderThemeEditor();
    this.announce('Colors reset to the saved theme.');
  }

  private saveTheme(): void {
    const normalized = normalizeTheme(this.themeDraft);
    if (!themeIsAccessible(normalized)) {
      this.renderContrast();
      this.announce('This theme still has a low-contrast pair.');
      return;
    }
    this.settings.theme = cloneTheme(normalized);
    this.settings.themePreset = themePresetId(normalized);
    saveSettings(this.settings);
    applyTheme(this.settings.theme);
    this.syncPresetStrip();
    this.themeOrigin = cloneTheme(normalized);
    this.themeDialog.close();
    this.announce('Theme saved.');
  }

  private setupAudioUnlock(): void {
    const unlock = () => {
      this.audio.unlock();
      this.musicPlayer.unlock();
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock);
    document.addEventListener('pointerdown', () => this.musicPlayer.retryIfBlocked(), {
      passive: true,
    });
    document.addEventListener('keydown', () => this.musicPlayer.retryIfBlocked());
  }

  private get isIos(): boolean {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }

  private get isStandalone(): boolean {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  }

  private updateInstallUI(): void {
    if (this.isStandalone) {
      this.installStatus.textContent = 'Installed. This app works offline.';
      this.installHelp.textContent = 'Open Mosaic Plus from your home screen or app list.';
      this.installButton.hidden = true;
      return;
    }

    this.installStatus.textContent = this.offlineUnavailable
      ? 'Offline saving is not available in this browser.'
      : this.offlineReady
        ? 'Saved for offline play.'
        : 'Keep this page open while it saves for offline play.';

    if (this.isIos) {
      this.installHelp.textContent =
        'On iPhone or iPad, open this page in Safari. Tap Share, then Add to Home Screen.';
      this.installButton.hidden = true;
      return;
    }

    this.installHelp.textContent =
      'On Android, use Chrome and choose Install app or Add to Home screen. On a computer, use Chrome or Edge and choose Install app. On a Mac, Safari 17 or later can use File > Add to Dock. In other browsers, keep this page bookmarked; it works offline after the first visit.';
    this.installButton.hidden = !this.installPrompt;
  }

  markOfflineUnavailable(): void {
    this.offlineUnavailable = true;
    this.updateInstallUI();
  }

  private setupInstallPrompt(): void {
    this.updateInstallUI();

    if (!('serviceWorker' in navigator)) {
      this.markOfflineUnavailable();
      return;
    }

    navigator.serviceWorker.ready
      .then(() => {
        this.offlineReady = true;
        this.offlineUnavailable = false;
        this.updateInstallUI();
      })
      .catch(() => {
        this.markOfflineUnavailable();
      });

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.installPrompt = event as unknown as BeforeInstallPromptEvent;
      this.updateInstallUI();
    });

    this.installButton.addEventListener('click', async () => {
      const prompt = this.installPrompt;
      if (!prompt) return;
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') this.announce('Mosaic Plus is installing.');
      this.installPrompt = null;
      this.updateInstallUI();
    });

    window.addEventListener('appinstalled', () => {
      this.installPrompt = null;
      this.updateInstallUI();
      this.announce('Mosaic Plus is installed.');
    });
  }
}
