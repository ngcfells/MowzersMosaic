/** Galungan: young palm leaf is plaited over the board; water comes down the rice terraces, and the sky is lit in each. */
import { OUT, SOFT, range, svg, sway, track, type DayScene, type Key } from '../season-kit-daily';

/** A tall bamboo pole that bends over at its tip, with an ornament of plaited leaf that hangs from it. 100 x 200. */
const POLE = '<path d="M20 200 C16 130 14 60 34 24 C44 6 66 4 78 22" fill="none" stroke="#7a8a34" stroke-width="5" stroke-linecap="round"/>' + range(9, (index) => {
  const part = index / 9;
  const [x, y] = [19 - Math.sin(part * 3) * 2 + part ** 4 * 14, 186 - part * 150];
  return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q-14 -2 -18 10 q12 2 18 -10 Z M${x.toFixed(1)} ${(y - 8).toFixed(1)} q14 -2 18 10 q-12 2 -18 -10 Z" fill="${index % 2 ? '#e8d27a' : '#a8b84a'}" stroke="#6b7428" stroke-width="1"/>`;
}).join('') + '<g class="hang" style="transform-origin:78px 22px"><path d="M78 22 V44" stroke="#8a7a34" stroke-width="2"/><path d="M78 42 L92 58 L78 76 L64 58 Z" fill="#f3e3a0" stroke="#8a7a34" stroke-width="2" stroke-linejoin="round"/><path d="M71 50 L85 66 M85 50 L71 66" stroke="#b8a44a" stroke-width="2"/><path d="M70 74 L66 104 M78 76 V110 M86 74 L90 104" stroke="#e8d27a" stroke-width="4" stroke-linecap="round"/></g>';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const across = Math.max(4, Math.min(8, b.cols));
    const wide = width / across;
    const down = Math.max(5, Math.round(height / wide));
    const tall = height / down;
    const leaf = (index: number) => (index % 3 === 0 ? ['#dfe48a', '#aebc4a'] : index % 3 === 1 ? ['#f0ecaa', '#c9c464'] : ['#c4d472', '#8fa43a']) as [string, string];
    const away = 4500;
    const lift: Key[] = [[away, {}, SOFT], [away + 850, { y: -b.box.height * 0.1, s: 0.94, o: 0 }]];
    /** Everything goes as one mat in the end, toward its middle. */
    const mat = (dx: number, dy: number): Key[] => [[away, {}, SOFT], [away + 850, { x: -dx * 0.06, y: -dy * 0.06 - b.box.height * 0.1, s: 0.94, o: 0 }]];
    range(across, (index) => {
      const [light, dark] = leaf(index);
      const strip = b.prop('', left + (index + 0.5) * wide, b.mid.y, wide * 0.96, height);
      strip.style.cssText += `;background:linear-gradient(90deg, ${dark}, ${light} 45%, ${dark})`;
      const at = 500 + index * 150;
      track(strip, [[at, { y: (index % 2 ? 1 : -1) * b.view.height }, OUT], [at + 750, { y: 0 }], ...mat((index + 0.5) * wide - width / 2, 0)]);
    });
    range(down, (row) => {
      const [light, dark] = leaf(row + 1);
      const parts = range(across, (index) => index).filter((index) => (index + row) % 2 === 0);
      // Only where it goes over: where it goes under, the upright leaf is seen.
      const strip = b.prop(`<svg viewBox="0 0 ${across * 10} 10" preserveAspectRatio="none" aria-hidden="true">${parts.map((index) => `<rect x="${index * 10 - 0.5}" y="0.2" width="11" height="9.6" fill="${light}"/><path d="M${index * 10 - 0.5} 1 h11 M${index * 10 - 0.5} 9 h11" stroke="${dark}" stroke-width="1.4"/><path d="M${index * 10} 5 h10" stroke="#ffffff70" stroke-width="0.8"/>`).join('')}</svg>`, b.mid.x, top + (row + 0.5) * tall, width, tall * 0.98);
      const at = 1900 + row * (1500 / down);
      track(strip, [[at, { x: (row % 2 ? 1 : -1) * b.view.width, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 700, { x: 0 }], ...mat(0, (row + 0.5) * tall - height / 2)]);
    });
    for (const tile of b.tiles) track(tile.el, [[3700, {}], [3900, { o: 0 }]]);
    // Pinned with a flower in the middle.
    const size = Math.min(width * 0.42, 140);
    const flower = b.prop(svg('0 0 100 100', `${range(5, (index) => `<path d="M50 50 C30 40 32 8 50 4 C68 8 70 40 50 50 Z" fill="#fffaf0" stroke="#c9a24a" stroke-width="1.8" transform="rotate(${index * 72} 50 50)"/><path d="M50 50 C44 42 45 32 50 28 C55 32 56 42 50 50 Z" fill="#ffd45c" transform="rotate(${index * 72} 50 50)"/>`).join('')}`), b.mid.x, b.mid.y, size);
    track(flower, [[3600, { s: 0, r: -70 }, OUT], [4200, { s: 1, r: 0 }], ...lift]);
    b.say('swish', 600, 1000, 1400, 2000, 2600, 3200);
    b.say('jingle', 3750);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#f2a65c, #fbd9a0 50%, #e8c890)');
    const sun = Math.min(p.width * 0.24, p.room * 0.3);
    const light = p.prop('', p.width * 0.5, sun, sun, p.floor - p.room * 0.68);
    light.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #fff8dc 55%, #ffe6a0)';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V70 C60 60 120 50 170 14 L184 20 L198 12 C250 50 320 64 400 60 V100 Z" fill="#8a7f9c"/><path d="M0 100 V84 C80 66 140 80 200 72 C280 62 340 80 400 74 V100 Z" fill="#6f8a5c"/></svg>', p.width / 2, p.width, p.room * 0.5, p.floor - p.room * 0.4);
    const steps = 6;
    const top = p.room * 0.52;
    // The highest first: each step lies before the one above it, and is deeper the nearer it is.
    range(steps, (index) => {
      const upper = top * (1 - index / steps) ** 1.15;
      const deep = upper - top * (1 - (index + 1) / steps) ** 1.15;
      const bend = 10 + ((index * 37) % 21);
      const shift = index % 2 ? 1 : -1;
      const edge = (y: number) => `C100 ${y - bend * 0.6 * shift} 160 ${y + bend * 0.6 * shift} 210 ${y} S330 ${y - bend * 0.5 * shift} 400 ${y + 4}`;
      const step = p.prop('', p.width / 2, p.width * 1.01, upper + deep * 0.6, p.floor);
      step.innerHTML = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 ${edge(12)} V100 H0 Z" fill="${index % 2 ? '#6d9440' : '#7ea64a'}"/><path d="M0 12 ${edge(12)}" fill="none" stroke="#4d6e2a" stroke-width="2.6"/></svg>`;
      const pool = p.prop('', p.width / 2, p.width * 1.01, upper + deep * 0.6, p.floor);
      const depth = 12 + Math.min(46, (deep / (upper + deep * 0.6)) * 72);
      pool.innerHTML = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="galungan-${index}" x1="0" x2="1"><stop offset="0" stop-color="#e8935a"/><stop offset="0.5" stop-color="#fff0b8"/><stop offset="1" stop-color="#e8935a"/></linearGradient></defs><path d="M0 17 ${edge(17)} V${depth} H0 Z" fill="url(#galungan-${index})"/><path d="M0 ${depth} H400" stroke="#4d6e2a" stroke-width="2.4"/></svg>`;
      const at = 900 + index * 720;
      // Water comes in from one side and runs to the other, then over the edge into the next.
      pool.style.transformOrigin = index % 2 ? '100% 0' : '0 0';
      track(pool, [[at, { sx: 0 }, SOFT], [at + 850, { sx: 1 }]]);
      const shoots = Math.max(8, Math.round(p.width / 55));
      const size = Math.max(7, deep * 0.36);
      range(shoots, (shoot) => {
        const x = ((shoot + 0.5 + (index % 2) * 0.4) / shoots) * p.width;
        const plant = p.prop(svg('0 0 20 20', '<path d="M10 20 C8 12 5 7 1 4 M10 20 V1 M10 20 C12 12 15 7 19 4" fill="none" stroke="#3f7a2c" stroke-width="2.6" stroke-linecap="round"/>'), x, size, size, p.floor - upper + deep * 0.62);
        const grow = at + 1000 + ((shoot * 5) % 7) * 60;
        track(plant, [[grow, { s: 0 }, OUT], [grow + 500, { s: 1 }]]);
      });
      if (index < steps - 1) p.say('splash', at + 700);
    });
    const high = Math.min(p.room * 0.98, p.width * 1.1);
    for (const side of [-1, 1]) {
      const pole = p.prop(`<svg viewBox="0 0 100 200" aria-hidden="true"${side > 0 ? ' style="transform:scaleX(-1)"' : ''}>${POLE}</svg>`, side < 0 ? Math.max(high * 0.13, p.width * 0.1) : p.width - Math.max(high * 0.13, p.width * 0.1), high * 0.5, high, p.floor + 4);
      track(pole, [[200, { y: high * 1.05 }, OUT], [1300, { y: 0 }], [2600, {}, SOFT], [4000, { r: side * -1.5 }, SOFT], [5600, { r: side * 1.5 }, SOFT], [7200, { r: 0 }]]);
      sway(pole.querySelector('.hang')!, 1200, 6600, 5, 1300);
    }
    p.say('gust', 300);
    p.say('jingle', 1200, 5600);
  }],
  show: { calm: true, shapes: ['petal', 'flower', 'leaf'], colors: ['#fffaf0', '#ffd45c', '#a8b84a', '#e8d27a'] },
};
export default day;
