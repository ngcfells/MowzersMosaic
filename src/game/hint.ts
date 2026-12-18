import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  type GameState,
} from './state';
import {
  CLEAR,
  FILLED,
  UNKNOWN,
  findForcedStep,
} from './solver';
import { findOverlapStep } from './overlaps';

export interface HintText {
  /** Short heading that names the clue or the forced square. */
  title: string;
  /** One or two plain sentences that explain the step. */
  text: string;
  /** Clue that proves the step, or the clue that fails in a trial. */
  clueIndex: number;
  /** First square the step proves. */
  cell: number;
  /** Every square the step proves, in board order: what Show me marks. */
  cells: number[];
  /** Proved value: 0 clear, 1 filled. */
  value: 0 | 1;
  /** Number of squares this step fixes. */
  proved: number;
  kind: 'met' | 'saturated' | 'trial' | 'overlap' | 'none';
  /**
   * Only for an overlap step, which settles some squares filled and others clear: the filled ones. Every other
   * square in `cells` is clear. A step of any other kind settles all its squares to `value`.
   */
  filledCells?: number[];
  /** Only for an overlap step: the second clue that is compared, which the board marks beside the first. */
  partnerIndex?: number;
}

function article(value: number): string {
  return value === 8 ? 'an' : 'a';
}

function place(index: number, width: number): { row: number; column: number } {
  return {
    row: Math.floor(index / width) + 1,
    column: (index % width) + 1,
  };
}

function squareWord(count: number): string {
  return count === 1 ? 'square' : 'squares';
}

/** A step that compares two clues (see overlaps.ts), explained in plain words. */
function overlapHint(game: GameState, domains: Int8Array): HintText | null {
  const { width, height, clues } = game.puzzle;
  const step = findOverlapStep(clues, width, height, domains, game.neighborhoods);
  if (!step) return null;
  const first = place(step.clueA, width);
  const second = place(step.clueB, width);
  const clueFirst = clues[step.clueA] ?? 0;
  const clueSecond = clues[step.clueB] ?? 0;
  const own = step.filled.length;
  const theirs = step.clear.length;
  const gap =
    step.tier === 2
      ? 'They have one square between them, but their blocks still overlap in a strip.'
      : 'Their blocks overlap.';
  const clearText =
    theirs > 0
      ? `, and the ${theirs === 1 ? 'square' : `${theirs} squares`} only the second clue touches must be clear`
      : '';
  const text =
    `Compare row ${first.row}, column ${first.column} (${article(clueFirst)} ${clueFirst}) with ` +
    `row ${second.row}, column ${second.column} (${article(clueSecond)} ${clueSecond}). ${gap} ` +
    `${step.shared.length} unknown ${squareWord(step.shared.length)} ${step.shared.length === 1 ? 'is' : 'are'} in both. ` +
    `After the squares you have marked, the first clue needs ${own} more filled ${squareWord(own)} than the second, ` +
    `and it has exactly ${own} unknown ${squareWord(own)} that the second does not touch. ` +
    `So ${own === 1 ? 'that square' : `those ${own} squares`} must be filled${clearText}.`;
  const cells = [...step.filled, ...step.clear].sort((x, y) => x - y);
  return {
    title: `Row ${first.row}, column ${first.column} and row ${second.row}, column ${second.column} together`,
    text,
    clueIndex: step.clueA,
    partnerIndex: step.clueB,
    cell: cells[0] ?? 0,
    cells,
    filledCells: step.filled,
    value: 1,
    proved: cells.length,
    kind: 'overlap',
  };
}

function domainsFromGame(game: GameState): Int8Array {
  const domains = new Int8Array(game.size).fill(UNKNOWN);
  for (let index = 0; index < game.size; index += 1) {
    const cell = game.cellAt(index);
    if (cell === CELL_FILLED) domains[index] = FILLED;
    else if (cell === CELL_CLEAR) domains[index] = CLEAR;
  }
  return domains;
}

/**
 * Find the next step a player can take. A direct count is preferred, and the
 * shortest one wins. When no clue proves a square on its own, the solver can
 * try one short assumption unless the caller asks for direct steps only.
 */
