import { describe, expect, it } from 'vitest';
import { correctionStep, findHintChoices, findNextHint } from '../src/game/hint';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN } from '../src/game/state';
import { TRAINING_BOARDS } from '../src/ui/tutorial-seeds';
import { LESSONS, gameOf, nextStep, rightState } from '../src/ui/tutorial-steps';

/** Words that leave open which tiles are meant (owner, 2026-12-27). "Its area" and "around it" are of the clue that was just named. */
const VAGUE = /\b(they|them|both must|it must|it should|it is (filled|clear|‘)|all of them|the others|the rest)\b/i;

describe('texts on what to do', () => {
  it('name the unknown tiles again in the tutorial', () => {
    const steps = [...LESSONS];
    for (const board of TRAINING_BOARDS) {
      const game = gameOf(board);
      for (let step = nextStep(game); step; step = nextStep(game)) {
        steps.push(step);
        for (const square of step.cells) game.setCell(square, step.state);
      }
      // And with a mark that is wrong.
      game.setCell(0, rightState(game, 0) === CELL_FILLED ? CELL_CLEAR : CELL_FILLED);
      steps.push(nextStep(game)!);
    }
    for (const { lines, ask, correction } of steps) {
      expect([...lines, ask].join(' ')).not.toMatch(VAGUE);
      if (!correction) expect(ask).toContain('‘unknown’');
    }
  });

  it('name the squares again in the hints', () => {
    for (const board of TRAINING_BOARDS) {
      const game = gameOf(board);
      const texts: string[] = [];
      while (game.cells.includes(CELL_UNKNOWN)) {
        const choices = findHintChoices(game);
        const next = findNextHint(game, { allowOverlap: false })!;
        texts.push(...choices.map(({ text }) => text), next.text);
        for (const square of next.cells) game.setCell(square, rightState(game, square));
      }
      game.setCell(0, rightState(game, 0) === CELL_FILLED ? CELL_CLEAR : CELL_FILLED);
      texts.push(correctionStep(game, 0).text);
      for (const text of texts) expect(text).not.toMatch(VAGUE);
    }
  });
});
