/**
 * New-puzzle board games for boards at least 8 by 8:
 *
 * - Checkers: both sides come in from opposite edges, trade a few moves and jumps, then
 *   return to their starting squares before the new board is shown.
 * - Chess: the full set of pieces comes in from the sides and plays a short opening that
 *   ends with the screen going dark. The opening is either the Queen's Gambit, with a
 *   capture on c4, or a game where both sides castle.
 *
 * The planners are pure so their board geometry and move order can be tested. The players
 * only add elements and Web Animations to the shuffle layer. Reduced motion skips them.
 */
import type { SoundCue } from '../audio/engine';
import { animate, fixedBox, type SceneStage } from './scenes';

export const BOARD_GAME_MIN = 8;
export const CHECKERS_MS = 6200;
export const CHESS_MS = 6100;

export type BoardGameSide = 'light' | 'dark';
export type ChessPieceKind = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type BoardPieceKind = 'checker' | ChessPieceKind;
export type ChessVariant = 'queens-gambit' | 'castling';

export interface BoardGameSquare {
  file: number;
  rank: number;
}

export interface BoardGamePiece {
  id: string;
  side: BoardGameSide;
  kind: BoardPieceKind;
  file: number;
  rank: number;
  entryAt: number;
}

export interface BoardGameMove {
  piece: string;
  from: BoardGameSquare;
  to: BoardGameSquare;
  at: number;
  /** The piece taken on the way, if this move is a capture. */
  capture?: string;
}

export interface BoardGameGeometry {
  left: number;
  top: number;
  size: number;
  cell: number;
}

interface BoardGamePlanBase {
  geometry: BoardGameGeometry;
  pieces: BoardGamePiece[];
  moves: BoardGameMove[];
  duration: number;
  soundCues: SoundCue[];
}

export interface CheckersPlan extends BoardGamePlanBase {
  game: 'checkers';
  variant: 'checkers';
  resetAt: number;
  darkAt: null;
}

export interface ChessPlan extends BoardGamePlanBase {
  game: 'chess';
  variant: ChessVariant;
  resetAt: null;
  darkAt: number;
}

export type BoardGamePlan = CheckersPlan | ChessPlan;

const CHECKERS_ENTRY_START = 60;
const CHECKERS_ENTRY_STEP = 18;
const CHECKERS_ENTRY_MS = 400;
const CHECKERS_MOVE_START = 1150;
const CHECKERS_MOVE_STEP = 390;
const CHECKERS_MOVE_MS = 360;
const CHECKERS_RESET_MS = 480;
const CHECKERS_FADE_MS = 460;

const CHESS_ENTRY_START = 80;
const CHESS_ENTRY_STEP = 24;
const CHESS_ENTRY_MS = 440;
const CHESS_MOVE_START = 1400;
const CHESS_MOVE_STEP = 430;
const CHESS_MOVE_MS = 430;
const CHESS_DARK_AT = 5500;

const BACK_RANK: readonly ChessPieceKind[] = [
  'rook',
  'knight',
  'bishop',
  'queen',
  'king',
  'bishop',
  'knight',
  'rook',
];

export function boardGameFits(width: number, height: number): boolean {
  return width >= BOARD_GAME_MIN && height >= BOARD_GAME_MIN;
}

/** An even split; both openings appear at random over many new boards. */
export function pickChessVariant(random: () => number = Math.random): ChessVariant {
  return random() < 0.5 ? 'queens-gambit' : 'castling';
}

function geometryFor(stage: SceneStage): BoardGameGeometry {
  const area = stage.board ?? stage.table;
  const width = Math.max(1, area.right - area.left);
  const height = Math.max(1, area.bottom - area.top);
  // On an 8 by 8 board this is the board itself. A larger board gets one 8 by 8 square
  // in the middle, with the pieces at the board's own cell size.
  const cell = Math.max(8, stage.tiles[0]?.size ?? 44) * 0.96;
  const size = Math.max(120, Math.min(cell * 8, width * 0.94, height * 0.94));
  return {
    left: (area.left + area.right - size) / 2,
    top: (area.top + area.bottom - size) / 2,
    size,
    cell: size / 8,
  };
}

