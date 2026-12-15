import { difficultyName, type DifficultyId } from './types';

export interface ScoreBoard {
  difficulty: DifficultyId;
  width: number;
  height: number;
  clueCount: number;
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

const DIFFICULTIES: DifficultyId[] = [
  'small',
  'medium',
  'large',
  'extra-large',
  'gentle',
  'easy',
  'hard',
  'expert',
  'master',
  'custom',
];

function browserStorage(): ScoreStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function isDifficulty(value: unknown): value is DifficultyId {
  return typeof value === 'string' && DIFFICULTIES.includes(value as DifficultyId);
}

function isBoard(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const board = value as Partial<ScoreBoard>;
  return (
    isDifficulty(board.difficulty) &&
    Number.isInteger(board.width) &&
    Number.isInteger(board.height) &&
    typeof board.width === 'number' &&
    typeof board.height === 'number' &&
    board.width >= 5 &&
    board.width <= 30 &&
    board.height >= 5 &&
    board.height <= 30 &&
    Number.isInteger(board.clueCount) &&
    typeof board.clueCount === 'number' &&
    board.clueCount >= 0 &&
    board.clueCount <= 900
  );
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
  const withoutControls = value.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ');
  return Array.from(withoutControls.replace(/\s+/g, ' ').trim())
    .slice(0, MAX_NAME_LENGTH)
    .join('');
}

export function boardKey(board: ScoreBoard): string {
  return `${board.difficulty}:${board.width}x${board.height}:${board.clueCount}`;
}

export function boardLabel(board: ScoreBoard): string {
  const name = difficultyName(board.difficulty, board.width, board.height);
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
    difficulty: candidate.difficulty,
    width: candidate.width,
    height: candidate.height,
    clueCount: candidate.clueCount,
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
        difficulty: entry.difficulty,
        width: entry.width,
        height: entry.height,
        clueCount: entry.clueCount,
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
    const validBoard = candidate as ScoreBoard;
    entries.push({
      id,
      name,
      timeMs: Math.round(candidate.timeMs),
      createdAt: candidate.createdAt,
      difficulty: validBoard.difficulty,
      width: validBoard.width,
      height: validBoard.height,
      clueCount: validBoard.clueCount,
    });
  }
  return trimScores(entries);
}

export function loadScores(storage: ScoreStorage | null = browserStorage()): ScoreEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(SCORES_KEY);
    if (!raw) return [];
    return normalizeScores(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveScores(
  entries: ScoreEntry[],
  storage: ScoreStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SCORES_KEY, JSON.stringify(trimScores(entries)));
    return true;
  } catch {
    // The game stays playable, but the caller must not claim a saved score.
    return false;
  }
}

export function loadHandle(storage: ScoreStorage | null = browserStorage()): string {
  if (!storage) return '';
  try {
    return cleanHandle(storage.getItem(HANDLE_KEY) ?? '');
  } catch {
    return '';
  }
}

export function saveHandle(
  value: string,
  storage: ScoreStorage | null = browserStorage(),
): void {
  const name = cleanHandle(value);
  if (!storage || !name) return;
  try {
    storage.setItem(HANDLE_KEY, name);
  } catch {
    // The name is only a convenience. It does not block saving a score.
  }
}
