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
  kind: 'met' | 'saturated' | 'trial' | 'none';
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
  options: { allowTrial?: boolean } = {},
): HintText | null {
  if (!game.cells.some((cell) => cell === CELL_UNKNOWN)) return null;

  const step = findForcedStep(
    game.puzzle.clues,
    game.puzzle.width,
    game.puzzle.height,
    domainsFromGame(game),
    game.neighborhoods,
    options.allowTrial !== false,
  );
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
