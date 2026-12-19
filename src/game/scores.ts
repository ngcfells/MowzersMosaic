import {
  browserStorage,
  readJson,
  readText,
  writeJson,
  writeText,
} from './local-store';
import { boardTitle } from './board-title';
import { isTafLevel, type TafLevel } from './taf-levels';
import { cleanText } from './text';
import {
  MAX_CLUE_COUNT,
  difficultyName,
  isBoardSide,
  isDifficultyId,
  type DifficultyId,
} from './types';

export interface ScoreBoard {
  difficulty: DifficultyId;
  width: number;
  height: number;
  clueCount: number;
  /** The level the board was made for. Boards with a level are ranked by size and level. */
  level?: TafLevel;
}

export interface ScoreEntry extends ScoreBoard {
  id: string;
  name: string;
  timeMs: number;
  createdAt: number;
}

export interface ScoreGroup extends ScoreBoard {
  key: string;
  label: string;
  entries: ScoreEntry[];
  latestAt: number;
}

export interface ScoreCandidate extends ScoreBoard {
  name: string;
  timeMs: number;
}

export type ScoreStorage = Pick<Storage, 'getItem' | 'setItem'>;

export const MAX_NAME_LENGTH = 24;
export const MAX_SCORES_PER_BOARD = 10;
/** Keep about 20 full boards so the local score store stays small. */
export const MAX_STORED_SCORES = 200;

const SCORES_KEY = 'mosaic-plus-scores-v1';
const HANDLE_KEY = 'mosaic-plus-handle-v1';

/** The mark on times saved while the levels were moved one step up, for part of 2026-12-19. */
const MOVED_BANDS = 2;
const MOVED_AT = Date.parse('2026-12-19T19:50:39Z');

/**
 * Give times saved while the levels were moved the names their boards have again. A time set before the move that
 * reads Extreme may have been Challenging or Extreme, so it stays Extreme.
 */
function undoMovedLevels(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  return value.map((raw: unknown) => {
    if (!raw || typeof raw !== 'object') return raw;
    const entry = raw as { bands?: unknown; level?: unknown; createdAt?: unknown };
    if (entry.bands !== MOVED_BANDS) return raw;
    if (entry.level === 'challenging') return { ...entry, level: 'thoughtful' };
    const setAfter = typeof entry.createdAt === 'number' && entry.createdAt >= MOVED_AT;
    return entry.level === 'extreme' && setAfter ? { ...entry, level: 'challenging' } : raw;
  });
}

function isBoard(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const board = value as Partial<ScoreBoard>;
  return (
    isDifficultyId(board.difficulty) &&
    isBoardSide(board.width) &&
    isBoardSide(board.height) &&
    Number.isInteger(board.clueCount) &&
    typeof board.clueCount === 'number' &&
    board.clueCount >= 0 &&
    board.clueCount <= MAX_CLUE_COUNT &&
    (board.level === undefined || isTafLevel(board.level))
  );
}

/** Only the fields that name a board, with the level left out when there is none. */
function boardOf(board: ScoreBoard): ScoreBoard {
  return {
    difficulty: board.difficulty,
    width: board.width,
    height: board.height,
    clueCount: board.clueCount,
    ...(board.level ? { level: board.level } : {}),
  };
}

function makeId(createdAt: number): string {
  return `${createdAt.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function compareScores(left: ScoreEntry, right: ScoreEntry): number {
  if (left.timeMs !== right.timeMs) return left.timeMs - right.timeMs;
  if (left.createdAt !== right.createdAt) return left.createdAt - right.createdAt;
  return left.id.localeCompare(right.id);
}

function trimScores(entries: ScoreEntry[]): ScoreEntry[] {
  const grouped = new Map<string, ScoreEntry[]>();
  for (const entry of entries) {
    if (!isBoard(entry) || !entry.name || !Number.isFinite(entry.timeMs) || entry.timeMs <= 0) {
      continue;
    }
    const key = boardKey(entry);
    const group = grouped.get(key) ?? [];
    group.push(entry);
    grouped.set(key, group);
  }

  const kept: ScoreEntry[] = [];
  for (const group of grouped.values()) {
    group.sort(compareScores);
    kept.push(...group.slice(0, MAX_SCORES_PER_BOARD));
  }
  return kept
    .sort((left, right) => right.createdAt - left.createdAt)
    .slice(0, MAX_STORED_SCORES);
}

export function cleanHandle(value: string): string {
  return cleanText(value, MAX_NAME_LENGTH);
}

export function boardKey(board: ScoreBoard): string {
  // A level board's clue count varies from board to board, so its times are
  // kept by size and level. Older boards keep their size and clue key.
  if (board.level) return `${board.difficulty}:${board.width}x${board.height}:${board.level}`;
  return `${board.difficulty}:${board.width}x${board.height}:${board.clueCount}`;
}

export function boardLabel(board: ScoreBoard): string {
  const name = difficultyName(board.difficulty, board.width, board.height);
  if (board.level) {
    // The menu's words, then the shape when the Size name does not hold it.
    const title = boardTitle({ ...board, tafLevel: board.level });
    return board.difficulty === 'custom' ? title : `${title} · ${board.width} × ${board.height}`;
  }
  return `${name} · ${board.width} × ${board.height} · ${board.clueCount} ${
    board.clueCount === 1 ? 'clue' : 'clues'
  }`;
}

export function formatScoreTime(ms: number, tenths = true): string {
  const totalTenths = Math.round((Number.isFinite(ms) ? Math.max(0, ms) : 0) / 100);
  const hours = Math.floor(totalTenths / 36_000);
  const minutes = Math.floor((totalTenths % 36_000) / 600);
  const seconds = Math.floor((totalTenths % 600) / 10);
  const fraction = totalTenths % 10;
  const secondsText = String(seconds).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${secondsText}`;
  }
  const minutesText = String(minutes);
  return tenths ? `${minutesText}:${secondsText}.${fraction}` : `${minutesText}:${secondsText}`;
}

