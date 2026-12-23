/**
 * Fetches the piece of a season (its pictures and animations) when the season is on, and hands it to the rest of the
 * game. The service worker keeps it for offline play (public/sw.js), which knows a piece by its file name: the module
 * is called season-<id>.ts, so its files are assets/season-<id>-<hash>.js and .css.
 */
import { registerPacks, type PuzzlePack } from '../game/packs';
import { registerWins, type SeasonWins } from '../ui/celebrations';
import { registerScenes, type SeasonScenes } from '../ui/scene-list';
import { SEASONS, type Holiday, type SeasonId } from './index';

export interface SeasonPiece {
  packs: readonly PuzzlePack[];
  scenes: SeasonScenes;
  wins: SeasonWins;
}

type Loaders = Record<SeasonId, () => Promise<{ default: SeasonPiece }>>;

const LOADERS: Loaders = {
  'winter-2026': () => import('./winter-2026/season-winter-2026'),
  'spring-2027': () => import('./spring-2027/season-spring-2027'),
  summer: () => import('./summer/season-summer'),
  fall: () => import('./fall/season-fall'),
  ramadan: () => import('./ramadan/season-ramadan'),
};

const loading = new Map<SeasonId, Promise<boolean>>();
const loaded = new Set<SeasonId>();

/** Whether a season's piece is here. */
export function isSeasonReady(id: SeasonId): boolean {
  return loaded.has(id);
}

/** Whether a holiday's animations and pictures are here. */
export function isHolidayReady(holiday: Holiday): boolean {
  return SEASONS.some((season) => loaded.has(season.id) && season.holidays.some(({ id }) => id === holiday.id));
}

/** Fetches a season once. False when it could not be had (no connection): the next call tries again. */
export function loadSeason(id: SeasonId, loaders: Loaders = LOADERS): Promise<boolean> {
  const under = loading.get(id);
  if (under) return under;
  const attempt = loaders[id]()
    .then(({ default: piece }) => {
      registerPacks(piece.packs);
      registerScenes(piece.scenes);
      registerWins(piece.wins);
      loaded.add(id);
      keepOffline(id);
      return true;
    })
    .catch(() => {
      loading.delete(id);
      return false;
    });
  loading.set(id, attempt);
  return attempt;
}

/**
 * Has the service worker keep every season, also those that are off: any of them can then be switched on at once, with no
 * connection, and after the site has gone on to newer files. All together they are about a third of a megabyte.
 */
export function keepAllOffline(): void {
  for (const { id } of SEASONS) keepOffline(id);
}

/** On a first visit the piece is fetched before the service worker is at work, so tell it what to keep. */
function keepOffline(id: SeasonId): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then(
    (registration) => registration.active?.postMessage({ type: 'SEASON', id }),
    () => undefined,
  );
}
