import { describe, expect, it, vi } from 'vitest';
import { SEASONS, type HolidayId, type SeasonId } from '../src/seasons';
import { isHolidayReady, isSeasonReady, loadSeason, type SeasonPiece } from '../src/seasons/load';
import fallPiece from '../src/seasons/fall/season-fall';
import ramadan from '../src/seasons/ramadan/season-ramadan';
import spring from '../src/seasons/spring-2027/season-spring-2027';
import summer from '../src/seasons/summer/season-summer';
import winter from '../src/seasons/winter-2026/season-winter-2026';
import { findPack, shownPacks, PUZZLE_PACKS } from '../src/game/packs';
import { chooseShuffleEffect, chooseWinEffect } from '../src/ui/settings';

const all = SEASONS[0]!.holidays.map(({ id }) => id);

describe('a season’s piece', () => {
  it('has the pictures and animations of every holiday it lists', () => {
    const pieces: Record<SeasonId, SeasonPiece> = { 'winter-2026': winter, 'spring-2027': spring, summer, fall: fallPiece, ramadan };
    for (const { id, holidays } of SEASONS) {
      const piece = pieces[id];
      for (const holiday of holidays) {
        expect(piece.packs.map((pack) => pack.id), holiday.id).toContain(holiday.pack);
        expect(piece.scenes[holiday.shuffle], holiday.id).toBeTypeOf('function');
        expect(piece.wins[holiday.win], holiday.id).toBeTypeOf('function');
      }
      expect(piece.packs).toHaveLength(holidays.length);
    }
  });

  it('is tried again after it could not be fetched, and then fetched once', async () => {
    const [holiday] = SEASONS[0]!.holidays;
    const loader = vi.fn<() => Promise<{ default: SeasonPiece }>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ default: winter });
    const other = vi.fn<() => Promise<{ default: SeasonPiece }>>();
    const loaders = { 'winter-2026': loader, 'spring-2027': other, summer: other, fall: other, ramadan: other };
    expect(await loadSeason('winter-2026', loaders)).toBe(false);
    expect(isSeasonReady('winter-2026')).toBe(false);
    expect(isHolidayReady(holiday!)).toBe(false);
    expect(findPack(holiday!.pack)).toBeUndefined();
    expect(shownPacks(all)).toEqual(PUZZLE_PACKS);

    expect(await loadSeason('winter-2026', loaders)).toBe(true);
    expect(await loadSeason('winter-2026', loaders)).toBe(true);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(isHolidayReady(holiday!)).toBe(true);
    expect(shownPacks(all).slice(0, all.length).map(({ id }) => id)).toEqual(SEASONS[0]!.holidays.map(({ pack }) => pack));
    // Only the packs of checked holidays are in the menu; a saved game may still be from any.
    for (const { id, pack } of SEASONS[0]!.holidays) {
      const others = all.filter((each) => each !== id) as HolidayId[];
      expect(shownPacks(others).map((each) => each.id)).not.toContain(pack);
      expect(findPack(pack)?.id).toBe(pack);
    }
  });

  it('leaves the standard animations to play until it is here, or none when those are off', () => {
    const seasons = [{ id: 'winter-2026' as const, on: all, off: [] }];
    const later = () => false;
    for (const roll of [0, 0.1, 0.32, 0.5, 0.99]) {
      const random = () => roll;
      expect(chooseWinEffect({ seasons, standardToo: true, winEffect: 'sea' }, random, later)).toBe('reef');
      expect(chooseShuffleEffect({ seasons, standardToo: true, shuffleEffect: 'knights' }, false, random, later)).toBe('joust');
      expect(chooseWinEffect({ seasons, standardToo: false, winEffect: 'sea' }, random, later)).toBe('none');
      expect(chooseShuffleEffect({ seasons, standardToo: false, shuffleEffect: 'knights' }, false, random, later)).toBe('none');
    }
  });
});
