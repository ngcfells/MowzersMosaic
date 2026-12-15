import { describe, expect, it } from 'vitest';
import { decodeDesc, makeMosaicBoard, SgtRandom } from '../src/game/sgt-mosaic';
import { buildNeighborhoods, countSolutions } from '../src/game/solver';
import {
  TAF_CUSTOM_CLUES,
  TAF_CUSTOM_GAME_ID,
  TAF_CUSTOM_SEED,
  TAF_PREMIUM_CLUES,
  TAF_PREMIUM_SEED,
} from './fixtures/taf-boards';

const PARAMS = { width: 10, height: 16, aggressive: true };

describe('Mosaic maker from her app', () => {
  it('repeats her custom board, game ID and all', () => {
    const board = makeMosaicBoard(PARAMS, String(TAF_CUSTOM_SEED));
    expect(`${board.params.width}x${board.params.height}:${board.desc}`).toBe(
      `10x16:${TAF_CUSTOM_GAME_ID}`,
    );
    expect(board.clues).toEqual(TAF_CUSTOM_CLUES);
    expect(board.clues.filter((clue) => clue >= 0)).toHaveLength(57);
  });

  it('repeats her premium example from its seed', () => {
    const board = makeMosaicBoard(PARAMS, String(TAF_PREMIUM_SEED));
    expect(board.clues).toEqual(TAF_PREMIUM_CLUES);
    expect(board.clues.filter((clue) => clue >= 0)).toHaveLength(68);
    expect(board.image.filter((value) => value === 1)).toHaveLength(76);
  });

  it('reads a game ID back into the same clues', () => {
    const board = makeMosaicBoard(PARAMS, String(TAF_CUSTOM_SEED));
    expect(decodeDesc(10, 16, board.desc)).toEqual(board.clues);
    expect(decodeDesc(10, 16, TAF_CUSTOM_GAME_ID)).toEqual(TAF_CUSTOM_CLUES);
  });

  it('makes one board per seed, with one solution', () => {
    const neighborhoods = buildNeighborhoods(10, 16);
    const first = makeMosaicBoard(PARAMS, '123456789012345');
    const second = makeMosaicBoard(PARAMS, '123456789012345');
    expect(second.clues).toEqual(first.clues);
    expect(second.image).toEqual(first.image);
    const unique = countSolutions(first.clues, 10, 16, { limit: 2, neighborhoods });
    expect(unique.count).toBe(1);
  });

  it('gives the same random stream for the same seed', () => {
    const first = new SgtRandom('618184324877093');
    const second = new SgtRandom('618184324877093');
    const stream = (random: SgtRandom) => [random.bits(8), random.bits(8), random.bits(8)];
    expect(stream(second)).toEqual(stream(first));
    const other = new SgtRandom('618184324877094');
    expect(stream(other)).not.toEqual([250, 113, 0]);
  });
});
