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
  | 'splat'
  | 'wave'
  | 'shutter'
  | 'chomp'
  | 'scuttle'
  | 'splash'
  | 'squeak';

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
    const context = this.ensure();
    if (context) void this.loadMoo(context);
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
      case 'gust': // a gust of wind, swelling and then falling away
        this.noiseBurst(now, 1.1, 'bandpass', 380, 1500, 0.16, 0.8, 0.4);
        this.noiseBurst(now + 0.16, 0.85, 'bandpass', 1000, 240, 0.1, 0.9, 0.3);
        break;
      case 'servo': // a small motor whirring
        this.glide(now, 0.5, 'sawtooth', 120, 185, 0.04, 24);
        this.noiseBurst(now, 0.42, 'bandpass', 900, 1700, 0.055, 2.2, 0.12);
        break;
      case 'splat': // wet paint hitting paper
        this.glide(now, 0.2, 'sine', 270, 62, 0.2);
        this.noiseBurst(now, 0.17, 'lowpass', 1400, 220, 0.24, 0.9, 0.004);
        this.noiseBurst(now + 0.02, 0.12, 'bandpass', 3200, 1400, 0.075, 1.2, 0.003);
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
      case 'wave': // a wave of tiles rolling across the page
        this.noiseBurst(now, 1.1, 'bandpass', 300, 1500, 0.11, 0.7, 0.45);
        for (let step = 0; step < 8; step += 1) {
          this.tone(300 + step * 48, now + 0.12 + step * 0.11, 0.16, 'triangle', 0.03);
        }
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
    this.tone(420, now, 0.08, 'sine', 0.08);
    this.tone(280, now + 0.06, 0.11, 'sine', 0.06);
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

  private mooBuffer: AudioBuffer | null = null;
  private mooLoading: Promise<boolean> | null = null;

  /** Fetch and decode the real cow moo once, so later saucer scenes play it at once. */
  private loadMoo(context: AudioContext): Promise<boolean> {
    if (this.mooBuffer) return Promise.resolve(true);
    if (this.mooLoading) return this.mooLoading;
    if (typeof document === 'undefined') return Promise.resolve(false);
    const url = new URL('sounds/cow-moo.mp3', document.baseURI).href;
    this.mooLoading = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`Cow moo failed: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => context.decodeAudioData(data))
      .then((buffer) => {
        this.mooBuffer = buffer;
        return true;
      })
      .catch(() => false)
      .finally(() => {
        this.mooLoading = null;
      });
    return this.mooLoading;
  }

  private playMooRecording(force: boolean): void {
    const context = this.context;
    if (!context || !this.sfxGain || !this.mooBuffer) return;
    if (!this.sfxOn && !force) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = 0.8;
    source.buffer = this.mooBuffer;
    source.connect(gain);
    gain.connect(this.sfxGain);
    source.start(context.currentTime + 0.01);
  }

  /**
   * A real cow moo, trimmed to MOO_MS. The synthetic fallback is used only when the
   * recording cannot be loaded, so a missing file does not silence the saucer scene.
   */
  playMoo(seconds = 1.3, force = false): void {
    const context = this.ensure();
    if (!context || !this.sfxGain) return;
    if (!this.sfxOn && !force) return;
    if (this.mooBuffer) {
      this.playMooRecording(force);
      return;
    }
    void this.loadMoo(context).then((loaded) => {
      if (loaded) this.playMooRecording(force);
      else this.playSynthMoo(seconds, force);
    });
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
