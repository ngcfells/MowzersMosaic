/** The wind-up mouse of the pause and of the Hint reminders, and the paws of a cat that dreams. Original artwork. */

/** A felt mouse on wheels, seen from the side: it faces right, and stands on the bottom edge of its box. 48 x 26. */
export const TOY_MOUSE =
  '<svg viewBox="0 0 48 26" aria-hidden="true" focusable="false"><g stroke="#4a4f57" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M12 17 C5 18 6 9 1 11" fill="none" stroke="#b5574d" stroke-width="1.8"/>' +
  '<path d="M11 21 C8 9 20 4 29 7 C37 9.500 43 15 46 19 C46 21 45 21.500 43 21.500 H13 Z" fill="#aeb6c2" stroke-width="1.6"/>' +
  '<path d="M17 11 l3 2 M21 8.500 l3 2" stroke="#e08a2c" stroke-width="1.500"/>' +
  '<circle cx="29" cy="8" r="5" fill="#aeb6c2" stroke-width="1.500"/><circle cx="29" cy="8" r="2.600" fill="#e9a3ad" stroke="none"/>' +
  '<circle cx="37.500" cy="14.500" r="1.500" fill="#1d1b19" stroke="none"/><circle cx="46" cy="19" r="1.700" fill="#d8707e" stroke="none"/>' +
  '<circle cx="19" cy="22" r="3.200" fill="#d9574c" stroke-width="1.400"/><circle cx="36" cy="22" r="3.200" fill="#d9574c" stroke-width="1.400"/></g></svg>';

/** The same with a key in its back (`wind-key`). */
export const WIND_UP_MOUSE = TOY_MOUSE.replace(
  '<path d="M11 21',
  '<g class="wind-key" stroke-width="1.6"><path d="M19 9 V1" stroke-width="2.4"/><path d="M19 1 C12 3 11 -6 19 -3 C27 -6 26 3 19 1 Z" fill="#e2b23c"/></g><path d="M11 21',
);

/** One swing there and back, by so many degrees. */
export const swayFrames = (turn: number): Keyframe[] => [-turn, turn, -turn].map((angle) => ({ rotate: `${angle}deg`, easing: 'ease-in-out' }));

type Play = (target: Element | null, frames: Keyframe[], duration: number, delay?: number, iterations?: number) => void;

/** The paws of a cat asleep that was drawn with `looks` (catAsleepSvg) wiggle, and its head sways a little. Gives back how long that takes, in ms. */
export function dreamPaws(sleeper: Element, play: Play): number {
  for (const [index, paw] of [...sleeper.querySelectorAll('.nap-paw')].entries()) {
    for (const start of [200, 1700]) play(paw, [{ transform: 'none' }, { transform: `translate(${index === 0 ? -2.4 : 2.4}px, -1.2px)`, easing: 'ease-in-out' }, { transform: 'none' }], 230, start + index * 115, 4);
  }
  for (const start of [300, 1800]) play(sleeper.querySelector('.nap-head'), swayFrames(1.6), 400, start, 2);
  return 3200;
}
