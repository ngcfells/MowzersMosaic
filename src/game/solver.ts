export const UNKNOWN = -1;
export const CLEAR = 0;
export const FILLED = 1;

export type Domain = typeof UNKNOWN | typeof CLEAR | typeof FILLED;
export type Domains = Int8Array;
export type Neighborhoods = number[][];

export interface SolveOptions {
  limit?: number;
  deadline?: number;
  neighborhoods?: Neighborhoods;
  /** Stop the search after this many branch nodes. Zero time checks in this case. */
  maxNodes?: number;
}

export interface CountResult {
  count: number;
  timedOut: boolean;
}

export interface TrialReason {
  /** The clue that fails under the what-if assumption. */
  clueIndex: number;
  clue: number;
  filled: number;
  unknown: number;
  assumed: typeof CLEAR | typeof FILLED;
}

export interface ForcedStep {
  /** The clue that proves the step, or -1 for a trial deduction. */
  clueIndex: number;
  cell: number;
  value: typeof CLEAR | typeof FILLED;
  kind: 'met' | 'saturated' | 'trial';
  /** The clue that fails when a trial assumption is tested. */
  reason?: TrialReason;
}

interface ContradictionDetail {
  clueIndex: number;
  clue: number;
  filled: number;
  unknown: number;
}

interface SolveContext {
  clues: number[];
  width: number;
  height: number;
  total: number;
  neighborhoods: Neighborhoods;
  cellClues: number[][];
  activeClues: number[];
}

const TIMEOUT_CHECK_MASK = 127;

export function buildNeighborhoods(width: number, height: number): Neighborhoods {
  const neighborhoods: Neighborhoods = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const list: number[] = [];
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            list.push(ny * width + nx);
          }
        }
      }
      neighborhoods.push(list);
    }
  }
  return neighborhoods;
}

/** Work out every clue from a finished board. */
export function clueValuesFromSolution(
  solution: number[],
  width: number,
  height: number,
  neighborhoods = buildNeighborhoods(width, height),
): number[] {
  return solution.map((_, index) => {
    let total = 0;
    for (const neighbor of neighborhoods[index] ?? []) {
      total += solution[neighbor] === 1 ? 1 : 0;
    }
    return total;
  });
}

export interface ClueLookup {
  /** For each square, the clues whose 3x3 area holds it. */
  cellClues: number[][];
  /** Every square that shows a clue, in board order. */
  activeClues: number[];
}

/** Which clues watch each square, and which squares show a clue. */
export function buildClueLookup(clues: readonly number[], neighborhoods: Neighborhoods): ClueLookup {
  const cellClues: number[][] = Array.from({ length: neighborhoods.length }, () => []);
  const activeClues: number[] = [];
  for (let clueIndex = 0; clueIndex < clues.length; clueIndex += 1) {
    const clue = clues[clueIndex];
    if (clue === undefined || clue < 0) continue;
    activeClues.push(clueIndex);
    for (const cell of neighborhoods[clueIndex] ?? []) {
      cellClues[cell]?.push(clueIndex);
    }
  }
  return { cellClues, activeClues };
}

function buildContext(
  clues: number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods,
): SolveContext {
  const total = width * height;
  const { cellClues, activeClues } = buildClueLookup(clues, neighborhoods);
  return { clues, width, height, total, neighborhoods, cellClues, activeClues };
}

/** Set one open square and update the counts of every clue that watches it. */
function setSquare(
  context: SolveContext,
  domains: Domains,
  filled: Int16Array,
  unknown: Int16Array,
  cell: number,
  value: typeof CLEAR | typeof FILLED,
  touched: number[],
  trail?: number[],
): void {
  domains[cell] = value;
  trail?.push(cell);
  for (const clueIndex of context.cellClues[cell] ?? []) {
    unknown[clueIndex] = (unknown[clueIndex] ?? 0) - 1;
    if (value === FILLED) filled[clueIndex] = (filled[clueIndex] ?? 0) + 1;
    touched.push(clueIndex);
  }
}

/** Set a square, or report a clash with its value. Returns the clues it touched. */
function assignCell(
  context: SolveContext,
  domains: Domains,
  filled: Int16Array,
  unknown: Int16Array,
  cell: number,
  value: typeof CLEAR | typeof FILLED,
): number[] | null {
  const current = domains[cell];
  if (current !== UNKNOWN) return current === value ? [] : null;
  const affected: number[] = [];
  setSquare(context, domains, filled, unknown, cell, value, affected);
  return affected;
}

