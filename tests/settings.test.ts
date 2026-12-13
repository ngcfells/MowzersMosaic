import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
} from '../src/audio/music';
import { difficultyLabel, generationParams, sanitizeSettings } from '../src/ui/settings';

describe('custom board settings', () => {
  it('keeps width and height separate', () => {
    const settings = sanitizeSettings({
      difficulty: 'custom',
      customWidth: 12,
      customHeight: 8,
      customCluePercent: 36,
    });
    expect(settings.customWidth).toBe(12);
    expect(settings.customHeight).toBe(8);
    expect(generationParams(settings)).toMatchObject({
      width: 12,
      height: 8,
      difficulty: 'custom',
    });
    expect(difficultyLabel(settings)).toBe('Custom · 12×8');
  });

  it('migrates an old square custom size', () => {
    const settings = sanitizeSettings({ customSize: 9 });
    expect(settings.customWidth).toBe(9);
    expect(settings.customHeight).toBe(9);
  });

  it('clamps each custom dimension', () => {
    const settings = sanitizeSettings({ customWidth: 1, customHeight: 99 });
    expect(settings.customWidth).toBe(5);
    expect(settings.customHeight).toBe(30);
  });
});

describe('music settings', () => {
  it('defaults to all tracks checked, chill and no autoplay', () => {
    const settings = sanitizeSettings({});
    expect(settings.music).toBe(false);
    expect(settings.musicTrack).toBe('moonlight-drive');
    expect(settings.musicTracks).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(settings.musicMode).toBe('shuffle');
    expect(settings.musicVolume).toBeCloseTo(0.26);
  });

  it('keeps a checked current track and clamps the volume', () => {
    const settings = sanitizeSettings({
      musicTrack: 'cute',
      musicTracks: ['cute', 'new-frontier'],
      musicMode: 'loop',
      musicVolume: 4,
    });
    expect(settings.musicTrack).toBe('cute');
    expect(settings.musicTracks).toEqual(['cute', 'new-frontier']);
    expect(settings.musicMode).toBe('loop');
    expect(settings.musicVolume).toBe(1);
  });

  it('moves an unchecked current track to a checked one', () => {
    const settings = sanitizeSettings({
      musicTrack: 'moonlight-drive',
      musicTracks: ['cute', 'new-frontier'],
      musicMode: 'unknown',
    });
    expect(settings.musicTrack).toBe('cute');
    expect(settings.musicTracks).toEqual(['cute', 'new-frontier']);
    expect(settings.musicMode).toBe('shuffle');
  });

  it('repairs empty or unknown track lists from older saves', () => {
    const settings = sanitizeSettings({ musicTracks: ['gone', 3] });
    expect(settings.musicTracks).toEqual(MUSIC_TRACKS.map((track) => track.id));
  });
});

describe('feedback settings', () => {
  it('defaults to marks and confetti', () => {
    const settings = sanitizeSettings({});
    expect(settings.clueFeedback).toBe('marks');
    expect(settings.winEffect).toBe('confetti');
  });

  it('keeps valid feedback choices', () => {
    const settings = sanitizeSettings({ clueFeedback: 'fade', winEffect: 'fireworks' });
    expect(settings.clueFeedback).toBe('fade');
    expect(settings.winEffect).toBe('fireworks');
  });

  it('repairs unknown feedback choices', () => {
    const settings = sanitizeSettings({ clueFeedback: 'sparkle', winEffect: 'loud' });
    expect(settings.clueFeedback).toBe('marks');
    expect(settings.winEffect).toBe('confetti');
  });
});
