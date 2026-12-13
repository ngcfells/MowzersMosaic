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
  | 'rumble';

/** A sound at a moment of a scene, in ms from its start. */
export interface SoundCue {
  at: number;
  sound: SceneSound;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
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
    reverb.buffer = this.makeImpulse(context, 2.4, 2.8);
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
    this.ensure();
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
    this.tone(390, now, 0.09, 'sine', 0.1, force);
    this.tone(260, now + 0.018, 0.11, 'triangle', 0.04, force);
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
      case 'stomp': // a heavy footstep
        this.glide(now, 0.22, 'sine', 90, 38, 0.26);
        this.noiseBurst(now, 0.14, 'lowpass', 400, 80, 0.16, 0.7, 0.004);
        break;
      case 'rumble': // tank treads
        this.noiseBurst(now, 0.6, 'lowpass', 260, 140, 0.18, 0.7, 0.08);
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
    this.tone(420, now, 0.08, 'sine', 0.08);
    this.tone(280, now + 0.06, 0.11, 'sine', 0.06);
  }

  playWin(force = false): void {
    const context = this.ensure();
    if (!context || !this.sfxGain) return;
    if (!this.sfxOn && !force) return;
    const now = context.currentTime + 0.02;
    const bus = this.sfxGain;
    const melody = [
      [72, 0],
      [76, 0.14],
      [79, 0.28],
      [84, 0.44],
    ] as const;
    for (const [midi, offset] of melody) {
      const frequency = midiToFrequency(midi);
      const oscillator = context.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.16, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.55);
      oscillator.connect(gain);
      gain.connect(bus);
      oscillator.start(now + offset);
      oscillator.stop(now + offset + 0.6);
    }

    const chord = [72, 76, 79, 84];
    for (const midi of chord) {
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = midiToFrequency(midi);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, now + 0.44);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.47);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      oscillator.connect(gain);
      gain.connect(bus);
      oscillator.start(now + 0.44);
      oscillator.stop(now + 1.5);
    }
  }

  /**
   * A cow's moo, made up on the spot: a low buzzy voice that slides down in pitch while a
   * filter opens and closes on it ("mmm-OOO-oo"), with a little wobble.
   */
  playMoo(seconds = 0.9, force = false): void {
    const context = this.ensure();
    if (!context || !this.sfxGain) return;
    if (!this.sfxOn && !force) return;
    const now = context.currentTime + 0.01;
    const end = now + seconds;
    const bus = this.sfxGain;

    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 6;
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.linearRampToValueAtTime(1050, now + seconds * 0.35);
    filter.frequency.linearRampToValueAtTime(520, end);

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.32, now + seconds * 0.18);
    gain.gain.setValueAtTime(0.32, now + seconds * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    const wobble = context.createOscillator();
    wobble.frequency.value = 6;
    const wobbleDepth = context.createGain();
    wobbleDepth.gain.value = 3;
    wobble.connect(wobbleDepth);

    for (const [type, multiple, level] of [
      ['sawtooth', 1, 1],
      ['square', 2, 0.25],
    ] as const) {
      const voice = context.createOscillator();
      voice.type = type;
      voice.frequency.setValueAtTime(150 * multiple, now);
      voice.frequency.linearRampToValueAtTime(165 * multiple, now + seconds * 0.2);
      voice.frequency.exponentialRampToValueAtTime(108 * multiple, end);
      wobbleDepth.connect(voice.frequency);
      const mix = context.createGain();
      mix.gain.value = level;
      voice.connect(mix);
      mix.connect(filter);
      voice.start(now);
      voice.stop(end + 0.05);
    }
    filter.connect(gain);
    gain.connect(bus);
    wobble.start(now);
    wobble.stop(end + 0.05);
  }

  playTest(force = true): void {
    this.playFill(force);
  }
}