function propagateFast(
  context: SolveContext,
  domains: Domains,
  filled: Int16Array,
  unknown: Int16Array,
  queue: number[],
  deadline: number,
  failure?: ContradictionDetail,
  trail?: number[],
): 'ok' | 'contradiction' | 'timeout' {
  let loops = 0;

  while (queue.length > 0) {
    loops += 1;
    if ((loops & TIMEOUT_CHECK_MASK) === 0 && performance.now() > deadline) {
      return 'timeout';
    }

    const clueIndex = queue.pop();
    if (clueIndex === undefined) break;
    const clue = context.clues[clueIndex];
    if (clue === undefined || clue < 0) continue;

    const filledCount = filled[clueIndex] ?? 0;
    const unknownCount = unknown[clueIndex] ?? 0;
    if (filledCount > clue || filledCount + unknownCount < clue) {
      if (failure) {
        failure.clueIndex = clueIndex;
        failure.clue = clue;
        failure.filled = filledCount;
        failure.unknown = unknownCount;
      }
      return 'contradiction';
    }
    if (unknownCount === 0) continue;

    const forced =
      filledCount === clue ? CLEAR : filledCount + unknownCount === clue ? FILLED : UNKNOWN;
    if (forced !== UNKNOWN) {
      for (const cell of context.neighborhoods[clueIndex] ?? []) {
        if (domains[cell] !== UNKNOWN) continue;
        setSquare(context, domains, filled, unknown, cell, forced, queue, trail);
      }
    }
  }

  return 'ok';
}

function allActiveCluesMet(context: SolveContext, filled: Int16Array): boolean {
  for (const clueIndex of context.activeClues) {
    if ((filled[clueIndex] ?? 0) !== (context.clues[clueIndex] ?? -1)) return false;
  }
  return true;
}

function chooseBranchCell(
  context: SolveContext,
  domains: Domains,
  unknown: Int16Array,
): number {
  let bestCell = -1;
  let bestUnknown = Number.POSITIVE_INFINITY;

  for (const clueIndex of context.activeClues) {
    const unknownCount = unknown[clueIndex] ?? 0;
    if (unknownCount <= 0 || unknownCount >= bestUnknown) continue;
    let firstUnknown = -1;
    for (const cell of context.neighborhoods[clueIndex] ?? []) {
      if (domains[cell] === UNKNOWN) {
        firstUnknown = cell;
        break;
      }
    }
    if (firstUnknown >= 0) {
      bestCell = firstUnknown;
      bestUnknown = unknownCount;
      if (unknownCount === 1) break;
    }
  }

  if (bestCell >= 0) return bestCell;
  for (let index = 0; index < domains.length; index += 1) {
    if (domains[index] === UNKNOWN) return index;
  }
  return -1;
}

function search(
  context: SolveContext,
  domains: Domains,
  filled: Int16Array,
  unknown: Int16Array,
  queue: number[],
  limit: number,
  deadline: number,
  maxNodes: number,
  nodes: { value: number },
): number {
  nodes.value += 1;
  if (nodes.value > maxNodes) return -1;
  if ((nodes.value & TIMEOUT_CHECK_MASK) === 0 && performance.now() > deadline) {
    return -1;
  }

  const status = propagateFast(context, domains, filled, unknown, queue, deadline);
  if (status === 'timeout') return -1;
  if (status === 'contradiction') return 0;

  let hasUnknown = false;
  for (let index = 0; index < domains.length; index += 1) {
    if (domains[index] === UNKNOWN) {
      hasUnknown = true;
      break;
    }
  }

  if (!hasUnknown) {
    return allActiveCluesMet(context, filled) ? 1 : 0;
  }

  const cell = chooseBranchCell(context, domains, unknown);
  if (cell < 0) return 0;

  let total = 0;
  for (const value of [FILLED, CLEAR] as const) {
    if (total >= limit) break;
    const branchDomains = domains.slice();
    const branchFilled = filled.slice();
    const branchUnknown = unknown.slice();
    const affected = assignCell(
      context,
      branchDomains,
      branchFilled,
      branchUnknown,
      cell,
      value,
    );
    if (!affected) continue;
    const found = search(
      context,
      branchDomains,
      branchFilled,
      branchUnknown,
      affected,
      limit,
      deadline,
      maxNodes,
      nodes,
    );
    if (found < 0) return -1;
    total += found;
  }
  return total;
}

/**
 * Count full-board solutions, stopping at `limit`.
 * A full-board solution must meet every clue and value every square.
 */
