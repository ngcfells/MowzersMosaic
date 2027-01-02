import { describe, expect, it } from 'vitest';
import { soundAfterPress, soundWords } from '../src/audio/sound-steps';
import { sanitizeSettings } from '../src/ui/settings';

const words = (start: Parameters<typeof soundAfterPress>[0], presses: number): string[] => {
  let now = start;
  return Array.from({ length: presses }, () => soundWords((now = soundAfterPress(now))));
};

describe('the three steps of the music button (owner, 2027-01-02)', () => {
  it('are music off, all sound off, and all on again', () => {
    expect(words({ music: true, musicTried: true, sound: true, soundMuted: false }, 6)).toEqual(['Music off', 'All sound off', 'Music and sound on', 'Music off', 'All sound off', 'Music and sound on']);
  });

  it('begin with the music for a player who has not heard it yet', () => {
    const fresh = sanitizeSettings({});
    expect(fresh).toMatchObject({ music: false, musicTried: false, sound: true, soundMuted: false });
    expect(words(fresh, 4)).toEqual(['Music and sound on', 'Music off', 'All sound off', 'Music and sound on']);
  });

  it('leave sound effects off that the player turned off', () => {
    const own = { music: true, musicTried: true, sound: false, soundMuted: false };
    expect(words(own, 4)).toEqual(['All sound off', 'Music on', 'All sound off', 'Music on']);
  });

  it('are remembered', () => {
    const quiet = soundAfterPress({ music: false, musicTried: true, sound: true, soundMuted: false });
    expect(sanitizeSettings({ ...quiet })).toMatchObject(quiet);
    expect(sanitizeSettings({ music: true })).toMatchObject({ musicTried: true });
    expect(sanitizeSettings({ sound: true, soundMuted: true })).toMatchObject({ soundMuted: false });
  });
});
