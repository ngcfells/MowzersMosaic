/**
 * Fetches the scenes of the daily specials, a month at a time, as the seasons are fetched (seasons/load.ts). The files are
 * called season-daily-<month>, so that the service worker keeps them by the rule it has (public/sw.js). This month's and
 * the next one's are kept for offline play, not the whole year's.
 */
import type * as Kit from './season-kit-daily';
import type { DailyPiece, DayScene } from './season-kit-daily';
import { specialOf } from './index';

type Loaders = Readonly<Record<string, () => Promise<{ default: DailyPiece }>>>;

/** Only the pieces that are built. A day without scenes gets the usual animations, and its name. */
const LOADERS: Loaders = {
  '01': () => import('./01/season-daily-01'),
  '02': () => import('./02/season-daily-02'),
  '03': () => import('./03/season-daily-03'),
  '04': () => import('./04/season-daily-04'),
  '05': () => import('./05/season-daily-05'),
  '06': () => import('./06/season-daily-06'),
  '07': () => import('./07/season-daily-07'),
  '08': () => import('./08/season-daily-08'),
  '09': () => import('./09/season-daily-09'),
  '10': () => import('./10/season-daily-10'),
  '11': () => import('./11/season-daily-11'),
  '12': () => import('./12/season-daily-12'),
  moving: () => import('./moving/season-daily-moving'),
};

const loading = new Map<string, Promise<boolean>>();
const scenes = new Map<string, DayScene>();
let kit: typeof Kit | null = null;

/** A day's scenes and the parts box that plays them, once they are here. */
export function sceneOf(key: string): { scene: DayScene; kit: typeof Kit } | null {
  const scene = scenes.get(key);
  return scene && kit ? { scene, kit } : null;
}

/** Fetches a piece once. False when there is none, or it could not be had: the next call tries again. */
export function loadDaily(piece: string, loaders: Loaders = LOADERS): Promise<boolean> {
  const loader = Object.hasOwn(loaders, piece) ? loaders[piece] : undefined;
  if (!loader) return Promise.resolve(false);
  const under = loading.get(piece);
  if (under) return under;
  const attempt = Promise.all([loader(), import('./season-kit-daily')])
    .then(([{ default: days }, parts]) => {
      kit = parts;
      for (const [key, scene] of Object.entries(days)) scenes.set(key, scene);
      keep(piece);
      return true;
    })
    .catch(() => {
      loading.delete(piece);
      return false;
    });
  loading.set(piece, attempt);
  return attempt;
}

/** The pieces the next 31 days need. */
export function piecesFrom(now: Date): string[] {
  const days = Array.from({ length: 31 }, (_, index) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + index));
  return [...new Set(days.map((day) => specialOf(day).piece))];
}

export function keepDailyOffline(now: Date = new Date()): void {
  for (const piece of piecesFrom(now)) if (Object.hasOwn(LOADERS, piece)) keep(piece);
}

function keep(piece: string): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then(
    (registration) => registration.active?.postMessage({ type: 'SEASON', id: `daily-${piece}` }),
    () => undefined,
  );
}
