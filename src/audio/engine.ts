type AudioContextConstructor = typeof AudioContext;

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
