/** Bubble Bath Day: foam wells up between the squares until there is only foam, and it pops; a cat in a tub makes itself a beard. */
import { OUT, SOFT, range, svg, track, type DayScene } from '../season-kit-daily';
import { CAT_FACES, catSitSvg } from '../../ui/pets';

const FOAM = 'radial-gradient(circle at 34% 28%, #ffffff 0 22%, #f1f9ff 45%, #cfe6f7 78%, #a9cbe4)';
const blob = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbfeff" stroke="#b7d5e8" stroke-width="0.9"/>`;
const BEARD = `<g class="beard">${[[16, 27, 4], [34, 27, 4], [19, 32, 5], [31, 32, 5], [25, 34, 6], [22, 40, 4.6], [28, 40, 4.6], [25, 46, 4]].map(([x, y, r]) => blob(x!, y!, r!)).join('')}</g>`;
const CROWN = `<g class="crown">${[[15, 8, 3.6], [21, 6, 4], [29, 6, 4], [35, 8, 3.6], [15, 2, 2.8], [25, -1, 3.6], [35, 2, 2.8], [25, -7, 2.4]].map(([x, y, r]) => blob(x!, y!, r!)).join('')}</g>`;
/** The same cat again, all of foam. */
const FOAM_CAT = svg('0 0 50 50', `${[[25, 40, 10], [16, 42, 7], [34, 42, 7], [25, 30, 9], [25, 18, 9], [18, 17, 6], [32, 17, 6], [17, 9, 3.4], [33, 9, 3.4], [16.4, 5, 2.2], [33.6, 5, 2.2], [42, 36, 4], [45, 30, 3]].map(([x, y, r]) => blob(x!, y!, r!)).join('')}<circle cx="21.6" cy="17" r="1.5" fill="#33658a"/><circle cx="28.4" cy="17" r="1.5" fill="#33658a"/><path d="M22.6 21 q2.4 2.4 4.8 0" stroke="#33658a" stroke-width="1.2" fill="none"/>`);
const TUB = svg('0 0 200 90', '<path d="M22 78 L14 90 M178 78 L186 90" stroke="#c79a3c" stroke-width="8" stroke-linecap="round"/><path d="M6 14 H194 C192 60 176 82 150 82 H50 C24 82 8 60 6 14 Z" fill="#fdf6ec" stroke="#8d7a63" stroke-width="3"/><rect x="0" y="8" width="200" height="11" rx="5.5" fill="#ffffff" stroke="#8d7a63" stroke-width="3"/>');