export function findNextHint(
  game: GameState,
  options: { allowTrial?: boolean; allowOverlap?: boolean } = {},
): HintText | null {
  if (!game.cells.some((cell) => cell === CELL_UNKNOWN)) return null;

  const domains = domainsFromGame(game);
  let step = findForcedStep(
    game.puzzle.clues,
    game.puzzle.width,
    game.puzzle.height,
    domains,
    game.neighborhoods,
    false,
  );
  if (!step) {
    // No single clue settles a square: compare two clues before falling back to a what-if.
    const overlap = options.allowOverlap === false ? null : overlapHint(game, domains);
    if (overlap) return overlap;
    if (options.allowTrial !== false) {
      step = findForcedStep(
        game.puzzle.clues,
        game.puzzle.width,
        game.puzzle.height,
        domains,
        game.neighborhoods,
        true,
      );
    }
  }
  if (!step) return null;

  const width = game.puzzle.width;
  const value: 0 | 1 = step.value === FILLED ? 1 : 0;
  const proved = step.clueIndex >= 0 ? game.clueInfo(step.clueIndex).unknown : 1;
  // A counted clue settles all its unknown squares; a what-if settles one.
  const cells =
    step.kind === 'trial' || step.clueIndex < 0
      ? [step.cell]
      : (game.neighborhoods[step.clueIndex] ?? []).filter(
          (index) => game.cellAt(index) === CELL_UNKNOWN,
        );

  if (step.kind === 'trial' || step.clueIndex < 0) {
    const target = place(step.cell, width);
    const opposite = value === 1 ? 'clear' : 'filled';
    const forced = value === 1 ? 'filled' : 'clear';
    const title = `Row ${target.row}, column ${target.column} must be ${forced}`;
    const proof = step.reason;
    if (proof && proof.clueIndex >= 0) {
      const proofPlace = place(proof.clueIndex, width);
      const remaining = proof.filled + proof.unknown;
      const why =
        proof.filled > proof.clue
          ? `Row ${proofPlace.row}, column ${proofPlace.column} would then have ${proof.filled} filled squares around it, but its clue is ${proof.clue}.`
          : `Row ${proofPlace.row}, column ${proofPlace.column} would then have at most ${remaining} filled ${remaining === 1 ? 'square' : 'squares'} around it, but its clue needs ${proof.clue}.`;
      return {
        title,
        text: `What if it were ${opposite}? ${why} So row ${target.row}, column ${target.column} must be ${forced}.`,
        clueIndex: proof.clueIndex,
        cell: step.cell,
        cells,
        value,
        proved: 1,
        kind: 'trial',
      };
    }
    return {
      title,
      text: `What if it were ${opposite}? A nearby clue can no longer be met. So row ${target.row}, column ${target.column} must be ${forced}.`,
      clueIndex: -1,
      cell: step.cell,
      cells,
      value,
      proved: 1,
      kind: 'trial',
    };
  }

  const clue = game.puzzle.clues[step.clueIndex] ?? 0;
  const here = place(step.clueIndex, width);
  const title = `Row ${here.row}, column ${here.column} has ${article(clue)} ${clue}`;

  if (step.kind === 'saturated') {
    const info = game.clueInfo(step.clueIndex);
    const filledText =
      info.filled === 0
        ? 'None are filled yet'
        : `${info.filled} ${info.filled === 1 ? 'is filled' : 'are filled'}`;
    return {
      title,
      text: `Row ${here.row}, column ${here.column} has ${article(clue)} ${clue}. That block can hold only ${clue} filled squares. ${filledText} and ${info.unknown} ${info.unknown === 1 ? 'is' : 'are'} unknown, so every unknown square in the block must be filled.`,
      clueIndex: step.clueIndex,
      cell: step.cell,
      cells,
      value,
      proved: Math.max(1, proved),
      kind: 'saturated',
    };
  }

  if (clue === 0) {
    const count = Math.max(1, proved);
    return {
      title,
      text: `A 0 means no square around it is filled. So the ${count === 1 ? 'square' : `${count} squares`} still unknown around row ${here.row}, column ${here.column} must be clear.`,
      clueIndex: step.clueIndex,
      cell: step.cell,
      cells,
      value,
      proved: count,
      kind: 'met',
    };
  }

  const count = Math.max(1, proved);
  return {
    title,
    text: `Row ${here.row}, column ${here.column} has ${article(clue)} ${clue}. It already has ${clue} filled ${clue === 1 ? 'square' : 'squares'} around it, so the other unknown squares must be clear.`,
    clueIndex: step.clueIndex,
    cell: step.cell,
    cells,
    value,
    proved: count,
    kind: 'met',
  };
}
