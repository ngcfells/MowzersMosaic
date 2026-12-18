/**
 * Check the REAL src generator: every level at every size. For each board: it fits (not a fallback), its seed text replays
 * the identical board, the audit still accepts it for its level, and (overlap levels) plain counting cannot finish it.
 * Env: SIZES (default the four presets), LEVELS, COUNT (default 10).
 */
import { generatePremiumBoard, replayPremiumBoard, TAF_LEVELS, type TafLevel } from '../../src/game/premium';
import { auditBoard, auditMisses, type OverlapLevel } from '../../src/game/overlaps';
import { measureDepth } from '../../src/game/depth';

const SIZES = (process.env.SIZES ?? '6x10,8x13,10x16,12x19')
  .split(',')
  .map((s) => s.split('x').map(Number) as [number, number]);
const LEVELS = (process.env.LEVELS ?? TAF_LEVELS.join(',')).split(',') as TafLevel[];
const COUNT = Number(process.env.COUNT ?? 10);

for (const [width, height] of SIZES) {
  for (const level of LEVELS) {
    let fits = 0;
    let replayOk = 0;
    let auditOk = 0;
    let simpleSolvable = 0;
    let attempts = 0;
    let maxMs = 0;
    let totalMs = 0;
    const problems: string[] = [];
    for (let i = 0; i < COUNT; i += 1) {
      const t0 = performance.now();
      const board = generatePremiumBoard({ level, width, height, seed: 7000 + i * 31 + width * 3 + height });
      const ms = performance.now() - t0;
      totalMs += ms;
      maxMs = Math.max(maxMs, ms);
      attempts += board.attempts;
      if (board.fits) fits += 1;
      else problems.push(`#${i} fell back`);
      const replay = replayPremiumBoard(board.seedText);
      if (JSON.stringify(replay.puzzle.clues) === JSON.stringify(board.puzzle.clues) && JSON.stringify(replay.puzzle.solution) === JSON.stringify(board.puzzle.solution)) replayOk += 1;
      else problems.push(`#${i} replay differs`);
      if (level === 'relaxing') {
        if (board.report.solved) auditOk += 1;
        simpleSolvable += board.report.solved ? 1 : 0;
      } else if (board.fits) {
        const audit = auditBoard(board.puzzle.clues, board.puzzle.solution, width, height);
        const miss = auditMisses(level as OverlapLevel, audit);
        if (!miss) auditOk += 1;
        else problems.push(`#${i} audit: ${miss}`);
        simpleSolvable += measureDepth(board.puzzle.clues, width, height).solved ? 1 : 0;
      }
    }
    console.log(
      `${width}x${height} ${level.padEnd(11)} fits ${fits}/${COUNT} replay ${replayOk}/${COUNT} audit ${auditOk}/${COUNT} simple-solvable ${simpleSolvable} avg tries ${(attempts / COUNT).toFixed(1)} avg ${Math.round(totalMs / COUNT)} ms max ${Math.round(maxMs)} ms${problems.length ? ' PROBLEMS ' + problems.slice(0, 3).join('; ') : ''}`,
    );
  }
}
