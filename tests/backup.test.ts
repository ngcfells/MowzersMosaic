import { describe, expect, it } from 'vitest';
import { BACKUP_KEYS, backupName, makeBackup, putSaved, readBackup } from '../src/game/backup';
import type { GalleryEntry } from '../src/game/gallery';

const mosaic = (id: string): GalleryEntry => ({
  id, label: 'Small · Relaxing · 6 × 10', difficulty: 'small', width: 6, height: 10, clueCount: 25, timeMs: 1000, completedAt: 5,
  thumbnail: 'data:image/png;base64,AAAA',
});

function store(start: Record<string, string> = {}, room = Infinity) {
  const values = new Map(Object.entries(start));
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      const used = [...values].reduce((sum, [name, text]) => sum + (name === key ? 0 : text.length), 0);
      if (used + value.length > room) throw new Error('full');
      values.set(key, value);
    },
    removeItem: (key: string) => void values.delete(key),
  };
}

describe('the backup file', () => {
  it('brings everything back on another device, and nothing of the device itself', () => {
    const saved = Object.fromEntries(BACKUP_KEYS.map((key) => [key, `{"of":"${key}"}`]));
    const text = makeBackup([mosaic('a'), mosaic('b')], 1234, store({ ...saved, 'mosaic-plus-developer-view-v1': 'true', other: 'x' }));
    expect(text).not.toContain('developer');
    const backup = readBackup(text);
    if (!backup || backup === 'newer') throw new Error('not read');
    expect(backup.savedAt).toBe(1234);
    expect(backup.mosaics.map(({ id }) => id)).toEqual(['a', 'b']);

    const other = store({ 'mosaic-plus-scores-v1': 'mine', 'mosaic-plus-developer-view-v1': 'mine' });
    expect(putSaved(backup.saved, other)).not.toBeNull();
    expect(Object.fromEntries(other.values)).toEqual({ ...saved, 'mosaic-plus-developer-view-v1': 'mine' });
  });

  it('takes out what the backup does not have, and puts it back when asked', () => {
    const device = store({ 'mosaic-plus-scores-v1': 'mine' });
    const undo = putSaved({ 'mosaic-plus-settings-v1': 'new' }, device);
    expect(Object.fromEntries(device.values)).toEqual({ 'mosaic-plus-settings-v1': 'new' });
    undo!();
    expect(Object.fromEntries(device.values)).toEqual({ 'mosaic-plus-scores-v1': 'mine' });
  });

  it('leaves everything as it was when there is no room', () => {
    const start = { 'mosaic-plus-game-v1': '12345', 'mosaic-plus-scores-v1': '12345' };
    const device = store(start, 12);
    expect(putSaved({ 'mosaic-plus-game-v1': '1', 'mosaic-plus-settings-v1': 'far too long for it' }, device)).toBeNull();
    expect(Object.fromEntries(device.values)).toEqual(start);
    expect(putSaved({ 'mosaic-plus-game-v1': '1' }, null)).toBeNull();
  });

  it('refuses other files, damaged ones and those of a newer game', () => {
    const file = { app: 'mowzers-mosaic', format: 1, savedAt: 1, saved: { 'mosaic-plus-scores-v1': '[]' }, mosaics: [] as unknown[] };
    expect(readBackup(JSON.stringify(file))).not.toBeNull();
    for (const text of ['', 'hello', '[]', 'null', '{}', JSON.stringify({ ...file, app: 'other' }), JSON.stringify({ ...file, mosaics: 3 }), JSON.stringify({ ...file, saved: {} })]) {
      expect(readBackup(text), text).toBeNull();
    }
    expect(readBackup(JSON.stringify({ ...file, format: 2 }))).toBe('newer');
    // Only what the game knows, and only sound pictures.
    const odd = readBackup(JSON.stringify({
      ...file,
      saved: { ...file.saved, evil: 'x', 'mosaic-plus-game-v1': 7 },
      mosaics: [mosaic('a'), { ...mosaic('b'), thumbnail: 'https://example.com/x.png' }, null],
    }));
    if (!odd || odd === 'newer') throw new Error('not read');
    expect(odd.saved).toEqual({ 'mosaic-plus-scores-v1': '[]' });
    expect(odd.mosaics.map(({ id }) => id)).toEqual(['a']);
  });

  it('is named for its day', () => {
    expect(backupName(new Date(2026, 11, 24))).toBe('mowzers-mosaic-backup-2026-12-24.json');
  });
});
