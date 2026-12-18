/** Grade one transcribed board: solve it (own DFS, to get the solution), then run the Human-Mimic audit. */
import { readFileSync } from 'node:fs';
import { buildNeighborhoods } from '../../src/game/solver';
import { auditBoard, boardFacts } from './mimic';

const W = 10;
const H = 16;
const grid = readFileSync(process.argv[2] ?? 'board.txt', 'utf8')
  .trim()
  .split('\n')
  .map((r) => r.trim().split(/\s+/));
if (grid.length !== H || grid.some((r) => r.length !== W)) throw new Error('grid is not 10x16');
const clues = grid.flat().map((t) => (t === '.' ? -1 : Number(t)));
const nb = buildNeighborhoods(W, H);
const N = W * H;

// DFS with single-clue propagation; collects up to 2 solutions.
const solutions: number[][] = [];
function propagate(st: Int8Array): boolean {
  let changed = true;
  while (changed) {
    changed = false;
    for (let c = 0; c < N; c += 1) {
      const v = clues[c] ?? -1;
      if (v < 0) continue;
      let b = 0;
      const unk: number[] = [];
      for (const x of nb[c] ?? []) {
        if (st[x] === 1) b += 1;
        else if (st[x] === -1) unk.push(x);
      }
      const need = v - b;
      if (need < 0 || need > unk.length) return false;
      if (unk.length > 0 && (need === 0 || need === unk.length)) {
        for (const x of unk) st[x] = need === 0 ? 0 : 1;
        changed = true;
      }
    }
  }
  return true;
}
function dfs(st: Int8Array): void {
  if (solutions.length >= 2) return;
  if (!propagate(st)) return;
  const i = st.indexOf(-1);
  if (i < 0) {
    solutions.push(Array.from(st));
    return;
  }
  for (const v of [1, 0]) {
    const next = st.slice();
    next[i] = v;
    dfs(next);
  }
}
dfs(new Int8Array(N).fill(-1));
console.log('solutions found (capped at 2):', solutions.length);
if (solutions.length === 0) throw new Error('no solution: the transcription is wrong somewhere');
if (solutions.length > 1) console.log('WARNING: more than one solution, transcription or board not unique');
const solution = solutions[0] as number[];
console.log('SOLUTION');
for (let r = 0; r < H; r += 1) console.log(solution.slice(r * W, r * W + W).map((v) => (v ? '#' : '.')).join(' '));
console.log('FACTS', JSON.stringify(boardFacts(clues, W, H)));
const a = auditBoard(clues, solution, W, H);
console.log('AUDIT', JSON.stringify(a, null, 1));
