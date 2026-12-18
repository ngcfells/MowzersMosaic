/**
 * Audit boards from the OLD Extreme generator (src/game/extreme-generator.ts, not called by the app now).
 * Called the way the old routing did: 10x16, clueRatio 0.4, difficulty custom, 2.5 s budget.
 * Seeds are fixed so the run repeats. Env: AUDIT_COUNT (default 100), AUDIT_BASE.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { generateExtremePuzzle } from '../../src/game/extreme-generator';
import { measureDepth } from '../../src/game/depth';
import { auditBoard, boardFacts } from './mimic';

const COUNT = Number(process.env.AUDIT_COUNT ?? 100);
const BASE = Number(process.env.AUDIT_BASE ?? 5000);

(() => {
  mkdirSync('scripts/audit/out', { recursive: true });
  const file = 'scripts/audit/out/old-extreme.jsonl';
  writeFileSync(file, '');
  for (let i = 0; i < COUNT; i += 1) {
    const seed = BASE + i * 7919;
    const t0 = performance.now();
    const puzzle = generateExtremePuzzle({
      width: 10,
      height: 16,
      clueRatio: 0.4,
      difficulty: 'custom',
      seed,
      timeBudgetMs: 2500,
    });
    const genMs = Math.round(performance.now() - t0);
    const { clues, solution } = puzzle;
    const facts = boardFacts(clues, 10, 16);
    const depth = measureDepth(clues, 10, 16);
    const audit = auditBoard(clues, solution, 10, 16);
    const c = audit.cycles;
    appendFileSync(
      file,
      `${JSON.stringify({
        level: 'old-extreme',
        index: i,
        seed,
        genMs,
        oneShare: depth.bandPercent[0],
        bandPercent: depth.bandPercent,
        simpleSolvable: depth.solved,
        blacks: solution.filter((v) => v === 1).length,
        ...facts,
        simple: audit.sum.simple / 3,
        moves: (audit.sum.simple + audit.sum.t1 + audit.sum.t2) / 3,
        avgSimple: audit.avg.simple,
        avgT1: audit.avg.t1,
        avgT2: audit.avg.t2,
        sumT1: audit.sum.t1,
        sumT2: audit.sum.t2,
        rank: audit.rank,
        tableGap: audit.tableGap,
        anyStall: audit.anyStall,
        resolvedMin: Math.min(c.A.resolved, c.B.resolved, c.C.resolved),
        cycles: c,
      })}\n`,
    );
  }
})();
