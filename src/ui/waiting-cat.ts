/**
 * The cat beside the buttons once a picture pack is done (owner, 2027-01-01), and over the note that a puzzle is not started yet: it sits, looks about to see what comes next, and now and
 * then washes its face, as the cat of the pause does (pause-poses.ts). With motion reduced it only sits.
 */
import { catLookFace } from './cat-looks';
import { inTurn } from './helper-cat';
import { SOFT, WASH, course, seen, type Moment } from './pause-poses';
import { catCoat, catSitSvg } from './pets';

export const WAITING_ACTS = ['next', 'wash', 'about', 'tilt'] as const;
export type WaitingAct = (typeof WAITING_ACTS)[number];

/** How long it sits still before the first thing, and between two, in ms. */
export const WAITING_WAIT = { first: 900, least: 1_800, most: 3_800 } as const;

export interface WaitingCatOptions {
  /** Motion is reduced: it only sits. */
  still: boolean;
  /** For tests: a wait of its own, and one thing that it does each time. */
  wait?: number;
  act?: WaitingAct;
}

/** Where it looks, from -1 to 1 (right and down are above 0), and how far its head leans, in degrees. */
export type Gaze = readonly [x: number, y: number, lean: number];

/** What it looks at, one after the other, and for how long. It looks at us before and after. The buttons are on its right as we see it. */
export const GAZES: Record<Exclude<WaitingAct, 'wash'>, readonly (readonly [Gaze, stay: number])[]> = {
  next: [
    [[1, -0.7, 4], 900],
    [[1, 0.3, 6], 800],
    [[0.5, 1, 3], 800],
  ],
  about: [
    [[-1, 0, -5], 900],
    [[1, -0.3, 5], 900],
  ],
  tilt: [[[0, -0.4, 13], 1300]],
};

const TURN = 240;
const BLINK = 90;
const SWAP = 160;

/** Puts the cat in `slot`. Gives back what takes it away. */
export function playWaitingCat(slot: HTMLElement, paint: number, options: WaitingCatOptions): () => void {
  const cat = document.createElement('div');
  cat.className = 'waiting-cat';
  cat.dataset.act = '';
  cat.innerHTML =
    `<div class="waiting-sitter">${catSitSvg(paint, 'calm', 'up', { face: catLookFace(25, 20, 13, catCoat(paint), 'awake') })}</div>` +
    `<div class="waiting-washer">${WASH.svg(paint)}</div>`;
  slot.replaceChildren(cat);
  const part = (name: string) => cat.querySelector<HTMLElement>(name)!;
  const [sitter, washer] = [part('.waiting-sitter'), part('.waiting-washer')];

  let timer = 0;
  let running: Animation[] = [];
  const play = (target: Element | null, frames: Keyframe[], duration: number, delay = 0, iterations = 1) => {
    if (target) running.push(target.animate(frames, { duration, delay, iterations, fill: iterations === 1 ? 'both' : 'none' }));
  };

  const look = (stops: (typeof GAZES)[keyof typeof GAZES]): number => {
    const us: Gaze = [0, 0, 0];
    const way: Moment<Gaze>[] = [[0, us, SOFT]];
    let now = 0;
    for (const [gaze, stay] of stops) {
      way.push([(now += TURN), gaze], [(now += stay), gaze, SOFT]);
    }
    way.push([(now += TURN), us]);
    // A slow blink at us, and it is done.
    const shut = now + 350 + BLINK;
    const total = shut + 2 * BLINK + 200;
    way.push([total, us]);
    play(sitter.querySelector('.cat-pupils'), course(total, way, ([x, y]) => ({ transform: `translate(${x * 1.4}px, ${y * 1.1}px)` })), total);
    play(sitter.querySelector('.pet-cat-face'), course(total, way, ([x, y, lean]) => ({ transform: `translate(${x}px, ${y * 0.7}px) rotate(${lean}deg)` })), total);
    const lids: Moment<number>[] = [[0, 1], [shut - BLINK, 1, SOFT], [shut, 0.1], [shut + BLINK, 0.1, SOFT], [shut + 2 * BLINK, 1], [total, 1]];
    play(sitter.querySelector('.cat-wide'), course(total, lids, (open) => ({ transform: `scaleY(${open})` })), total);
    return total;
  };
  const wash = (): number => {
    const total = WASH.move(washer, play);
    // The same cat in the same place: the one that sits stays until the other is all there.
    play(washer, course(total, [[0, 0], [SWAP, 1], [total - SWAP, 1], [total, 0]], seen), total);
    play(sitter, course(total, [[0, 1], [SWAP, 1], [SWAP, 0], [total - SWAP, 0], [total - SWAP, 1], [total, 1]], seen), total);
    return total;
  };

  const rest = inTurn(WAITING_ACTS);
  let first = true;
  const sitOn = () => {
    const { least, most } = WAITING_WAIT;
    const wait = options.wait ?? (first ? WAITING_WAIT.first : least + (most - least) * Math.random());
    timer = window.setTimeout(() => {
      // What is next comes first.
      const act = options.act ?? (first ? 'next' : rest.next().value);
      first = false;
      cat.dataset.act = act;
      const took = act === 'wash' ? wash() : look(GAZES[act]);
      timer = window.setTimeout(() => {
        for (const animation of running) animation.cancel();
        running = [];
        cat.dataset.act = '';
        sitOn();
      }, took + 20);
    }, wait);
  };
  if (!options.still) sitOn();

  return () => {
    window.clearTimeout(timer);
    for (const animation of running) animation.cancel();
    running = [];
    cat.remove();
  };
}
