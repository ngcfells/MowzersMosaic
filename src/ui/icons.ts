import calendar from '../assets/icons/calendar.svg?raw';
import bookmark from '../assets/icons/bookmark.svg?raw';
import flag from '../assets/icons/flag.svg?raw';
import star from '../assets/icons/star.svg?raw';
import closeMark from '../assets/icons/cross-mark.svg?raw';
import checkMark from '../assets/icons/check-mark.svg?raw';
import help from '../assets/icons/help.svg?raw';
import hearingDisabled from '../assets/icons/hearing-disabled.svg?raw';
import musicalNotes from '../assets/icons/musical-notes.svg?raw';
import palette from '../assets/icons/palette.svg?raw';
import settingsKnobs from '../assets/icons/settings-knobs.svg?raw';
import soundOn from '../assets/icons/sound-on.svg?raw';
import trophy from '../assets/icons/trophy.svg?raw';

const ICONS: Record<string, string> = {
  calendar,
  bookmark,
  flag,
  star,
  music: musicalNotes,
  sound: soundOn,
  'sound-off': hearingDisabled,
  palette,
  trophy,
  settings: settingsKnobs,
  check: checkMark,
  close: closeMark,
  help,
};

function cleanSvg(source: string): string {
  return source
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<svg\b/, '<svg class="icon-svg" aria-hidden="true" focusable="false"')
    .replace(/\sfill="#[0-9a-fA-F]{3,6}"/g, ' fill="currentColor"')
    .replace(/\sstroke="#[0-9a-fA-F]{3,6}"/g, ' stroke="currentColor"');
}

export function iconSvg(name: string): string {
  return cleanSvg(ICONS[name] ?? help);
}

export function setIcon(element: Element, name: string): void {
  element.innerHTML = iconSvg(name);
}

export function hydrateIcons(root: ParentNode = document): void {
  for (const slot of root.querySelectorAll<HTMLElement>('[data-icon]')) {
    const name = slot.dataset.icon ?? 'help';
    slot.innerHTML = iconSvg(name);
  }
}
