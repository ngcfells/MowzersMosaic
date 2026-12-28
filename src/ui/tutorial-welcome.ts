/**
 * Page 1 of the tutorial (owner, 2026-12-27): what the game is, a cat asleep, and one button. At a press of it the cat wakes,
 * stretches, and leaps off the right side of the screen; then comes page 2.
 */
import { catSideSvg, type FaceCoat } from './pets';
import { catAsleepSvg } from './quiet-cats';
import { clamp } from './sweep';
import type { TutorialPage } from './tutorial';

/** What the cat does when it is woken, in ms: up on its paws, a long stretch, round to the right, down to spring. */
const WAKE = { rise: 260, stretch: 520, turn: 220, crouch: 240 } as const;
/** The leap: so many cat lengths a second, and so many of its heights up. */
const LEAP_PACE = 2.8;
const LEAP_HEIGHT = 0.9;
const LEAP_STEPS = 14;

/** The cat facing left (-1) or right (1), so much longer and higher than it is, moved and tilted. */
const pose = (facing: number, long = 1, high = 1, x = 0, y = 0, tilt = 0) =>
  `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scale(${(facing * long).toFixed(3)}, ${high})`;

/** Wakes the cat in `bed` and sends it past the right edge of `stage`. Gives back how long that takes, in ms. */
function wakeCat(bed: HTMLElement, stage: HTMLElement, paint: number | FaceCoat): number {
  const { left, top, width, height } = bed.getBoundingClientRect();
  const room = stage.getBoundingClientRect();
  const sleeper = bed.firstElementChild!;
  const cat = document.createElement('div');
  cat.className = 'tutorial-cat-awake';
  cat.innerHTML = catSideSvg(paint);
  bed.append(cat);

  const far = room.right - left + width * 0.3;
  // Its head stays under the title, where there is little room over it (a phone on its side).
  const high = clamp(top - room.top - height * 0.25, 0, height * LEAP_HEIGHT);
  const leap = Math.round(clamp((far / (width * LEAP_PACE)) * 1000, 420, 1100));
  const ground = WAKE.rise + WAKE.stretch + WAKE.turn + WAKE.crouch;
  const total = ground + leap;
  const at = (ms: number) => ms / total;
  sleeper.animate([{ opacity: 1 }, { opacity: 0 }], { duration: WAKE.rise, fill: 'forwards' });
  const frames: Keyframe[] = [
    // It sleeps with its head to the left, and gets up that way.
    { offset: 0, transform: pose(-1, 1.04, 0.8), opacity: 0, easing: 'ease-out' },
    { offset: at(WAKE.rise), transform: pose(-1), opacity: 1, easing: 'ease-in-out' },
    { offset: at(WAKE.rise + WAKE.stretch * 0.6), transform: pose(-1, 1.16, 0.86), opacity: 1, easing: 'ease-in-out' },
    { offset: at(WAKE.rise + WAKE.stretch), transform: pose(-1), opacity: 1, easing: 'ease-in-out' },
    { offset: at(WAKE.rise + WAKE.stretch + WAKE.turn), transform: pose(1), opacity: 1, easing: 'ease-out' },
  ];
  for (let step = 0; step <= LEAP_STEPS; step += 1) {
    const part = step / LEAP_STEPS;
    frames.push({
      offset: Math.min(1, at(ground + leap * part)),
      transform:
        step === 0
          ? pose(1, 1.06, 0.8)
          : pose(1, 1.06, 1, far * part, -4 * part * (1 - part) * high, -24 + 48 * part),
      opacity: 1,
    });
  }
  cat.animate(frames, { duration: total, fill: 'both' });
  // Hind legs out behind, front legs out before.
  for (const [index, leg] of [...cat.querySelectorAll('.pet-leg')].entries()) {
    leg.animate([{ rotate: '0deg' }, { rotate: index % 2 === 0 ? '46deg' : '-50deg' }], {
      duration: 160,
      delay: ground,
      easing: 'ease-out',
      fill: 'both',
    });
  }
  return total;
}

export const WELCOME: TutorialPage = {
  html: `
    <div class="tutorial-intro">
      <p><strong>Mowzer’s Mosaic</strong> is a puzzle game. It can go from simply counting tile clues on “Relaxing” to stretching your logic skills on harder settings.</p>
      <p>The goal is to solve all the puzzle ‘clues’ so that the surrounding area meets the filled number of tiles.</p>
    </div>
    <div class="tutorial-cat" role="img" aria-label="A cat, fast asleep"></div>
    <button class="button primary tutorial-start" type="button">Let’s get started!</button>`,
  ownButton: true,
  play(sheet, game, done) {
    sheet.classList.add('is-welcome');
    const bed = sheet.querySelector<HTMLElement>('.tutorial-cat')!;
    const { paint } = game.cat();
    bed.innerHTML = `<div class="tutorial-cat-asleep">${catAsleepSvg(paint)}</div>`;
    let timer: number | undefined;
    sheet.querySelector('.tutorial-start')!.addEventListener('click', () => {
      // A second press while the cat is on its way does nothing.
      if (timer !== undefined) return;
      const wait = game.still() ? 0 : wakeCat(bed, sheet.parentElement!, paint);
      timer = window.setTimeout(done, wait);
    });
    return { stop: () => window.clearTimeout(timer) };
  },
};
