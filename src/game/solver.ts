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
}

export interface CountResult {
  count: number;
  timedOut: boolean;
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

function buildContext(
  clues: number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods,
): SolveContext {
  const total = width * height;
  const cellClues: number[][] = Array.from({ length: total }, () => []);
  const activeClues: number[] = [];

  for (let clueIndex = 0; clueIndex < clues.length; clueIndex += 1) {
    const clue = clues[clueIndex];
    if (clue === undefined || clue < 0) continue;
    activeClues.push(clueIndex);
    for (const cell of neighborhoods[clueIndex] ?? []) {
      cellClues[cell]?.push(clueIndex);
    }
  }

  return { clues, width, height, total, neighborhoods, cellClues, activeClues };
}

function initialCounts(context: SolveContext): {
  filled: Int16Array;
  unknown: Int16Array;
} {
  const filled = new Int16Array(context.clues.length);
  const unknown = new Int16Array(context.clues.length);
  for (const clueIndex of context.activeClues) {
    unknown[clueIndex] = context.neighborhoods[clueIndex]?.length ?? 0;
  }
  return { filled, unknown };
}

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

  domains[cell] = value;
  const affected: number[] = [];
  for (const clueIndex of context.cellClues[cell] ?? []) {
    unknown[clueIndex] = (unknown[clueIndex] ?? 0) - 1;
    if (value === FILLED) {
      filled[clueIndex] = (filled[clueIndex] ?? 0) + 1;
    }
    affected.push(clueIndex);
  }
  return affected;
}

function propagateFast(
  context: SolveContext,
  domains: Domains,
  filled: Int16Array,
  unknown: Int16Array,
  queue: number[],
  deadline: number,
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
      return 'contradiction';
    }
    if (unknownCount === 0) continue;

    if (filledCount === clue) {
      for (const cell of context.neighborhoods[clueIndex] ?? []) {
        if (domains[cell] !== UNKNOWN) continue;
        domains[cell] = CLEAR;
        for (const affectedClue of context.cellClues[cell] ?? []) {
          unknown[affectedClue] = (unknown[affectedClue] ?? 0) - 1;
          queue.push(affectedClue);
        }
      }
    } else if (filledCount + unknownCount === clue) {
      for (const cell of context.neighborhoods[clueIndex] ?? []) {
        if (domains[cell] !== UNKNOWN) continue;
        domains[cell] = FILLED;
        for (const affectedClue of context.cellClues[cell] ?? []) {
          unknown[affectedClue] = (unknown[affectedClue] ?? 0) - 1;
          filled[affectedClue] = (filled[affectedClue] ?? 0) + 1;
          queue.push(affectedClue);
        }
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
  nodes: { value: number },
): number {
  nodes.value += 1;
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
  const neighborhoods = options.neighborhoods ?? buildNeighborhoods(width, height);
  const context = buildContext(clues, width, height, neighborhoods);
  const { filled, unknown } = initialCounts(context);
  const domains: Domains = new Int8Array(width * height).fill(UNKNOWN);
  const queue = context.activeClues.slice();
  const found = search(
    context,
    domains,
    filled,
    unknown,
    queue,
    limit,
    deadline,
    { value: 0 },
  );
  if (found < 0) return { count: 0, timedOut: true };
  return { count: found, timedOut: false };
}

export function allCluesSatisfied(
  clues: number[],
  domains: Domains,
  neighborhoods: Neighborhoods,
): boolean {
  for (let index = 0; index < clues.length; index += 1) {
    const clue = clues[index];
    if (clue === undefined || clue < 0) continue;
    let filled = 0;
    for (const neighbor of neighborhoods[index] ?? []) {
      if (domains[neighbor] === FILLED) filled += 1;
    }
    if (filled !== clue) return false;
  }
  return true;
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
  const { filled, unknown } = initialCounts(context);
  let queue = context.activeClues.slice();
  const maxSteps = domains.length * 3 + 10;

  for (let step = 0; step < maxSteps; step += 1) {
    if (performance.now() > deadline) return false;
    const status = propagateFast(context, domains, filled, unknown, queue, deadline);
    if (status !== 'ok') return false;
    if (allActiveCluesMet(context, filled)) return true;

    const cell = chooseBranchCell(context, domains, unknown);
    if (cell < 0) return false;

    let deduced = false;
    for (const value of [FILLED, CLEAR] as const) {
      const testDomains = domains.slice();
      const testFilled = filled.slice();
      const testUnknown = unknown.slice();
      const affected = assignCell(
        context,
        testDomains,
        testFilled,
        testUnknown,
        cell,
        value,
      );
      if (!affected) continue;
      const testStatus = propagateFast(
        context,
        testDomains,
        testFilled,
        testUnknown,
        affected,
        deadline,
      );
      if (testStatus === 'timeout') return false;
      if (testStatus === 'contradiction') {
        const forced = assignCell(
          context,
          domains,
          filled,
          unknown,
          cell,
          value === FILLED ? CLEAR : FILLED,
        );
        if (!forced) return false;
        queue = forced;
        deduced = true;
        break;
      }
    }

    if (!deduced) return false;
  }

  return false;
}

/** A readable text form used by tests and debugging. */
export function domainsToText(domains: Domains, width: number): string {
  let output = '';
  for (let index = 0; index < domains.length; index += 1) {
    const value = domains[index];
    output += value === FILLED ? '#' : value === CLEAR ? '.' : '?';
    if ((index + 1) % width === 0) output += '\n';
  }
  return output;
}
