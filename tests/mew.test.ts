import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioEngine, SYNTH_VOICES, VOICE_FILES, mewShape } from '../src/audio/engine';
import { planPerchScene } from '../src/ui/cat-scenes';
import type { SceneStage } from '../src/ui/scenes';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';

/** What a parameter was told to do, in order: how, the value and the time. */
type Step = ['set' | 'line' | 'curve', number, number];

class FakeParam {
  value = 0;
  readonly steps: Step[] = [];
  setValueAtTime(value: number, time: number): this {
    this.steps.push(['set', value, time]);
    return this;
  }
  linearRampToValueAtTime(value: number, time: number): this {
    this.steps.push(['line', value, time]);
    return this;
  }
  /** As in a browser: a curve to nothing, or to less, is an error. */
  exponentialRampToValueAtTime(value: number, time: number): this {
    if (!(value > 0)) throw new RangeError(`exponential ramp to ${value}`);
    this.steps.push(['curve', value, time]);
    return this;
  }
  setTargetAtTime(): this {
    return this;
  }
}

class FakeNode {
  type = '';
  buffer: unknown = null;
  loop = false;
  startedAt: number | null = null;
  stoppedAt: number | null = null;
  readonly to: FakeNode[] = [];
  readonly frequency = new FakeParam();
  readonly gain = new FakeParam();
  readonly Q = new FakeParam();
  readonly threshold = new FakeParam();
  readonly knee = new FakeParam();
  readonly ratio = new FakeParam();
  readonly attack = new FakeParam();
  readonly release = new FakeParam();
  constructor(readonly kind: string) {}
  connect(node: FakeNode): FakeNode {
    this.to.push(node);
    return node;
  }
  start(time = 0): void {
    this.startedAt = time;
  }
  stop(time = 0): void {
    this.stoppedAt = time;
  }
}

/** The clock stands at this many seconds for the whole test. */
const CLOCK = 3;

