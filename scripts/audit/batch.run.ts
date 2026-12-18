/**
 * Batch audit: 100 boards per level at 10x16, made the way the app makes them
 * (generatePremiumBoard, the call behind generateTafBoard), each audited with the
 * Human-Mimic method. One JSON line per board in scripts/audit/out/<level>.jsonl.
 * Env: AUDIT_COUNT (default 100), AUDIT_LEVELS (comma list), AUDIT_BASE (seed offset).
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { generatePremiumBoard, TAF_LEVELS, type TafLevel } from '../../src/game/premium';
import { auditBoard, boardFacts } from './mimic';

const COUNT = Number(process.env.AUDIT_COUNT ?? 100);
const BASE = Number(process.env.AUDIT_BASE ?? 1000);
const LEVELS = (process.env.AUDIT_LEVELS ?? TAF_LEVELS.join(',')).split(',') as TafLevel[];

it('audits batches', () => {
  mkdirSync('scripts/audit/out', { recursive: true });
  for (const level of LEVELS) {
    const file = `scripts/audit/out/${level}.jsonl`;
    writeFileSync(file, '');
    const levelIndex = TAF_LEVELS.indexOf(level);
    const started = performance.now();
    for (let i = 0; i < COUNT; i += 1) {
      // Distinct start seeds per level and per board, so no two boards share a search.
      const startSeed = BASE + levelIndex * 100_000 + i * 7;
      const t0 = performance.now();
      const board = generatePremiumBoard({ level, width: 10, height: 16, seed: startSeed });
      const genMs = Math.round(performance.now() - t0);
      const { clues, solution } = board.puzzle;
      const facts = boardFacts(clues, 10, 16);
      const audit = auditBoard(clues, solution, 10, 16);
      const line = {
        level,
        index: i,
        startSeed,
        seedText: board.seedText,
        fits: board.fits,
        measuredLevel: board.measuredLevel,
        attempts: board.attempts,
        genMs,
        oneShare: board.report.bandPercent[0],
        bandPercent: board.report.bandPercent,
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
        cycles: audit.cycles,
      };
      appendFileSync(file, `${JSON.stringify(line)}\n`);
    }
    appendFileSync(
      'scripts/audit/out/progress.log',
      `${level} done: ${COUNT} boards in ${Math.round((performance.now() - started) / 1000)} s\n`,
    );
  }
});
