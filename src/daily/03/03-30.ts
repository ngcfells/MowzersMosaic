/** Pencil Day: the eraser end rubs out the tiles row by row and the crumbs are blown away; a pencil draws a cat, and the cat takes the pencil and draws the artist. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** Upright, its point at the bottom: 24 x 160. */
const PENCIL = svg('0 0 24 160', '<path d="M3 14 C3 1 21 1 21 14 V20 H3 Z" fill="#f08a9c" stroke="#5c2434" stroke-width="2"/><path d="M2 20 H22 V34 H2 Z" fill="#c4ccd4" stroke="#3a4450" stroke-width="2"/><path d="M2 25 H22 M2 29.5 H22" stroke="#3a4450" stroke-width="1.2"/><path d="M2 34 H22 V130 H2 Z" fill="#ffc83a" stroke="#6b4a0c" stroke-width="2"/><path d="M8.6 34 V130 M15.4 34 V130" stroke="#d99a1c" stroke-width="2"/><path d="M2 130 L12 158 L22 130 Q18.6 126 15.4 130 Q12 126 8.6 130 Q5 126 2 130 Z" fill="#f3d9b0" stroke="#6b4a0c" stroke-width="2" stroke-linejoin="round"/><path d="M9 149.5 L12 158 L15 149.5 Z" fill="#2c2a30" stroke="#2c2a30" stroke-width="1.6"/>');

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const lanes = Math.max(4, Math.min(7, Math.round(b.rows / 2.4)));
    const lane = height / lanes;
    const [from, to] = [900, 4100];
    const pass = (to - from) / lanes;
    const long = Math.min(height * 0.75, 380);
    for (const tile of b.tiles) {
      const row = Math.min(lanes - 1, Math.floor((tile.y - top) / lane));
      const part = (tile.x - left) / width;
      const at = from + row * pass + (row % 2 ? 1 - part : part) * pass * 0.88 + ((tile.y - top) / lane - row) * 60;
      // Two rubs, and a little is still there; the third takes it.
      track(tile.el, [[at, { o: 1, x: 0 }], [at + 60, { o: 0.45, x: 2 }], [at + 130, { o: 0.55, x: -2 }], [at + 220, { o: 0 }]]);
    }
    const crumbs = Math.min(70, Math.round(b.tiles.length / 3));
    for (const index of range(crumbs, (one) => one)) {
      const tile = b.tiles[Math.floor(((index + 0.5) / crumbs) * b.tiles.length)]!;
      const row = Math.min(lanes - 1, Math.floor((tile.y - top) / lane));
      const part = (tile.x - left) / width;
      const at = from + row * pass + (row % 2 ? 1 - part : part) * pass * 0.88 + 120;
      const size = Math.max(7, b.size * 0.24) * (0.7 + b.random() * 0.6);
      const crumb = b.prop('', tile.x, tile.y, size, size * 0.42);
      crumb.style.cssText += `;border-radius:50%;background:${index % 3 ? '#f08a9c' : '#8a7f78'}`;
      const wind = 4350 + part * 350 + b.random() * 150;
      track(crumb, [[at, { s: 0, r: b.random() * 180 }, OUT], [at + 200, { s: 1, x: (b.random() - 0.5) * b.size, y: b.size * 0.5 }], [wind, {}, IN], [wind + 550, { x: b.view.width, y: -height * (b.random() * 0.4), r: 900 }]]);
    }
    const pencil = b.prop(PENCIL.replace('<svg ', '<svg style="transform:rotate(180deg)" '), left, top - long / 2, long * 0.15, long);
    pencil.style.zIndex = '4';
    pencil.style.transformOrigin = '50% 100%';
    const keys: Key[] = [[350, { x: -b.view.width * 0.3, y: -height * 0.3, r: 26 }, OUT], [from - 60, { x: 0, y: lane * 0.4, r: 26 }]];
    const rubs = 8;
    for (const row of range(lanes, (one) => one)) for (const step of range(rubs, (one) => one)) {
      const part = (step + 1) / rubs;
      keys.push([from + row * pass + part * pass * 0.88, { x: (row % 2 ? 1 - part : part) * width, y: (row + (step % 2 ? 0.2 : 0.85)) * lane, r: step % 2 ? 21 : 29 }]);
    }
    keys.push([4250, { y: height * 0.9 }, IN], [4800, { x: b.view.width, y: -b.view.height * 0.7, r: 60 }]);
    held(b, pencil, 0, [0.5, 0.35], -50, keys);
    b.say('swish', ...range(lanes, (row) => from + row * pass));
    b.say('gust', 4350);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#e8dcc4, #d3c0a0)');
    // A sheet of paper as large as the desk.
    const sheet = Math.min(w * 0.96, h * 1.7);
    p.prop('', mid, sheet, h * 0.9, p.floor + h * 0.02).style.cssText += ';border-radius:4px;background:#fffef8;box-shadow:0 4px 18px #00000033';
    const size = Math.min(h * 0.44, w * 0.4);
    const catX = mid - sheet * 0.25;
    const artX = mid + sheet * 0.24;
    const foot = p.floor - h * 0.1;
    const line = (d: string, at: number, ms: number, color = '#3a3840', width = 1.5) => ({ d, at, ms, color, width });
    const drawn = (box: HTMLElement, view: string, lines: ReturnType<typeof line>[]) => {
      box.innerHTML = `<svg viewBox="${view}" aria-hidden="true">${lines.map(({ d, color, width }) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100 300"/>`).join('')}</svg>`;
      for (const [index, path] of [...box.querySelectorAll('path')].entries()) {
        const { at, ms } = lines[index]!;
        path.animate([{ strokeDashoffset: 101 }, { strokeDashoffset: 0 }], { delay: at, duration: ms, fill: 'both' });
        track(path, [[at - 1, { o: 0 }], [at, { o: 1 }]]);
      }
    };
    const wakes = 4000;
    // First only lines: ears and head, body, face, tail.
    const sketch = p.prop('', catX, size * 0.78, size, foot);
    drawn(sketch, '0 0 50 64', [
      line('M13.4 17 L15 3.8 L22.6 9 C24 8.5 26 8.5 27.4 9 L35 3.8 L36.6 17 C40 25 34 31.6 25 31.6 C16 31.6 10 25 13.4 17', 900, 800),
      line('M15 30 C8 40 6 52 9 60 C12 63 38 63 41 60 C44 52 42 40 35 30', 1750, 700),
      line('M18 19 q2.6 -3 5 0 M27 19 q2.6 -3 5 0 M23.6 23 H26.4 L25 24.6 Z M25 24.6 q-1.4 2.4 -3 1 M25 24.6 q1.4 2.4 3 1', 2500, 450),
      line('M20 44 V61 M30 44 V61 M38 60 C50 60 50 46 44 42', 3000, 500),
    ]);
    const live = p.cat(0, catX, size, foot);
    live.animate([{ clipPath: 'inset(110% -30% -10% -30%)' }, { clipPath: 'inset(-30% -30% -10% -30%)' }], { delay: wakes - 350, duration: 600, easing: SOFT, fill: 'both' });
    const takes = 4850;
    const [begin, finish] = [5300, 8300];
    track(live, [[wakes, { sy: 1 }, OUT], [wakes + 200, { sy: 1.1 }, SOFT], [wakes + 450, { sy: 1 }], [takes - 300, { r: 0 }, OUT], [takes, { r: 9 }, SOFT], ...range(10, (one): Key => [begin + one * 300, { r: one % 2 ? 4 : 9 }, SOFT]), [finish + 150, { r: 0 }], [finish + 400, {}, SOFT], ...range(4, (one): Key => [finish + 600 + one * 220, { r: one % 2 ? 6 : -6 }, SOFT])]);
    track(sketch, [[wakes + 100, { o: 1 }], [wakes + 300, { o: 0 }]]);
    // The artist: round head, wild hair, glasses, a beret, a smock with one big button, and ten fingers more or less.
    const big = size * 1.08;
    const artist = p.prop('', artX, big * 0.8, big, foot);
    drawn(artist, '0 0 64 80', [
      line('M32 12 C44 12 48 22 46 31 C44 40 38 43 32 43 C26 43 19 40 18 31 C16 22 20 12 32 12', begin, 550, '#3f78c8', 2),
      line('M14 15 C10 4 30 -2 44 3 C56 6 54 15 46 15 C34 11 24 11 14 15 M34 1 L35 -4', begin + 560, 450, '#e0405c', 2.4),
      line('M21 27 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M33 27 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M31 26 H33 M26 27 v0.6 M38 27 v0.6 M25 35 Q32 42 39 35', begin + 1020, 600, '#3a3840', 2),
      line('M24 43 C14 48 12 60 10 74 H54 C52 60 50 48 40 43 M32 56 a3 3 0 1 0 0.1 0', begin + 1640, 550, '#3f8a5c', 2.2),
      line('M14 56 L2 42 M2 42 L-3 38 M2 42 L0 35 M2 42 L5 36 M50 56 L62 66 M62 66 L68 64 M62 66 L67 70 M62 66 L62 72 M22 74 V80 H16 M42 74 V80 H48', begin + 2200, 750, '#3a3840', 2.2),
    ]);
    artist.style.transformOrigin = '50% 100%';
    track(artist, [[finish + 350, { r: 0, sy: 1 }, OUT], [finish + 500, { sy: 1.08 }, SOFT], ...range(5, (one): Key => [finish + 700 + one * 210, { sy: 1, r: one % 2 ? 5 : -5 }, SOFT])]);
    // Somebody's pencil draws; then it is the cat's.
    const long = Math.min(h * 0.5, size * 1.15);
    const tip = { x: catX, y: foot };
    const pencil = p.prop(PENCIL, tip.x, long * 0.15, long, tip.y);
    pencil.style.transformOrigin = '50% 100%';
    const on = (x: number, y: number) => ({ x: (x / 50 - 0.5) * size * 0.78, y: (y / 64 - 1) * size });
    const by = (x: number, y: number) => ({ x: artX - catX + (x / 64 - 0.5) * big * 0.8, y: (y / 80 - 1) * big });
    const way = (points: readonly (readonly [number, number])[], at: number, ms: number, where: typeof on): Key[] => points.map(([x, y], index): Key => [at + (ms * index) / (points.length - 1), where(x, y)]);
    track(pencil, [[300, { x: w, y: -h * 0.6, r: 32 }, OUT],
      ...way([[13, 17], [15, 4], [23, 9], [35, 4], [37, 17], [25, 32], [13, 17]], 900, 800, on),
      ...way([[15, 30], [7, 48], [25, 62], [43, 48], [35, 30]], 1750, 700, on),
      ...way([[18, 19], [32, 19], [25, 25], [28, 26]], 2500, 450, on),
      ...way([[20, 44], [20, 61], [30, 61], [46, 58], [44, 42]], 3000, 500, on),
      [3800, { x: size * 0.8, y: -size * 0.5, r: 40 }, SOFT], [takes - 250, { x: size * 0.72, y: -size * 0.42, r: 34 }, OUT], [takes, { x: size * 0.5, y: -size * 0.35, r: 12 }, SOFT], [begin - 60, { ...by(32, 12), r: -24 }],
      ...way([[32, 12], [46, 27], [32, 43], [18, 27], [32, 12]], begin, 550, by),
      ...way([[14, 15], [30, 0], [50, 8], [32, 11], [35, -4]], begin + 560, 450, by),
      ...way([[21, 27], [31, 27], [43, 27], [25, 35], [39, 35]], begin + 1020, 600, by),
      ...way([[24, 43], [10, 74], [54, 74], [40, 43], [32, 56]], begin + 1640, 550, by),
      ...way([[14, 56], [0, 38], [50, 56], [66, 68], [22, 80], [48, 80]], begin + 2200, 740, by),
      [finish + 100, {}, SOFT], [finish + 450, { x: size * 0.6, y: -size * 0.02, r: -8 }]]);
    p.say('crackle', 900, 1750, 3000, begin, begin + 1100, begin + 2200);
    p.voice('meow1', wakes + 150);
    p.say('pluck', takes);
    p.voice('snicker', begin + 1700);
    p.say('jingle', finish + 300);
    p.voice('trill2', finish + 700);
  }],
  show: { shapes: ['paper', 'star', 'heart'], colors: ['#ffc83a', '#f08a9c', '#3f78c8', '#3f8a5c'] },
};
export default day;
