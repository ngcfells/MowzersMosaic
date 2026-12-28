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
import { compareClues, findOverlapStep, type OverlapStep } from './overlaps';
import type { ForcedStep } from './solver';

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
  kind: 'met' | 'saturated' | 'trial' | 'overlap' | 'correction' | 'none';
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
  return step ? explainOverlap(game, step) : null;
}

function explainOverlap(game: GameState, step: OverlapStep): HintText {
  const { width, clues } = game.puzzle;
  const first = place(step.clueA, width);
  const second = place(step.clueB, width);
  const clueFirst = clues[step.clueA] ?? 0;
  const clueSecond = clues[step.clueB] ?? 0;
  const own = step.filled.length;
  const theirs = step.clear.length;
  const gap =
    step.tier === 2
      ? 'The two clues have one square between them, but their blocks still overlap in a strip.'
      : 'The blocks of the two clues overlap.';
  const theirSquares = `the ${theirs === 1 ? 'unknown square' : `${theirs} unknown squares`} that only the second clue touches must be clear`;
  // When the first clue has no squares of its own, both need the same count from the squares they share.
  const reason =
    own === 0
      ? 'After the squares you have marked, both clues need the same number of filled squares, ' +
        `and the second clue touches every unknown square around the first clue. So ${theirSquares}.`
      : `After the squares you have marked, the first clue needs ${own} more filled ${squareWord(own)} than the second clue, ` +
        `and there ${own === 1 ? 'is' : 'are'} exactly ${own} unknown ${squareWord(own)} around the first clue that the second clue does not touch. ` +
        `So ${own === 1 ? 'that unknown square' : `those ${own} unknown squares`} must be filled${theirs > 0 ? `, and ${theirSquares}` : ''}.`;
  const text =
    `Compare row ${first.row}, column ${first.column} (${article(clueFirst)} ${clueFirst}) with ` +
    `row ${second.row}, column ${second.column} (${article(clueSecond)} ${clueSecond}). ${gap} ` +
    `${step.shared.length} unknown ${squareWord(step.shared.length)} ${step.shared.length === 1 ? 'is' : 'are'} in both blocks. ` +
    reason;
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
  return explainForced(game, step);
}

/**
 * A wrong mark put right, as a step that Show me can play like any hint (owner, 2026-12-24). When a clue beside it is broken
 * now and no longer once this one square is right, that clue shows why; otherwise `clueIndex` is -1.
 */
export function correctionStep(game: GameState, cell: number): HintText {
  const { width, solution } = game.puzzle;
  const value: 0 | 1 = solution[cell] === 1 ? 1 : 0;
  const now = game.cellAt(cell) === CELL_FILLED ? 'filled' : 'clear';
  const clueIndex =
    (game.neighborhoods[cell] ?? []).find((index) => {
      const { clue, filled, unknown } = game.clueInfo(index);
      if (clue < 0) return false;
      const fits = (count: number) => count <= clue && count + unknown >= clue;
      return !fits(filled) && fits(filled + (value === 1 ? 1 : -1));
    }) ?? -1;
  const target = place(cell, width);
  const proof = place(clueIndex, width);
  const number = game.puzzle.clues[clueIndex];
  let why = '';
  if (clueIndex === cell) why = ` The ${number} in that square shows why.`;
  else if (clueIndex >= 0) why = ` The ${number} in row ${proof.row}, column ${proof.column} shows why.`;
  return {
    title: `Row ${target.row}, column ${target.column} is wrong`,
    text: `Row ${target.row}, column ${target.column} is wrong. That square is ${now}, but that square should be ${value === 1 ? 'filled' : 'clear'}.${why}`,
    clueIndex,
    cell,
    cells: [cell],
    value,
    proved: 1,
    kind: 'correction',
  };
}

/**
 * Names a hint, so the game can tell a new hint from one it showed before. A counted clue stays the same hint after
 * some of its squares are marked by hand.
 */
export function hintKey(hint: HintText): string {
  if (hint.kind === 'correction') return `wrong:${hint.cell}:${hint.value}`;
  const part = hint.kind === 'trial' ? hint.cell : hint.kind === 'overlap' ? `with${hint.partnerIndex}` : 'all';
  return `${hint.clueIndex}:${part}:${hint.value}`;
}

/**
 * Every hint of the simplest kind there is now (owner, 2026-12-21: hints are picked at random, as ordinary players
 * pick, docs/superpowers/specs/2026-12-21-random-hints-design.md). One-clue steps if any; else comparisons of touching
 * clues; else of clues one square apart; else one what-if. A hint never gets harder by being picked at random.
 */
