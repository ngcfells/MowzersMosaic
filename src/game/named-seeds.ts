import { dateFromDayLabel, localDayKey } from './dates';
import { findPack, pictureNumber } from './packs';
import type { Puzzle } from './types';

/**
 * Seeds for the boards that are not made from a random one (owner, 2026-12-24: every board shares a seed, not a link). A
 * daily is its date, "daily#2026-12-24". A pack picture is its pack and its number there, "cats#5": never its name, which
 * would give the hidden picture away.
 */
export type NamedSeed = { kind: 'daily'; date: Date } | { kind: 'pack'; pack: string; number: number };

export function parseNamedSeed(text: string): NamedSeed | null {
  const match = /^([a-z][a-z-]*)#([\d-]+)$/.exec(text.trim().toLowerCase());
  if (!match) return null;
  const [, name, rest] = match as unknown as [string, string, string];
  if (name === 'daily') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rest)) return null;
    const [year, month, day] = rest.split('-').map(Number) as [number, number, number];
    const date = new Date(year, month - 1, day);
    // The 31st of a shorter month is no day.
    return localDayKey(date) === rest ? { kind: 'daily', date } : null;
  }
  return /^[1-9]\d?$/.test(rest) ? { kind: 'pack', pack: name, number: Number(rest) } : null;
}

/** What to send so that someone else gets this board. Empty for a board without a difficulty from an older version, or from a link. */
export function boardSeed(puzzle: Puzzle): string {
  if (puzzle.seedText) return puzzle.seedText;
  if (puzzle.daily) {
    const date = dateFromDayLabel(puzzle.daily);
    return date ? `daily#${localDayKey(date)}` : '';
  }
  const pack = puzzle.pack ? findPack(puzzle.pack) : undefined;
  const number = pack && puzzle.picture ? pictureNumber(pack, puzzle.picture) : null;
  return pack && number ? `${pack.id}#${number}` : '';
}
