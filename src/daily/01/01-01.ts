/** New Year's Day: the board is a wall calendar whose old pages are torn off; a cat writes the year with a sparkler. */
import { MOWZER } from '../../ui/pets';
import { animate } from '../../ui/scenes';
import { OUT, SOFT, hills, range, svg, track, type DayScene } from '../season-kit-daily';

/** The strokes of the figures, in a box of 40 by 70. */
const FIGURES = [
  'M20 5 C4 5 4 65 20 65 C36 65 36 5 20 5', 'M10 18 L22 5 V65', 'M6 20 C6 0 34 0 34 20 C34 36 6 48 6 65 H34', 'M7 12 C14 0 34 4 33 19 C32 32 20 33 17 33 C24 33 35 37 34 49 C33 67 12 69 6 56', 'M28 65 V5 L5 46 H36',
  'M33 5 H11 L8 31 C16 24 35 27 34 46 C33 66 13 69 6 56', 'M30 6 C12 14 5 34 7 49 C9 69 34 69 34 48 C34 30 11 30 7 46', 'M6 5 H34 L15 65', 'M20 33 C2 26 6 5 20 5 C34 5 38 26 20 33 C0 40 4 65 20 65 C36 65 40 40 20 33', 'M33 24 C31 40 7 40 7 22 C7 2 34 0 34 24 C34 42 26 58 12 65',
] as const;