function square(file: number, rank: number): BoardGameSquare {
  return { file, rank };
}

function checkerId(side: BoardGameSide, file: number, rank: number): string {
  return `checker-${side}-${file}-${rank}`;
}

function chessId(side: BoardGameSide, kind: ChessPieceKind, file: number): string {
  return `chess-${side}-${kind}-${file}`;
}

function checkersPieces(): BoardGamePiece[] {
  const pieces: BoardGamePiece[] = [];
  const place = (side: BoardGameSide, file: number, rank: number) => {
    pieces.push({
      id: checkerId(side, file, rank),
      side,
      kind: 'checker',
      file,
      rank,
      entryAt: CHECKERS_ENTRY_START + pieces.length * CHECKERS_ENTRY_STEP,
    });
  };
  for (let rank = 0; rank < 3; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      if ((file + rank) % 2 === 1) place('dark', file, rank);
    }
  }
  for (let rank = 5; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      if ((file + rank) % 2 === 1) place('light', file, rank);
    }
  }
  return pieces;
}

function chessPieces(): BoardGamePiece[] {
  const pieces: BoardGamePiece[] = [];
  const place = (side: BoardGameSide, kind: ChessPieceKind, file: number, rank: number) => {
    pieces.push({
      id: chessId(side, kind, file),
      side,
      kind,
      file,
      rank,
      entryAt: CHESS_ENTRY_START + pieces.length * CHESS_ENTRY_STEP,
    });
  };
  for (const side of ['light', 'dark'] as const) {
    const back = side === 'light' ? 7 : 0;
    const pawns = side === 'light' ? 6 : 1;
    for (let file = 0; file < 8; file += 1) {
      place(side, 'pawn', file, pawns);
      place(side, BACK_RANK[file] ?? 'rook', file, back);
    }
  }
  return pieces;
}

function move(
  piece: string,
  from: BoardGameSquare,
  to: BoardGameSquare,
  at: number,
  capture?: string,
): BoardGameMove {
  return capture === undefined
    ? { piece, from, to, at }
    : { piece, from, to, at, capture };
}

function checkersMoves(): BoardGameMove[] {
  const light = (file: number, rank: number) => checkerId('light', file, rank);
  const dark = (file: number, rank: number) => checkerId('dark', file, rank);
  const at = (index: number) => CHECKERS_MOVE_START + index * CHECKERS_MOVE_STEP;
  return [
    move(light(2, 5), square(2, 5), square(1, 4), at(0)),
    move(dark(3, 2), square(3, 2), square(2, 3), at(1)),
    // The light checker jumps the dark one and lands on its old square.
    move(light(2, 5), square(1, 4), square(3, 2), at(2), dark(3, 2)),
    move(dark(5, 2), square(5, 2), square(4, 3), at(3)),
    move(light(4, 5), square(4, 5), square(3, 4), at(4)),
    // The dark checker jumps over the light one, landing on the vacated square.
    move(dark(5, 2), square(4, 3), square(2, 5), at(5), light(4, 5)),
    move(light(6, 5), square(6, 5), square(5, 4), at(6)),
    move(dark(6, 1), square(6, 1), square(5, 2), at(7)),
    move(light(6, 5), square(5, 4), square(4, 3), at(8)),
    move(dark(6, 1), square(5, 2), square(3, 4), at(9), light(6, 5)),
  ];
}

function checkersPlan(stage: SceneStage): CheckersPlan {
  const moves = checkersMoves();
  const lastEnd = (moves.at(-1)?.at ?? CHECKERS_MOVE_START) + CHECKERS_MOVE_MS;
  const resetAt = lastEnd + 300;
  const cues: SoundCue[] = [
    { at: 160, sound: 'swish' },
    { at: resetAt, sound: 'swish' },
  ];
  for (const item of moves) {
    cues.push({ at: item.at + 80, sound: item.capture === undefined ? 'thud' : 'pop' });
  }
  return {
    game: 'checkers',
    variant: 'checkers',
    geometry: geometryFor(stage),
    pieces: checkersPieces(),
    moves,
    resetAt,
    darkAt: null,
    duration: CHECKERS_MS,
    soundCues: cues,
  };
}