class FakeContext {
  static last: FakeContext | null = null;
  readonly currentTime = CLOCK;
  readonly sampleRate = 8000;
  readonly state = 'running';
  readonly destination = new FakeNode('destination');
  readonly made: FakeNode[] = [];
  constructor() {
    FakeContext.last = this;
  }
  private node(kind: string): FakeNode {
    const node = new FakeNode(kind);
    this.made.push(node);
    return node;
  }
  createGain = () => this.node('gain');
  createOscillator = () => this.node('oscillator');
  createBiquadFilter = () => this.node('filter');
  createBufferSource = () => this.node('source');
  createDynamicsCompressor = () => this.node('compressor');
  createConvolver = () => this.node('convolver');
  createBuffer(_channels: number, length: number): { getChannelData: () => Float32Array } {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  of(kind: string): FakeNode[] {
    return this.made.filter((node) => node.kind === kind);
  }
}

/** An engine in a pretend browser, and the fetch that a recording would need. */
function pretendBrowser(): { engine: AudioEngine; context: () => FakeContext; fetched: ReturnType<typeof vi.fn> } {
  const fetched = vi.fn(() => Promise.reject(new Error('no network in tests')));
  FakeContext.last = null;
  vi.stubGlobal('window', { AudioContext: FakeContext });
  vi.stubGlobal('fetch', fetched);
  return {
    engine: new AudioEngine(),
    context: () => {
      if (!FakeContext.last) throw new Error('no audio context was made');
      return FakeContext.last;
    },
    fetched,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the shape of the mew', () => {
  it('is short and soft, in a cat voice that rises a little and falls further', () => {
    const shape = mewShape();
    expect(shape.seconds).toBeGreaterThanOrEqual(0.3);
    expect(shape.seconds).toBeLessThanOrEqual(0.6);
    const [start, top, end] = shape.pitch;
    // A grown cat's meow sits between about 400 and 1000 Hz.
    expect(top).toBeGreaterThan(550);
    expect(top).toBeLessThan(900);
    expect(start).toBeLessThan(top);
    expect(end).toBeLessThan(start);
    expect(end).toBeGreaterThan(400);
    // The yowl recording peaks near 0.8 of full level: the mew's voice is turned well below that.
    expect(shape.peak).toBeLessThanOrEqual(0.6);
    expect(shape.breath.level).toBeLessThan(0.25);
  });

  it('comes in gently, tops out early and takes the rest of its time to die away', () => {
    for (const rate of [0.7, 1, 1.35, 1.8]) {
      const shape = mewShape(rate);
      expect(shape.fullAt).toBeGreaterThanOrEqual(0.04);
      expect(shape.fullAt).toBeLessThan(shape.topAt);
      expect(shape.topAt).toBeLessThan(shape.seconds / 2);
      expect(shape.topAt).toBeLessThan(shape.fadeAt);
      // The last ramp of the fade needs 30 ms to itself.
      expect(shape.fadeAt).toBeLessThan(shape.seconds - 0.05);
    }
  });

  it('opens and closes the mouth: each resonance is highest at the top, and its own note stays the weakest part', () => {
    const shape = mewShape();
    expect(shape.formants).toHaveLength(2);
    const [low, high] = shape.formants;
    for (const formant of shape.formants) {
      expect(formant.top).toBeGreaterThan(formant.from);
      expect(formant.top).toBeGreaterThan(formant.to);
      expect(formant.q).toBeGreaterThan(1);
    }
    // The main band sweeps the second and third partials; the upper one is quieter, and little passes 4.5 kHz.
    expect(low!.from).toBeGreaterThan(shape.pitch[1]);
    expect(low!.top).toBeLessThan(shape.pitch[1] * 3.2);
    expect(high!.from).toBeGreaterThan(low!.top);
    expect(high!.level).toBeLessThan(low!.level);
    expect(shape.body.level).toBeLessThan(high!.level);
    expect(shape.soften).toBeGreaterThan(high!.top);
    expect(shape.soften).toBeLessThanOrEqual(4500);
  });

  it('is higher and shorter for a kitten, lower and longer for a big cat, like a recording played faster or slower', () => {
    const cat = mewShape(1);
    const kitten = mewShape(1.35);
    const big = mewShape(0.85);
    expect(kitten.seconds).toBeCloseTo(cat.seconds / 1.35, 6);
    expect(kitten.pitch[1]).toBeCloseTo(cat.pitch[1] * 1.35, 6);
    expect(big.seconds).toBeGreaterThan(cat.seconds);
    expect(big.pitch[1]).toBeLessThan(cat.pitch[1]);
    // The mouth is smaller too, but by less than the voice is higher.
    const mouth = kitten.formants[0]!.top / cat.formants[0]!.top;
    expect(mouth).toBeGreaterThan(1);
    expect(mouth).toBeLessThan(1.35);
    expect(kitten.peak).toBe(cat.peak);
  });

  it('stays a mew at any rate it is given', () => {
    expect(mewShape(0)).toEqual(mewShape(0.7));
    expect(mewShape(-3)).toEqual(mewShape(0.7));
    expect(mewShape(50)).toEqual(mewShape(1.8));
    expect(mewShape(Number.NaN)).toEqual(mewShape(1));
    expect(mewShape(Number.POSITIVE_INFINITY)).toEqual(mewShape(1));
    for (const rate of [0.7, 1.8]) {
      const shape = mewShape(rate);
      expect(shape.seconds).toBeGreaterThan(0.25);
      expect(shape.seconds).toBeLessThan(0.75);
      expect(shape.pitch[1]).toBeLessThan(1400);
      expect(shape.pitch[2]).toBeGreaterThan(300);
    }
  });
});

describe('the mew in the audio engine', () => {
  it('is a voice with no recording: nothing to ship, credit or fetch', () => {
    expect(SYNTH_VOICES).toEqual(['mew']);
    expect(Object.keys(VOICE_FILES)).not.toContain('mew');
    expect(Object.values(VOICE_FILES).some((file) => /mew|meow/i.test(file))).toBe(false);

    const { engine, context, fetched } = pretendBrowser();
    engine.playVoice('mew', 1.35, 0.45);
    expect(fetched).not.toHaveBeenCalled();
    expect(context().of('oscillator')).toHaveLength(1);
    // No recording is played for it: the only buffer source is the breath's noise.
    expect(context().of('source')).toHaveLength(1);
    expect(context().of('source')[0]!.loop).toBe(true);
  });

  it('plays the shape it is given: the pitch, the mouth and the gentle start and end', () => {
    const { engine, context } = pretendBrowser();
    const rate = 1.35;
    const level = 0.45;
    engine.playVoice('mew', rate, level);
    const shape = mewShape(rate);
    const start = CLOCK + 0.01;
    const top = start + shape.topAt;
    const end = start + shape.seconds;

    const [voice] = context().of('oscillator');
    expect(voice!.type).toBe('sawtooth');
    expect(voice!.frequency.steps).toEqual([
      ['set', shape.pitch[0], start],
      ['curve', shape.pitch[1], top],
      ['curve', shape.pitch[2], end],
    ]);
    expect(voice!.startedAt).toBe(start);
    expect(voice!.stoppedAt).toBeCloseTo(end + 0.05, 9);

    // Two resonances on the voice, each gliding up to the top and back, then the body and the softening.
    const filters = context().of('filter');
    const mouths = filters.filter((filter) => filter.type === 'bandpass' && voice!.to.includes(filter));
    expect(mouths.map((filter) => filter.frequency.steps)).toEqual(
      shape.formants.map((formant) => [
        ['set', formant.from, start],
        ['curve', formant.top, top],
        ['curve', formant.to, end],
      ]),
    );
    expect(mouths.map((filter) => filter.Q.value)).toEqual(shape.formants.map((formant) => formant.q));
    const dulled = filters.filter((filter) => filter.type === 'lowpass');
    expect(dulled.map((filter) => filter.frequency.value).sort((a, b) => a - b)).toEqual(
      [shape.body.cutoff, shape.soften].sort((a, b) => a - b),
    );

    // The loudness: from nothing, up in a straight line, held to the top, then down and away to nothing.
    const loud = shape.peak * level;
    const envelope = context()
      .of('gain')
      .map((gain) => gain.gain.steps)
      .find((steps) => steps.some(([, value]) => value === loud) && steps.length === 6);
    expect(envelope).toBeDefined();
    expect(envelope![0]).toEqual(['set', 0.0001, start]);
    expect(envelope![1]).toEqual(['line', loud, start + shape.fullAt]);
    expect(envelope![2]).toEqual(['set', loud, top]);
    expect(envelope![3]).toEqual(['line', loud * 0.5, start + shape.fadeAt]);
    expect(envelope![5]).toEqual(['line', 0.0001, end]);
    const times = envelope!.map(([, , time]) => time);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(Math.max(...envelope!.map(([, value]) => value))).toBe(loud);
  });

  it('is quieter at a lower level and never louder than its peak', () => {
    const loudest = (level: number): number => {
      const { engine, context } = pretendBrowser();
      engine.playVoice('mew', 1, level);
      const peaks = context()
        .of('gain')
        .filter((gain) => gain.gain.steps.length === 6)
        .map((gain) => Math.max(...gain.gain.steps.map(([, value]) => value)));
      vi.unstubAllGlobals();
      return Math.max(...peaks);
    };
    expect(loudest(0.4)).toBeCloseTo(mewShape().peak * 0.4, 9);
    expect(loudest(0.4)).toBeLessThan(loudest(0.8));
    expect(loudest(1)).toBeCloseTo(mewShape().peak, 9);
    // A level of nothing still makes a sound the ramps can reach, but far too quiet to hear.
    expect(loudest(0)).toBeLessThan(0.001);
  });

  it('keeps quiet with sound effects off, unless it is forced', () => {
    const { engine, context } = pretendBrowser();
    engine.setSfxEnabled(false);
    engine.playVoice('mew', 1, 0.5);
    expect(context().of('oscillator')).toHaveLength(0);
    engine.playVoice('mew', 1, 0.5, true);
    expect(context().of('oscillator')).toHaveLength(1);
  });

  it('does nothing where there is no sound at all', () => {
    // No window: the unit tests' own world, and a server.
    expect(() => new AudioEngine().playVoice('mew', 1.2, 0.5)).not.toThrow();
  });
});

describe('who mews', () => {
  // A Large board on a phone: ten squares of 36 px across, sixteen down.
  const board = { left: 20, top: 100, right: 380, bottom: 676 };
  const stage: SceneStage = {
    table: board,
    board,
    view: { width: 400, height: 800 },
    tiles: Array.from({ length: 160 }, (_, index) => ({
      x: 38 + (index % 10) * 36,
      y: 118 + Math.floor(index / 10) * 36,
      size: 36,
    })),
  };

  it('the kitten on the board, each time it sits down beside its mother, and no grown cat there', () => {
    const steady = () => 0.5;
    for (const variant of SHUFFLE_VARIANTS.perch) {
      const plan = planPerchScene(stage, steady, variant);
      const mews = plan.voices.filter((cue) => cue.voice === 'mew');
      expect(mews).toHaveLength(variant === 'kitten' ? 2 : 0);
      expect(plan.voices.some((cue) => cue.voice === 'purr')).toBe(true);
      if (variant !== 'kitten') continue;
      const kitten = plan.cats[1]!;
      const sitsAt = kitten.steps.filter((step, index) => step.sitting && !kitten.steps[index - 1]?.sitting).map((step) => step.at);
      expect(sitsAt).toHaveLength(2);
      for (const [index, mew] of mews.entries()) {
        // Just after it has sat down, and done long before it gets up again.
        expect(mew.at).toBeGreaterThan(sitsAt[index]!);
        expect(mew.at + mewShape(mew.rate).seconds * 1000).toBeLessThan(sitsAt[index]! + 1000);
        // A kitten's voice: higher than a grown cat's, and soft.
        expect(mew.rate).toBeGreaterThan(1.2);
        expect(mew.level).toBeLessThanOrEqual(0.5);
      }
      expect(mews[1]!.rate).not.toBe(mews[0]!.rate);
    }
  });
});
