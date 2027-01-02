/**
 * The pause (owner, 2026-12-28): a press on the timer stops the clock and fades the puzzle out, and a cat naps in its place, as
 * large as the one on page 1 of the tutorial, another one each time. Every 10 to 20 seconds it does something small, and sleeps on. With motion reduced it
 * only sleeps. It lies to the left or to the right, by chance (owner, 2026-12-31): the whole scene is one drawing, and `is-mirrored` on it shows
 * it the other way round. So every move here is written for the cat that looks to the left.
 */
import { inTurn } from './helper-cat';
import { catArm, catCoat, catSideSvg, catSitSvg, jingleBallSvg, type FaceCoat } from './pets';
import { SOFT, WASH, course, seen, type Moment, type Pose } from './pause-poses';
import { NAP_TAILS, catAsleepSvg } from './quiet-cats';
import { RIBBON } from './ribbon-pose';
import { clamp } from './sweep';
import { TOY_MOUSE, dreamPaws, swayFrames } from './toy-mouse';

/** From the start of one thing it does to the start of the next, in ms, with at least so much sleep between them. */
export const PAUSE_WAIT = { least: 10_000, most: 20_000, sleep: 4_000 } as const;

/** How long it takes to get up, and to lie down again. */
const RISE = 300;
const SETTLE = 420;

export const PAUSE_ACTS = ['yawn', 'stretch', 'lick', 'ball', 'stroll', 'dream', 'turn', 'peek', 'wash', 'ribbon', 'blep', 'flick', 'glance', 'shake', 'mouse', 'about'] as const;
export type PauseAct = (typeof PAUSE_ACTS)[number];

/** How long it sleeps after something that took `took` ms. */
export function sleepAfter(took: number, random: () => number = Math.random): number {
  const { least, most, sleep } = PAUSE_WAIT;
  return Math.max(sleep, least + (most - least) * random() - took);
}

export interface PauseCatOptions {
  /** Motion is reduced: it only sleeps. */
  still: boolean;
  /** For tests: a wait of its own, and one thing that it does each time. */
  wait?: number;
  act?: PauseAct;
  /** For tests: which cat it is, by its place in `PAUSE_COATS`. */
  coat?: number;
  /** Which way it lies at first; else by chance. */
  mirrored?: boolean;
}

/** The things that it does as another drawing, with moves of its own. */
const POSES = { wash: WASH, ribbon: RIBBON } as const satisfies Partial<Record<PauseAct, Pose>>;

/** The sitting cat with one paw at its mouth. */
function licking(coat: FaceCoat, paint: number | FaceCoat): string {
  return catSitSvg(paint, 'happy', 'up', { front: 'left' }).replace(
    /<\/svg>$/,
    '<path class="pause-tongue" d="M23.4 26 C23.2 30.4 27.4 30.4 27.2 26 Z" fill="#ef8f9b" stroke="#a84f5b" stroke-width="0.7"/>' +
      `<g class="pause-limb">${catArm(coat, [33.6, 35.6], [27.6, 31.4], { elbow: [37.4, 43] })}</g></svg>`,
  );
}

