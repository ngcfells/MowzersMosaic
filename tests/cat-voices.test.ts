import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioEngine, VOICE_FILES, VOICE_TURNS, turnRound, type VoiceName } from '../src/audio/engine';
import { isTune } from '../src/audio/tunes';
import { mulberry32 } from '../src/game/random';
import { planBoxes } from '../src/seasons/summer/cat-day';
import { planRockets } from '../src/seasons/summer/independence';
import { planDreidels } from '../src/seasons/winter-2026/dreidels';
import { planPerchScene } from '../src/ui/cat-scenes';
import { planToysScene } from '../src/ui/cat-toys';
import { planHippoScene } from '../src/ui/hippos';
import { planJoustScene } from '../src/ui/joust';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';
import { STAGES } from './scene-stages';

/** A node of a pretend browser's sound: whatever is asked of it does nothing. */
const node = (): unknown => new Proxy(() => undefined, { get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : node()), set: () => true, apply: () => node() });

/** An engine in a pretend browser, and the files it asks for. */
function pretendBrowser(): { engine: AudioEngine; asked: () => string[] } {
  const fetched = vi.fn((url: string) => Promise.reject(new Error(`no network in tests: ${url}`)));
  class FakeContext {
    readonly currentTime = 0;
    readonly sampleRate = 8000;
    readonly state = 'running';
    readonly destination = node();
    createGain = node;
    createOscillator = node;
    createBiquadFilter = node;
    createBufferSource = node;
    createDynamicsCompressor = node;
    createConvolver = node;
    createBuffer = (_channels: number, length: number) => ({ getChannelData: () => new Float32Array(length) });
  }
  vi.stubGlobal('window', { AudioContext: FakeContext });
  vi.stubGlobal('document', { baseURI: 'https://example.test/' });
  vi.stubGlobal('fetch', fetched);
  return { engine: new AudioEngine(), asked: () => fetched.mock.calls.map(([url]) => url.replace('https://example.test/', '')) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('a voice that runs backward (Backward Day; owner, 2026-12-31)', () => {
  it('is the same recording from its end, without the quiet that it ended with', () => {
    const from = Float32Array.from([0, 0.5, -0.25, 0.75, 0.01, 0]);
    const to = new Float32Array(6);
    expect(turnRound(from, to)).toBe(2);
    expect([...to].map((one) => Number(one.toFixed(2)))).toEqual([0, 0.01, 0.75, -0.25, 0.5, 0]);
    expect(turnRound(new Float32Array(4), new Float32Array(4))).toBe(0);
  });
});

describe('a voice with several recordings', () => {
  it('plays each of them once before any comes again', () => {
    for (const [name, calls] of Object.entries(VOICE_TURNS)) {
      const { engine, asked } = pretendBrowser();
      for (let turn = 0; turn < calls.length; turn += 1) engine.playVoice(name as VoiceName);
      expect(asked().sort(), name).toEqual(calls.map((call) => VOICE_FILES[call]).sort());
      vi.unstubAllGlobals();
    }
  });

  it('keeps quiet with sound effects off, unless it is forced', () => {
    const { engine, asked } = pretendBrowser();
    engine.setSfxEnabled(false);
    engine.playVoice('meow', 1, 0.5);
    expect(asked()).toEqual([]);
    engine.playVoice('meow', 1, 0.5, true);
    expect(asked()).toHaveLength(1);
  });

  it('does nothing where there is no sound at all', () => {
    expect(() => new AudioEngine().playVoice('trill')).not.toThrow();
  });
});

describe('who says what', () => {
  const voicesOf = (plan: { voices?: readonly { voice: VoiceName; at: number }[]; duration: number }) => {
    for (const { at } of plan.voices ?? []) {
      expect(at).toBeGreaterThanOrEqual(0);
      expect(at).toBeLessThan(plan.duration);
    }
    return (plan.voices ?? []).map(({ voice }) => voice);
  };

  it('a cat at play never sounds frightened', () => {
    for (const stage of Object.values(STAGES)) {
      for (let seed = 1; seed < 6; seed += 1) {
        expect(voicesOf(planToysScene(stage, mulberry32(seed), 'mouse'))).toEqual(['chitter']);
        expect(voicesOf(planToysScene(stage, mulberry32(seed), 'laser'))).toEqual(['chitter']);
        expect(voicesOf(planToysScene(stage, mulberry32(seed), 'ball'))).toEqual(['trill', 'purr']);
        for (const variant of SHUFFLE_VARIANTS.hippos) expect(voicesOf(planHippoScene(stage, mulberry32(seed), variant))).toEqual(variant === 'kitties' ? ['trill'] : []);
        expect(new Set(voicesOf(planBoxes(stage, mulberry32(seed), 'boxes')))).toEqual(new Set(['trill']));
      }
    }
  });

  it('a knight sets out glad, and yowls only when it falls', () => {
    for (const variant of SHUFFLE_VARIANTS.joust) {
      const plan = planJoustScene(STAGES.phone, mulberry32(3), variant);
      const [first, ...others] = voicesOf(plan).filter((voice) => voice !== 'gallop' && !isTune(voice));
      expect(first).toBe('trill');
      // The crowd cheers with trills.
      expect(others.filter((voice) => voice !== 'trill')).toEqual(plan.rides.some(({ falls }) => falls) ? ['cat'] : []);
    }
  });

  it('kittens have a voice of their own', () => {
    expect(voicesOf(planDreidels(STAGES.phone, mulberry32(2), 'kittens'))).toEqual(['kitten', 'kitten']);
    expect(voicesOf(planDreidels(STAGES.phone, mulberry32(2), 'three-tops'))).toEqual([]);
    expect(new Set(voicesOf(planRockets(STAGES.phone, mulberry32(2), 'kitten-wagon')))).toEqual(new Set(['kitten']));
    for (const variant of SHUFFLE_VARIANTS.perch) {
      expect(voicesOf(planPerchScene(STAGES.phone, mulberry32(2), variant)).filter((voice) => voice === 'kitten')).toHaveLength(variant === 'kitten' ? 2 : 0);
    }
  });
});