function queensGambitMoves(): BoardGameMove[] {
  const at = (index: number) => CHESS_MOVE_START + index * CHESS_MOVE_STEP;
  const piece = (side: BoardGameSide, kind: ChessPieceKind, file: number) =>
    chessId(side, kind, file);
  return [
    move(piece('light', 'pawn', 3), square(3, 6), square(3, 4), at(0)),
    move(piece('dark', 'pawn', 3), square(3, 1), square(3, 3), at(1)),
    move(piece('light', 'pawn', 2), square(2, 6), square(2, 4), at(2)),
    // The gambit: Black takes the c4 pawn.
    move(piece('dark', 'pawn', 3), square(3, 3), square(2, 4), at(3), piece('light', 'pawn', 2)),
    move(piece('light', 'pawn', 4), square(4, 6), square(4, 5), at(4)),
    move(piece('dark', 'knight', 6), square(6, 0), square(5, 2), at(5)),
    // White's bishop takes the pawn back on c4.
    move(piece('light', 'bishop', 5), square(5, 7), square(2, 4), at(6), piece('dark', 'pawn', 3)),
    move(piece('dark', 'pawn', 4), square(4, 1), square(4, 2), at(7)),
    move(piece('light', 'knight', 1), square(1, 7), square(2, 5), at(8)),
  ];
}

function castlingMoves(): BoardGameMove[] {
  const at = (index: number) => CHESS_MOVE_START + index * CHESS_MOVE_STEP;
  const piece = (side: BoardGameSide, kind: ChessPieceKind, file: number) =>
    chessId(side, kind, file);
  const whiteCastle = at(6);
  const blackCastle = at(7);
  return [
    move(piece('light', 'pawn', 4), square(4, 6), square(4, 4), at(0)),
    move(piece('dark', 'pawn', 4), square(4, 1), square(4, 3), at(1)),
    move(piece('light', 'knight', 6), square(6, 7), square(5, 5), at(2)),
    move(piece('dark', 'knight', 1), square(1, 0), square(2, 2), at(3)),
    move(piece('light', 'bishop', 5), square(5, 7), square(2, 4), at(4)),
    move(piece('dark', 'bishop', 5), square(5, 0), square(2, 3), at(5)),
    // Both kings castle. The king and rook move at the same moment.
    move(piece('light', 'king', 4), square(4, 7), square(6, 7), whiteCastle),
    move(piece('light', 'rook', 7), square(7, 7), square(5, 7), whiteCastle),
    move(piece('dark', 'king', 4), square(4, 0), square(6, 0), blackCastle),
    move(piece('dark', 'rook', 7), square(7, 0), square(5, 0), blackCastle),
    move(piece('light', 'pawn', 3), square(3, 6), square(3, 5), at(8)),
  ];
}

function chessPlan(stage: SceneStage, random: () => number): ChessPlan {
  const variant = pickChessVariant(random);
  const moves = variant === 'queens-gambit' ? queensGambitMoves() : castlingMoves();
  const cues: SoundCue[] = [
    { at: 120, sound: 'whoosh' },
    { at: 650, sound: 'swish' },
    { at: CHESS_DARK_AT, sound: 'rumble' },
  ];
  for (const item of moves) {
    cues.push({ at: item.at + 80, sound: item.capture === undefined ? 'thud' : 'pop' });
  }
  return {
    game: 'chess',
    variant,
    geometry: geometryFor(stage),
    pieces: chessPieces(),
    moves,
    resetAt: null,
    darkAt: CHESS_DARK_AT,
    duration: CHESS_MS,
    soundCues: cues,
  };
}