export function scoresForBoard(
  entries: ScoreEntry[],
  board: ScoreBoard,
  limit = MAX_SCORES_PER_BOARD,
): ScoreEntry[] {
  const key = boardKey(board);
  return entries
    .filter((entry) => boardKey(entry) === key)
    .sort(compareScores)
    .slice(0, limit);
}

export function qualifiesForBoard(
  entries: ScoreEntry[],
  board: ScoreBoard,
  timeMs: number,
): boolean {
  const top = scoresForBoard(entries, board);
  if (top.length < MAX_SCORES_PER_BOARD) return true;
  const last = top[top.length - 1];
  return last !== undefined && timeMs < last.timeMs;
}

export function addScore(
  entries: ScoreEntry[],
  candidate: ScoreCandidate,
  createdAt = Date.now(),
): ScoreEntry[] {
  if (
    !isBoard(candidate) ||
    !Number.isFinite(candidate.timeMs) ||
    candidate.timeMs <= 0 ||
    !Number.isFinite(createdAt)
  ) {
    return entries;
  }
  const name = cleanHandle(candidate.name);
  if (!name) return entries;

  const entry: ScoreEntry = {
    id: makeId(createdAt),
    name,
    timeMs: Math.round(candidate.timeMs),
    createdAt,
    ...boardOf(candidate),
  };
  return trimScores([...entries, entry]);
}

export function scoreGroups(entries: ScoreEntry[]): ScoreGroup[] {
  const grouped = new Map<string, ScoreGroup>();
  for (const entry of entries) {
    if (!isBoard(entry)) continue;
    const key = boardKey(entry);
    const existing = grouped.get(key);
    if (existing) {
      existing.entries.push(entry);
      existing.latestAt = Math.max(existing.latestAt, entry.createdAt);
    } else {
      grouped.set(key, {
        key,
        label: boardLabel(entry),
        ...boardOf(entry),
        entries: [entry],
        latestAt: entry.createdAt,
      });
    }
  }

  return Array.from(grouped.values())
    .map((group) => ({
      ...group,
      entries: group.entries.sort(compareScores).slice(0, MAX_SCORES_PER_BOARD),
    }))
    .sort((left, right) => right.latestAt - left.latestAt || left.label.localeCompare(right.label));
}

export function normalizeScores(value: unknown): ScoreEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: ScoreEntry[] = [];
  const seen = new Set<string>();
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue;
    const candidate = raw as Partial<ScoreEntry>;
    if (
      !isBoard(candidate) ||
      typeof candidate.name !== 'string' ||
      !Number.isFinite(candidate.timeMs) ||
      typeof candidate.timeMs !== 'number' ||
      candidate.timeMs <= 0 ||
      !Number.isFinite(candidate.createdAt) ||
      typeof candidate.createdAt !== 'number' ||
      candidate.createdAt < 0
    ) {
      continue;
    }
    const name = cleanHandle(candidate.name);
    if (!name) continue;
    const id =
      typeof candidate.id === 'string' && candidate.id
        ? candidate.id
        : makeId(candidate.createdAt);
    if (seen.has(id)) continue;
    seen.add(id);
    entries.push({
      id,
      name,
      timeMs: Math.round(candidate.timeMs),
      createdAt: candidate.createdAt,
      ...boardOf(candidate as ScoreBoard),
    });
  }
  return trimScores(entries);
}

export function loadScores(storage: ScoreStorage | null = browserStorage()): ScoreEntry[] {
  return normalizeScores(undoMovedLevels(readJson(SCORES_KEY, storage)));
}

export function saveScores(
  entries: ScoreEntry[],
  storage: ScoreStorage | null = browserStorage(),
): boolean {
  // The game stays playable, but the caller must not claim a saved score.
  return writeJson(SCORES_KEY, trimScores(entries), storage);
}

export function loadHandle(storage: ScoreStorage | null = browserStorage()): string {
  return cleanHandle(readText(HANDLE_KEY, storage) ?? '');
}

export function saveHandle(
  value: string,
  storage: ScoreStorage | null = browserStorage(),
): void {
  const name = cleanHandle(value);
  // The name is only a convenience. It does not block saving a score.
  if (name) writeText(HANDLE_KEY, name, storage);
}
