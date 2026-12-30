/**
 * One look for whatever a text names (owner, 2026-12-30), with the name as it is on the screen, capitals too:
 * - [Puzzle packs]: a thing to press or to turn on, as a menu item, a button or a switch: bold and italic (class `thing`).
 * - *Accessibility*: Settings, or an area of it: bold.
 * - {menu}, {settings}, {calendar}: the icon to look for.
 * Game Information has the same in its HTML: `<strong class="thing">` and `<strong>`.
 */
import { iconSvg } from './icons';

const ICONS: Record<string, () => string> = {
  menu: () =>
    '<svg viewBox="0 0 20 16" aria-hidden="true" focusable="false"><path d="M2 2h16M2 8h16M2 14h16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>',
  settings: () => iconSvg('settings'),
  calendar: () => iconSvg('calendar'),
};

const PARTS = /\[([^\]]+)\]|\*([^*]+)\*|\{(\w+)\}/g;

/** The words alone. */
export const plainWords = (text: string): string => text.replace(PARTS, (_, thing?: string, area?: string) => thing ?? area ?? '').replace(/ {2,}/g, ' ');

/** The names in a text: things and areas. */
export const namesIn = (text: string): { things: string[]; areas: string[]; icons: string[] } => {
  const found = [...text.matchAll(PARTS)];
  return { things: found.flatMap(([, thing]) => thing ?? []), areas: found.flatMap(([, , area]) => area ?? []), icons: found.flatMap(([, , , icon]) => icon ?? []) };
};

export const hasIcon = (name: string): boolean => Object.hasOwn(ICONS, name);

export function writeNamed(place: HTMLElement, text: string): void {
  place.replaceChildren();
  let at = 0;
  for (const match of text.matchAll(PARTS)) {
    const [whole, thing, area, icon] = match;
    place.append(text.slice(at, match.index));
    at = match.index + whole.length;
    const part = document.createElement(icon ? 'span' : 'strong');
    if (icon) {
      part.className = 'named-icon';
      part.innerHTML = ICONS[icon]?.() ?? '';
    } else {
      part.textContent = thing ?? area!;
      if (thing) part.className = 'thing';
    }
    place.append(part);
  }
  place.append(text.slice(at));
}