export function countSolutions(
  clues: number[],
  width: number,
  height: number,
  options: SolveOptions = {},
): CountResult {
  const limit = options.limit ?? 2;
  const deadline = options.deadline ?? Number.POSITIVE_INFINITY;
  const maxNodes = options.maxNodes ?? Number.POSITIVE_INFINITY;
  const neighborhoods = options.neighborhoods ?? buildNeighborhoods(width, height);
  const context = buildContext(clues, width, height, neighborhoods);
  const domains: Domains = new Int8Array(width * height).fill(UNKNOWN);
  const { filled, unknown } = countsFromDomains(context, domains);
  const queue = context.activeClues.slice();
  const found = search(
    context,
    domains,
    filled,
    unknown,
    queue,
    limit,
    deadline,
    maxNodes,
    { value: 0 },
  );
  if (found < 0) return { count: 0, timedOut: true };
  return { count: found, timedOut: false };
}

/**
 * True when the board can be finished with counting plus failed-literal logic.
 * A failed literal is a common human technique: assume one value, follow the
 * counting rules, and if that leads to a contradiction, the other value is forced.
 */
export function isLogicallySolvable(
  clues: number[],
  width: number,
  height: number,
  neighborhoods = buildNeighborhoods(width, height),
  deadline = Number.POSITIVE_INFINITY,
): boolean {
  const context = buildContext(clues, width, height, neighborhoods);
  const domains: Domains = new Int8Array(width * height).fill(UNKNOWN);
  const { filled, unknown } = countsFromDomains(context, domains);
  let queue = context.activeClues.slice();
  const maxSteps = domains.length * 3 + 10;

  for (let step = 0; step < maxSteps; step += 1) {
    if (performance.now() > deadline) return false;
    const status = propagateFast(context, domains, filled, unknown, queue, deadline);
    if (status !== 'ok') return false;
    if (allActiveCluesMet(context, filled)) return true;

    // Only the square in the tightest block is tried. This is stricter than
    // the hint, which tries every square, so every board accepted here is one
    // the hint can finish. Trying every square here was measured (2026-12-15)
    // to let the Extreme generator keep harder boards whose uniqueness checks
    // cost far more: 12x12 took 14 s instead of 2.4 s.
    const cell = chooseBranchCell(context, domains, unknown);
    if (cell < 0) return false;

    let deduced = false;
    for (const value of [FILLED, CLEAR] as const) {
      if (!assumingContradicts(context, domains, filled, unknown, cell, value, deadline)) {
        if (performance.now() > deadline) return false;
        continue;
      }
      const forced = assignCell(context, domains, filled, unknown, cell, value === FILLED ? CLEAR : FILLED);
      if (!forced) return false;
      queue = forced;
      deduced = true;
      break;
    }
    if (!deduced) return false;
  }

  return false;
}

function countsFromDomains(context: SolveContext, domains: Domains): {
  filled: Int16Array;
  unknown: Int16Array;
} {
  const filled = new Int16Array(context.clues.length);
  const unknown = new Int16Array(context.clues.length);
  for (const clueIndex of context.activeClues) {
    for (const cell of context.neighborhoods[clueIndex] ?? []) {
      if (domains[cell] === FILLED) filled[clueIndex] = (filled[clueIndex] ?? 0) + 1;
      else if (domains[cell] === UNKNOWN) unknown[clueIndex] = (unknown[clueIndex] ?? 0) + 1;
    }
  }
  return { filled, unknown };
}

function firstUnknownCell(
  context: SolveContext,
  domains: Domains,
  clueIndex: number,
): number {
  for (const cell of context.neighborhoods[clueIndex] ?? []) {
    if (domains[cell] === UNKNOWN) return cell;
  }
  return -1;
}

/** Put back every square in the trail, newest first, with its clue counts. */
function undoSquares(
  context: SolveContext,
  domains: Domains,
  filled: Int16Array,
  unknown: Int16Array,
  trail: number[],
): void {
  for (let index = trail.length - 1; index >= 0; index -= 1) {
    const cell = trail[index] ?? -1;
    const value = domains[cell];
    domains[cell] = UNKNOWN;
    for (const clueIndex of context.cellClues[cell] ?? []) {
      unknown[clueIndex] = (unknown[clueIndex] ?? 0) + 1;
      if (value === FILLED) filled[clueIndex] = (filled[clueIndex] ?? 0) - 1;
    }
  }
}

/**
 * Assume one value for an open square and follow the counting rules. Returns
 * the clue that breaks, or null when nothing breaks. The board and its counts
 * are changed in place while testing and put back before returning.
 */
