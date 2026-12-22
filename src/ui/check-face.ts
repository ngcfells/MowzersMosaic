/**
 * The tiny cat face beside the Check message: pleased when no mark is wrong, ears back when one is. It
 * is decoration (the page hides it from screen readers); the words beside it stay the message.
 */

import { catLookFace } from './cat-looks';
import { catCoat, catFace } from './pets';

export type CheckMood = 'happy' | 'calm' | 'worried';

/** What a check found: whether any square is marked, whether one of the marks is wrong, and the clues with a warning. */
export interface CheckResult {
  marked: boolean;
  wrong: boolean;
  warnings: number;
}

/**
 * The face for a check. A wrong mark: ears back. Marks, none wrong and no clue warning: pleased. Nothing
 * marked yet, or no wrong mark but a clue still warning: calm, since there is nothing to be pleased
 * about yet.
 */
export function checkMood(result: CheckResult): CheckMood {
  if (result.wrong) return 'worried';
  return result.marked && result.warnings === 0 ? 'happy' : 'calm';
}

/** The face: 34 x 26, wide enough for ears laid back. */
export function checkFaceSvg(mood: CheckMood, paint: number): string {
  const coat = catCoat(paint);
  const face = mood === 'calm' ? catFace(17, 15, 10, coat) : catLookFace(17, 15, 10, coat, mood);
  return `<svg viewBox="0 0 34 26" aria-hidden="true" focusable="false">${face}</svg>`;
}
