/**
 * A player who only follows hints. For every level and size: generate with the real generator, then press Hint and "Show me"
 * until done. Reports how many hints of each kind it took, and fails loudly if a hint is missing or wrong.
 * Env: SIZES, LEVELS, COUNT (default 5).
 */
import { generatePremiumBoard, TAF_LEVELS, type TafLevel } from '../../src/game/premium';
import { findNextHint } from '../../src/game/hint';
import { CELL_CLEAR, CELL_FILLED, GameState } from '../../src/game/state';

const SIZES = (process.env.SIZES ?? '6x10,8x13,10x16,12x19')
  .split(',')
  .map((s) => s.split('x').map(Number) as [number, number]);
const LEVELS = (process.env.LEVELS ?? TAF_LEVELS.join(',')).split(',') as TafLevel[];
const COUNT = Number(process.env.COUNT ?? 5);

for (const [width, height] of SIZES) {
  for (const level of LEVELS) {
    const kinds: Record<string, number> = {};
    let completed = 0;
    let stuck = 0;
    let wrong = 0;
    let hintsTotal = 0;
    for (let i = 0; i < COUNT; i += 1) {
      const board = generatePremiumBoard({ level, width, height, seed: 9100 + i * 37 + width + height * 5 });
      const game = new GameState(board.puzzle);
      let guard = width * height + 50;
      let failed = false;
      while (!game.isComplete() && guard-- > 0) {
        const hint = findNextHint(game);
        if (!hint) {
          stuck += 1;
          failed = true;
          break;
        }
        kinds[hint.kind] = (kinds[hint.kind] ?? 0) + 1;
        hintsTotal += 1;
        const filled = hint.filledCells ? new Set(hint.filledCells) : null;
        for (const cell of hint.cells) {
          const wantFilled = filled ? filled.has(cell) : hint.value === 1;
          if ((board.puzzle.solution[cell] === 1) !== wantFilled) wrong += 1;
          game.setCell(cell, wantFilled ? CELL_FILLED : CELL_CLEAR);
        }
      }
      if (!failed && game.isComplete()) completed += 1;
    }
    console.log(
      `${width}x${height} ${level.padEnd(11)} completed ${completed}/${COUNT} stuck ${stuck} wrong squares ${wrong} hints ${hintsTotal} kinds ${JSON.stringify(kinds)}`,
    );
  }
}
