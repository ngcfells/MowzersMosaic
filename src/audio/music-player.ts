import { clampUnit } from '../math';
import {
  findMusicTrack,
  normalizeMusicMode,
  normalizeMusicTrackIds,
  pickRandomTrack,
  type MusicFormat,
  type MusicMode,
  type MusicTrack,
} from './music';

export interface MusicPlayerState {
  trackId: string;
  playing: boolean;
  blocked: boolean;
  error: boolean;
}

/**
 * How loud the player is for a place of the volume slider. All of the app's own tracks are equally loud, and about 4 dB under the loudest
 * there was (scripts/level-music.mjs): this makes up for it in the middle of the slider. The files from the web are as their makers left them.
 */
export const loudnessOf = (volume: number, format: MusicFormat): number => (format === 'opus' ? volume * (2 - volume) : volume);

export type MusicStateListener = (state: MusicPlayerState) => void;

const clampVolume = (value: number): number => clampUnit(value);

export class MusicPlayer {
  private trackIds: string[] = [];
  private currentId = '';
  private mode: MusicMode = 'shuffle';
  private format: MusicFormat = 'opus';
  private enabled = false;
  private unlocked = false;
  private hidden = false;
  private readonly waitingFor = new Set<string>();
  private blocked = false;
  private error = false;
  private volume = 0.26;
  private readonly listener: MusicStateListener;

  constructor(
    private readonly audio: HTMLAudioElement,
    listener: MusicStateListener,
  ) {
    this.listener = listener;
    this.hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
    this.audio.preload = 'none';
    this.audio.loop = false;
    this.audio.volume = loudnessOf(this.volume, this.format);

    this.audio.addEventListener('play', () => {
      this.error = false;
      this.blocked = false;
      this.emit();
    });
    this.audio.addEventListener('pause', () => this.emit());
    this.audio.addEventListener('ended', () => this.handleEnded());
    this.audio.addEventListener('error', () => {
      this.error = true;
      this.blocked = false;
      this.emit();
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.hidden = document.visibilityState === 'hidden';
        if (this.hidden) this.audio.pause();
        else if (this.enabled) this.maybePlay();
        this.emit();
      });
    }
  }

  getState(): MusicPlayerState {
    return {
      trackId: this.currentId,
      playing: !this.audio.paused && !this.audio.ended,
      blocked: this.blocked,
      error: this.error,
    };
  }

  /**
   * Stands still while a band in an animation plays its own tune, or while the tutorial is open, and goes on from there when neither does.
   * (An iPhone has no volume to turn down.)
   */
  setWaiting(waiting: boolean, reason: 'tune' | 'tutorial' = 'tune'): void {
    if (this.waitingFor.has(reason) === waiting) return;
    if (waiting) {
      this.waitingFor.add(reason);
      this.audio.pause();
      return;
    }
    this.waitingFor.delete(reason);
    if (this.enabled) this.maybePlay();
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  setVolume(value: number): void {
    this.volume = clampVolume(value);
    this.audio.volume = loudnessOf(this.volume, this.format);
  }

  /** `wanted` when this device says it can play the Opus files the app comes with; otherwise a format that it can. */
  playableFormat(wanted: MusicFormat): MusicFormat {
    const can = (codec: string) => this.audio.canPlayType(`audio/mp4; codecs="${codec}"`) !== '';
    if (wanted !== 'opus' || can('opus')) return wanted;
    return can('mp4a.40.2') ? 'aac' : 'mp3';
  }

  /** The app's own Opus files, or the AAC or MP3 ones from the web. */
  setFormat(format: MusicFormat): void {
    if (this.format === format) return;
    this.format = format;
    this.audio.volume = loudnessOf(this.volume, format);
    this.error = false;
    this.loadSource();
    this.maybePlay();
  }

  setLibrary(trackIds: string[], preferredTrackId = ''): void {
    this.trackIds = normalizeMusicTrackIds(trackIds);
    if (!this.trackIds.includes(this.currentId)) {
      this.currentId = this.trackIds.includes(preferredTrackId)
        ? preferredTrackId
        : (this.trackIds[0] ?? '');
      this.error = false;
      this.blocked = false;
      this.loadSource();
    }
    this.emit();
  }

  setTrack(trackId: string, autoplay = true): boolean {
    const track = findMusicTrack(trackId);
    if (!track || !this.trackIds.includes(track.id)) return false;
    const changed = this.currentId !== track.id || this.source() !== this.address(track);
    this.currentId = track.id;
    this.loadSource();
    if (changed) {
      this.error = false;
      this.blocked = false;
    }
    if (autoplay && this.audio.paused) this.maybePlay();
    else this.emit();
    return true;
  }

  setMode(mode: MusicMode): void {
    this.mode = normalizeMusicMode(mode);
    this.audio.loop = this.mode === 'loop';
    this.emit();
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) {
      if (enabled) this.maybePlay();
      return;
    }
    this.enabled = enabled;
    if (!enabled) {
      this.audio.pause();
      this.error = false;
      this.blocked = false;
      this.emit();
      return;
    }
    this.maybePlay();
  }

  unlock(): void {
    this.unlocked = true;
    if (this.enabled) this.maybePlay();
    else this.emit();
  }

  retryIfBlocked(): void {
    if (!this.blocked) return;
    this.unlocked = true;
    this.maybePlay();
  }

  private source(): string {
    return this.audio.getAttribute('src') ?? '';
  }

  private address(track: MusicTrack): string {
    return { opus: track.file, aac: track.aacUrl, mp3: track.mp3Url }[this.format];
  }

  private loadSource(): void {
    const track = findMusicTrack(this.currentId);
    if (!track) return;
    const address = this.address(track);
    if (this.source() !== address) this.audio.src = address;
    this.audio.loop = this.mode === 'loop';
  }

  private maybePlay(): void {
    if (!this.enabled || this.hidden || this.waitingFor.size > 0) {
      this.emit();
      return;
    }
    if (!this.unlocked) {
      this.blocked = true;
      this.emit();
      return;
    }
    if (!this.currentId) {
      this.currentId = this.trackIds[0] ?? '';
      this.loadSource();
    }
    if (!this.currentId) {
      this.emit();
      return;
    }

    this.audio.loop = this.mode === 'loop';
    try {
      const promise = this.audio.play();
      if (promise) {
        void promise
          .then(() => {
            this.blocked = false;
            this.emit();
          })
          .catch((error: unknown) => {
            const name = error instanceof DOMException ? error.name : '';
            if (name === 'AbortError') {
              this.emit();
              return;
            }
            this.blocked = name === 'NotAllowedError';
            this.error = !this.blocked;
            this.emit();
          });
      }
    } catch {
      this.blocked = false;
      this.error = true;
      this.emit();
    }
  }

  private handleEnded(): void {
    if (!this.enabled || this.hidden) {
      this.emit();
      return;
    }
    if (this.mode === 'shuffle') {
      const next = pickRandomTrack(this.trackIds, this.currentId);
      if (next) {
        const sameTrack = next.id === this.currentId;
        this.currentId = next.id;
        this.loadSource();
        if (sameTrack) this.audio.currentTime = 0;
        this.maybePlay();
        return;
      }
    }
    this.audio.currentTime = 0;
    this.maybePlay();
  }

  private emit(): void {
    this.listener(this.getState());
  }
}
