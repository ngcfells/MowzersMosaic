/** Día de los Tres Reyes, a day of faith: shoes are set out, and by morning there are gifts in them; the ring of sweet bread is cut. */
import { OUT, SOFT, range, svg, track, type DayScene } from '../season-kit-daily';

const shoe = ([color, line]: readonly [string, string]): string =>
  `<path d="M6 40 V16 H26 C28 26 40 26 50 30 C58 33 58 40 56 44 H6 Z" fill="${color}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 44 H57 V49 H4 Z" fill="${line}"/><path d="M28 22 l8 -3 M32 26 l8 -3" stroke="#fff6de" stroke-width="2" stroke-linecap="round"/>`;
const STRAW = `<g class="straw" stroke="#e2b85c" stroke-width="2.4" stroke-linecap="round">${range(8, (index) => `<path d="M${10 + index * 2} 18 L${4 + index * 3.4} ${2 + (index % 3) * 3}"/>`).join('')}</g>`;
const gift = ([color, ribbon]: readonly [string, string]): string => `<g class="gift"><rect x="5" y="0" width="22" height="19" rx="2" fill="${color}" stroke="#4a2a3c" stroke-width="1.6"/><path d="M16 0 V19 M5 8 H27" stroke="${ribbon}" stroke-width="3.4"/><path d="M16 0 C8 -10 4 -2 16 0 C28 -2 24 -10 16 0 Z" fill="${ribbon}" stroke="#4a2a3c" stroke-width="1"/></g>`;
const SHOES = [['#8a5a33', '#3f2612'], ['#3d6fae', '#1f3a60'], ['#a5484a', '#5c2222'], ['#4f7a4a', '#2a4527']] as const;
const GIFTS = [['#e0a02c', '#a5344a'], ['#7a5bb0', '#f4c542'], ['#3f8f86', '#fff6de'], ['#c8506a', '#f4c542']] as const;

const BREAD = (() => {
  // A ring with fruit on it, from which one slice comes out.
  const slice = (from: number, to: number, className: string) => {
    const at = (turn: number, far: number) => `${(Math.sin(turn) * far).toFixed(1)} ${(-Math.cos(turn) * far * 0.6).toFixed(1)}`;
    const big = to - from > Math.PI ? 1 : 0;
    const fruit = range(14, (index) => (index / 14) * Math.PI * 2 + 0.1).filter((turn) => turn > from + 0.12 && turn < to - 0.12);
    const colors = ['#c8372d', '#4f9a4a', '#e08a2c', '#fff6de'];
    return `<g class="${className}"><path d="M${at(from, 90)} A90 54 0 ${big} 1 ${at(to, 90)} l0 16 A90 54 0 ${big} 0 ${(Math.sin(from) * 90).toFixed(1)} ${(-Math.cos(from) * 54 + 16).toFixed(1)} Z" fill="#a8622c"/><path d="M${at(from, 90)} A90 54 0 ${big} 1 ${at(to, 90)} L${at(to, 38)} A38 22.8 0 ${big} 0 ${at(from, 38)} Z" fill="#d9923f" stroke="#7a431a" stroke-width="2.4" stroke-linejoin="round"/>${fruit.map((turn, index) => `<ellipse cx="${(Math.sin(turn) * 64).toFixed(1)}" cy="${(-Math.cos(turn) * 38.4).toFixed(1)}" rx="9" ry="5" fill="${colors[index % 4]}" stroke="#7a431a" stroke-width="1"/>`).join('')}</g>`;
  };
  return slice(0, 2.6, 'whole') + slice(3.4, Math.PI * 2, 'whole') + '<g class="light"></g>' + slice(2.6, 3.4, 'slice');
})();

