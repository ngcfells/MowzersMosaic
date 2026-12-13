import type { DifficultyId, Puzzle } from './types';

/**
 * Compact share code for a puzzle.
 *
 * Layout (big-endian):
 *   0      version (1)
 *   1      width
 *   2      height
 *   3      difficulty index
 *   4..7   seed (uint32)
 *   8..13  generatedAt (uint48, milliseconds)
 *   14..15 clueRatio × 1000 (uint16)
 *   then   clues, two per byte, high nibble first (-1..9 stored as 0..10)
 *   then   solution bits, high bit first
 */
const VERSION = 1;
const HEADER_BYTES = 16;
const DIFFICULTIES: DifficultyId[] = [
  'gentle',
  'easy',
  'medium',
  'hard',
  'expert',
  'master',
  'custom',
];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE64_VALUES = new Map<string, number>();
for (let index = 0; index < ALPHABET.length; index += 1) {
  BASE64_VALUES.set(ALPHABET.charAt(index), index);
}

function bytesToBase64(bytes: Uint8Array): string {
  let output = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index] ?? 0;
    const second = bytes[index + 1];
    const third = bytes[index + 2];
    output += ALPHABET.charAt(first >> 2);
    output += ALPHABET.charAt(((first & 3) << 4) | ((second ?? 0) >> 4));
    if (second === undefined) break;
    output += ALPHABET.charAt(((second & 15) << 2) | ((third ?? 0) >> 6));
    if (third === undefined) break;
    output += ALPHABET.charAt(third & 63);
  }
  return output;
}

function valueAt(text: string, index: number): number {
  if (index >= text.length) return -1;
  return BASE64_VALUES.get(text.charAt(index)) ?? -1;
}

function base64ToBytes(text: string): Uint8Array | null {
  if (text.length === 0 || text.length % 4 === 1) return null;
  const bytes: number[] = [];
  for (let index = 0; index < text.length; index += 4) {
    const first = valueAt(text, index);
    const second = valueAt(text, index + 1);
    if (first < 0 || second < 0) return null;
    const third = valueAt(text, index + 2);
    const fourth = valueAt(text, index + 3);
    bytes.push((first << 2) | (second >> 4));
    if (third >= 0) bytes.push(((second & 15) << 4) | (third >> 2));
    if (fourth >= 0) bytes.push(((third & 3) << 6) | fourth);
  }
  const result = Uint8Array.from(bytes);
  // Only the canonical form is accepted, so pad bits and trailing junk fail.
  return bytesToBase64(result) === text ? result : null;
}

function writeUint32(bytes: number[], value: number): void {
  bytes.push((value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
}

function writeUint48(bytes: number[], value: number): void {
  bytes.push(
    Math.floor(value / 0x10000000000) & 0xff,
    Math.floor(value / 0x100000000) & 0xff,
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  );
}

function readUint32(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] ?? 0) * 0x1000000 +
      (((bytes[offset + 1] ?? 0) << 16) | ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0))) >>>
    0
  );
}

function readUint48(bytes: Uint8Array, offset: number): number {
  let value = 0;
  for (let index = 0; index < 6; index += 1) value = value * 256 + (bytes[offset + index] ?? 0);
  return value;
}

function difficultyIndex(id: DifficultyId): number {
  return DIFFICULTIES.indexOf(id);
}

function isDifficultyId(value: unknown): value is DifficultyId {
  return typeof value === 'string' && DIFFICULTIES.includes(value as DifficultyId);
}

/** Turn one puzzle into a short, versioned share code. */
export function encodePuzzle(puzzle: Puzzle): string {
  const total = puzzle.width * puzzle.height;
  const bytes: number[] = [VERSION, puzzle.width, puzzle.height, difficultyIndex(puzzle.difficulty)];
  writeUint32(bytes, puzzle.seed >>> 0);
  writeUint48(bytes, Math.max(0, Math.round(puzzle.generatedAt)));
  const ratio = Math.min(1000, Math.max(0, Math.round(puzzle.clueRatio * 1000)));
  bytes.push((ratio >> 8) & 0xff, ratio & 0xff);

  for (let index = 0; index < total; index += 2) {
    const left = Math.min(10, Math.max(0, (puzzle.clues[index] ?? -1) + 1));
    const right = Math.min(10, Math.max(0, (puzzle.clues[index + 1] ?? -1) + 1));
    bytes.push((left << 4) | right);
  }

  for (let index = 0; index < total; index += 8) {
    let packed = 0;
    for (let bit = 0; bit < 8; bit += 1) {
      packed = (packed << 1) | (puzzle.solution[index + bit] === 1 ? 1 : 0);
    }
    bytes.push(packed);
  }

  return bytesToBase64(Uint8Array.from(bytes));
}

