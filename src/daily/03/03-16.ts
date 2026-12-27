/** Panda Day: bamboo shoots up between the squares and is eaten down with the tiles on it; a panda rolls down a hill, up the other side and back, slower every time, into sleep. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

/** A panda's face, 60 x 54. */
const face = (awake: boolean): string => `<g stroke="#1c1a1e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="11" cy="11" r="9" fill="#2a272e"/><circle cx="49" cy="11" r="9" fill="#2a272e"/><path d="M30 4 C48 4 58 16 57 30 C56 44 44 52 30 52 C16 52 4 44 3 30 C2 16 12 4 30 4 Z" fill="#fbfaf6"/><path d="M12 24 C16 17 25 20 24 28 C23 36 13 37 11 31 Z M48 24 C44 17 35 20 36 28 C37 36 47 37 49 31 Z" fill="#2a272e" stroke="none"/>${awake ? '<g stroke="none" fill="#ffffff"><circle cx="19" cy="27" r="3"/><circle cx="41" cy="27" r="3"/></g>' : '<path d="M15 28 q4 3 7 0 M38 28 q4 3 7 0" fill="none" stroke="#fbfaf6"/>'}<path d="M26 35 H34 L30 40 Z" fill="#2a272e"/><path d="M30 40 Q26 45 22 42 M30 40 Q34 45 38 42" fill="none"/></g>`;
/** A panda that holds a stalk with both paws, seen from the front, 80 x 90. */
const EATER = svg('0 0 80 90', `<g stroke="#1c1a1e" stroke-width="2" stroke-linejoin="round"><path d="M12 84 C4 50 24 40 40 40 C56 40 76 50 68 84 Z" fill="#fbfaf6"/><path d="M12 52 C22 42 58 42 68 52 L64 62 C52 54 28 54 16 62 Z" fill="#2a272e"/><ellipse cx="17" cy="82" rx="14" ry="9" fill="#2a272e"/><ellipse cx="63" cy="82" rx="14" ry="9" fill="#2a272e"/></g><g transform="translate(10 0)">${face(true)}</g>`);
const PAWS = svg('0 0 80 90', '<g fill="#2a272e" stroke="#0c0b0e" stroke-width="1.6"><path d="M14 54 C22 48 34 50 37 56 C38 63 30 66 24 64 Z"/><path d="M66 54 C58 48 46 50 43 56 C42 63 50 66 56 64 Z"/></g>');
/** Rolled up: a ball with a face in it, 100 x 100. */
const ball = (awake: boolean): string => svg('0 0 100 100', `<g stroke="#1c1a1e" stroke-width="2.4" stroke-linejoin="round"><circle cx="50" cy="50" r="46" fill="#fbfaf6"/><path d="M8 32 C16 14 34 4 50 4 C40 18 26 30 8 32 Z" fill="#2a272e"/><path d="M22 86 C10 78 4 66 4 52 C20 54 34 66 38 80 C36 88 28 90 22 86 Z" fill="#2a272e"/><path d="M78 86 C90 78 96 66 96 52 C80 54 66 66 62 80 C64 88 72 90 78 86 Z" fill="#2a272e"/><circle cx="86" cy="30" r="7" fill="#2a272e"/></g><g transform="translate(20 24)">${face(awake)}</g>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width } = b.box;
    const count = Math.max(3, Math.min(5, Math.round(width / 110)));
    const wide = width / count;
    const size = Math.min(wide * 0.98, 130);
    const mouth = bottom - size * 0.5;
    const [grown, first] = [1500, 1900];
    const bites = 9;
    const bite = 300;
    for (const index of range(count, (one) => one)) {
      const x = left + (index + 0.5) * wide;
      const later = index * 70;
      const joints = range(9, (one) => `<path d="M2 ${one * 40} H18" stroke="#3a7a24" stroke-width="3"/>${one % 2 ? `<path d="M18 ${one * 40 + 4} C30 ${one * 40 - 12} 42 ${one * 40 - 10} 50 ${one * 40 - 18} C46 ${one * 40 + 2} 32 ${one * 40 + 8} 18 ${one * 40 + 4} Z" fill="#6bb83c" stroke="#2f6b1c" stroke-width="1.6"/>` : `<path d="M2 ${one * 40 + 8} C-10 ${one * 40 - 8} -22 ${one * 40 - 6} -30 ${one * 40 - 14} C-26 ${one * 40 + 6} -12 ${one * 40 + 12} 2 ${one * 40 + 8} Z" fill="#7cc84a" stroke="#2f6b1c" stroke-width="1.6"/>`}`).join('');
      // What is below the mouth has been eaten: the stalk is cut off there.
      const window = b.prop('', x, (b.box.top + mouth) / 2 - 30, wide, mouth - b.box.top + 60);
      window.style.cssText += ';overflow:hidden';
      const stalk = document.createElement('div');
      stalk.style.cssText = `position:absolute;left:50%;top:0;width:${Math.max(12, size * 0.15).toFixed(0)}px;height:100%;margin-left:-${Math.max(6, size * 0.075).toFixed(0)}px`;
      stalk.innerHTML = `<svg viewBox="0 0 20 360" preserveAspectRatio="none" width="100%" height="100%" style="overflow:visible" aria-hidden="true"><path d="M2 0 H18 V360 H2 Z" fill="#8fd05a" stroke="#3a7a24" stroke-width="2"/>${joints}</svg>`;
      window.append(stalk);
      const long = mouth - b.box.top + 60;
      const step = (time: number) => ((time + 1) / bites) * long;
      track(stalk, [[500 + later, { y: long }, OUT], [grown + later, { y: 0 }], ...range(bites, (one): Key[] => [[first + later + one * bite, {}, SOFT], [first + later + one * bite + 170, { y: step(one) }]]).flat()]);
      for (const tile of b.tiles) {
        if (Math.min(count - 1, Math.floor((tile.x - left) / wide)) !== index) continue;
        const near = (tile.x - x) * 0.5;
        const drop = mouth - tile.y;
        const keys: Key[] = [[600 + later + (bottom - tile.y) * 0.9, { x: 0, y: 0, r: 0 }, OUT], [900 + later + (bottom - tile.y) * 0.9, { x: near - (tile.x - x), r: (tile.x < x ? -1 : 1) * 18, s: 0.72 }]];
        const holds = Math.max(first + later, 901 + later + (bottom - tile.y) * 0.9);
        let done = false;
        for (const one of range(bites, (n) => n)) {
          const at = first + later + one * bite;
          if (at < holds || done) continue;
          const y = step(one);
          if (y >= drop) {
            keys.push([at, {}, SOFT], [at + 170, { y: drop, x: x - tile.x, s: 0.2 }], [at + 190, { o: 0 }]);
            done = true;
          } else keys.push([at, {}, SOFT], [at + 170, { y }]);
        }
        track(tile.el, keys);
      }
      const panda = b.prop(EATER, x, bottom - size * 0.42, size, size * 1.12);
      const paws = b.prop(PAWS, x, bottom - size * 0.42, size, size * 1.12);
      const gone = first + later + bites * bite;
      track(window, [[gone - 150, { o: 1 }], [gone, { o: 0 }]]);
      const chew: Key[] = range(bites * 2, (one): Key => [first + later + (one * bite) / 2, { y: one % 2 ? 0 : -size * 0.03 }, SOFT]);
      for (const part of [panda, paws]) track(part, [[250 + later, { y: size * 1.3, o: 0 }], [260 + later, { o: 1 }, OUT], [650 + later, { y: 0 }], ...chew, [gone, { y: 0 }, IN], [gone + 450, { y: b.view.height * 0.6 }]]);
    }
    b.say('servo', 600, 900);
    b.say('chomp', ...range(bites, (one) => first + one * bite));
    b.say('gobble', 4550);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a8d8f0, #eef7d8)');
    const [w, h] = [p.width, p.room];
    const size = Math.min(h * 0.27, w * 0.27);
    const reachX = Math.min(w * 0.4, h * 0.8);
    const low = p.floor - h * 0.1;
    const rise = h * 0.42;
    const ground = (x: number) => low - rise * Math.min(1.25, (x / reachX) ** 2);
    const half = w / 2;
    // Far bamboo, then the bowl it rolls in.
    for (const index of range(Math.max(9, Math.round(w / 46)), (one) => one)) {
      const x = (index + 0.5) * 46 + ((index * 17) % 23) - 10;
      p.prop('<svg viewBox="0 0 20 200" preserveAspectRatio="none" aria-hidden="true"><path d="M7 0 H13 V200 H7 Z" fill="#8cc06a"/><path d="M6 40 H14 M6 80 H14 M6 120 H14 M6 160 H14" stroke="#5c943c" stroke-width="3"/><path d="M13 40 C22 32 28 32 34 26 C30 40 22 44 13 40 Z M7 80 C-2 72 -8 72 -14 66 C-10 80 -2 84 7 80 Z M13 122 C22 114 28 114 34 108 C30 122 22 126 13 122 Z" fill="#7cb858"/></svg>', x, 16, h * (0.6 + ((index * 7) % 5) * 0.06), p.floor - h * 0.05).style.opacity = '0.75';
    }
    const top = p.floor - h * 0.95;
    const path = range(41, (index) => { const x = (index / 40) * w; return `L${((x / w) * 400).toFixed(1)} ${(((ground(x - half) - top) / (p.floor - top)) * 200).toFixed(1)}`; }).join(' ');
    p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 ${path} L400 200 Z" fill="#7cb84a"/><path d="M0 ${(((ground(-half) - top) / (p.floor - top)) * 200).toFixed(1)} ${path}" fill="none" stroke="#4a8a2c" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, half, w, p.floor - top);
    const [from, still] = [1100, 7600];
    const beat = 1500;
    const swing = (time: number) => {
      const part = Math.max(0, time - from);
      return -reachX * 0.96 * Math.cos((part / beat) * Math.PI) * Math.max(0, 1 - part / (still - from)) ** 0.85;
    };
    const rolls = (awake: boolean) => {
      const one = p.prop(ball(awake), half, size, size, low + 2);
      one.style.transformOrigin = '50% 50%';
      return one;
    };
    const spots: Key[] = range(53, (index) => {
      const time = from + (index / 52) * (still - from);
      const x = swing(time);
      return [time, { x, y: ground(x) - low, r: (x / (Math.PI * size)) * 360 }];
    });
    const start = swing(from);
    // It sits down at the top of the hill, and that was a mistake.
    const before: Key[] = [[250, { x: start - size * 0.4, y: ground(start) - low, r: (start / (Math.PI * size)) * 360 - 24, o: 1 }, SOFT], [600, { r: (start / (Math.PI * size)) * 360 - 34 }, SOFT], [900, { r: (start / (Math.PI * size)) * 360 - 20 }, IN]];
    const breathe: Key[] = range(5, (one): Key => [still + 150 + one * 420, { s: one % 2 ? 1.04 : 1 }, SOFT]);
    const nods = still - 900;
    const awake = rolls(true);
    track(awake, [...before, ...spots, ...breathe]);
    const asleep = rolls(false);
    track(asleep, [...before, ...spots, ...breathe]);
    asleep.firstElementChild!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: nods, duration: 300, fill: 'both' });
    for (const index of range(3, (one) => one)) {
      const letter = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 H16 L4 16 H16" fill="none" stroke="#4a6a8a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', half + size * 0.4, size * 0.2, size * 0.2, low - size * 0.85);
      const at = still + 100 + index * 480;
      track(letter, [[at, { s: 0.3, o: 0 }], [at + 200, { o: 1 }, OUT], [at + 1000, { s: 1.5, x: size * 0.35, y: -size * 0.6, o: 0 }]]);
    }
    // Somebody small watches from the grass as at a tennis match, then comes to try the fur.
    const small = size * 0.62;
    const catX = half + Math.min(w * 0.36, size * 1.75);
    const cat = p.prop(catSitSvg(0, 'calm'), catX, small * 0.78, small, p.floor - h * 0.01);
    const looks = range(9, (one): Key => [from + 300 + one * (beat / 2), { r: swing(from + 300 + one * (beat / 2)) < 0 ? -9 : 9 }, SOFT]);
    track(cat, [[700, { r: -9 }, SOFT], ...looks, [still + 250, { r: 0, x: 0 }, OUT], [still + 450, { x: (half + size * 0.62 - catX) * 0.5, y: -h * 0.04 }, IN], [still + 650, { x: half + size * 0.62 - catX, y: 0 }, SOFT], [still + 1000, { r: -14 }], [still + 1400, { sy: 0.96 }, SOFT], [still + 1900, { sy: 1 }]]);
    p.say('thud', 950);
    p.say('rumble', from + 150, from + beat, from + beat * 2, from + beat * 3);
    p.voice('snicker', from + 900, 0.7);
    p.voice('purr', still + 700);
    p.voice('kitten1', still + 200);
  }],
  show: { shapes: ['leaf', 'paw', 'heart'], colors: ['#7cc84a', '#2a272e', '#fbfaf6', '#5c943c'] },
};
export default day;
