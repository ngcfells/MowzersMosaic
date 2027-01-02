import { isTune, tuneFile, type TuneName } from './tunes';
import { clamp } from '../math';
import { VACUUM_SECONDS, vacuumSamples } from './vacuum';
type AudioContextConstructor = typeof AudioContext;

export type SceneSound =
  | 'swish'
  | 'whoosh'
  | 'pew'
  | 'zap'
  | 'boom'
  | 'pop'
  | 'beam'
  | 'hum'
  | 'thud'
  | 'stomp'
  | 'rumble'
  | 'gust'
  | 'stamp'
  | 'bubble'
  | 'servo'
  | 'clank'
  | 'shutter'
  | 'chomp'
  | 'scuttle'
  | 'jingle'
  | 'splash'
  | 'squeak'
  | 'burner'
  | 'rotor'
  | 'rattle'
  | 'trumpet'
  | 'elephant'
  | 'theremin'
  | 'drum-low'
  | 'drum-slap'
  | 'candle'
  | 'snow'
  | 'skate'
  | 'spin'
  | 'tok'
  | 'crackle'
  | 'twang'
  | 'pluck'
  | 'oar'
  | 'snare'
  | 'fife'
  | 'coin'
  | 'fiddle'
  | 'hop'
  | 'cheep'
  | 'horn'
  | 'shofar'
  | 'shofar-short'
  | 'honk'
  | 'gobble'
  | 'spook';

/** The real recordings, trimmed to one call each. Credits: public/sounds/CREDITS.txt. */
export const VOICE_FILES = {
  cow: 'sounds/cow-moo.mp3',
  goat: 'sounds/goat-bleat.mp3',
  horse: 'sounds/horse-neigh.mp3',
  person: 'sounds/person-yell.mp3',
  gallop: 'sounds/horses-gallop.mp3',
  cat: 'sounds/cat-yowl.mp3',
  purr: 'sounds/cat-purr.mp3',
  snicker: 'sounds/mice-snicker.mp3',
  plane: 'sounds/biplane-engine.mp3',
  smack: 'sounds/paw-smack.mp3',
  meow1: 'sounds/cat-meow-1.mp3',
  meow2: 'sounds/cat-meow-2.mp3',
  meow3: 'sounds/cat-meow-3.mp3',
  meow4: 'sounds/cat-meow-4.mp3',
  meow5: 'sounds/cat-meow-5.mp3',
  trill1: 'sounds/cat-trill-1.mp3',
  trill2: 'sounds/cat-trill-2.mp3',
  kitten1: 'sounds/kitten-mew-1.mp3',
  kitten2: 'sounds/kitten-mew-2.mp3',
  chitter: 'sounds/cat-chitter.mp3',
  /** The heralds' call, from the game's own music. Scenes ask for it as the sound `trumpet`. */
  fanfare: 'sounds/fanfare.mp3',
} as const;
export type RecordedVoiceName = keyof typeof VOICE_FILES;
const VOICE_NAMES = Object.keys(VOICE_FILES) as RecordedVoiceName[];

/**
 * Cats that have something to be glad about: each call is the next of its recordings, so that no two in a row are the same.
 * `cat` in VOICE_FILES is a pleading cat, and is for one that is startled, falls or is carried off (owner, 2026-12-24).
 */
export const VOICE_TURNS = {
  /** Says hello, has won, or sees its food. */
  meow: ['meow1', 'meow2', 'meow3', 'meow4', 'meow5'],
  /** Pleased and at play. */
  trill: ['trill1', 'trill2'],
  /** A small one. */
  kitten: ['kitten1', 'kitten2'],
} as const satisfies Record<string, readonly RecordedVoiceName[]>;
type TurnName = keyof typeof VOICE_TURNS;

export type VoiceName = RecordedVoiceName | TurnName | TuneName;
/** What is fetched and kept: a recording or a tune. */
type ClipName = RecordedVoiceName | TuneName;

/** A recording at a moment of a scene, in ms from its start. */
export interface VoiceCue {
  at: number;
  voice: VoiceName;
  /** Above 1 is higher and quicker, below 1 is lower and slower. */
  rate: number;
  level: number;
}

/**
 * One plane's engine for as long as it flies: the engine recording, looped, with its pitch,
 * level and place from left (-1) to right (1) given at even steps over `duration` ms.
 */
export interface EngineCue {
  at: number;
  duration: number;
  rates: readonly number[];
  levels: readonly number[];
  pans: readonly number[];
  /** A robot vacuum's motor in place of a plane's. */
  motor?: 'vacuum';
}

/** The part of the engine recording that repeats without a seam, in seconds. */
const ENGINE_LOOP = { start: 0.15, end: 0.15 + 2.68395 };

/** A sound at a moment of a scene, in ms from its start. */
export interface SoundCue {
  at: number;
  sound: SceneSound;
}

function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Where the sound begins in a recording played from its end: its last quiet is not waited for. In samples. */
export function turnRound(from: Float32Array, to: Float32Array): number {
  let begins = from.length;
  for (let index = 0; index < from.length; index += 1) {
    const sample = from[from.length - 1 - index]!;
    to[index] = sample;
    if (begins === from.length && Math.abs(sample) > 0.02) begins = index;
  }
  return begins === from.length ? 0 : begins;
}

