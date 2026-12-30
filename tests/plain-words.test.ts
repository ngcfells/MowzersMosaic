import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { correctionStep, findHintChoices, findNextHint } from '../src/game/hint';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN } from '../src/game/state';
import { TRAINING_BOARDS } from '../src/ui/tutorial-seeds';
import { LESSONS, gameOf, nextStep, rightState } from '../src/ui/tutorial-steps';

/** Words that leave open which tiles are meant (owner, 2026-12-27). "Its area" and "around it" are of the clue that was just named. */
const VAGUE = /\b(they|them|both must|it must|it should|it is (filled|clear|‘)|all of them|the others|the rest)\b/i;

/** One word for them all: a tile (owner, 2026-12-27). */
const SQUARE = /\bsquares?\b/i;
/** What is around a clue is its area (owner, 2026-12-27). A block is what the Shift key selects. */
const BLOCK = /\bblocks?\b/i;
/** A finger touches and touch-holds (owner, 2026-12-28). */
const TAP = /\b(tap(s|ped|ping)?|press and hold|long press)\b/i;

/** A clue has tiles in its area; only a finger touches them (owner, 2026-12-28). */
const TOUCH = /\btouch/i;
/** Colors are a color palette; themes are the seasonal ones (owner, 2026-12-28). */
const COLOR_THEME = /\b(theme editor|theme presets?|contrast theme|theme (text )?colou?rs?)\b/i;

describe('texts on what to do', () => {
  it('call the colors a color palette, never a theme', () => {
    for (const file of ['index.html', 'README.md']) {
      // The colors of a season are the owner’s words for that box (2026-12-29).
      const text = readFileSync(file, 'utf8').replace('name="theme-color"', '').replaceAll('Follow seasonal theme colors', '');
      expect(text.match(COLOR_THEME)?.[0], file).toBeUndefined();
    }
  });

  it('say tile, never square, on the page', () => {
    expect(readFileSync('index.html', 'utf8')).not.toMatch(SQUARE);
  });

  it('say touch, never tap, on the page and in the README', () => {
    for (const file of ['index.html', 'README.md']) {
      // A button is pressed, and held: the owner's words for the music note (2026-12-28).
      const lines = readFileSync(file, 'utf8').replaceAll('Press and hold for next track.', '').split('\n').filter((line) => TAP.test(line));
      expect(lines.map((line) => line.slice(0, 200)), file).toEqual([]);
    }
  });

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

  it('name the tiles again in the hints', () => {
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
      for (const text of texts) {
        expect(text).not.toMatch(VAGUE);
        expect(text).not.toMatch(SQUARE);
        expect(text).not.toMatch(BLOCK);
        expect(text).not.toMatch(TOUCH);
      }
    }
  });
});
