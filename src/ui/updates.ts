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

/**
 * Pull the new version down: the service worker fetches the new files, then
 * the page reloads into them. Without a worker, a plain reload loads them.
 */
export async function installUpdate(
  reload: () => void = () => window.location.reload(),
  timeoutMs = 20_000,
): Promise<void> {
  const registration =
    'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
  if (!registration) {
    reload();
    return;
  }

  // The worker for each deploy calls skipWaiting and clients.claim, so the page
  // gets a new controller once the new files are saved.
  const switched = new Promise<void>((resolve) => {
    navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true });
    window.setTimeout(resolve, timeoutMs);
  });

  try {
    await registration.update();
  } catch {
    reload();
    return;
  }
  if (registration.installing || registration.waiting) await switched;
  reload();
}
