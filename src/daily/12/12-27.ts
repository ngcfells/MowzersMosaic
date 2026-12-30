/** Make Cut-Out Snowflakes Day: the board is folded twice and snipped; a paper flake unfolds until it is the window. */
import { catSitSvg } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';
import { IN, SOFT, held, range, svg, track, type DayScene } from '../season-kit-daily';

const SCISSORS = svg('0 0 120 70', '<g class="blade-a" style="transform-origin:62px 35px"><path d="M62 35 L118 20 L64 41 Z" fill="#dfe5ea" stroke="#4a545c" stroke-width="2" stroke-linejoin="round"/><path d="M62 35 L40 48" stroke="#c8372d" stroke-width="7" stroke-linecap="round"/><circle cx="24" cy="54" r="13" fill="none" stroke="#c8372d" stroke-width="7"/></g><g class="blade-b" style="transform-origin:62px 35px"><path d="M62 35 L118 50 L64 29 Z" fill="#f3f6f8" stroke="#4a545c" stroke-width="2" stroke-linejoin="round"/><path d="M62 35 L40 22" stroke="#d9483d" stroke-width="7" stroke-linecap="round"/><circle cx="24" cy="16" r="13" fill="none" stroke="#d9483d" stroke-width="7"/></g><circle cx="62" cy="35" r="3" fill="#4a545c"/>');

/** One twelfth of a flake, from its middle outward. */
const WEDGE = '<path d="M0 0 L0 -96 L5 -90 L9 -96 L14 -82 L22 -84 L20 -73 L36 -67 L31 -58 L34 -52 L24 -46 L26 -38 L17 -34 L18 -27 L10 -20 L9 -14 Z M4 -78 L11 -70 L4 -62 Z M4 -52 L13 -46 L4 -38 Z M15 -62 L23 -60 L17 -53 Z" fill="#ffffff" fill-rule="evenodd" stroke="#b9d3ea" stroke-width="0.8"/>';

const day: DayScene = {
  reload: [4700, (b) => {
    // Fold: right over left, then the bottom half up.
    for (const tile of b.tiles) {
      const [right, low] = [tile.dx > 1, tile.dy > 1];
      const slow = b.random() * 700;
      const away = (b.random() - 0.5) * 220;
      track(tile.el, [
        [500, {}, SOFT],
        [1300, right ? { x: -2 * tile.dx, sx: -1 } : {}],
        [1550, {}, SOFT],
        [2350, low ? { y: -2 * tile.dy, sy: -1 } : {}],
        [2900 + slow, {}, IN],
        [3900 + slow, { x: (right ? -2 * tile.dx : 0) + away, y: (low ? -2 * tile.dy : 0) + b.box.height, r: away * 3, o: 0 }],
      ]);
    }
    const size = Math.min(b.box.width * 0.42, 190);
    const blades = b.prop(SCISSORS, b.box.left - size * 0.2, b.mid.y - b.box.height * 0.08, size, size * 0.58);
    held(b, blades, 1, [0.2, 0.5], 90, [[2050, { x: -size, r: -18, o: 0 }], [2350, { o: 1 }, SOFT], [3700, { x: b.box.width * 0.42, y: -b.box.height * 0.2 }], [4250, { x: -b.view.width * 0.4, y: -b.box.height * 0.1 }]]);
    for (const [name, way] of [['.blade-a', 1], ['.blade-b', -1]] as const) {
      track(blades.querySelector(name)!, range(9, (index) => [2450 + index * 155, { r: index % 2 ? 0 : -way * 16 }] as const));
    }
    b.say('swish', 550, 1600);
    b.say('tok', 2600, 2910, 3220, 3530);
  }],
  win: [7600, (p) => {
    p.sky('linear-gradient(#152a52, #3c6494)');
    const size = Math.min(p.room * 0.96, p.width * 0.9);
    const middle = p.floor - size / 2 - 4;
    const half = p.prop(
      svg('-100 -100 200 200', range(12, (index) => `<g transform="rotate(${Math.ceil(index / 2) * 60}) scale(${index % 2 ? -1 : 1} 1)"><g class="wedge">${WEDGE}</g></g>`).join('')),
      p.width / 2, size, size, middle + size / 2,
    );
    half.style.transformOrigin = '50% 50%';
    // One layer, two, four, and then the whole of it: each opens out of the one beside it.
    const opens = [0, 900, 1700, 1700, 2500, 2500, 2500, 2500, 3300, 3300, 3300, 3300];
    for (const [index, wedge] of [...half.querySelectorAll('.wedge')].entries()) {
      const at = 600 + opens[index]!;
      if (index > 0) track(wedge, [[at, { sx: -1, o: 0 }], [at + 60, { o: 1 }, SOFT], [at + 640, { sx: 1 }]]);
    }
    track(half, [[500, { s: 0.35, y: size * 0.25, r: -20 }, SOFT], [3900, { s: 0.92, y: 0, r: 0 }], [4500, {}, SOFT], [7000, { r: 12 }]]);
    const frame = p.prop(svg('0 0 100 100', '<path d="M-6 -6 H106 V106 H-6 Z M0 0 V100 H100 V0 Z" fill="#7a4b28" stroke="#4b2c15" fill-rule="evenodd"/><path d="M50 0 V100 M0 50 H100" stroke="#7a4b28" stroke-width="2.4" opacity="0.55"/>'), p.width / 2, size * 0.96, size * 0.96, middle + size * 0.48);
    track(frame, [[4000, { s: 1.5, o: 0 }, SOFT], [4700, { s: 1, o: 1 }]]);
    for (const side of [-1, 1]) {
      const cat = p.prop(catSitSvg(side + 3, 'happy'), p.width / 2 + side * size * 0.27, size * 0.6 * SITTING, size * 0.6, p.floor + size * 0.25);
      track(cat, [[4700 + side * 150, { y: size * 0.4 }, 'ease-out'], [5300 + side * 150, { y: 0, r: side * -6 }]]);
    }
    p.say('swish', 1500, 2300, 3100, 3900);
    p.say('thud', 4650);
    p.voice('trill', 5300);
  }],
  show: { shapes: ['flake', 'paper'], colors: ['#ffffff', '#cfe6ff', '#a9cdf0', '#ffe9a8'] },
};
export default day;
