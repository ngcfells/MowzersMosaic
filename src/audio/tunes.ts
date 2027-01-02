/**
 * The short pieces that the bands, players and dancers of the animations play (owner, 2026-12-30: "we want to have the sound match the
 * animations"). Made for the game with ACE Music V1 Flash, each cut to its scene: it begins on the first beat of a bar and ends as a piece does.
 *
 * What moves to the music takes its beat from here. The files are not part of the first download: like the music, each is saved when it is
 * first played (public/sw.js).
 */
import type { VoiceCue } from './engine';

/** `beat`: the time between two beats of the recording. `ms`: how long it is. */
export const TUNES = {
  'fife-and-drum': { beat: 464.2, ms: 7140 },
  'fife-and-drum-short': { beat: 461.5, ms: 3414 },
  'brass-band': { beat: 499.6, ms: 8545 },
  'brass-band-2': { beat: 429.7, ms: 6212 },
  'parade-march': { beat: 518.9, ms: 7270 },
  'street-band': { beat: 375.4, ms: 7071 },
  'street-band-2': { beat: 538.4, ms: 7988 },
  jig: { beat: 510.8, ms: 7059 },
  mariachi: { beat: 393, ms: 7190 },
  'mariachi-short': { beat: 406.3, ms: 4493 },
  'mariachi-long': { beat: 379.5, ms: 9033 },
  'space-port-band': { beat: 405.6, ms: 6978 },
  'lindy-hop': { beat: 314.2, ms: 9555 },
  carousel: { beat: 362, ms: 9822 },
  saxophone: { beat: 719.7, ms: 8151 },
  waltz: { beat: 416.5, ms: 9482 },
  'waltz-2': { beat: 427.7, ms: 7222 },
  ballet: { beat: 632.7, ms: 8441 },
  midsummer: { beat: 469.6, ms: 6293 },
  dandiya: { beat: 533.2, ms: 6862 },
  'lion-dance': { beat: 422.4, ms: 6572 },
  'lion-dance-2': { beat: 422.3, ms: 7804 },
  djembe: { beat: 571.9, ms: 4900 },
  'radio-band': { beat: 341.3, ms: 5175 },
  'vegetable-orchestra': { beat: 638.5, ms: 5167 },
  carolers: { beat: 791.1, ms: 10310 },
  lucia: { beat: 683.5, ms: 9706 },
  'chicken-polka': { beat: 519.8, ms: 5399 },
  bagpipes: { beat: 882.6, ms: 10217 },
  'race-drum': { beat: 468.1, ms: 6560 },
  'race-drum-2': { beat: 461.8, ms: 7370 },
  'race-drum-short': { beat: 478.5, ms: 4749 },
  'bon-drum': { beat: 612, ms: 8023 },
  'bon-drum-short': { beat: 611.6, ms: 5573 },
  'ogre-drum': { beat: 443.6, ms: 6815 },
  'ogre-drum-2': { beat: 451.1, ms: 7094 },
  'ogre-drum-3': { beat: 454.6, ms: 7408 },
  'ogre-drum-4': { beat: 449.6, ms: 7222 },
  'ogre-drum-run': { beat: 448.5, ms: 6595 },
  'ogre-drum-sea': { beat: 455.4, ms: 5376 },
  'show-band': { beat: 416.1, ms: 6320 },
  'mambo-band': { beat: 330.4, ms: 5480 },
  'mambo-band-2': { beat: 454.9, ms: 5202 },
  'mambo-band-long': { beat: 330.3, ms: 8116 },
  'mambo-band-2-long': { beat: 454.9, ms: 7013 },
  'salute-in': { beat: 476, ms: 4300 },
  'salute-out': { beat: 476, ms: 4680 },
} as const satisfies Record<string, { beat: number; ms: number }>;
export type TuneName = keyof typeof TUNES;

export const isTune = (name: string): name is TuneName => Object.hasOwn(TUNES, name);
export const tuneFile = (name: TuneName): string => `music/scenes/${name}.mp3`;
/** The time between two beats of a tune, in ms. */
export const beatOf = (name: TuneName): number => TUNES[name].beat;

/** Each recording has this much before its first beat, in ms. */
const LEAD_IN = 20;

/** A tune whose first beat falls at `beatAt`, in ms from the start of the scene. */
export const tune = (name: TuneName, beatAt: number, level = 0.8): VoiceCue => ({ at: Math.max(0, beatAt - LEAD_IN), voice: name, rate: 1, level });
