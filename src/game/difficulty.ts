import { UNKNOWN, buildNeighborhoods, findForcedStep } from './solver';
import type { Puzzle } from './types';

export interface PuzzleRating {
  /** 1 is light and 5 is tough. */
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  /** Steps that one clue proves on its own. */
  directSteps: number;
  /** Steps that need a short what-if check. */
  trialSteps: number;
  /** True when the board can be finished with these steps. */
  solved: boolean;
}

const LABELS = ['Light', 'Steady', 'Deep', 'Tricky', 'Tough'] as const;

/**
 * Solve the puzzle with the hint logic and rate the work it needs. A big board
 * with few clues and a step that needs a what-if check rates higher than a
 * small board with many clues and plain counting.
 */
export function ratePuzzle(puzzle: Puzzle): PuzzleRating {
  const { width, height, clues } = puzzle;
  const total = width * height;
  const domains = new Int8Array(total).fill(UNKNOWN);
  const neighborhoods = buildNeighborhoods(width, height);
  let directSteps = 0;
  let trialSteps = 0;
  let solved = false;

  for (let step = 0; step < total; step += 1) {
    const forced = findForcedStep(clues, width, height, domains, neighborhoods);
    if (!forced || domains[forced.cell] !== UNKNOWN) break;
    domains[forced.cell] = forced.value;
    if (forced.kind === 'trial') trialSteps += 1;
    else directSteps += 1;
    if (!domains.includes(UNKNOWN)) {
      solved = true;
      break;
    }
  }

  const clueCount = clues.filter((clue) => clue >= 0).length;
  const density = total > 0 ? clueCount / total : 1;
  let level = 1;
  if (total >= 300) level += 1;
  if (total >= 600) level += 1;
  if (density < 0.3) level += 1;
  if (trialSteps > 0) level += 1;
  if (!solved) level += 1;

  const safeLevel = Math.min(5, Math.max(1, level)) as 1 | 2 | 3 | 4 | 5;
  return {
    level: safeLevel,
    label: LABELS[safeLevel - 1] ?? 'Light',
    directSteps,
    trialSteps,
    solved,
  };
}
