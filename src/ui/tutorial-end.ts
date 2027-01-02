/** The last page of the tutorial: what to do next (owner, 2026-12-27). */
import type { TutorialPage, WayOn } from './tutorial';

const WAYS: readonly { way: WayOn | 'practice'; label: string }[] = [
  // First, and in color: what it shows is nowhere in the tutorial (TAF, 2027-01-02).
  { way: 'tour', label: 'Tour the puzzle screen and options' },
  { way: 'practice', label: 'Play another tutorial puzzle' },
  { way: 'puzzle', label: 'Get started with a puzzle' },
  { way: 'choose', label: 'Choose puzzle size and difficulty' },
  { way: 'about', label: 'More about Mowzer’s Mosaic' },
  { way: 'credits', label: 'Credits' },
];

export const NEXT_WAYS: TutorialPage = {
  html: `
    <p class="tutorial-ways-title">What would you like to do next?</p>
    <div class="tutorial-ways">${WAYS.map(({ way, label }, nr) => `<button class="button ${nr ? 'secondary' : 'primary'}" type="button" data-way="${way}">${label}</button>`).join('')}</div>`,
  ownButton: true,
  play(sheet, app, done) {
    sheet.classList.add('is-ways');
    sheet.addEventListener('click', ({ target }) => {
      const way = (target as Element).closest<HTMLElement>('[data-way]')?.dataset.way as (typeof WAYS)[number]['way'] | undefined;
      if (way === 'practice') done();
      else if (way) app.goOn(way);
    });
    return { stop: () => undefined };
  },
};