export class AudioEngine {
  private context: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private sfxOn = true;
  private sfxLevel = 0.48;

  private createContext(): AudioContext | null {
    if (this.context) return this.context;
    if (typeof window === 'undefined') return null;
    const Constructor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextConstructor })
        .webkitAudioContext;
    if (!Constructor) return null;

    let context: AudioContext;
    try {
      context = new Constructor();
    } catch {
      return null;
    }
    const master = context.createGain();
    master.gain.value = 0.9;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 20;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.28;
    master.connect(compressor);
    compressor.connect(context.destination);

    const reverb = context.createConvolver();
    // Made a moment later: this runs inside the player's first tap, and the room's echo is the slow part of it.
    globalThis.setTimeout(() => {
      reverb.buffer = this.makeImpulse(context, 2.4, 2.8);
    }, 60);
    const reverbGain = context.createGain();
    reverbGain.gain.value = 0.16;
    reverb.connect(reverbGain);
    reverbGain.connect(master);

    const sfxGain = context.createGain();
    sfxGain.gain.value = this.sfxOn ? this.sfxLevel : 0;
    sfxGain.connect(master);
    sfxGain.connect(reverb);

    this.context = context;
    this.sfxGain = sfxGain;
    return context;
  }

  private makeImpulse(context: AudioContext, seconds: number, decay: number): AudioBuffer {
    const rate = context.sampleRate;
    const length = Math.max(1, Math.floor(rate * seconds));
    const buffer = context.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let index = 0; index < length; index += 1) {
        data[index] = (Math.random() * 2 - 1) * (1 - index / length) ** decay;
      }
    }
    return buffer;
  }

  ensure(): AudioContext | null {
    const context = this.createContext();
    if (context && context.state === 'suspended') void context.resume();
    return context;
  }

  unlock(): void {
    const context = this.ensure();
    if (!context) return;
    for (const name of VOICE_NAMES) void this.loadVoice(context, name);
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxOn = enabled;
    if (this.sfxGain && this.context) {
      this.sfxGain.gain.setTargetAtTime(
        enabled ? this.sfxLevel : 0,
        this.context.currentTime,
        0.05,
      );
    }
  }

  setSfxVolume(level: number): void {
    this.sfxLevel = clamp(level, 0, 1);
    if (this.sfxGain && this.context && this.sfxOn) {
      this.sfxGain.gain.setTargetAtTime(this.sfxLevel, this.context.currentTime, 0.05);
    }
  }

  private tone(
    frequency: number,
    when: number,
    duration: number,
    type: OscillatorType,
    level: number,
    force = false,
  ): void {
    const context = this.context ?? this.createContext();
    if (!context || !this.sfxGain) return;
    if (!this.sfxOn && !force) return;
    const bus = this.sfxGain;
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, when);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(gain);
    gain.connect(bus);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.02);
  }

  /*
   * The three marks are equally loud, also from a phone, whose small speaker hardly plays what is under 500 Hz: the two lower ones have
   * their octave with them (TAF, 2027-01-02: only the fill was heard over the music).
   */
  playFill(force = false): void {
    const context = this.ensure();
    if (!context) return;
    const now = context.currentTime + 0.005;
    this.tone(620, now, 0.075, 'sine', 0.12, force);
    this.tone(930, now + 0.012, 0.05, 'triangle', 0.035, force);
  }

  playClear(force = false): void {
    const context = this.ensure();
    if (!context) return;
    const now = context.currentTime + 0.005;
    this.tone(390, now, 0.1, 'sine', 0.15, force);
    this.tone(780, now + 0.004, 0.08, 'sine', 0.07, force);
    this.tone(260, now + 0.018, 0.11, 'triangle', 0.05, force);
  }

  private noiseBuffer: AudioBuffer | null = null;

  /** A second of white noise, made once, for whooshes and booms. */
  private noise(context: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = context.sampleRate;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;
    return buffer;
  }

  /** Filtered noise whose filter glides from one frequency to another. */
  private noiseBurst(
    when: number,
    duration: number,
    type: BiquadFilterType,
    from: number,
    to: number,
    level: number,
    q = 1,
    attack = 0.01,
  ): void {
    const context = this.context;
    if (!context || !this.sfxGain || !this.sfxOn) return;
    const source = context.createBufferSource();
    source.buffer = this.noise(context);
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, when);
    filter.frequency.exponentialRampToValueAtTime(Math.max(20, to), when + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    source.start(when, Math.random() * 0.5);
    source.stop(when + duration + 0.05);
  }

  /** A tone that glides in pitch, with an optional wobble. */
  private glide(
    when: number,
    duration: number,
    type: OscillatorType,
    from: number,
    to: number,
    level: number,
    wobble = 0,
  ): void {
    const context = this.context;
    if (!context || !this.sfxGain || !this.sfxOn) return;
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, when);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, to), when + duration);
    if (wobble > 0) {
      const lfo = context.createOscillator();
      const depth = context.createGain();
      lfo.frequency.value = wobble;
      depth.gain.value = from * 0.06;
      lfo.connect(depth);
      depth.connect(oscillator.frequency);
      lfo.start(when);
      lfo.stop(when + duration + 0.05);
    }
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + Math.min(0.03, duration / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(gain);
    gain.connect(this.sfxGain);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.05);
  }

  /** The sounds of the new-puzzle scenes and the win effects. */
  playEffect(name: SceneSound): void {
    const context = this.ensure();
    if (!context || !this.sfxOn) return;
    const now = context.currentTime + 0.01;
    switch (name) {
      case 'swish': // a paw or a tail sweeping through
        this.noiseBurst(now, 0.26, 'bandpass', 700, 2600, 0.22, 1.2, 0.05);
        break;
      case 'whoosh': // a missile or a shell going by
        this.noiseBurst(now, 0.5, 'bandpass', 500, 2400, 0.26, 1.4, 0.12);
        this.glide(now, 0.45, 'sine', 380, 900, 0.04);
        break;
      case 'pew': // a laser
        this.glide(now, 0.17, 'square', 1500, 240, 0.07);
        this.glide(now + 0.01, 0.14, 'sine', 2200, 400, 0.05);
        break;
      case 'zap': // a saucer's ray
        this.glide(now, 0.24, 'sawtooth', 1100, 160, 0.06, 24);
        break;
      case 'boom': // a blast
        this.noiseBurst(now, 0.7, 'lowpass', 1400, 90, 0.5, 0.8, 0.005);
        this.glide(now, 0.45, 'sine', 110, 38, 0.3);
        break;
      case 'pop': // a small burst: flak, a firework
        this.noiseBurst(now, 0.3, 'bandpass', 1800, 500, 0.3, 0.9, 0.004);
        this.glide(now, 0.2, 'sine', 240, 90, 0.12);
        break;
      case 'beam': // a tractor beam switching on
        this.glide(now, 0.55, 'sine', 260, 820, 0.06, 11);
        break;
      case 'hum': // a saucer flying by
        this.glide(now, 1.1, 'triangle', 150, 170, 0.05, 6);
        this.glide(now, 1.1, 'sine', 300, 336, 0.025, 7);
        break;
      case 'thud': // something landing on the board
        this.glide(now, 0.2, 'sine', 170, 55, 0.22);
        this.noiseBurst(now, 0.16, 'lowpass', 700, 120, 0.2, 0.7, 0.004);
        break;
      case 'drum-low': // the middle of a djembe's skin
        this.glide(now, 0.34, 'sine', 128, 62, 0.3);
        this.noiseBurst(now, 0.05, 'lowpass', 900, 300, 0.1, 0.7, 0.002);
        break;
      case 'drum-slap': // its edge
        this.glide(now, 0.1, 'triangle', 420, 270, 0.12);
        this.noiseBurst(now, 0.07, 'bandpass', 1900, 1300, 0.12, 1.2, 0.002);
        break;
      case 'snow': // a snowball bursting: a soft, dull puff
        this.noiseBurst(now, 0.16, 'lowpass', 1500, 260, 0.22, 0.7, 0.003);
        this.glide(now, 0.09, 'sine', 150, 80, 0.1);
        break;
      case 'skate': // a blade over ice
        this.noiseBurst(now, 0.5, 'bandpass', 3200, 5200, 0.045, 1.6, 0.14);
        break;
      case 'spin': // a wooden top spinning: a soft whirr
        this.noiseBurst(now, 1, 'bandpass', 620, 420, 0.05, 3, 0.18);
        this.glide(now, 0.9, 'triangle', 170, 120, 0.02);
        break;
      case 'tok': // wood on wood
        this.glide(now, 0.08, 'triangle', 640, 380, 0.14);
        this.noiseBurst(now, 0.04, 'bandpass', 1500, 900, 0.08, 1.4, 0.002);
        break;
      case 'crackle': // a wood fire
        for (const [at, pitch] of [[0, 2600], [0.13, 3400], [0.2, 2100], [0.41, 3000], [0.58, 2400]] as const) {
          this.noiseBurst(now + at, 0.03, 'bandpass', pitch, pitch * 0.7, 0.07, 1.8, 0.001);
        }
        this.noiseBurst(now, 0.9, 'lowpass', 420, 260, 0.035, 0.7, 0.25);
        break;
      case 'coin': // a gold coin landing on its edge
        this.tone(2093 + Math.random() * 300, now, 0.22, 'sine', 0.04);
        this.tone(3140, now + 0.012, 0.32, 'sine', 0.022);
        this.noiseBurst(now, 0.03, 'bandpass', 5200, 3800, 0.03, 1.2, 0.001);
        break;
      case 'fiddle': { // one stroke of the bow: any note of one chord
        const midi = [69, 74, 78, 81][Math.floor(Math.random() * 4)]!;
        this.glide(now, 0.26, 'sawtooth', midiToFrequency(midi) * 0.985, midiToFrequency(midi), 0.022, 6);
        this.tone(midiToFrequency(midi), now, 0.24, 'triangle', 0.03);
        break;
      }
      case 'hop': // soft feet on grass
        this.noiseBurst(now, 0.09, 'lowpass', 900, 240, 0.12, 0.7, 0.003);
        this.glide(now, 0.1, 'sine', 170, 95, 0.09);
        break;
      case 'honk': // a goose
        for (const [at, from, to] of [[0, 420, 330], [0.2, 470, 360]] as const) {
          this.glide(now + at, 0.15, 'sawtooth', from, to, 0.035);
          this.glide(now + at, 0.15, 'square', from * 1.5, to * 1.5, 0.012);
        }
        break;
      case 'gobble': // a turkey
        for (let note = 0; note < 6; note += 1) this.glide(now + note * 0.07, 0.06, 'square', 620 - note * 45, 420 - note * 30, 0.022);
        break;
      case 'spook': // a ghost that means no harm
        this.glide(now, 0.5, 'sine', 420, 620, 0.05, 6);
        this.glide(now + 0.45, 0.7, 'sine', 620, 330, 0.045, 6);
        break;
      case 'horn': { // a brass band's short chord
        for (const [midi, level] of [[58, 0.03], [65, 0.026], [70, 0.026], [74, 0.02]] as const) {
          this.glide(now, 0.34, 'sawtooth', midiToFrequency(midi) * 0.97, midiToFrequency(midi), level * 0.7);
          this.tone(midiToFrequency(midi), now, 0.3, 'triangle', level);
        }
        break;
      }
      case 'shofar': // a ram's horn: one long raw note that jumps up a fifth at its end
        this.glide(now, 1.1, 'sawtooth', 226, 233, 0.03, 5);
        this.tone(233, now, 1.1, 'triangle', 0.05);
        this.glide(now + 1.05, 0.4, 'sawtooth', 330, 350, 0.03);
        this.tone(349, now + 1.05, 0.4, 'triangle', 0.045);
        break;
      case 'shofar-short': // and a short one
        this.glide(now, 0.38, 'sawtooth', 226, 340, 0.028);
        this.tone(233, now, 0.34, 'triangle', 0.04);
        break;
      case 'cheep': // a chick
        this.glide(now, 0.09, 'sine', 2900, 3900, 0.045);
        this.glide(now + 0.13, 0.11, 'sine', 3100, 4200, 0.045);
        break;
      case 'oar': // an oar through the water
        this.noiseBurst(now, 0.5, 'bandpass', 420, 1100, 0.09, 0.9, 0.12);
        this.glide(now + 0.3, 0.16, 'sine', 300, 520, 0.02);
        break;
      case 'snare': // a rope drum
        this.noiseBurst(now, 0.13, 'bandpass', 2200, 1500, 0.11, 0.8, 0.002);
        this.glide(now, 0.09, 'triangle', 210, 150, 0.09);
        break;
      case 'fife': // three quick notes, high and thin
        for (const [midi, offset, length] of [[86, 0, 0.13], [90, 0.15, 0.13], [93, 0.3, 0.3]] as const) {
          this.tone(midiToFrequency(midi), now + offset, length, 'triangle', 0.035);
        }
        break;
      case 'twang': // a small bow let go
        this.glide(now, 0.3, 'triangle', 330, 240, 0.09, 26);
        this.noiseBurst(now, 0.2, 'bandpass', 1200, 3200, 0.07, 1.4, 0.02);
        break;
      case 'pluck': { // a harp string: any note of one chord
        const note = [523, 659, 784, 880, 1047][Math.floor(Math.random() * 5)]!;
        this.tone(note, now, 0.9, 'triangle', 0.05);
        this.tone(note * 2, now, 0.45, 'sine', 0.018);
        break;
      }
      case 'candle': // a candle catching light, and a soft bell for it
        this.noiseBurst(now, 0.22, 'bandpass', 700, 1500, 0.035, 0.8, 0.06);
        this.tone(659, now + 0.08, 0.7, 'sine', 0.05);
        this.tone(988, now + 0.1, 0.6, 'sine', 0.022);
        break;
      case 'stomp': // a heavy footstep
        this.glide(now, 0.22, 'sine', 90, 38, 0.26);
        this.noiseBurst(now, 0.14, 'lowpass', 400, 80, 0.16, 0.7, 0.004);
        break;
      case 'rumble': // tank treads
        this.noiseBurst(now, 0.6, 'lowpass', 260, 140, 0.18, 0.7, 0.08);
        break;
      case 'gust': // a gust of wind, swelling and then falling away
        this.noiseBurst(now, 1.1, 'bandpass', 380, 1500, 0.16, 0.8, 0.4);
        this.noiseBurst(now + 0.16, 0.85, 'bandpass', 1000, 240, 0.1, 0.9, 0.3);
        break;
      case 'servo': // a small motor whirring
        this.glide(now, 0.5, 'sawtooth', 120, 185, 0.04, 24);
        this.noiseBurst(now, 0.42, 'bandpass', 900, 1700, 0.055, 2.2, 0.12);
        break;
      case 'clank': // a steel claw against a tile
        this.tone(420, now, 0.16, 'triangle', 0.08);
        this.tone(870, now + 0.006, 0.11, 'square', 0.032);
        this.noiseBurst(now, 0.13, 'bandpass', 2600, 900, 0.11, 1.4, 0.002);
        break;
      case 'bubble': // a bubble rising through water
        this.glide(now, 0.14, 'sine', 300, 820, 0.075);
        this.glide(now + 0.015, 0.09, 'triangle', 700, 1180, 0.028);
        break;
      case 'chomp': // a crab biting a number off a tile
        this.noiseBurst(now, 0.09, 'bandpass', 2600, 600, 0.18, 1.4, 0.002);
        this.glide(now, 0.09, 'triangle', 240, 90, 0.1);
        this.tone(1200, now + 0.01, 0.05, 'square', 0.02);
        break;
      case 'scuttle': // small claws tapping over the tiles
        for (let step = 0; step < 3; step += 1) {
          this.noiseBurst(now + step * 0.055, 0.028, 'bandpass', 4200, 2800, 0.09, 2.6, 0.002);
          this.tone(1500 + step * 120, now + step * 0.055, 0.03, 'triangle', 0.022);
        }
        break;
      case 'jingle': // the little bell inside a cat's ball
        for (const [pitch, offset] of [[3136, 0], [3520, 0.05], [2960, 0.11]] as const) {
          this.tone(pitch, now + offset, 0.2, 'sine', 0.04);
          this.tone(pitch * 2.76, now + offset, 0.08, 'sine', 0.018);
        }
        break;
      case 'splash': // a wave breaking over the board
        this.noiseBurst(now, 0.9, 'lowpass', 2400, 260, 0.34, 0.8, 0.006);
        this.noiseBurst(now + 0.06, 0.55, 'bandpass', 700, 3000, 0.16, 0.9, 0.04);
        this.glide(now + 0.04, 0.5, 'sine', 300, 62, 0.16);
        this.noiseBurst(now + 0.42, 0.7, 'lowpass', 1500, 200, 0.14, 0.8, 0.1);
        break;
      case 'squeak': // rubber balloons rubbing and rising
        this.glide(now, 0.26, 'sine', 780, 1500, 0.05, 22);
        this.glide(now + 0.04, 0.2, 'triangle', 1200, 700, 0.03, 16);
        this.noiseBurst(now, 0.18, 'bandpass', 2200, 3400, 0.035, 2, 0.03);
        break;
      case 'shutter': // a camera shutter clicking as the print slides out
        this.noiseBurst(now, 0.05, 'bandpass', 3800, 2600, 0.2, 2.4, 0.002);
        this.noiseBurst(now + 0.055, 0.06, 'bandpass', 2600, 1800, 0.16, 2, 0.002);
        this.glide(now + 0.13, 0.34, 'triangle', 520, 300, 0.03, 9);
        break;
      case 'burner': // a hot-air balloon's gas burner roaring
        this.noiseBurst(now, 0.95, 'lowpass', 900, 420, 0.2, 0.7, 0.12);
        this.noiseBurst(now, 0.8, 'bandpass', 2400, 1500, 0.05, 0.8, 0.1);
        break;
      case 'rotor': // helicopter blades chopping the air
        for (let chop = 0; chop < 9; chop += 1) {
          this.noiseBurst(now + chop * 0.1, 0.08, 'lowpass', 420, 110, 0.15, 0.9, 0.006);
        }
        this.glide(now, 0.95, 'sawtooth', 92, 88, 0.02, 10);
        break;
      case 'rattle': // a toy machine gun
        for (let shot = 0; shot < 4; shot += 1) {
          this.noiseBurst(now + shot * 0.065, 0.05, 'bandpass', 1900, 700, 0.16, 1.1, 0.002);
        }
        break;
      case 'elephant': // it trumpets
        this.glide(now, 0.28, 'sawtooth', 330, 620, 0.03, 18);
        this.glide(now + 0.24, 0.6, 'sawtooth', 640, 470, 0.032, 22);
        this.glide(now + 0.02, 0.8, 'triangle', 320, 480, 0.04, 14);
        break;
      case 'trumpet': // a herald's fanfare, one at a time: not across a call that still sounds, nor across a tune
        if (now < this.fanfareUntil) break;
        if (this.voiceBuffers.has('fanfare')) {
          this.fanfareUntil = now + this.voiceBuffers.get('fanfare')!.duration - 0.6;
          this.playRecording('fanfare', 1, 0.7, false);
          break;
        }
        for (const [midi, offset, length] of [
          [67, 0, 0.14],
          [67, 0.16, 0.1],
          [67, 0.28, 0.1],
          [72, 0.4, 0.22],
          [76, 0.64, 0.2],
          [79, 0.86, 0.6],
        ] as const) {
          this.tone(midiToFrequency(midi), now + offset, length, 'sawtooth', 0.045);
          this.tone(midiToFrequency(midi), now + offset, length, 'square', 0.02);
        }
        break;
      case 'theremin': { // the saucers' dance tune
        const tune = [69, 72, 76, 74, 72, 76, 81, 79, 76, 72, 74, 69];
        for (let step = 0; step < tune.length; step += 1) {
          const from = midiToFrequency(tune[Math.max(0, step - 1)] ?? 69);
          const to = midiToFrequency(tune[step] ?? 69);
          this.glide(now + step * 0.3, 0.42, 'sine', (from + to) / 2, to, 0.07, 6.5);
          if (step % 2 === 0) this.tone(to / 4, now + step * 0.3, 0.18, 'triangle', 0.05);
        }
        break;
      }
      case 'stamp': // a rubber stamp pressed down on paper
        this.glide(now, 0.18, 'sine', 210, 58, 0.3);
        this.noiseBurst(now, 0.1, 'lowpass', 900, 180, 0.24, 0.8, 0.002);
        this.noiseBurst(now + 0.03, 0.07, 'bandpass', 2600, 1200, 0.1, 1.6, 0.002);
        break;
    }
  }

  /**
   * Sleigh bells: quick, uneven shakes of small bells. Each bell is a bright sine with an
   * inharmonic partial, so it rings rather than beeps.
   */
  playSleighBells(seconds = 1.6, force = false): void {
    const context = this.ensure();
    if (!context) return;
    const start = context.currentTime + 0.01;
    const pitches = [2093, 2349, 2637, 2217];
    let at = 0;
    let index = 0;
    while (at < seconds) {
      const pitch = pitches[index % pitches.length] ?? 2093;
      // Shakes come in pairs, as a bell strap swings one way and back.
      const level = 0.035 + ((index * 7) % 5) * 0.006;
      this.tone(pitch, start + at, 0.22, 'sine', level, force);
      this.tone(pitch * 2.76, start + at, 0.09, 'sine', level * 0.45, force);
      at += index % 2 === 0 ? 0.07 : 0.16;
      index += 1;
    }
  }

  playUndo(): void {
    const context = this.ensure();
    if (!context) return;
    const now = context.currentTime + 0.005;
    this.tone(420, now, 0.08, 'sine', 0.12);
    this.tone(840, now + 0.004, 0.07, 'sine', 0.06);
    this.tone(280, now + 0.06, 0.11, 'sine', 0.1);
    this.tone(560, now + 0.064, 0.09, 'sine', 0.065);
  }

  /** A bright, short fanfare: a fast run up, a warm chord, and one last ping. */
  playWin(force = false): void {
    const context = this.ensure();
    if (!context) return;
    const now = context.currentTime + 0.02;
    const run = [
      [72, 0],
      [76, 0.08],
      [79, 0.16],
      [84, 0.24],
      [88, 0.34],
    ] as const;
    for (const [midi, offset] of run) {
      this.tone(midiToFrequency(midi), now + offset, 0.32, 'triangle', 0.14, force);
      this.tone(midiToFrequency(midi + 12), now + offset, 0.16, 'sine', 0.03, force);
    }
    this.tone(midiToFrequency(48), now, 0.9, 'sine', 0.08, force);
    for (const midi of [72, 76, 79, 84, 88]) {
      this.tone(midiToFrequency(midi), now + 0.46, 1.05, 'sine', 0.06, force);
    }
    this.tone(midiToFrequency(96), now + 0.58, 0.7, 'sine', 0.045, force);
  }

  private fanfareUntil = 0;
  private readonly voiceBuffers = new Map<ClipName, AudioBuffer>();
  private readonly voiceLoading = new Map<ClipName, Promise<boolean>>();

  /** Fetch and decode a real recording once, so later scenes play it at once. */
  private loadVoice(context: AudioContext, name: ClipName): Promise<boolean> {
    if (this.voiceBuffers.has(name)) return Promise.resolve(true);
    const pending = this.voiceLoading.get(name);
    if (pending) return pending;
    if (typeof document === 'undefined') return Promise.resolve(false);
    const loading = fetch(new URL(isTune(name) ? tuneFile(name) : VOICE_FILES[name], document.baseURI).href)
      .then((response) => {
        if (!response.ok) throw new Error(`${name} recording failed: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => context.decodeAudioData(data))
      .then((buffer) => {
        this.voiceBuffers.set(name, buffer);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        this.voiceLoading.delete(name);
      });
    this.voiceLoading.set(name, loading);
    return loading;
  }

  private readonly backward = new Map<RecordedVoiceName, { buffer: AudioBuffer; from: number }>();

  /** The same recording from its end to its beginning. */
  private backwardOf(context: AudioContext, name: RecordedVoiceName, buffer: AudioBuffer): { buffer: AudioBuffer; from: number } {
    let turned = this.backward.get(name);
    if (!turned) {
      const copy = context.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
      const begins = Array.from({ length: buffer.numberOfChannels }, (_, channel) => turnRound(buffer.getChannelData(channel), copy.getChannelData(channel)));
      turned = { buffer: copy, from: Math.min(...begins) / buffer.sampleRate };
      this.backward.set(name, turned);
    }
    return turned;
  }

  private playRecording(name: RecordedVoiceName, rate: number, level: number, force: boolean): void {
    const context = this.context;
    const buffer = this.voiceBuffers.get(name);
    if (!context || !this.sfxGain || !buffer) return;
    if (!this.sfxOn && !force) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = level;
    const played = rate < 0 ? this.backwardOf(context, name, buffer) : { buffer, from: 0 };
    source.buffer = played.buffer;
    source.playbackRate.value = Math.abs(rate);
    source.connect(gain);
    gain.connect(this.sfxGain);
    source.start(context.currentTime + 0.01, played.from);
  }

  /** Which recording is next for a voice that has several. The first is any of them. */
  private readonly voiceTurn = new Map<TurnName, number>();

  private nextOf(name: TurnName): RecordedVoiceName {
    const calls = VOICE_TURNS[name];
    const turn = this.voiceTurn.get(name) ?? Math.floor(Math.random() * calls.length);
    this.voiceTurn.set(name, (turn + 1) % calls.length);
    return calls[turn % calls.length]!;
  }

  /**
   * A real animal, rider or person. `rate` raises or lowers the voice, so a herd does not
   * sound like one animal repeated; below zero the recording runs backward (Backward Day; owner, 2026-12-31). A synthetic stand-in is used only when the recording
   * cannot be loaded, so a missing file does not silence the scene.
   */
  playVoice(voice: VoiceName, rate = 1, level = 0.8, force = false): void {
    const context = this.ensure();
    if (!context || !this.sfxGain) return;
    if (!this.sfxOn && !force) return;
    if (isTune(voice)) {
      this.playTune(context, voice, level);
      return;
    }
    const name = voice in VOICE_TURNS ? this.nextOf(voice as TurnName) : (voice as RecordedVoiceName);
    if (this.voiceBuffers.has(name)) {
      this.playRecording(name, rate, level, force);
      return;
    }
    void this.loadVoice(context, name).then((loaded) => {
      if (loaded) this.playRecording(name, rate, level, force);
      else this.playSynthVoice(name, Math.abs(rate), force);
    });
  }

  /** Fetches the tunes among these cues ahead of their time, so that they begin on the beat. */
  readyTunes(cues: readonly object[]): void {
    if (!this.sfxOn) return;
    for (const cue of cues) {
      if (!('voice' in cue) || typeof cue.voice !== 'string' || !isTune(cue.voice)) continue;
      const context = this.ensure();
      if (context) void this.loadVoice(context, cue.voice);
    }
  }

  /**
   * A tune from now until it ends, or until `stopEngines`. One that was slow to load joins the players where they are by now;
   * without a connection to fetch it the first time, they play without a sound.
   */
  private playTune(context: AudioContext, name: TuneName, level: number): void {
    const round = this.engineRound;
    const asked = performance.now();
    void this.loadVoice(context, name).then((loaded) => {
      const buffer = this.voiceBuffers.get(name);
      if (!loaded || !buffer || !this.sfxGain || round !== this.engineRound) return;
      const late = (performance.now() - asked) / 1000;
      const from = late < 0.05 ? 0 : late;
      if (buffer.duration - from < 1) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      const now = context.currentTime + 0.01;
      source.buffer = buffer;
      gain.gain.setValueAtTime(from ? 0 : level, now);
      if (from) gain.gain.linearRampToValueAtTime(level, now + 0.15);
      source.connect(gain);
      gain.connect(this.sfxGain);
      const stop = () => {
        gain.gain.cancelScheduledValues(context.currentTime);
        gain.gain.setTargetAtTime(0, context.currentTime, 0.08);
        source.stop(context.currentTime + 0.5);
      };
      this.engines.add(stop);
      source.onended = () => {
        this.engines.delete(stop);
        gain.disconnect();
        // Ten seconds of sound are 3 MB once unpacked: the file itself stays saved.
        this.voiceBuffers.delete(name);
      };
      source.start(now, from);
      this.fanfareUntil = now + buffer.duration - from;
    });
  }

  private readonly engines = new Set<() => void>();
  private engineRound = 0;

  /** A plane's engine from now until its cue ends, or until `stopEngines`. */
  playEngine(cue: EngineCue): void {
    const context = this.ensure();
    if (!context || !this.sfxOn) return;
    if (cue.motor === 'vacuum') {
      this.startEngine(context, cue, 0);
      return;
    }
    const round = this.engineRound;
    const asked = performance.now();
    void this.loadVoice(context, 'plane').then((loaded) => {
      if (loaded && round === this.engineRound) this.startEngine(context, cue, performance.now() - asked);
    });
  }

  private startEngine(context: AudioContext, cue: EngineCue, late: number): void {
    const loop = cue.motor === 'vacuum' ? { start: 0, end: VACUUM_SECONDS } : ENGINE_LOOP;
    const buffer = cue.motor === 'vacuum' ? this.vacuumSound(context) : this.voiceBuffers.get('plane');
    const left = cue.duration - late;
    if (!buffer || !this.sfxGain || left < 200) return;
    // A recording that was slow to load joins the plane where it is by now.
    const skip = Math.floor((late / cue.duration) * (cue.rates.length - 1));
    const now = context.currentTime + 0.01;
    const seconds = left / 1000;
    const follow = (param: AudioParam, values: readonly number[]) =>
      param.setValueCurveAtTime(Float32Array.from(values.slice(skip)), now, seconds);

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loop.start;
    source.loopEnd = loop.end;
    const gain = context.createGain();
    const cut = context.createGain();
    follow(source.playbackRate, cue.rates);
    follow(gain.gain, cue.levels);
    source.connect(gain);
    if (typeof context.createStereoPanner === 'function') {
      const panner = context.createStereoPanner();
      follow(panner.pan, cue.pans);
      gain.connect(panner);
      panner.connect(cut);
    } else {
      gain.connect(cut);
    }
    cut.connect(this.sfxGain);
    const stop = () => {
      cut.gain.setTargetAtTime(0, context.currentTime, 0.04);
      source.stop(context.currentTime + 0.25);
    };
    this.engines.add(stop);
    source.onended = () => {
      this.engines.delete(stop);
      cut.disconnect();
    };
    // Two vacuums at once do not run in step.
    source.start(now, cue.motor === 'vacuum' ? Math.random() * VACUUM_SECONDS : loop.start);
    source.stop(now + seconds);
  }

  private vacuumBuffer: AudioBuffer | null = null;

  private vacuumSound(context: AudioContext): AudioBuffer {
    if (this.vacuumBuffer) return this.vacuumBuffer;
    const samples = vacuumSamples(context.sampleRate);
    const buffer = context.createBuffer(1, samples.length, context.sampleRate);
    buffer.copyToChannel(samples, 0);
    this.vacuumBuffer = buffer;
    return buffer;
  }

  /** Cuts every engine and tune, when the scene it belongs to is taken away. */
  stopEngines(): void {
    this.engineRound += 1;
    for (const stop of this.engines) stop();
    this.engines.clear();
    this.fanfareUntil = 0;
  }

  /** The cow on its own, at its natural pitch. */
  playMoo(force = false): void {
    this.playVoice('cow', 1, 0.8, force);
  }

  private playSynthVoice(name: RecordedVoiceName, rate: number, force: boolean): void {
    if (name === 'cow') {
      this.playSynthMoo(1.3 / rate, force);
      return;
    }
    const context = this.context;
    if (!context) return;
    const now = context.currentTime + 0.01;
    if (name === 'goat') this.glide(now, 0.8, 'sawtooth', 430 * rate, 360 * rate, 0.07, 14);
    else if (name === 'horse') this.glide(now, 1.2, 'sawtooth', 1100 * rate, 420 * rate, 0.06, 12);
    else if (name === 'person') this.glide(now, 0.9, 'triangle', 900 * rate, 420 * rate, 0.12, 6);
    else if (name === 'cat') this.glide(now, 1.1, 'sawtooth', 620 * rate, 980 * rate, 0.06, 9);
    else if (/^(meow|trill|kitten|chitter)/.test(name)) this.glide(now, 0.35, 'triangle', 620 * rate, 880 * rate, 0.05, 12);
    else if (name === 'purr') {
      for (let beat = 0; beat < 22; beat += 1) {
        this.noiseBurst(now + beat * 0.1, 0.08, 'lowpass', 180, 60, 0.12, 0.8, 0.01);
      }
    } else if (name === 'smack') {
      this.noiseBurst(now, 0.09, 'bandpass', 2400, 900, 0.5, 0.7, 0.001);
      this.glide(now, 0.08, 'sine', 240, 110, 0.2);
    } else if (name === 'snicker') {
      for (let beat = 0; beat < 6; beat += 1) {
        this.glide(now + beat * 0.12, 0.08, 'triangle', 2400 * rate, 1900 * rate, 0.05, 0);
      }
    } else {
      for (let beat = 0; beat < 18; beat += 1) {
        if (beat % 3 === 2) continue;
        this.noiseBurst(now + beat * 0.11, 0.07, 'lowpass', 500, 120, 0.16, 0.8, 0.004);
      }
    }
  }

  /** The old synthetic cow, kept as a fallback if the real recording is unavailable. */
  private playSynthMoo(seconds: number, force: boolean): void {
    const context = this.ensure();
    if (!context || !this.sfxGain) return;
    if (!this.sfxOn && !force) return;
    const now = context.currentTime + 0.01;
    const end = now + seconds;
    const crack = now + seconds * 0.72;
    const bus = this.sfxGain;

    const voice = context.createOscillator();
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(100, now);
    voice.frequency.linearRampToValueAtTime(170, crack);
    voice.frequency.setValueAtTime(104, crack + 0.015);
    voice.frequency.linearRampToValueAtTime(148, crack + 0.07);
    voice.frequency.exponentialRampToValueAtTime(96, end);

    // The wobble gets faster and wider as the cow panics.
    const wobble = context.createOscillator();
    wobble.frequency.setValueAtTime(6, now);
    wobble.frequency.linearRampToValueAtTime(8, end);
    const wobbleDepth = context.createGain();
    wobbleDepth.gain.setValueAtTime(2, now);
    wobbleDepth.gain.linearRampToValueAtTime(7, end);
    wobble.connect(wobbleDepth);
    wobbleDepth.connect(voice.frequency);

    const mix = context.createGain();
    for (const [frequency, q, level] of [
      [400, 4, 1],
      [900, 6, 0.6],
    ] as const) {
      const formant = context.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.value = frequency;
      formant.Q.value = q;
      const formantGain = context.createGain();
      formantGain.gain.value = level;
      voice.connect(formant);
      formant.connect(formantGain);
      formantGain.connect(mix);
    }

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.5, now + seconds * 0.14);
    gain.gain.setValueAtTime(0.5, crack);
    gain.gain.exponentialRampToValueAtTime(0.16, crack + 0.03);
    gain.gain.setValueAtTime(0.36, crack + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    mix.connect(gain);
    gain.connect(bus);

    // The crack itself: a short, rough burst of noise over the break.
    this.noiseBurst(crack, 0.08, 'bandpass', 1600, 600, 0.16, 1.4, 0.003);

    voice.start(now);
    voice.stop(end + 0.05);
    wobble.start(now);
    wobble.stop(end + 0.05);
  }

  playTest(force = true): void {
    this.playFill(force);
  }
}
