import type { Settings } from '../ui/settings';

type Sound = Pick<Settings, 'music' | 'musicTried' | 'sound' | 'soundMuted'>;

/**
 * What a press of the music button brings (owner, 2027-01-02): all on, then the music off, then all sound off, and all on again. Sound
 * effects that the player turned off with their own switch stay off. Who never heard the music yet gets it with the first press, in
 * place of silence.
 */
export function soundAfterPress({ music, musicTried, sound, soundMuted }: Sound): Sound {
  if (music) return { music: false, musicTried: true, sound, soundMuted };
  if (sound && musicTried) return { music: false, musicTried, sound: false, soundMuted: true };
  return { music: true, musicTried: true, sound: sound || soundMuted, soundMuted: false };
}

/** The same in a few words, for under the button. */
export function soundWords({ music, sound }: Pick<Sound, 'music' | 'sound'>): string {
  if (music) return sound ? 'Music and sound on' : 'Music on';
  return sound ? 'Music off' : 'All sound off';
}