const day: DayScene = {
  reload: [5800, (b) => {
    // Evening comes down over the board, and what was there is gone with the light.
    for (const tile of b.tiles) {
      const at = 200 + (tile.row / b.rows) * 900;
      track(tile.el, [[at, {}, SOFT], [at + 700, { o: 0, s: 0.9 }]]);
    }
    const night = b.prop('', b.mid.x, b.mid.y, b.box.width, b.box.height);
    night.style.background = 'linear-gradient(#141b42, #2f3a72)';
    track(night, [[200, { o: 0 }, SOFT], [1500, { o: 1 }], [3500, {}, SOFT], [4700, { o: 0 }]]);
    const morning = b.prop('', b.mid.x, b.mid.y, b.box.width, b.box.height, true);
    morning.style.background = 'linear-gradient(#ffe6b8, #fff6de)';
    const cols = b.box.width > b.box.height ? 5 : 3;
    const rows = Math.max(2, Math.round((b.box.height / b.box.width) * cols * 0.95));
    const wide = Math.min((b.box.width / cols) * 0.72, 130);
    range(rows * cols, (index) => {
      const [col, row] = [index % cols, Math.floor(index / cols)];
      const [x, y] = [b.box.left + ((col + 0.5) / cols) * b.box.width, b.box.top + ((row + 0.56) / rows) * b.box.height];
      const pair = b.prop(svg('0 0 60 50', gift(GIFTS[(index * 3) % 4]!) + STRAW + shoe(SHOES[index % 4]!)), x, y, wide, wide * 0.83);
      const at = 900 + index * 60;
      track(pair, [[at, { o: 0, y: 14 }, OUT], [at + 350, { o: 1, y: 0 }]]);
      const present = pair.querySelector('.gift')!;
      track(present, [[3000, { o: 0, y: 24 }], [3300, { o: 1 }, OUT], [3800, { y: 0 }]]);
      track(pair.querySelector('.straw')!, [[2500 + (index % 4) * 90, { o: 1 }], [2800 + (index % 4) * 90, { o: 0, y: -8 }]]);
    });
    b.say('candle', 1300);
    b.say('jingle', 2700);
  }],
  win: [7600, (p) => {
    p.sky('linear-gradient(#3a2436, #7a4a44)');
    const wide = Math.min(p.width * 0.8, p.room * 1.35);
    const tall = wide * 0.66;
    p.prop(svg('0 0 200 40', '<ellipse cx="100" cy="18" rx="98" ry="17" fill="#fffaf0" stroke="#cdb98f" stroke-width="2"/><ellipse cx="100" cy="16" rx="84" ry="13" fill="none" stroke="#d9a441" stroke-width="2"/>'), p.width / 2, wide * 1.12, wide * 0.24, p.floor);
    const glow = p.prop('', p.width / 2, wide * 1.3, wide * 1.3, p.floor + wide * 0.3);
    glow.style.cssText += ';border-radius:50%;transform-origin:50% 50%;background:radial-gradient(circle, #ffe9a8cc, #ffd06b55 45%, transparent 70%)';
    track(glow, [[3300, { o: 0, s: 0.3 }, OUT], [4700, { o: 1, s: 1 }], [5700, { s: 0.94 }, SOFT], [6700, { s: 1.02 }]]);
    const bread = p.prop(svg('-100 -62 200 132', BREAD), p.width / 2, wide, tall, p.floor - wide * 0.06);
    track(bread, [[300, { y: -20, o: 0 }, OUT], [1000, { y: 0, o: 1 }]]);
    track(bread.querySelector('.slice')!, [[2600, { y: 0 }, SOFT], [4000, { y: 24, x: 6 }]]);
    const knife = p.prop(svg('0 0 30 120', '<path d="M12 4 C22 20 22 60 20 78 H11 Z" fill="#e6ebef" stroke="#59636b" stroke-width="2"/><rect x="9" y="78" width="13" height="38" rx="5" fill="#6b4522" stroke="#3b2411" stroke-width="2"/>'), p.width / 2, tall * 0.2, tall * 0.8, p.floor - tall * 0.5);
    knife.style.transformOrigin = '50% 50%';
    track(knife, [[1300, { x: wide * 0.5, y: -tall * 0.4, r: 150, o: 0 }], [1500, { o: 1 }, SOFT], [2000, { x: wide * 0.16, y: tall * 0.1, r: 176 }], [2200, { y: tall * 0.28 }], [2450, { x: -wide * 0.02, y: tall * 0.1 }], [2650, { y: tall * 0.3 }], [3300, { x: wide * 0.5, y: -tall * 0.4, o: 0 }]]);
    // Rays from where the small figure was.
    range(9, (index) => {
      const ray = p.prop('', p.width / 2, wide * 0.018, tall * 1.1, p.floor - tall * 0.3);
      ray.style.cssText += ';transform-origin:50% 100%;background:linear-gradient(transparent, #fff3c4)';
      track(ray, [[3500 + index * 60, { r: (index - 4) * 19, sy: 0, o: 0 }, OUT], [4500 + index * 60, { sy: 1, o: 0.7 }], [6600, { o: 0.4 }]]);
    });
    p.say('candle', 3500);
  }],
  show: { calm: true, shapes: ['spark', 'star'], colors: ['#ffe27a', '#fff7dc', '#ffd06b'] },
};
export default day;
