import { letVersionGo } from './own-version';

/** The version this copy of the app was built as, stamped by vite.config.ts. */
export const APP_VERSION: string = import.meta.env.VITE_APP_VERSION ?? 'dev';
export const APP_BUILT_AT: string = import.meta.env.VITE_APP_BUILT_AT ?? '';

export interface VersionInfo {
  version: string;
  builtAt: string;
}

export type UpdateCheck =
  | { status: 'latest'; remote: VersionInfo }
  | { status: 'available'; remote: VersionInfo }
  | { status: 'unreachable' };

export type UpdateNoticeState = 'idle' | 'latest' | 'downloading';

export interface UpdateNotice {
  text: string;
  state: UpdateNoticeState;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "13 Dec 2026" from an ISO time, or an empty string if it cannot be read. */
export function formatBuildDate(iso: string): string {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${MONTHS[date.getMonth()] ?? ''} ${date.getFullYear()}`;
}

/** A short label such as "version b4d376d, 13 Dec 2026". */
export function versionLabel(info: VersionInfo): string {
  const date = formatBuildDate(info.builtAt);
  return date ? `version ${info.version}, ${date}` : `version ${info.version}`;
}

function readVersion(value: unknown): VersionInfo | null {
  if (!value || typeof value !== 'object') return null;
  const { version, builtAt } = value as Record<string, unknown>;
  if (typeof version !== 'string' || !/^[0-9A-Za-z._-]{1,40}$/.test(version)) return null;
  return { version, builtAt: typeof builtAt === 'string' ? builtAt : '' };
}

/**
 * Ask the server this page came from (GitHub Pages for the live copy) which
 * version it has now. Never throws: no connection or a bad answer is "unreachable".
 */
export async function checkForUpdate(
  current: string = APP_VERSION,
  fetchImpl: typeof fetch = fetch,
  url = 'version.json',
): Promise<UpdateCheck> {
  try {
    const response = await fetchImpl(`${url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) return { status: 'unreachable' };
    const remote = readVersion(await response.json());
    if (!remote) return { status: 'unreachable' };
    return { status: remote.version === current ? 'latest' : 'available', remote };
  } catch {
    return { status: 'unreachable' };
  }
}

/** The line and colour state to show under Check for updates. */
export function updateNotice(result: UpdateCheck, current: VersionInfo): UpdateNotice {
  if (result.status === 'unreachable') {
    return {
      text: `Could not reach the update site. Check your connection and try again. You have ${versionLabel(current)}.`,
      state: 'idle',
    };
  }
  if (result.status === 'latest') {
    return {
      text: `You have the latest ${versionLabel(result.remote)}.`,
      state: 'latest',
    };
  }
  return {
    text: `Downloading ${versionLabel(result.remote)}… The app restarts when it is ready, and your puzzle stays.`,
    state: 'downloading',
  };
}

function refreshWorkerCache(worker: ServiceWorker, timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof MessageChannel === 'undefined') {
      resolve(false);
      return;
    }
    const channel = new MessageChannel();
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      channel.port1.close();
      resolve(ok);
    };
    const timer = window.setTimeout(() => finish(false), timeoutMs);
    channel.port1.onmessage = (event) => {
      const data = (event.data ?? null) as { ok?: unknown } | null;
      finish(data?.ok === true);
    };
    try {
      worker.postMessage({ type: 'UPDATE' }, [channel.port2]);
    } catch {
      finish(false);
    }
  });
}

const GOING_KEY = 'mosaic-plus-updating';

/** The version an update is on its way to, over the reload, and how often it was tried. */
function going(value?: { version: string; tries: number } | null): { version: string; tries: number } | null {
  try {
    if (value === null) sessionStorage.removeItem(GOING_KEY);
    else if (value) sessionStorage.setItem(GOING_KEY, JSON.stringify(value));
    const kept = JSON.parse(sessionStorage.getItem(GOING_KEY) ?? 'null') as { version?: unknown; tries?: unknown } | null;
    return typeof kept?.version === 'string' && typeof kept.tries === 'number' ? { version: kept.version, tries: kept.tries } : null;
  } catch {
    // Private browsing: the update is still made, only not checked after it.
    return null;
  }
}

const atMost = <T>(work: Promise<T>, ms: number): Promise<T | undefined> => Promise.race([work.catch(() => undefined), new Promise<undefined>((resolve) => window.setTimeout(resolve, ms))]);

/** The worker that is on its way in, once it is installed; undefined when there is none. */
function whenInstalled(registration: ServiceWorkerRegistration): Promise<ServiceWorker | undefined> {
  const worker = registration.installing;
  if (!worker) return Promise.resolve(registration.waiting ?? undefined);
  return new Promise((resolve) => {
    const look = () => {
      if (worker.state === 'installing') return;
      worker.removeEventListener('statechange', look);
      resolve(registration.waiting ?? undefined);
    };
    worker.addEventListener('statechange', look);
    look();
  });
}

/**
 * Pull the newest version down, only after Check for updates is pressed. The service worker fetches the files into its
 * cache, then the page reloads into them. Without a worker, a plain reload loads them.
 *
 * A change of sw.js itself brings a new worker, which waits with the files of the day it came. It is let in first, and then
 * has to fetch the files like any other: otherwise the page came back as the version of that day, and Check for updates
 * had to be pressed again (owner, 2026-12-23).
 */
export async function installUpdate(
  version = '',
  reload: () => void = () => window.location.reload(),
  timeoutMs = 20_000,
): Promise<void> {
  if (version) going({ version, tries: (going()?.tries ?? 0) + 1 });
  const leave = async () => {
    // Past the browser's own copy of the page, which may be ten minutes old.
    await atMost(fetch('./', { cache: 'reload' }).then((response) => response.text()), timeoutMs / 2);
    await letVersionGo();
    reload();
  };
  if (!('serviceWorker' in navigator)) {
    await leave();
    return;
  }
  let registration: ServiceWorkerRegistration | undefined;
  try {
    registration = await navigator.serviceWorker.getRegistration();
  } catch {
    registration = undefined;
  }
  if (!registration) {
    await leave();
    return;
  }

  await atMost(registration.update(), timeoutMs / 2);
  const waiting = await atMost(whenInstalled(registration), timeoutMs);
  if (waiting) {
    const switched = new Promise<void>((resolve) => {
      navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true });
      window.setTimeout(resolve, timeoutMs / 2);
    });
    waiting.postMessage({ type: 'SKIP_WAITING' });
    await switched;
  }
  const worker = registration.active;
  if (worker) await refreshWorkerCache(worker, timeoutMs);
  await letVersionGo();
  reload();
}

/** After the reload of an update: when this is not the version it went for, it is tried once more, with no press. */
export async function finishUpdate(current: string = APP_VERSION, install: typeof installUpdate = installUpdate): Promise<void> {
  const target = going();
  if (!target) return;
  if (target.version === current || target.tries >= 2) {
    going(null);
    return;
  }
  const result = await checkForUpdate(current);
  if (result.status === 'available') await install(result.remote.version);
  else going(null);
}