export function planCheckersScene(stage: SceneStage): CheckersPlan {
  return checkersPlan(stage);
}

export function planChessScene(
  stage: SceneStage,
  random: () => number = Math.random,
): ChessPlan {
  return chessPlan(stage, random);
}

const GLYPHS: Record<ChessPieceKind, string> = {
  pawn: '♟',
  rook: '♜',
  knight: '♞',
  bishop: '♝',
  queen: '♛',
  king: '♚',
};

function makePiece(
  piece: BoardGamePiece,
  geometry: BoardGameGeometry,
  game: BoardGamePlan['game'],
): HTMLElement {
  const box = geometry.cell * (game === 'checkers' ? 0.78 : 0.84);
  const element = document.createElement('div');
  element.className = `board-game-piece is-${piece.side} kind-${piece.kind}`;
  element.style.left = `${(geometry.left + piece.file * geometry.cell + (geometry.cell - box) / 2).toFixed(1)}px`;
  element.style.top = `${(geometry.top + piece.rank * geometry.cell + (geometry.cell - box) / 2).toFixed(1)}px`;
  element.style.width = `${box.toFixed(1)}px`;
  element.style.height = `${box.toFixed(1)}px`;
  element.style.fontSize = `${(box * 0.9).toFixed(1)}px`;
  const glyph = document.createElement('span');
  glyph.className = game === 'checkers' ? 'board-game-disc' : 'board-game-glyph';
  if (game === 'chess') glyph.textContent = GLYPHS[piece.kind as ChessPieceKind];
  element.append(glyph);
  return element;
}

function boardMat(plan: BoardGamePlan): HTMLElement {
  const geometry = plan.geometry;
  const mat = fixedBox(
    `board-game-mat is-${plan.game}`,
    geometry.left + geometry.size / 2,
    geometry.top + geometry.size / 2,
    geometry.size,
    geometry.size,
  );
  mat.style.setProperty('--board-game-cell', `${geometry.cell.toFixed(1)}px`);
  mat.dataset.game = plan.game;
  mat.dataset.variant = plan.variant;
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const squareElement = document.createElement('span');
      squareElement.className = (file + rank) % 2 === 0 ? 'is-light' : 'is-dark';
      mat.append(squareElement);
    }
  }
  return mat;
}

function entryOffset(
  piece: BoardGamePiece,
  plan: BoardGamePlan,
  view: { width: number; height: number },
): { x: number; y: number } {
  if (plan.game === 'chess') {
    return {
      x: piece.side === 'light' ? -view.width * 0.75 : view.width * 0.75,
      y: 0,
    };
  }
  return {
    x: 0,
    y: piece.side === 'light' ? view.height * 0.8 : -view.height * 0.8,
  };
}

export function playCheckersScene(
  layer: HTMLElement,
  plan: CheckersPlan,
  view: { width: number; height: number },
): void {
  playBoardGame(layer, plan, view);
}

export function playChessScene(
  layer: HTMLElement,
  plan: ChessPlan,
  view: { width: number; height: number },
): void {
  playBoardGame(layer, plan, view);
}

