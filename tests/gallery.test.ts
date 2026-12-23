import { describe, expect, it } from 'vitest';
import {
  MAX_GALLERY_ENTRIES,
  MAX_GALLERY_TOTAL_CHARS,
  MAX_THUMBNAIL_CHARS,
  addGalleryEntry,
  clearGallery,
  loadGallery,
  normalizeGallery,
  saveGallery,
  type GalleryEntry,
} from '../src/game/gallery';

const THUMBNAIL = 'data:image/png;base64,AAAA';

function entry(index: number, overrides: Partial<GalleryEntry> = {}): GalleryEntry {
  return {
    id: `entry-${index}`,
    label: `Custom · 7 × 7 · 27 clues`,
    difficulty: 'custom',
    width: 7,
    height: 7,
    clueCount: 27,
    timeMs: 60_000 + index,
    completedAt: 1000 + index,
    thumbnail: THUMBNAIL,
    ...overrides,
  };
}

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}

function longThumbnail(): string {
  const prefix = 'data:image/png;base64,';
  return prefix + 'A'.repeat(MAX_THUMBNAIL_CHARS - prefix.length);
}

describe('finished mosaic gallery', () => {
  it('round trips valid entries through storage', () => {
    const storage = memoryStorage();
    const saved = [entry(1), entry(2)];
    expect(saveGallery(saved, storage)).toBe(true);
    const loaded = loadGallery(storage);
    expect(loaded).toHaveLength(2);
    expect(loaded[0]?.id).toBe('entry-2');
    expect(loaded[0]?.thumbnail).toBe(THUMBNAIL);
  });

  it('rejects bad thumbnails, sizes and times', () => {
    const bad = [
      entry(1, { thumbnail: 'https://example.com/pic.png' }),
      entry(2, { thumbnail: 'data:image/svg+xml;base64,AAAA' }),
      entry(3, { thumbnail: 'data:image/png;base64,' }),
      entry(4, { thumbnail: longThumbnail() + 'A' }),
      entry(5, { width: 4 }),
      entry(6, { height: 31 }),
      entry(7, { clueCount: -1 }),
      entry(8, { timeMs: 0 }),
      entry(9, { completedAt: Number.POSITIVE_INFINITY }),
      entry(10, { difficulty: 'space' as unknown as GalleryEntry['difficulty'] }),
      entry(11, { id: '   ' }),
      { ...entry(12), thumbnail: 42 },
      null,
      'not an entry',
    ];
    expect(normalizeGallery(bad)).toEqual([]);
  });

  it('accepts png, jpeg and webp images only', () => {
    expect(
      normalizeGallery([
        entry(1, { thumbnail: 'data:image/jpeg;base64,AAAA' }),
        entry(2, { thumbnail: 'data:image/webp;base64,AAAA' }),
      ]),
    ).toHaveLength(2);
  });

  it('cleans labels and ids and keeps the newest entries first', () => {
    const cleaned = normalizeGallery([
      entry(1, { id: '  one  ', label: '  Custom   board  ' }),
      entry(2, { id: 'two', completedAt: 9000 }),
    ]);
    expect(cleaned.map((item) => item.id)).toEqual(['two', 'one']);
    expect(cleaned[1]?.label).toBe('Custom board');
  });

  it('drops duplicate ids', () => {
    const cleaned = normalizeGallery([
      entry(1, { completedAt: 1000 }),
      entry(1, { completedAt: 2000 }),
    ]);
    expect(cleaned).toHaveLength(1);
    expect(cleaned[0]?.completedAt).toBe(1000);
  });

  it('keeps at most the entry cap', () => {
    const many = Array.from({ length: MAX_GALLERY_ENTRIES + 6 }, (_, index) =>
      entry(index),
    );
    const cleaned = normalizeGallery(many);
    expect(cleaned).toHaveLength(MAX_GALLERY_ENTRIES);
    expect(cleaned[0]?.id).toBe(`entry-${MAX_GALLERY_ENTRIES + 5}`);
    expect(cleaned.some((item) => item.id === 'entry-0')).toBe(false);
  });

  it('keeps the total thumbnail text under its cap', () => {
    const thumb = longThumbnail();
    const many = Array.from({ length: MAX_GALLERY_ENTRIES }, (_, index) =>
      entry(index, { thumbnail: thumb }),
    );
    const cleaned = normalizeGallery(many);
    const total = cleaned.reduce((sum, item) => sum + item.thumbnail.length, 0);
    expect(total).toBeLessThanOrEqual(MAX_GALLERY_TOTAL_CHARS);
    expect(cleaned.length).toBeLessThan(MAX_GALLERY_ENTRIES);
  });

  it('replaces an entry with the same id and fills the time', () => {
    const first = addGalleryEntry([], entry(1), 5000);
    expect(first[0]?.completedAt).toBe(1001);

    const added = addGalleryEntry(
      [entry(1), entry(2)],
      entry(3, { completedAt: undefined, id: 'entry-1' }),
      7000,
    );
    expect(added).toHaveLength(2);
    expect(added[0]?.id).toBe('entry-1');
    expect(added[0]?.completedAt).toBe(7000);
  });

  it('ignores an invalid candidate without losing saved entries', () => {
    const saved = [entry(1)];
    expect(
      addGalleryEntry(saved, entry(2, { thumbnail: 'not an image' })),
    ).toHaveLength(1);
  });

  it('survives a full store and bad JSON', () => {
    const fullStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('Storage is full');
      },
    };
    expect(saveGallery([entry(1)], fullStorage)).toBe(false);

    const broken = {
      getItem: () => '{not json',
      setItem: () => {},
    };
    expect(loadGallery(broken)).toEqual([]);
    expect(loadGallery(null)).toEqual([]);
  });

  it('clears the saved gallery', () => {
    const storage = memoryStorage();
    saveGallery([entry(1)], storage);
    expect(storage.values.size).toBe(1);
    expect(clearGallery(storage)).toBe(true);
    expect(loadGallery(storage)).toEqual([]);

    const withoutRemove = {
      getItem: () => null,
      setItem: () => {},
    };
    expect(clearGallery(withoutRemove)).toBe(true);
  });
});