const day: DayScene = {
  reload: [5200, (b) => {
    // It starts in the seams between the squares, everywhere at once.
    const count = Math.min(90, Math.max(50, Math.round((b.box.width * b.box.height) / 2600)));
    const cols = Math.max(4, Math.round(Math.sqrt((count * b.box.width) / b.box.height)));
    const rows = Math.ceil(count / cols);
    const size = (b.box.width / cols) * 1.95;
    for (const tile of b.tiles) {
      const at = 2000 + b.random() * 500;
      track(tile.el, [[600, {}, SOFT], [at, { s: 0.94, y: -4 }], [at + 100, { o: 0 }]]);
    }
    range(rows * cols, (index) => {
      const [col, row] = [index % cols, Math.floor(index / cols)];
      const x = b.box.left + ((col + 0.5 + (row % 2 ? 0.25 : -0.25)) / cols) * b.box.width;
      const y = b.box.top + ((row + 0.5) / rows) * b.box.height;
      const wide = size * (0.8 + b.random() * 0.4);
      const foam = b.prop('', x, y, wide, wide);
      foam.style.cssText += `;border-radius:50%;background:${FOAM};box-shadow:inset 0 0 0 1px #b7d5e8`;
      const at = 300 + b.random() * 900;
      const pop = 2950 + (1 - row / rows) * 1100 + b.random() * 450;
      track(foam, [[at, { s: 0 }, OUT], [at + 500, { s: 0.35 }, SOFT], [2150, { s: 1 }], [pop, { s: 1.04, y: -3 }], [pop + 50, { s: 1.3, o: 0.5 }], [pop + 120, { s: 1.45, o: 0 }]]);
    });
    b.say('bubble', 400, 900, 1400, 1900);
    b.say('pop', ...range(9, (index) => 3050 + index * 170));
  }],
  win: [8000, (p) => {
    p.sky('linear-gradient(#bfe3ea 0 72%, #7fb3bf 72%)');
    const wide = Math.min(p.width * 0.72, p.room * 1.25);
    const x = p.width / 2;
    const tub = wide * 0.45;
    const high = Math.min(p.room * 0.72, wide * 0.62);
    const paint = 2 % CAT_FACES.length;
    const cat = p.prop(catSitSvg(paint, 'happy').replace(/<\/svg>$/, `${BEARD}${CROWN}</svg>`), x - wide * 0.12, high * (50 / 64), high, p.floor - tub * 0.36);
    const [beard, crown] = [cat.querySelector<SVGElement>('.beard')!, cat.querySelector<SVGElement>('.crown')!];
    beard.style.transformOrigin = '25px 28px';
    crown.style.transformOrigin = '25px 9px';
    const spring = 'cubic-bezier(0.2, 1.7, 0.4, 1)';
    track(beard, [[1700, { s: 0 }, spring], [2200, { s: 1 }]]);
    track(crown, [[3100, { s: 0 }, spring], [3600, { s: 1 }]]);
    // A shake of the head for each, to see how it sits.
    track(cat, [[300, { y: high }, OUT], [900, { y: 0 }], [1450, {}], [1600, { sy: 0.93 }], [2200, { sy: 1 }], [2400, { r: -6 }, SOFT], [2700, { r: 6 }, SOFT], [2950, { r: 0 }], [3100, { sy: 0.93 }], [3600, { sy: 1 }], [3800, { r: 5 }, SOFT], [4200, { r: -5 }, SOFT], [4500, { r: 0 }], [5400, { r: 8 }], [6500, { r: 8 }], [6900, { r: 0 }]]);
    const twin = p.prop(FOAM_CAT, x + wide * 0.26, high * 0.72, high * 0.72, p.floor - tub * 0.62);
    track(twin, [[4500, { s: 0 }, spring], [5200, { s: 1 }], [5500, { r: -8 }, SOFT], [6500, { r: -8 }, SOFT], [6900, { r: 0 }]]);
    const bath = p.prop(TUB, x, wide, tub);
    track(bath, [[0, { y: tub * 1.2 }, OUT], [500, { y: 0 }]]);
    range(17, (index) => {
      const size = wide * (0.075 + 0.05 * ((index * 5) % 4) / 3);
      const foam = p.prop('', x + (index / 16 - 0.5) * wide * 0.92, size, size, p.floor - tub * 0.86 + size * 0.3);
      foam.style.cssText += `;border-radius:50%;background:${FOAM};transform-origin:50% 50%`;
      track(foam, [[400 + index * 40, { s: 0 }, OUT], [800 + index * 40, { s: 1 }], [3000, {}, SOFT], [5000, { y: -4 }, SOFT], [7000, { y: 0 }]]);
    });
    range(12, (index) => {
      const size = 14 + (index % 4) * 8;
      const bubble = p.prop(svg('0 0 24 24', '<circle cx="12" cy="12" r="10.5" fill="#ffffff40" stroke="#ffffff" stroke-width="1.4"/><path d="M6 10 C7 7 9 6 11 5.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'), x + (p.random() - 0.5) * wide, size, size, p.floor - tub);
      const at = 900 + index * 430;
      track(bubble, [[at, { o: 0 }], [at + 150, { o: 1 }], [at + 2300, { y: -p.room * (0.4 + p.random() * 0.5), x: (p.random() - 0.5) * 90 }], [at + 2380, { s: 1.5, o: 0 }]]);
    });
    p.say('splash', 500);
    p.say('bubble', 1300, 2900, 4500, 5900);
    p.voice('purr', 5300);
  }],
  show: { shapes: ['bubble', 'drop'], colors: ['#ffffff', '#bfe9ff', '#ffc9dc', '#fff0a8'], sounds: ['bubble'] },
};
export default day;