export function findHintChoices(game: GameState): HintText[] {
  if (!game.cells.some((cell) => cell === CELL_UNKNOWN)) return [];
  const { clues, width } = game.puzzle;
  const domains = domainsFromGame(game);
  const direct: HintText[] = [];
  for (let clueIndex = 0; clueIndex < clues.length; clueIndex += 1) {
    const clue = clues[clueIndex] ?? -1;
    if (clue < 0) continue;
    const area = game.neighborhoods[clueIndex] ?? [];
    let filled = 0;
    let first = -1;
    let unknown = 0;
    for (const x of area) {
      if (domains[x] === FILLED) filled += 1;
      else if (domains[x] === UNKNOWN) {
        unknown += 1;
        if (first < 0) first = x;
      }
    }
    if (unknown === 0 || filled > clue) continue;
    if (filled === clue) direct.push(explainForced(game, { clueIndex, cell: first, value: CLEAR, kind: 'met' }));
    else if (filled + unknown === clue)
      direct.push(explainForced(game, { clueIndex, cell: first, value: FILLED, kind: 'saturated' }));
  }
  if (direct.length > 0) return direct;

  const active: number[] = [];
  for (let index = 0; index < clues.length; index += 1) {
    if ((clues[index] ?? -1) < 0) continue;
    if ((game.neighborhoods[index] ?? []).some((x) => domains[x] === UNKNOWN)) active.push(index);
  }
  for (const tier of [1, 2] as const) {
    const found: HintText[] = [];
    for (let i = 0; i < active.length; i += 1) {
      for (let j = i + 1; j < active.length; j += 1) {
        const a = active[i] as number;
        const b = active[j] as number;
        const apart = Math.max(Math.abs(Math.floor(a / width) - Math.floor(b / width)), Math.abs((a % width) - (b % width)));
        if (apart !== tier) continue;
        const step = compareClues(clues, game.neighborhoods, domains, a, b, tier);
        if (step) found.push(explainOverlap(game, step));
      }
    }
    if (found.length > 0) return found;
  }

  const trial = findNextHint(game, { allowOverlap: false });
  return trial ? [trial] : [];
}

/**
 * Pick a hint at random among `choices`, skipping the ones in `shown` (the hints shown since the board last changed).
 * When every choice has been shown, a new round starts: `restart` is true and the caller clears `shown`. The hint shown
 * last is then avoided too, so a second press differs whenever there is another hint.
 */
export function pickHint(
  choices: readonly HintText[],
  shown: ReadonlySet<string>,
  last: string,
  random: () => number = Math.random,
): { hint: HintText; restart: boolean } | null {
  if (choices.length === 0) return null;
  const fresh = choices.filter((hint) => !shown.has(hintKey(hint)));
  const restart = fresh.length === 0;
  let pool = restart ? choices.filter((hint) => hintKey(hint) !== last) : fresh;
  if (pool.length === 0) pool = choices.slice();
  return { hint: pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))] as HintText, restart };
}

/** A one-clue step or a what-if, explained in plain words. */
function explainForced(game: GameState, step: ForcedStep): HintText {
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
        text: `What if row ${target.row}, column ${target.column} were ${opposite}? ${why} So row ${target.row}, column ${target.column} must be ${forced}.`,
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
      text: `What if row ${target.row}, column ${target.column} were ${opposite}? A nearby clue can no longer be met. So row ${target.row}, column ${target.column} must be ${forced}.`,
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
        ? 'None of the squares are filled yet'
        : `${info.filled} ${info.filled === 1 ? 'square is filled' : 'squares are filled'}`;
    return {
      title,
      text: `Row ${here.row}, column ${here.column} has ${article(clue)} ${clue}. That block can hold only ${clue} filled squares. ${filledText} and ${info.unknown} ${info.unknown === 1 ? 'square is unknown, so the unknown square' : `squares are unknown, so the ${info.unknown} unknown squares`} in the block must be filled.`,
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
      text: `A 0 means that no square around the 0 is filled. So the ${count === 1 ? 'unknown square' : `${count} unknown squares`} around row ${here.row}, column ${here.column} must be clear.`,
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
    text: `Row ${here.row}, column ${here.column} has ${article(clue)} ${clue}. That clue already has ${clue} filled ${clue === 1 ? 'square' : 'squares'} in its block, so the ${count === 1 ? 'unknown square' : `${count} unknown squares`} in that block must be clear.`,
    clueIndex: step.clueIndex,
    cell: step.cell,
    cells,
    value,
    proved: count,
    kind: 'met',
  };
}
