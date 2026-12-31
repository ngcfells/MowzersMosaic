/**
 * One look for whatever a text names (owner, 2026-12-30), with the name as it is on the screen, capitals too:
 * - [Puzzle packs]: a thing to press or to turn on, as a menu item, a button or a switch: bold and italic (class `thing`).
 * - *Accessibility*: Settings, or an area of it: bold.
 * - {menu}, {settings}, {calendar}: the icon to look for.
 * - _Mowzer’s Mosaic_: the title of an app: italic and a little bolder (class `app-title`; owner, 2026-12-31).
 * Game Information has the same in its HTML: `<strong class="thing">` and `<strong>`.
 */
import { iconSvg } from './icons';

const ICONS: Record<string, () => string> = {
  menu: () =>
    '<svg viewBox="0 0 20 16" aria-hidden="true" focusable="false"><path d="M2 2h16M2 8h16M2 14h16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>',
  settings: () => iconSvg('settings'),
  calendar: () => iconSvg('calendar'),
};

const PARTS = /\[([^\]]+)\]|\*([^*]+)\*|\{(\w+)\}|_([^_]+)_/g;

/** The words alone. */
export const plainWords = (text: string): string => text.replace(PARTS, (_, thing?: string, area?: string, _icon?: string, title?: string) => thing ?? area ?? title ?? '').replace(/ {2,}/g, ' ');

/** The names in a text: things and areas. */
export const namesIn = (text: string): { things: string[]; areas: string[]; icons: string[] } => {
  const found = [...text.matchAll(PARTS)];
  return { things: found.flatMap(([, thing]) => thing ?? []), areas: found.flatMap(([, , area]) => area ?? []), icons: found.flatMap(([, , , icon]) => icon ?? []) };
};

export const hasIcon = (name: string): boolean => Object.hasOwn(ICONS, name);

/** How to get to what a name stands for, if it is a place. */
export type Way = (name: string) => (() => void) | undefined;

/**
 * A name of a place is a link to it, and looks as any other name does (owner, 2026-12-30). It is bold, so that it does not stand out
 * by its color alone, and a screen reader says that it is a link.
 */
function link(name: HTMLElement, way: Way): void {
  const go = way(name.textContent!.replace(/\s+/g, ' ').trim());
  if (!go) return;
  name.classList.add('named-link');
  name.setAttribute('role', 'link');
  name.tabIndex = 0;
  name.addEventListener('click', go);
  name.addEventListener('keydown', ({ key }) => {
    if (key === 'Enter') go();
  });
}

/** The same for the names in the page itself. */
export function linkNames(place: HTMLElement, way: Way): void {
  for (const name of place.querySelectorAll<HTMLElement>('strong:not([id])')) link(name, way);
}

export function writeNamed(place: HTMLElement, text: string, way: Way = () => undefined): void {
  place.replaceChildren();
  let at = 0;
  for (const match of text.matchAll(PARTS)) {
    const [whole, thing, area, icon, title] = match;
    place.append(text.slice(at, match.index));
    at = match.index + whole.length;
    const part = document.createElement(icon ? 'span' : title ? 'cite' : 'strong');
    if (icon) {
      part.className = 'named-icon';
      part.innerHTML = ICONS[icon]?.() ?? '';
    } else if (title) {
      part.className = 'app-title';
      part.textContent = title;
    } else {
      part.textContent = thing ?? area!;
      if (thing) part.className = 'thing';
      link(part, way);
    }
    place.append(part);
  }
  place.append(text.slice(at));
}