function playBoardGame(
  layer: HTMLElement,
  plan: BoardGamePlan,
  view: { width: number; height: number },
): void {
  const geometry = plan.geometry;
  const mat = boardMat(plan);
  layer.append(mat);
  animate(
    mat,
    [
      { opacity: 0, transform: 'scale(0.9)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
    10,
    280,
    'ease-out',
  );

  const elements = new Map<string, HTMLElement>();
  for (const piece of plan.pieces) {
    const element = makePiece(piece, geometry, plan.game);
    elements.set(piece.id, element);
    layer.append(element);
    const from = entryOffset(piece, plan, view);
    animate(
      element,
      [
        {
          opacity: 0,
          transform: `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px) scale(0.55) rotate(${piece.side === 'light' ? -18 : 18}deg)`,
        },
        {
          opacity: 1,
          transform: 'translate(0, 0) scale(1) rotate(0deg)',
          offset: 0.82,
        },
        { opacity: 1, transform: 'translate(0, 0) scale(1) rotate(0deg)' },
      ],
      piece.entryAt,
      plan.game === 'chess' ? CHESS_ENTRY_MS : CHECKERS_ENTRY_MS,
      'cubic-bezier(0.2, 0.7, 0.25, 1)',
    );
  }

  const moveMs = plan.game === 'chess' ? CHESS_MOVE_MS : CHECKERS_MOVE_MS;
  for (const item of plan.moves) {
    const element = elements.get(item.piece);
    if (!element) continue;
    const piece = plan.pieces.find((candidate) => candidate.id === item.piece);
    if (!piece) continue;
    const fromX = (item.from.file - piece.file) * geometry.cell;
    const fromY = (item.from.rank - piece.rank) * geometry.cell;
    const toX = (item.to.file - piece.file) * geometry.cell;
    const toY = (item.to.rank - piece.rank) * geometry.cell;
    const arc = item.capture === undefined ? geometry.cell * 0.35 : geometry.cell * 1.1;
    animate(
      element,
      [
        { transform: `translate(${fromX.toFixed(1)}px, ${fromY.toFixed(1)}px)`, offset: 0 },
        {
          transform: `translate(${((fromX + toX) / 2).toFixed(1)}px, ${((fromY + toY) / 2 - arc).toFixed(1)}px) scale(${item.capture === undefined ? 1.04 : 1.18})`,
          offset: 0.46,
          easing: 'ease-out',
        },
        { transform: `translate(${toX.toFixed(1)}px, ${toY.toFixed(1)}px) scale(1)`, offset: 1 },
      ],
      item.at,
      moveMs,
      'ease-in-out',
      1,
      'forwards',
    );

    if (item.capture !== undefined) {
      const taken = elements.get(item.capture);
      if (taken) {
        animate(
          taken,
          [
            { opacity: 1, rotate: '0deg', scale: '1' },
            { opacity: 0, rotate: '32deg', scale: '0.3' },
          ],
          item.at + moveMs * 0.45,
          240,
          'ease-in',
          1,
          'forwards',
        );
      }
    }
  }

  if (plan.game === 'checkers') {
    // Put the survivors back into their starting rows, then fade the whole set away.
    const current = new Map(
      plan.pieces.map((piece) => [piece.id, { file: piece.file, rank: piece.rank }]),
    );
    const captured = new Set<string>();
    for (const item of plan.moves) {
      if (item.capture !== undefined) captured.add(item.capture);
      current.set(item.piece, item.to);
    }
    for (const piece of plan.pieces) {
      if (captured.has(piece.id)) continue;
      const element = elements.get(piece.id);
      const place = current.get(piece.id);
      if (!element || !place) continue;
      animate(
        element,
        [
          {
            transform: `translate(${((place.file - piece.file) * geometry.cell).toFixed(1)}px, ${((place.rank - piece.rank) * geometry.cell).toFixed(1)}px)`,
          },
          { transform: 'translate(0, 0)' },
        ],
        plan.resetAt,
        CHECKERS_RESET_MS,
        'ease-in-out',
        1,
        'forwards',
      );
    }
    animate(
      mat,
      [{ opacity: 1 }, { opacity: 0 }],
      plan.duration - CHECKERS_FADE_MS,
      CHECKERS_FADE_MS,
      'ease-in',
      1,
      'forwards',
    );
    for (const element of elements.values()) {
      animate(
        element,
        [{ opacity: 1 }, { opacity: 0 }],
        plan.duration - CHECKERS_FADE_MS,
        CHECKERS_FADE_MS,
        'ease-in',
        1,
        'forwards',
      );
    }
  } else {
    const dark = document.createElement('div');
    dark.className = 'board-game-dark';
    layer.append(dark);
    animate(
      dark,
      [{ opacity: 0 }, { opacity: 0.97 }],
      plan.darkAt,
      plan.duration - plan.darkAt - 30,
      'ease-in',
    );
  }
}