function assumingContradicts(
  context: SolveContext,
  domains: Domains,
  filled: Int16Array,
  unknown: Int16Array,
  cell: number,
  value: typeof CLEAR | typeof FILLED,
  deadline: number,
): TrialReason | null {
  if (domains[cell] !== UNKNOWN) return null;
  const trail: number[] = [];
  const queue: number[] = [];
  setSquare(context, domains, filled, unknown, cell, value, queue, trail);
  const failure: ContradictionDetail = {
    clueIndex: -1,
    clue: -1,
    filled: 0,
    unknown: 0,
  };
  const status = propagateFast(context, domains, filled, unknown, queue, deadline, failure, trail);
  undoSquares(context, domains, filled, unknown, trail);
  if (status !== 'contradiction' || failure.clueIndex < 0) return null;
  return { ...failure, assumed: value };
}

/**
 * Find one square that the clues already prove, with a plain reason for the
 * proof. Direct counting comes first. If no clue is fully counted yet, a short
 * failed-literal check tries one value at a time: if an assumption breaks a
 * clue, the other value is forced. The search is bounded, so it stays fast.
 */
export function findForcedStep(
  clues: number[],
  width: number,
  height: number,
  domains: Int8Array,
  neighborhoods = buildNeighborhoods(width, height),
  allowTrial = true,
): ForcedStep | null {
  const context = buildContext(clues, width, height, neighborhoods);
  const baseCounts = countsFromDomains(context, domains);

  // Pick the shortest direct proof: the clue with the fewest unknown squares,
  // then the smaller clue number, then board order.
  let best: ForcedStep | null = null;
  let bestUnknown = Number.POSITIVE_INFINITY;
  let bestClue = Number.POSITIVE_INFINITY;
  for (const clueIndex of context.activeClues) {
    const clue = clues[clueIndex];
    if (clue === undefined || clue < 0) continue;
    const filled = baseCounts.filled[clueIndex] ?? 0;
    const unknown = baseCounts.unknown[clueIndex] ?? 0;
    if (unknown === 0 || filled > clue) continue;
    let candidate: ForcedStep | null = null;
    if (filled === clue) {
      const cell = firstUnknownCell(context, domains, clueIndex);
      if (cell >= 0) candidate = { clueIndex, cell, value: CLEAR, kind: 'met' };
    } else if (filled + unknown === clue) {
      const cell = firstUnknownCell(context, domains, clueIndex);
      if (cell >= 0) candidate = { clueIndex, cell, value: FILLED, kind: 'saturated' };
    }
    if (!candidate) continue;
    if (unknown < bestUnknown || (unknown === bestUnknown && clue < bestClue)) {
      best = candidate;
      bestUnknown = unknown;
      bestClue = clue;
    }
  }
  if (best) return best;
  if (!allowTrial) return null;

  const candidates: { cell: number; order: number; clue: number }[] = [];
  for (let cell = 0; cell < domains.length; cell += 1) {
    if (domains[cell] !== UNKNOWN) continue;
    let order = Number.POSITIVE_INFINITY;
    let clue = Number.POSITIVE_INFINITY;
    for (const clueIndex of context.cellClues[cell] ?? []) {
      const unknown = baseCounts.unknown[clueIndex] ?? 0;
      if (unknown <= 0) continue;
      const clueValue = clues[clueIndex] ?? 0;
      if (unknown < order || (unknown === order && clueValue < clue)) {
        order = unknown;
        clue = clueValue;
      }
    }
    if (order !== Number.POSITIVE_INFINITY) candidates.push({ cell, order, clue });
  }
  // A person looks first at the block with the fewest unknown squares, then
  // tries its smaller clue number and the first square in the block.
  candidates.sort(
    (left, right) =>
      left.order - right.order || left.clue - right.clue || left.cell - right.cell,
  );

  // Test every square that touches a clue. A short time limit or a small
  // candidate cap can run out on a phone or a busy board while the marks are
  // still good, and falsely tell the player there is no step.
  const deadline = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    const filledReason = assumingContradicts(
      context,
      domains,
      baseCounts.filled,
      baseCounts.unknown,
      candidate.cell,
      FILLED,
      deadline,
    );
    const clearReason = assumingContradicts(
      context,
      domains,
      baseCounts.filled,
      baseCounts.unknown,
      candidate.cell,
      CLEAR,
      deadline,
    );
    // If both values fail, the current marks cannot be completed at all.
    if (filledReason && clearReason) return null;
    if (filledReason) {
      return {
        clueIndex: -1,
        cell: candidate.cell,
        value: CLEAR,
        kind: 'trial',
        reason: filledReason,
      };
    }
    if (clearReason) {
      return {
        clueIndex: -1,
        cell: candidate.cell,
        value: FILLED,
        kind: 'trial',
        reason: clearReason,
      };
    }
  }

  return null;
}