const day: DayScene = {
  reload: [4900, (b) => {
    // Under the old year is the new one, with one day on it.
    b.prop(svg('0 0 100 160', '<rect width="100" height="160" fill="#fffdf6"/>'), b.mid.x, b.mid.y, b.box.width, b.box.height, true);
    // The figure waits until the first pages are off, or it would show between the tiles.
    const first = b.prop(svg('0 0 100 160', '<text x="50" y="112" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="96" fill="#c8372d">1</text>'), b.mid.x, b.mid.y, b.box.width, b.box.height, true);
    b.layer.insertBefore(first, b.tiles[0]!.el);
    track(first, [[900, { o: 0 }], [1300, { o: 1 }]]);
    const bar = Math.max(18, b.size * 0.8);
    const spine = b.prop(svg('0 0 200 20', `<rect width="200" height="20" rx="3" fill="#c8372d" stroke="#6b1a14" stroke-width="1.4"/>${range(10, (index) => `<rect x="${7 + index * 20}" y="-7" width="5" height="17" rx="2.5" fill="#dfe5ea" stroke="#5a646c"/>`).join('')}`), b.mid.x, b.box.top - bar * 0.2, b.box.width * 1.03, bar);
    track(spine, [[0, { y: -40, o: 0 }, OUT], [400, { y: 0, o: 1 }]]);
    // Page by page: a corner lifts, the page is pulled off, and it sails away.
    for (const tile of b.tiles) {
      const at = 500 + ((tile.row * 0.62 + tile.col * 0.38) / (b.rows * 0.62 + b.cols * 0.38)) * 2900 + b.random() * 160;
      const way = b.random() < 0.7 ? 1 : -1;
      tile.el.style.transformOrigin = '50% 0';
      track(tile.el, [
        [at, {}, OUT], [at + 200, { rx: 62, y: -2 }, SOFT],
        [at + 480, { rx: 20, x: way * tile.size * 2, y: -tile.size * 1.4, r: way * 24 }, SOFT],
        [at + 800, { rx: -40, x: way * tile.size * 3.2, y: tile.size * 0.6, r: way * -14 }, SOFT],
        [at + 1200, { rx: 30, x: way * tile.size * 5, y: tile.size * 2.6, r: way * 30, o: 0 }],
      ]);
    }
    b.say('swish', ...range(8, (index) => 560 + index * 380));
  }],
  win: [8200, (p) => {
    p.sky('linear-gradient(#0b1330, #2a3a70)');
    const figures = [...String(p.date.getFullYear())].map(Number);
    const tall = Math.min(p.room * 0.5, (p.width * 0.86) / 4 / 0.66);
    const wide = tall * (40 / 70);
    const gap = wide * 0.3;
    const top = p.floor - p.room + p.room * 0.04;
    const left = p.width / 2 - (figures.length * wide + (figures.length - 1) * gap) / 2;
    const each = 900;
    const spark = p.prop(svg('-20 -20 40 40', range(8, (index) => `<path d="M0 -4 V-${index % 2 ? 12 : 18}" stroke="${index % 2 ? '#ffd86b' : '#ffffff'}" stroke-width="2" stroke-linecap="round" transform="rotate(${index * 45})"/>`).join('') + '<circle r="4" fill="#fff"/>'), 0, tall * 0.42, tall * 0.42, tall * 0.21);
    spark.style.transformOrigin = '50% 50%';
    const trail: [number, { x: number; y: number; r?: number; o?: number }][] = [];
    for (const [index, figure] of figures.entries()) {
      const x = left + index * (wide + gap);
      const at = 1000 + index * (each + 120);
      const box = p.prop(svg('0 0 40 70', `<path d="${FIGURES[figure]}" pathLength="100" fill="none" stroke="#ff9f43" stroke-opacity="0.45" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${FIGURES[figure]}" pathLength="100" fill="none" stroke="#fff3c4" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`), x + wide / 2, wide, tall, top + tall);
      const paths = [...box.querySelectorAll('path')];
      for (const path of paths) {
        path.style.strokeDasharray = '100 200';
        animate(path, [{ strokeDashoffset: 101, opacity: 0 }, { opacity: 1, offset: 0.02 }, { strokeDashoffset: 0, opacity: 1 }], at, each);
      }
      const path = paths[0]!;
      const long = path.getTotalLength?.() ?? 0;
      range(9, (step) => {
        const spot = long ? path.getPointAtLength((long * step) / 8) : { x: 20, y: 35 };
        trail.push([at + (each * step) / 8, { x: x + (spot.x / 40) * wide, y: top + (spot.y / 70) * tall, r: trail.length * 40 }]);
      });
    }
    const end = 1000 + 4 * (each + 120);
    track(spark, [[700, { ...trail[0]![1], o: 0 }], [999, { o: 1 }], ...trail, [end, {}], [end + 200, { o: 0 }]]);
    // The last stroke lights the town.
    const count = Math.max(7, Math.round(p.width / 75));
    const low = p.room * 0.4;
    p.prop(hills('#141c3f', '#1b2550'), p.width / 2, p.width * 1.02, low * 0.9);
    range(count, (index) => {
      const width = (p.width / count) * 0.8;
      const height = low * (0.42 + 0.42 * ((index * 5) % 7) / 7);
      const roof = index % 2 ? '#7a3b46' : '#3f4f86';
      const dark = '<g fill="#0c1230"><rect x="14" y="44" width="14" height="16"/><rect x="42" y="44" width="14" height="16"/><rect x="14" y="70" width="14" height="16"/></g>';
      const lit = '<g class="lit" fill="#ffd86b"><rect x="14" y="44" width="14" height="16"/><rect x="42" y="44" width="14" height="16"/><rect x="14" y="70" width="14" height="16"/></g>';
      const house = p.prop(`<svg viewBox="0 0 70 100" preserveAspectRatio="none" aria-hidden="true"><path d="M5 100 V36 L35 8 L65 36 V100 Z" fill="#26315f" stroke="#0c1230" stroke-width="2"/><path d="M0 38 L35 4 L70 38 L64 42 L35 14 L6 42 Z" fill="${roof}"/>${dark}${lit}<path d="M42 100 V72 H56 V100 Z" fill="#0c1230"/></svg>`, (p.width * (index + 0.5)) / count, width, height);
      track(house.querySelector('.lit')!, [[end + Math.abs(index - count / 2) * 90, { o: 0 }], [end + Math.abs(index - count / 2) * 90 + 90, { o: 1 }]]);
    });
    const high = Math.min(low * 0.95, 130);
    const writer = p.cat(MOWZER, p.width / 2, high, p.floor);
    track(writer, [[1000, { r: -5 }, SOFT], [2000, { r: -2 }, SOFT], [3200, { r: 3 }, SOFT], [end, { r: 6 }], [end + 250, { r: 0, y: -high * 0.3 }], [end + 500, { y: 0 }]]);
    p.say('crackle', 1000, 2020, 3040, 4060);
    p.say('candle', end);
    p.voice('meow', end + 200);
  }],
  show: { shapes: ['star', 'spark', 'paper'], colors: ['#ffd86b', '#ffffff', '#ff9f43', '#8fb4ff'], fire: true },
};
export default day;
