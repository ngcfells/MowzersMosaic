/** What the kinara (kinara.ts), the menorah (menorah.ts) and the Yule fire (yule-wins.ts) share: flames and the words above. */
import { animate } from '../../ui/scenes';

export const FLAME_SVG =
  '<svg viewBox="0 0 20 34" aria-hidden="true" focusable="false">' +
  '<path d="M10 1 C11 9 18 14 18 23 C18 30 14.4 33 10 33 C5.6 33 2 30 2 23 C2 15 9 11 10 1 Z" fill="#f5a623"/>' +
  '<path d="M10 13 C11 18 14.6 21 14.6 26 C14.6 30 12.6 32 10 32 C7.4 32 5.4 30 5.4 26 C5.4 21 9.4 19 10 13 Z" fill="#fff0b0"/></svg>';

/** A flame catches and then flickers until `until`, each `index` a little out of step with the others. */
export function lightFlame(flame: HTMLElement, at: number, until: number, index: number): void {
  flame.innerHTML = FLAME_SVG;
  animate(flame, [{ opacity: 0, scale: '0.2' }, { opacity: 1, scale: '1.25', offset: 0.6 }, { opacity: 1, scale: '1' }], at, 420, 'ease-out');
  animate(
    flame.firstElementChild!,
    [{ transform: 'scaleY(1) skewX(0deg)' }, { transform: 'scaleY(1.07) skewX(2.5deg)' }, { transform: 'scaleY(0.95) skewX(-2deg)' }, { transform: 'scaleY(1) skewX(0deg)' }],
    at,
    620 + ((index * 97) % 240),
    'ease-in-out',
    Math.ceil((until - at) / 620),
  );
}

/** Words on a card of their own, `y` pixels down the page, from one moment to another. */
export function showWords(group: HTMLElement, y: number, title: string, line: string, from: number, to: number, look = ''): void {
  const card = document.createElement('div');
  card.className = `season-words ${look}`.trim();
  card.style.top = `${y.toFixed(1)}px`;
  const name = document.createElement('strong');
  name.textContent = title;
  card.append(name);
  if (line) {
    const more = document.createElement('span');
    more.textContent = line;
    card.append(more);
  }
  group.append(card);
  const soft = Math.min(0.2, 140 / (to - from));
  animate(card, [{ opacity: 0 }, { opacity: 1, offset: soft }, { opacity: 1, offset: 1 - soft }, { opacity: 0 }], from, to - from);
}
