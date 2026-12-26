/** Bobblehead Day: the tiles are put on springs and nod themselves off; one great bobblehead says yes to everything. */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const SPRING = '<svg viewBox="0 0 20 24" preserveAspectRatio="none" aria-hidden="true"><path d="M10 24 L3 20 L17 16 L3 12 L17 8 L3 4 L10 0" fill="none" stroke="#7b8790" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const coat = catCoat(5);
const BODY = svg('0 0 80 70', `<path d="M6 70 V60 H74 V70 Z" fill="#6b4522" stroke="#3b2411" stroke-width="2"/><path d="M22 60 C18 36 26 14 40 14 C54 14 62 36 58 60 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.4"/><path d="M28 24 L40 34 L52 24 L48 60 H32 Z" fill="#c8372d" stroke="#6b1a14" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="30" cy="58" rx="8" ry="5" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2"/><ellipse cx="50" cy="58" rx="8" ry="5" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2"/>`);
const TREAT = svg('0 0 30 20', '<path d="M2 10 C6 2 18 2 22 9 L29 4 V16 L22 11 C18 18 6 18 2 10 Z" fill="#e08a3c" stroke="#7a431a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="9" r="1.4" fill="#3b2411"/>');

const day: DayScene = {
  reload: [5300, (b) => {
    for (const tile of b.tiles) {
      const beat = 250 + b.random() * 70;
      const start = 350 + b.random() * 250;
      const spring = b.prop(SPRING, tile.x, tile.y + tile.size * 0.18, tile.size * 0.5, tile.size * 0.7, true);
      track(spring, [[start - 100, { o: 0 }], [start + 200, { o: 1 }], [4300, {}], [4700, { o: 0 }]]);
      // Yes. Yes, yes. Yes yes yes yes.
      const keys: Key[] = [[start, {}, SOFT], [start + 220, { y: -tile.size * 0.2, s: 0.9 }]];
      const nods = 9;
      for (let nod = 1; nod <= nods; nod += 1) keys.push([start + 220 + nod * beat, { r: (nod % 2 ? 1 : -1) * (3 + nod * 4.2), x: (nod % 2 ? 1 : -1) * tile.size * nod * 0.022 }, SOFT]);
      const off = start + 220 + nods * beat;
      const way = b.random() < 0.5 ? 1 : -1;
      keys.push([off + 180, { x: way * tile.size, y: -tile.size * 1.5, r: way * 120 }, IN], [off + 880, { x: way * tile.size * 1.6, y: b.view.height - tile.y, r: way * 420 }], [off + 890, { o: 0 }]);
      track(tile.el, keys);
    }
    b.say('squeak', 700, 1300, 1900, 2500);
    b.say('twang', 2900, 3150, 3400);
  }],
  win: [7800, (p) => {
    p.sky('radial-gradient(circle at 50% 40%, #ffe9b8, #f0a95e)');
    const tall = p.room * 0.98;
    const x = p.width / 2;
    const body = p.prop(BODY, x, tall * 0.5, tall * 0.44);
    const coil = p.prop(SPRING, x, tall * 0.13, tall * 0.16, p.floor - tall * 0.33);
    const wide = Math.min(tall * 0.74, p.width * 0.6);
    const head = p.prop(headSvg(5), x, wide, wide * 0.87, p.floor - tall * 0.4);
    track(body, [[100, { y: tall * 0.6 }, OUT], [700, { y: 0 }]]);
    track(coil, [[700, { sy: 0 }, OUT], [900, { sy: 1.2 }], [1050, { sy: 1 }]]);
    const asks = [1900, 3300, 4700];
    const keys: Key[] = [[600, { y: -p.floor }, IN], [1000, { y: 8 }], [1130, { y: -10 }], [1260, { y: 0 }]];
    for (const at of asks) {
      range(6, (nod) => keys.push([at + 380 + nod * 130, { y: nod % 2 ? 0 : tall * 0.045, rx: nod % 2 ? 0 : -24 }, SOFT]));
      keys.push([at + 1160, { rx: 0, y: 0 }]);
    }
    track(head, keys);
    for (const [index, at] of asks.entries()) {
      const side = index % 2 ? 1 : -1;
      const size = Math.min(p.room * 0.26, p.width * 0.17);
      const from = x + side * Math.min(p.width * 0.4, tall * 0.62) * (index === 2 ? 1 : 0.98);
      const fan = p.cat(index + 1, from, size, p.floor);
      track(fan, [[at - 700, { x: side * p.width * 0.3 }, OUT], [at - 200, { x: index === 2 ? -side * size * 0.9 : 0 }]]);
      const spot = from + (index === 2 ? -side * size * 0.9 : 0);
      const ask = p.prop(svg('0 0 40 40', '<path d="M4 4 H36 V28 H20 L12 37 V28 H4 Z" fill="#fff" stroke="#6b5636" stroke-width="2" stroke-linejoin="round"/><text x="20" y="24" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="21" fill="#c8372d">?</text>'), spot, size * 0.55, size * 0.55, p.floor - size * 1.02);
      track(ask, [[at, { o: 0, s: 0.3 }, OUT], [at + 180, { o: 1, s: 1 }], [at + 950, {}], [at + 1100, { o: 0 }]]);
      const treat = p.prop(TREAT, spot, size * 0.42, size * 0.28, p.floor - size * 0.3);
      const over = x + side * tall * 0.12 - spot;
      track(treat, [[at + 1090, { o: 0 }], [at + 1100, { o: 1 }, OUT], [at + 1330, { x: over / 2, y: -size, r: 200 }, IN], [at + 1560, { x: over, y: 0, r: 360 }]]);
      p.say('squeak', at + 400, at + 660, at + 920);
      p.voice('trill', at, 1.1);
    }
    p.say('twang', 1000);
  }],
  show: { shapes: ['fish', 'star', 'dot'], colors: ['#e08a3c', '#c8372d', '#ffffff', '#5aa2c8'] },
};
export default day;
