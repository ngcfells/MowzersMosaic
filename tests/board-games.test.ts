import { describe, expect, it } from 'vitest';
import {
  BOARD_GAME_MIN,
  CHECKERS_MS,
  CHESS_MS,
  boardGameFits,
  pickChessVariant,
  planCheckersScene,
  planChessScene,
  type BoardGameMove,
  type BoardGamePlan,
} from '../src/ui/board-games';
import type { SceneStage } from '../src/ui/scenes';

function stage(columns = 8, rows = 8, size = 44): SceneStage {
  const left = 20;
  const top = 100;
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      tiles.push({ x: left + size * (x + 0.5), y: top + size * (y + 0.5), size });
    }
  }
  return {
    table: { left, top, right: left + columns * size, bottom: top + rows * size },
    tiles,
    view: { width: 400, height: 800 },
  };
}

function expectLegalMoves(plan: BoardGamePlan): void {
  const pieces = new Set(plan.pieces.map((piece) => piece.id));
  const current = new Map(
    plan.pieces.map((piece) => [piece.id, { file: piece.file, rank: piece.rank }]),
  );
  for (const item of plan.moves) {
    expect(pieces.has(item.piece)).toBe(true);
    expect(current.get(item.piece)).toEqual(item.from);
    for (const place of [item.from, item.to]) {
      expect(place.file).toBeGreaterThanOrEqual(0);
      expect(place.file).toBeLessThan(8);
      expect(place.rank).toBeGreaterThanOrEqual(0);
      expect(place.rank).toBeLessThan(8);
    }
    if (item.capture !== undefined) {
      expect(item.capture).not.toBe(item.piece);
      expect(current.has(item.capture)).toBe(true);
      current.delete(item.capture);
    }
    current.set(item.piece, item.to);
  }
}

function movesFor(plan: BoardGamePlan, piece: string): BoardGameMove[] {
  return plan.moves.filter((item) => item.piece === piece);
}

describe('board game size', () => {
  it('plays only on an exact 8 by 8 board', () => {
    expect(BOARD_GAME_MIN).toBe(8);
    expect(boardGameFits(8, 8)).toBe(true);
    expect(boardGameFits(10, 16)).toBe(false);
    expect(boardGameFits(18, 8)).toBe(false);
    expect(boardGameFits(7, 7)).toBe(false);
    expect(boardGameFits(8, 7)).toBe(false);
    expect(boardGameFits(7, 16)).toBe(false);
  });

  it('centres its 8 by 8 square on a larger board and keeps the cells on the board', () => {
    const plan = planCheckersScene(stage(10, 16));
    const { left, top, size } = plan.geometry;
    expect(left + size / 2).toBeCloseTo((20 + 20 + 10 * 44) / 2, 5);
    expect(top + size / 2).toBeCloseTo((100 + 100 + 16 * 44) / 2, 5);
    expect(size).toBeLessThanOrEqual(8 * 44 + 0.001);
    expect(size).toBeGreaterThan(8 * 44 * 0.9);
  });
});

describe('checkers scene', () => {
  it('brings in twelve checkers a side and resets before the new board', () => {
    const plan = planCheckersScene(stage());
    expect(plan.game).toBe('checkers');
    expect(plan.pieces).toHaveLength(24);
    expect(plan.pieces.filter((piece) => piece.side === 'light')).toHaveLength(12);
    expect(plan.pieces.filter((piece) => piece.side === 'dark')).toHaveLength(12);
    expect(plan.duration).toBe(CHECKERS_MS);
    expect(plan.resetAt).toBeGreaterThan(plan.moves.at(-1)?.at ?? 0);
    expect(plan.resetAt).toBeLessThan(plan.duration);
    expectLegalMoves(plan);
  });

  it('alternates sides and includes jumps in both directions', () => {
    const plan = planCheckersScene(stage());
    const side = new Map(plan.pieces.map((piece) => [piece.id, piece.side]));
    const captures = plan.moves.filter((item) => item.capture !== undefined);
    expect(captures.length).toBeGreaterThanOrEqual(2);
    for (const [index, item] of plan.moves.entries()) {
      expect(side.get(item.piece)).toBe(index % 2 === 0 ? 'light' : 'dark');
    }
    const capturedSides = captures.map((item) => side.get(item.capture ?? ''));
    expect(capturedSides).toContain('dark');
    expect(capturedSides).toContain('light');
  });

  it('gives every checkers move a sound and brings every checker in before the first move', () => {
    const plan = planCheckersScene(stage());
    expect(plan.soundCues.length).toBeGreaterThanOrEqual(plan.moves.length);
    expect(plan.pieces.every((piece) => piece.entryAt > 0)).toBe(true);
    const lastEntry = Math.max(...plan.pieces.map((piece) => piece.entryAt));
    expect(lastEntry).toBeLessThan(plan.moves[0]?.at ?? 0);
  });
});

describe('chess scene', () => {
  it('brings in all thirty-two pieces and plays the Queen’s Gambit with captures', () => {
    const plan = planChessScene(stage(10, 16), () => 0);
    expect(plan.game).toBe('chess');
    expect(plan.variant).toBe('queens-gambit');
    expect(plan.pieces).toHaveLength(32);
    expect(plan.duration).toBe(CHESS_MS);
    expect(plan.darkAt).toBeGreaterThan(plan.moves.at(-1)?.at ?? 0);
    expect(plan.darkAt).toBeLessThan(plan.duration);
    expectLegalMoves(plan);

    const first = plan.moves[0];
    expect(first?.piece).toBe('chess-light-pawn-3');
    expect(first?.to).toEqual({ file: 3, rank: 4 });
    expect(plan.moves[3]?.capture).toBe('chess-light-pawn-2');
    expect(plan.moves[6]?.capture).toBe('chess-dark-pawn-3');
    expect(plan.soundCues.some((cue) => cue.sound === 'pop')).toBe(true);
  });

  it('plays both sides castling in the other variant', () => {
    const plan = planChessScene(stage(), () => 0.9);
    expect(plan.variant).toBe('castling');
    expectLegalMoves(plan);
    const whiteKing = movesFor(plan, 'chess-light-king-4')[0];
    const whiteRook = movesFor(plan, 'chess-light-rook-7')[0];
    const blackKing = movesFor(plan, 'chess-dark-king-4')[0];
    const blackRook = movesFor(plan, 'chess-dark-rook-7')[0];
    expect(whiteKing?.to).toEqual({ file: 6, rank: 7 });
    expect(whiteRook?.to).toEqual({ file: 5, rank: 7 });
    expect(blackKing?.to).toEqual({ file: 6, rank: 0 });
    expect(blackRook?.to).toEqual({ file: 5, rank: 0 });
    expect(whiteKing?.at).toBe(whiteRook?.at);
    expect(blackKing?.at).toBe(blackRook?.at);
  });

  it('picks each opening over many runs', () => {
    expect(pickChessVariant(() => 0)).toBe('queens-gambit');
    expect(pickChessVariant(() => 0.49)).toBe('queens-gambit');
    expect(pickChessVariant(() => 0.5)).toBe('castling');
    expect(pickChessVariant(() => 0.99)).toBe('castling');
  });
});
