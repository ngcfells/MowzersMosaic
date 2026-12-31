/**
 * Other faces for the painted animals (owner, 2026-12-31). Each is only the face, with soft edges, and lies over the animal's own
 * picture for a while: everything else of the animal goes on as it is. `on` is that picture, `box` the left, top, width and height
 * of the face in shares of it.
 */
import { animate } from './scenes';

interface Face {
  on: string;
  src: string;
  box: readonly [number, number, number, number];
}

const TABLE = {
  'grumpy-fright': { on: 'sprites/grumpy-crab.webp', src: 'sprites/sea/fright-grumpy.webp', box: [0.3382, 0.1786, 0.4526, 0.3333] },
  'pearl-fright': { on: 'sprites/pearl-crab.webp', src: 'sprites/sea/fright-pearl.webp', box: [0.2689, 0.2143, 0.4334, 0.3429] },
  'snail-startled': { on: 'sprites/snail-cat.webp', src: 'sprites/sea/mood-snail-startled.webp', box: [0.5048, 0.1593, 0.3405, 0.3709] },
  'snail-content': { on: 'sprites/snail-cat.webp', src: 'sprites/sea/mood-snail-content.webp', box: [0.5048, 0.1593, 0.3405, 0.3709] },
  'snail-sly': { on: 'sprites/snail-cat.webp', src: 'sprites/sea/mood-snail-sly.webp', box: [0.5048, 0.1593, 0.3405, 0.3709] },
  'grumpy-soft': { on: 'sprites/grumpy-crab.webp', src: 'sprites/sea/mood-grumpy-soft.webp', box: [0.3382, 0.1786, 0.4526, 0.3333] },
  'grumpy-smug': { on: 'sprites/grumpy-crab.webp', src: 'sprites/sea/mood-grumpy-smug.webp', box: [0.3382, 0.1786, 0.4526, 0.3333] },
  'grumpy-asleep': { on: 'sprites/grumpy-crab.webp', src: 'sprites/sea/mood-grumpy-asleep.webp', box: [0.3382, 0.1786, 0.4526, 0.3333] },
  'grumpy-closed': { on: 'sprites/grumpy-crab.webp', src: 'sprites/sea/mood-grumpy-closed.webp', box: [0.3382, 0.1786, 0.4526, 0.3333] },
  'pearl-pleased': { on: 'sprites/pearl-crab.webp', src: 'sprites/sea/mood-pearl-pleased.webp', box: [0.2689, 0.2143, 0.4334, 0.3429] },
  'pearl-closed': { on: 'sprites/pearl-crab.webp', src: 'sprites/sea/mood-pearl-closed.webp', box: [0.2689, 0.2143, 0.4334, 0.3429] },
  'hermit-fright': { on: 'sprites/sea/hermit.webp', src: 'sprites/sea/mood-hermit-fright.webp', box: [0.3672, 0.298, 0.2951, 0.4039] },
  'hermit-glad': { on: 'sprites/sea/hermit.webp', src: 'sprites/sea/mood-hermit-glad.webp', box: [0.3672, 0.298, 0.2951, 0.4039] },
  'hermit-closed': { on: 'sprites/sea/hermit.webp', src: 'sprites/sea/mood-hermit-closed.webp', box: [0.3672, 0.298, 0.2951, 0.4039] },
  'octo-wide': { on: 'sprites/sea/octopus.webp', src: 'sprites/sea/mood-octo-wide.webp', box: [0.3049, 0.2283, 0.4033, 0.315] },
  'octo-tender': { on: 'sprites/sea/octopus.webp', src: 'sprites/sea/mood-octo-tender.webp', box: [0.3049, 0.2283, 0.4033, 0.315] },
  'bar-brow': { on: 'sprites/fourth/octo-barkeep.webp', src: 'sprites/fourth/mood-bar-brow.webp', box: [0.3316, 0.2583, 0.3422, 0.1722] },
  'puffer-panic': { on: 'sprites/fourth/puffer.webp', src: 'sprites/fourth/mood-puffer-panic.webp', box: [0.473, 0.2683, 0.527, 0.5244] },
  'cat-narrow': { on: 'sprites/fourth/cat-helmet.webp', src: 'sprites/fourth/mood-cat-narrow.webp', box: [0.0619, 0.1991, 0.4756, 0.1528] },
  'cuttle-1-shock': { on: 'sprites/fourth/cuttle-1.webp', src: 'sprites/fourth/mood-cuttle-1-shock.webp', box: [0.6032, 0.1762, 0.1931, 0.2759] },
  'cuttle-2-shock': { on: 'sprites/fourth/cuttle-2.webp', src: 'sprites/fourth/mood-cuttle-2-shock.webp', box: [0.6032, 0.1762, 0.1931, 0.2759] },
  'cuttle-3-shock': { on: 'sprites/fourth/cuttle-3.webp', src: 'sprites/fourth/mood-cuttle-3-shock.webp', box: [0.6032, 0.1762, 0.1931, 0.2759] },
  'beagle-happy': { on: 'sprites/fourth/dog-beagle.webp', src: 'sprites/fourth/mood-beagle-happy.webp', box: [0.199, 0.1599, 0.801, 0.3117] },
  'bulldog-happy': { on: 'sprites/fourth/dog-bulldog.webp', src: 'sprites/fourth/mood-bulldog-happy.webp', box: [0.1, 0.113, 0.8421, 0.4029] },
  'corgi-happy': { on: 'sprites/fourth/dog-corgi.webp', src: 'sprites/fourth/mood-corgi-happy.webp', box: [0.1, 0.2436, 0.8421, 0.3324] },
  'captain-happy': { on: 'sprites/fourth/dog-captain.webp', src: 'sprites/fourth/mood-captain-happy.webp', box: [0.1957, 0.1292, 0.8043, 0.3923] },
  'kitten-robe-unmoved': { on: 'sprites/fourth/kitten-robe.webp', src: 'sprites/fourth/mood-kitten-robe-unmoved.webp', box: [0.3047, 0.1836, 0.543, 0.2829] },
  'kitten-robe-2-unmoved': { on: 'sprites/fourth/kitten-robe-2.webp', src: 'sprites/fourth/mood-kitten-robe-2-unmoved.webp', box: [0.3035, 0.1836, 0.5447, 0.2829] },
  'kitten-bat-unmoved': { on: 'sprites/fourth/kitten-bat.webp', src: 'sprites/fourth/mood-kitten-bat-unmoved.webp', box: [0.2773, 0.1588, 0.6445, 0.3027] },
  'round-panic': { on: 'sprites/sea/puffer-round.webp', src: 'sprites/sea/mood-round-panic.webp', box: [0.4433, 0.1322, 0.5433, 0.4545] },
} as const satisfies Record<string, Face>;

export type Mood = keyof typeof TABLE;
export const MOODS: Record<Mood, Face> = TABLE;

/** Lays the face over each picture of that animal in `root`, from `from` to `to`. */
export function showMood(root: ParentNode, mood: Mood, from: number, to: number): void {
  const { on, src, box } = MOODS[mood];
  const ms = Math.max(300, to - from);
  for (const own of root.querySelectorAll<HTMLImageElement>(`img[src="${on}"]`)) {
    const cover = document.createElement('div');
    cover.className = 'mood-face';
    // An animal in another color, or of which only a part is seen, is so with its new face too.
    cover.style.filter = own.style.filter;
    cover.style.clipPath = own.style.clipPath;
    const [left, top, width, height] = box.map((share) => `${(share * 100).toFixed(2)}%`);
    cover.innerHTML = `<img src="${src}" alt="" draggable="false" style="position:absolute;left:${left};top:${top};width:${width};height:${height};max-width:none;filter:none">`;
    own.after(cover);
    animate(cover, [{ opacity: 0 }, { opacity: 1, offset: 60 / ms }, { opacity: 1, offset: 1 - 160 / ms }, { opacity: 0 }], from, ms);
  }
}