/** Read a share code. Any bad input returns null and never throws. */
export function decodePuzzle(code: string): Puzzle | null {
  try {
    if (typeof code !== 'string' || code.length === 0) return null;
    const bytes = base64ToBytes(code);
    if (!bytes || bytes.length < HEADER_BYTES) return null;

    const version = bytes[0];
    if (version !== VERSION) return null;

    const width = bytes[1] ?? 0;
    const height = bytes[2] ?? 0;
    if (width < 5 || width > 30 || height < 5 || height > 30) return null;

    const difficulty = DIFFICULTIES[bytes[3] ?? -1];
    if (!difficulty || !isDifficultyId(difficulty)) return null;

    const total = width * height;
    const clueBytes = Math.ceil(total / 2);
    const solutionBytes = Math.ceil(total / 8);
    if (bytes.length !== HEADER_BYTES + clueBytes + solutionBytes) return null;

    const seed = readUint32(bytes, 4);
    const generatedAt = readUint48(bytes, 8);
    if (!Number.isSafeInteger(generatedAt)) return null;

    const ratioValue = ((bytes[14] ?? 0) << 8) | (bytes[15] ?? 0);
    if (ratioValue > 1000) return null;
    const clueRatio = ratioValue / 1000;
    if (!Number.isFinite(clueRatio) || clueRatio < 0 || clueRatio > 1) return null;

    const clues: number[] = [];
    for (let index = 0; index < total; index += 1) {
      const byte = bytes[HEADER_BYTES + (index >> 1)] ?? 0;
      const nibble = index % 2 === 0 ? byte >> 4 : byte & 15;
      if (nibble > 10) return null;
      clues.push(nibble - 1);
    }

    const solution: number[] = [];
    const solutionOffset = HEADER_BYTES + clueBytes;
    for (let index = 0; index < total; index += 1) {
      const byte = bytes[solutionOffset + (index >> 3)] ?? 0;
      solution.push((byte >> (7 - (index % 8))) & 1);
    }
    const lastByte = bytes[solutionOffset + solutionBytes - 1] ?? 0;
    const usedBits = total % 8;
    if (usedBits !== 0 && (lastByte & ((1 << (8 - usedBits)) - 1)) !== 0) return null;

    return {
      width,
      height,
      clues,
      solution,
      seed,
      difficulty,
      clueRatio,
      generatedAt,
    };
  } catch {
    return null;
  }
}

/** Build a link to this puzzle and drop any old query or hash from the base. */
export function shareUrl(puzzle: Puzzle, base: string): string {
  const query = base.indexOf('?');
  const hash = base.indexOf('#');
  let end = base.length;
  if (query >= 0) end = Math.min(end, query);
  if (hash >= 0) end = Math.min(end, hash);
  return `${base.slice(0, end)}?p=${encodePuzzle(puzzle)}`;
}

/** Read a puzzle from a location search string, with or without a leading "?". */
export function readSharedPuzzle(search: string): Puzzle | null {
  try {
    const cleaned = search.startsWith('?') ? search.slice(1) : search;
    if (!cleaned) return null;
    const code = new URLSearchParams(cleaned).get('p');
    return code ? decodePuzzle(code) : null;
  } catch {
    return null;
  }
}

const pad2 = (value: number) => String(value).padStart(2, '0');

/**
 * A well-mixed seed for the UTC calendar day. UTC keeps the daily board the
 * same for every player, wherever their device is.
 */
export function dailySeed(date: Date): number {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return 0;
  const key = `mosaic-plus-daily|${year}-${pad2(month)}-${pad2(day)}`;
  let hash = 1779033703 ^ key.length;
  for (let index = 0; index < key.length; index += 1) {
    hash = Math.imul(hash ^ key.charCodeAt(index), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return (hash ^ (hash >>> 16)) >>> 0;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** A short label for the UTC day, such as "13 December 2026". */
export function dailyLabel(date: Date): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const monthName = MONTHS[month];
  if (!Number.isFinite(year) || monthName === undefined || !Number.isFinite(day)) return '';
  return `${day} ${monthName} ${year}`;
}
