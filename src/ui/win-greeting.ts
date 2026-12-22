/**
 * The win sheet's greeting: a small happy cat's head beside the trophy, in a different coat each win, and a friendly
 * line after "You cleared the mosaic." that changes from win to win. Neither is a win effect: they are part of the
 * sheet, and show with the effects set to None and under reduced motion too.
 *
 * Pure (a random source and the greeting before in, a greeting out) so it can be tested.
 */
import { CAT_FACES } from './pets';

type Random = () => number;

/** What the sheet says after "You cleared the mosaic." The first is the line it always had. */
export const WIN_LINES = [
  'Take a quiet bow.',
  'The cats are impressed.',
  'That deserves a purr.',
  'Every square in its place.',
  'Tidy work, from the first clue to the last.',
  'Somewhere a cat is proud of you.',
] as const;

export interface WinGreeting {
  /** The cat's coat: a place in CAT_FACES. */
  coat: number;
  /** A place in WIN_LINES. */
  line: number;
}

/** One of `count` things, and never the one before: `last` is left out, when it is one of them. */
export function pickOther(count: number, last: number | null, roll: number): number {
  const before = last !== null && Number.isInteger(last) && last >= 0 && last < count ? last : null;
  const choices = before === null ? count : count - 1;
  if (choices < 1) return 0;
  const pick = Math.min(choices - 1, Math.max(0, Math.floor(roll * choices)));
  return before !== null && pick >= before ? pick + 1 : pick;
}

/** The greeting for a new win: another coat and another line than the win before had. */
export function pickWinGreeting(random: Random, last: WinGreeting | null): WinGreeting {
  return {
    coat: pickOther(CAT_FACES.length, last?.coat ?? null, random()),
    line: pickOther(WIN_LINES.length, last?.line ?? null, random()),
  };
}

/** The sheet's words under its title. */
export function winDescription(greeting: WinGreeting): string {
  return `You cleared the mosaic. ${WIN_LINES[greeting.line] ?? WIN_LINES[0]}`;
}