/** Puts the cat to sleep in `stage`. Gives back what takes it away. */
export function playPauseCat(stage: HTMLElement, paint: number | FaceCoat, options: PauseCatOptions): () => void {
  const coat = catCoat(paint);
  const cat = document.createElement('div');
  cat.className = 'pause-cat';
  cat.dataset.act = '';
  cat.classList.toggle('is-mirrored', options.mirrored ?? Math.random() < 0.5);
  cat.innerHTML =
    `<div class="pause-sleeper">${catAsleepSvg(paint, ['asleep', 'yawn', 'peek', 'drowsy', 'blep', 'awake'])}</div>` +
    `<div class="pause-walker">${catSideSvg(paint)}</div>` +
    `<div class="pause-sitter">${licking(coat, paint)}</div>` +
    Object.entries(POSES).map(([act, pose]) => `<div class="pause-pose" data-pose="${act}">${pose.svg(paint)}</div>`).join('') +
    `<div class="pause-ball">${jingleBallSvg(1)}</div><div class="pause-mouse">${TOY_MOUSE}</div>`;
  stage.append(cat);
  const part = (name: string) => cat.querySelector<HTMLElement>(name)!;
  const [sleeper, walker, ball] = [part('.pause-sleeper'), part('.pause-walker'), part('.pause-ball')];

  let timer = 0;
  let flip = 0;
  let running: Animation[] = [];
  const play = (target: Element | null, frames: Keyframe[], duration: number, delay = 0, iterations = 1) => {
    if (target) running.push(target.animate(frames, { duration, delay, iterations, fill: iterations === 1 ? 'both' : 'none' }));
  };

  const head = '.nap-head';
  /** How far `target` has to go until it is out of the stage, to the left and to the right as the cat is drawn. */
  const out = (target: HTMLElement): readonly [left: number, right: number, wide: number] => {
    const [box, room] = [target.getBoundingClientRect(), stage.getBoundingClientRect()];
    const [left, right] = [box.right - room.left, room.right - box.left];
    return cat.classList.contains('is-mirrored') ? [right, left, box.width] : [left, right, box.width];
  };
  /** The cat asleep gives way to another drawing of it, and comes back at the end. */
  const awake = (pose: HTMLElement, total: number) => {
    play(sleeper, [{ opacity: 1 }, { opacity: 0, offset: RISE / total }, { opacity: 0, offset: 1 - SETTLE / total }, { opacity: 1 }], total);
    play(pose, [{ opacity: 0 }, { opacity: 1, offset: (RISE * 0.7) / total }, { opacity: 1, offset: 1 - (SETTLE * 0.7) / total }, { opacity: 0 }], total);
  };
  /** Another face of the cat asleep, from `from` to `to`. The letters of its sleep go meanwhile. */
  const look = (name: string, from: number, to: number, total: number) => {
    const at = (ms: number) => clamp(ms / total, 0, 1);
    const swap = (on: number, off: number): Keyframe[] => [
      { opacity: off },
      { opacity: off, offset: at(from) },
      { opacity: on, offset: at(from + 120) },
      { opacity: on, offset: at(to) },
      { opacity: off, offset: at(to + 160) },
      { opacity: off },
    ];
    play(sleeper.querySelector(`.nap-look[data-look="${name}"]`), swap(1, 0), total);
    // The face asleep stays under the other until that is all there, or the body would show through the head.
    play(sleeper.querySelector('.nap-look[data-look="asleep"]'), [{ opacity: 1 }, { opacity: 1, offset: at(from + 120) }, { opacity: 0, offset: at(from + 120) }, { opacity: 0, offset: at(to) }, { opacity: 1, offset: at(to) }, { opacity: 1 }], total);
    play(sleeper.querySelector('.cat-zzz'), swap(0, 1), total);
  };
  /** Wakes with its eyes wide open at `from`, looks to one side and then to the other (-1 is left), and shuts them again. Gives back when. */
  const lookAbout = (from: number, first: -1 | 1): number => {
    const [turn, stay] = [200, 750];
    const [one, other] = [from + 520, from + 520 + turn + stay];
    const back = other + turn + 80 + stay;
    const shut = back + turn + 450;
    const total = shut + 700;
    look('awake', from, shut + 60, total);
    const lids = (open: number): Keyframe => ({ transform: `scaleY(${open})` });
    play(sleeper.querySelector('.cat-wide'), course(total, [[0, 0.1], [from + 60, 0.1, 'ease-out'], [from + 230, 1], [shut - 360, 1, SOFT], [shut, 0.1], [total, 0.1]], lids), total);
    const sides: Moment<number>[] = [[0, 0], [one, 0, SOFT], [one + turn, first], [other, first, SOFT], [other + turn + 80, -first], [back, -first, SOFT], [back + turn, 0], [total, 0]];
    play(sleeper.querySelector('.cat-pupils'), course(total, sides, (side) => ({ transform: `translateX(${side * 1.5}px)` })), total);
    // The head comes along a little.
    play(sleeper.querySelector(head), course(total, sides, (side) => ({ transform: `translateX(${side * 1.2}px) rotate(${side * 3}deg)` })), total);
    return total;
  };
  const legs = (from: number, duration: number, stride = 480) => {
    for (const [index, leg] of [...walker.querySelectorAll('.pet-leg')].entries()) {
      play(leg, swayFrames(index === 0 || index === 3 ? 22 : -22), stride, from, Math.max(1, Math.round(duration / stride)));
    }
  };
  const stand = (facing: number, x = 0, long = 1, high = 1) => `translateX(${x.toFixed(1)}px) scale(${(facing * long).toFixed(3)}, ${high})`;
  const posed = (act: keyof typeof POSES) => {
    const pose = part(`[data-pose="${act}"]`);
    const total = POSES[act].move(pose, play);
    if (act !== 'ribbon') awake(pose, total);
    else {
      // The same cat, lying in the same place: it takes the place of the sleeping one, which stays until it is all there.
      play(sleeper, [{ opacity: 1 }, { opacity: 1, offset: 100 / total }, { opacity: 0, offset: 100 / total }, { opacity: 0, offset: 1 - SETTLE / total }, { opacity: 1, offset: 1 - SETTLE / total }, { opacity: 1 }], total);
      play(pose, [{ opacity: 0 }, { opacity: 1, offset: 90 / total }, { opacity: 1, offset: 1 - (SETTLE - 10) / total }, { opacity: 0 }], total);
    }
    return total;
  };

  const acts: Record<PauseAct, () => number> = {
    yawn() {
      const total = 3400;
      look('yawn', 300, 2700, total);
      const mouth = sleeper.querySelector('.cat-yawn');
      play(mouth, [{ transform: 'scale(0.35, 0.1)' }, { transform: 'scale(0.35, 0.1)', offset: 0.12, easing: 'ease-in-out' }, { transform: 'scale(1)', offset: 0.4 }, { transform: 'scale(1)', offset: 0.62, easing: 'ease-in-out' }, { transform: 'scale(0.35, 0.1)', offset: 0.8 }, { transform: 'scale(0.35, 0.1)' }], total);
      play(sleeper.querySelector(head), [{ transform: 'none' }, { transform: 'none', offset: 0.1, easing: 'ease-in-out' }, { transform: 'translateY(-3.4px) rotate(-9deg)', offset: 0.42 }, { transform: 'translateY(-3.4px) rotate(-9deg)', offset: 0.64, easing: 'ease-in-out' }, { transform: 'none', offset: 0.88 }, { transform: 'none' }], total);
      return total;
    },
    peek() {
      const total = 3600;
      look('peek', 400, 2700, total);
      play(sleeper.querySelector(head), [{ transform: 'none' }, { transform: 'none', offset: 0.1, easing: 'ease-in-out' }, { transform: 'translateY(-2px) rotate(5deg)', offset: 0.24 }, { transform: 'translateY(-2px) rotate(5deg)', offset: 0.7, easing: 'ease-in-out' }, { transform: 'none', offset: 0.9 }, { transform: 'none' }], total);
      return total;
    },
    dream: () => dreamPaws(sleeper, play),
    wash: () => posed('wash'),
    ribbon: () => posed('ribbon'),
    blep() {
      const total = 5200;
      const [out, away] = [500, 4500];
      look('blep', out - 200, away + 60, total);
      // Out, a little lick at nothing halfway, and in again.
      const long: Moment<number>[] = [[0, 0.1], [out, 0.1, SOFT], [out + 320, 1, SOFT], [2500, 1, SOFT], [2640, 0.72, SOFT], [2800, 1], [away - 280, 1, SOFT], [away, 0.1], [total, 0.1]];
      play(sleeper.querySelector('.cat-blep'), course(total, long, (by) => ({ transform: `scaleY(${by})` })), total);
      return total;
    },
    flick() {
      const total = 3400;
      const [up, top] = [150, NAP_TAILS - 1];
      /** Which drawing of the tail shows from when: up and down again at each of these, the last two in a row. */
      const shown: [at: number, step: number][] = [[0, 0]];
      for (const [at, high] of [[400, top], [1150, top - 2], [2050, top], [2400, top]] as const) {
        for (let step = 1; step <= high; step += 1) shown.push([at + (step * up) / high, step]);
        for (let step = high - 1; step >= 0; step -= 1) shown.push([at + up + 50 + ((high - step) * up) / high, step]);
      }
      for (const [index, tail] of [...sleeper.querySelectorAll('.nap-tail')].entries()) {
        const moments: Moment<number>[] = [[0, index ? 0 : 1]];
        shown.forEach(([at, step], turn) => {
          if (step !== index) return;
          if (at > 0) moments.push([at, 0], [at, 1]);
          const until = shown[turn + 1]?.[0];
          if (until !== undefined) moments.push([until, 1], [until, 0]);
        });
        moments.push([total, index ? 0 : 1]);
        play(tail, course(total, moments, seen), total);
      }
      return total;
    },
    glance: () => lookAbout(300, -1),
    shake() {
      const total = 2400;
      const [from, beat, beats] = [500, 95, 11];
      const moments: Moment<readonly [lift: number, turn: number]>[] = [[0, [0, 0]], [from - 220, [0, 0], SOFT], [from, [-2.4, 0], SOFT]];
      for (let one = 1; one <= beats; one += 1) moments.push([from + one * beat, [-2.4, (one % 2 ? 11 : -11) * Math.min(1, (beats + 1 - one) / 5)], SOFT]);
      const end = from + (beats + 1) * beat;
      moments.push([end, [-2.4, 0], SOFT], [end + 380, [0, 0]], [total, [0, 0]]);
      play(sleeper.querySelector(head), course(total, moments, ([lift, by]) => ({ transform: `translate(${(by * 0.14).toFixed(2)}px, ${lift}px) rotate(${by.toFixed(1)}deg)` })), total);
      play(sleeper.querySelector('.cat-zzz'), course(total, [[0, 1], [from - 220, 1], [from - 100, 0], [end + 380, 0], [end + 540, 1], [total, 1]], seen), total);
      return total;
    },
    mouse() {
      const mouse = part('.pause-mouse');
      const [toLeft, toRight] = out(mouse);
      const [left, right] = [-toLeft - 4, toRight + 4];
      const hop = mouse.getBoundingClientRect().height * 0.12;
      const [start, run] = [500, 850];
      // It has gone by before the cat wakes, and that looks first where it went.
      const total = lookAbout(start + run + 150, 1);
      const hops = 8;
      const way: Moment<number>[] = [[0, 0], [start, 0], ...Array.from({ length: hops }, (_, hop): Moment<number> => [start + ((hop + 1) * run) / hops, (hop + 1) / hops]), [total, 1]];
      play(mouse, course(total, way, (done) => ({ transform: `translate(${(left + (right - left) * done).toFixed(1)}px, ${Math.round(done * hops) % 2 ? -hop : 0}px) rotate(${Math.round(done * hops) % 2 ? -4 : 2}deg)` })), total);
      play(mouse, [{ opacity: 1 }, { opacity: 1 }], total);
      return total;
    },
    lick() {
      const total = 4700;
      const pose = part('.pause-sitter');
      awake(pose, total);
      const [start, each, times] = [600, 560, 6];
      play(pose.querySelector('.pause-limb'), [{ transform: 'translateY(1.4px)', easing: 'ease-in-out' }, { transform: 'translateY(-1.2px)', easing: 'ease-in-out' }, { transform: 'translateY(1.4px)' }], each, start, times);
      play(pose.querySelector('.pause-tongue'), [{ transform: 'scaleY(0.1)' }, { transform: 'scaleY(1)', offset: 0.35 }, { transform: 'scaleY(1)', offset: 0.6 }, { transform: 'scaleY(0.1)' }], each, start, times);
      play(pose.querySelector('.pet-cat-face'), [{ rotate: '0deg', easing: 'ease-in-out' }, { rotate: '5deg', easing: 'ease-in-out' }, { rotate: '0deg' }], each, start, times);
      return total;
    },
    stretch() {
      const total = 3600;
      awake(walker, total);
      play(walker, [{ transform: stand(-1, 0, 1.04, 0.8), easing: 'ease-out' }, { transform: stand(-1), offset: 0.1 }, { transform: stand(-1), offset: 0.16, easing: 'ease-in-out' }, { transform: stand(-1, 0, 1.14, 0.94), offset: 0.4 }, { transform: stand(-1, 0, 1.14, 0.94), offset: 0.62, easing: 'ease-in-out' }, { transform: stand(-1), offset: 0.8 }, { transform: stand(-1), offset: 0.88 }, { transform: stand(-1, 0, 1.04, 0.8) }], total);
      // Down in front, with the forelegs far out.
      const bow = (turn: string): Keyframe[] => [{ rotate: '0deg' }, { rotate: '0deg', offset: 0.16, easing: 'ease-in-out' }, { rotate: turn, offset: 0.4 }, { rotate: turn, offset: 0.62, easing: 'ease-in-out' }, { rotate: '0deg', offset: 0.8 }, { rotate: '0deg' }];
      play(walker.querySelector('svg'), bow('13deg'), total);
      for (const [index, leg] of [...walker.querySelectorAll('.pet-leg')].entries()) play(leg, bow(index % 2 === 0 ? '-13deg' : '-66deg'), total);
      return total;
    },
    turn() {
      const total = 3400;
      awake(walker, total);
      const ways = [-1, -1, 1, 1, -1, -1, 1, 1, -1, -1];
      play(walker, ways.map((way, index) => ({ transform: index === 0 || index === ways.length - 1 ? stand(way, 0, 1.04, 0.8) : stand(way), easing: 'ease-in-out' })), total);
      legs(RISE, total - RISE - SETTLE, 420);
      return total;
    },
    /** Gets up, turns round, treads its place and lies down the other way, and stays so (owner, 2026-12-31). */
    about() {
      const [from, half, tread] = [RISE + 450, 230, 900];
      const over = from + half;
      const total = over + half + tread + SETTLE;
      awake(walker, total);
      // It is seen from the front for a moment: there the whole scene changes sides, and from there the cat opens out again.
      const way: Moment<string>[] = [[0, stand(-1, 0, 1.04, 0.8)], [RISE, stand(-1)], [from, stand(-1), 'ease-in'], [over, stand(-0.04), 'ease-out'], [over + half, stand(-1)], [total - SETTLE, stand(-1), SOFT], [total, stand(-1, 0, 1.04, 0.8)]];
      play(walker, course(total, way, (transform) => ({ transform })), total);
      legs(RISE + 200, total - RISE - SETTLE - 200, 420);
      flip = window.setTimeout(() => cat.classList.toggle('is-mirrored'), over);
      return total;
    },
    stroll() {
      const [left, right, wide] = out(cat);
      const way = Math.random() < 0.5 ? -1 : 1;
      const far = way * ((way < 0 ? left : right) + wide * 0.1);
      const walk = Math.round(clamp((Math.abs(far) / (wide * 0.75)) * 1000, 1200, 4200));
      const [turn, away] = [240, 2600];
      const total = RISE + turn + walk + away + walk + turn + SETTLE;
      awake(walker, total);
      let time = 0;
      const frames: Keyframe[] = [{ transform: stand(-1, 0, 1.04, 0.8), offset: 0 }];
      const then = (ms: number, transform: string) => frames.push({ transform, offset: Math.min(1, (time += ms) / total) });
      then(RISE, stand(-1));
      then(turn, stand(way));
      then(walk, stand(way, far));
      then(away / 2, stand(way, far));
      then(0, stand(-way, far));
      then(away / 2, stand(-way, far));
      then(walk, stand(-way));
      then(turn, stand(-1));
      then(SETTLE, stand(-1, 0, 1.04, 0.8));
      play(walker, frames, total);
      legs(RISE + turn, walk);
      legs(RISE + turn + walk + away, walk);
      return total;
    },
    ball() {
      const [left, , wide] = out(cat);
      const far = -(left - wide * 0.8);
      const roll = Math.round(clamp((-far / (wide * 0.3)) * 1000, 1000, 2600));
      const [pat, hit] = [roll + 700, roll + 2000];
      const total = hit + 2400;
      const at = (ms: number) => ms / total;
      // In from the side it looks to, a push that only rocks it, and one that sends it off.
      const nudge = -wide * 0.05;
      const where = (x: number) => `translateX(${x.toFixed(1)}px) rotate(${((x / (wide * 0.07)) * 57.3).toFixed(0)}deg)`;
      play(ball, [{ transform: where(far), easing: 'ease-out' }, { transform: where(0), offset: at(roll) }, { transform: where(0), offset: at(pat + 190), easing: 'ease-out' }, { transform: where(nudge), offset: at(pat + 420), easing: 'ease-in-out' }, { transform: where(0), offset: at(pat + 900) }, { transform: where(0), offset: at(hit + 190), easing: 'ease-out' }, { transform: where(far), offset: at(hit + 1500) }, { transform: where(far) }], total);
      play(ball, [{ opacity: 1 }, { opacity: 1 }], total);
      look('drowsy', roll - 200, hit + 1300, total);
      const up = '48deg';
      const arm = sleeper.querySelector('.nap-arm');
      play(arm, [{ rotate: '0deg', opacity: 0 }, { rotate: '0deg', opacity: 0, offset: at(pat - 420) }, { rotate: '0deg', opacity: 1, offset: at(pat - 380), easing: 'ease-in-out' }, { rotate: up, opacity: 1, offset: at(pat), easing: 'ease-in' }, { rotate: '0deg', opacity: 1, offset: at(pat + 190) }, { rotate: '0deg', opacity: 1, offset: at(hit - 380), easing: 'ease-in-out' }, { rotate: up, opacity: 1, offset: at(hit), easing: 'ease-in' }, { rotate: '-4deg', opacity: 1, offset: at(hit + 190) }, { rotate: '0deg', opacity: 1, offset: at(hit + 900) }, { rotate: '0deg', opacity: 0, offset: at(hit + 960) }, { rotate: '0deg', opacity: 0 }], total);
      play(sleeper.querySelector('.nap-paw'), [{ opacity: 1 }, { opacity: 1, offset: at(pat - 420) }, { opacity: 0, offset: at(pat - 380) }, { opacity: 0, offset: at(hit + 900) }, { opacity: 1, offset: at(hit + 960) }, { opacity: 1 }], total);
      return total;
    },
  };

  const order = inTurn(PAUSE_ACTS);
  const sleepOn = (ms: number) => {
    timer = window.setTimeout(() => {
      const act = options.act ?? order.next().value;
      cat.dataset.act = act;
      const took = acts[act]();
      timer = window.setTimeout(() => {
        for (const animation of running) animation.cancel();
        running = [];
        cat.dataset.act = '';
        sleepOn(options.wait ?? sleepAfter(took));
      }, took + 20);
    }, ms);
  };
  if (!options.still) sleepOn(options.wait ?? sleepAfter(0));

  return () => {
    window.clearTimeout(timer);
    window.clearTimeout(flip);
    for (const animation of running) animation.cancel();
    running = [];
    cat.remove();
  };
}
