/** Tabby Cat Day: stripes roll through the board like waves, and it pads off, stripe by stripe; a tabby lies down in tiger grass, and the shadow that gets up is a tiger's. */
import { OUT, SOFT, cover, curledCat, range, sideSvg, svg, track, wildFace, type DayScene, type Key } from '../season-kit-daily';

const [FUR, MARK, LINE] = ['#e8a050', '#8a4a18', '#5c2c0c'];

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    // Its coat comes first, then what moves under the coat.
    const wave = (tile: { x: number; y: number }, t: number) => Math.sin(((tile.x - left) / width) * 5.500 + ((tile.y - top) / height) * 3.200 - t);
    const [start, end] = [900, 3000];
    const ticks = 10;
    const stripes = Math.min(9, b.cols);
    for (const tile of b.tiles) {
      const fur = cover(tile, `inset:-4%;background:${FUR}`);
      const dark = cover(tile, `inset:-4%;background:${MARK}`);
      const on = 400 + ((tile.x - left) / width) * 450;
      fur.animate([{ opacity: 0 }, { opacity: 1 }], { delay: on, duration: 300, fill: 'both' });
      dark.animate([{ opacity: 0, offset: 0 }, ...range(ticks + 1, (one): Keyframe => ({ opacity: wave(tile, one * 0.95) > 0.32 ? 1 : 0, offset: 0.1 + (one / ticks) * 0.9 }))], { delay: start - 200, duration: end - start + 200, fill: 'both' });
      const keys: Key[] = range(ticks + 1, (one): Key => [start + (one / ticks) * (end - start), { y: -wave(tile, one * 0.95) * b.size * 0.3, s: 1 + wave(tile, one * 0.95) * 0.060 }, 'linear']);
      // One stripe after the other, from the right, each on its own soft feet.
      const stripe = Math.min(stripes - 1, Math.floor(((tile.x - left) / width) * stripes));
      const go = end + 150 + (stripes - 1 - stripe) * (1150 / stripes);
      const far = b.view.width - left - (stripe / stripes) * width + b.size;
      track(tile.el, [...keys, [go, { y: 0, s: 1 }], ...range(6, (one): Key => { const part = (one + 1) / 6; return [go + part * 1050, { x: far * part ** 1.400, y: one % 2 ? 0 : -b.size * 0.32, r: one % 2 ? 0 : 3 }]; })]);
    }
    b.voice('purr', 700);
    b.say('swish', 1100, 1800, 2500);
    b.say('snow', 3300, 3700, 4100, 4500);
    b.voice('meow1', 4700);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f8c078, #f6dc9c 55%, #e8c474)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const sun = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff0b8" opacity="0.350"/><circle cx="50" cy="50" r="33" fill="#fff3cc"/></svg>', w * (phone ? 0.3 : 0.26), h * 0.34, h * 0.34, p.floor - h * 0.44);
    track(sun, [[0, { y: -h * 0.08 }, SOFT], [9600, { y: h * 0.09 }]]);
    // Where the shadow falls: a wall of dry grass and behind it a pale bank.
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V34 C70 14 150 30 220 20 C300 8 360 26 400 16 V100 Z" fill="#e6bc6c"/></svg>', mid, w, h * 0.68);
    const grass = (seed: number, count: number, colors: readonly string[]) => svg('0 0 400 100', range(count, (one) => { const x = ((one * 0.618 + seed) % 1) * 400; const tall = 52 + ((one * 37 + seed * 100) % 44); const bend = ((one * 13) % 17) - 8; return `<path d="M${x.toFixed(0)} 100 C${(x + bend * 0.3).toFixed(0)} ${(100 - tall * 0.5).toFixed(0)} ${(x + bend).toFixed(0)} ${(100 - tall * 0.8).toFixed(0)} ${(x + bend * 1.800).toFixed(0)} ${(100 - tall).toFixed(0)} C${(x + bend + 3).toFixed(0)} ${(100 - tall * 0.7).toFixed(0)} ${(x + 5).toFixed(0)} 60 ${(x + 5).toFixed(0)} 100 Z" fill="${colors[one % colors.length]}"/>`; }).join('')).replace('viewBox', 'preserveAspectRatio="none" viewBox');
    const behind = p.prop(grass(0.1, phone ? 30 : 60, ['#c8903c', '#b87c30', '#d8a450']), mid, w * 1.040, h * 0.62);
    track(behind, range(7, (one): Key => [one * 1600, { r: one % 2 ? 0.500 : -0.500 }, SOFT]));
    const size = Math.min(w * 0.5, h * 0.5);
    const catX = phone ? w * 0.2 : mid - h * 0.4;
    const foot = p.floor - h * 0.06;
    // It comes, turns round twice, and lies down.
    const walk = p.prop(sideSvg(0), catX, size * 0.72, size * 0.43, foot);
    const [there, lies] = [1700, 2900];
    track(walk, [[300, { x: -catX - size }], ...range(9, (one): Key => [300 + ((one + 1) / 9) * (there - 300), { x: (-catX - size) * (1 - (one + 1) / 9), y: one % 2 ? 0 : -h * 0.012 }]), [there + 200, {}, SOFT], [there + 420, { sx: -1 }, SOFT], [there + 700, { sx: 1 }, SOFT], [there + 950, { sx: -1 }, SOFT], [lies, { sy: 0.7 }], [lies + 1, { o: 0 }]]);
    const curled = p.prop(`<div style="transform:scaleX(-1);width:100%;height:100%">${curledCat(0)}</div>`, catX, size * 0.62, size * 0.31, foot);
    track(curled, [[lies, { o: 0, sy: 1.200 }], [lies + 1, { o: 1 }, SOFT], [lies + 350, { sy: 1 }], ...range(5, (one): Key => [lies + 1300 + one * 1100, { sy: one % 2 ? 1 : 1.070 }, SOFT])]);
    // Its shadow lies on the grass beside it, as shadows do. Then it does not lie any more.
    const darkX = catX + size * (phone ? 0.72 : 0.62);
    const flat = p.prop('<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M2 28 C4 8 26 2 54 4 C82 6 98 14 98 28 Z" fill="#3a1e08" opacity="0.450"/></svg>', darkX, size * 0.8, size * 0.16, foot + h * 0.01);
    const stirs = 4300;
    track(flat, [[lies, { o: 0 }], [lies + 500, { o: 1 }], [stirs, {}, SOFT], [stirs + 700, { sx: 1.300, sy: 1.600 }], [stirs + 900, { o: 0 }]]);
    // A tiger, 240 x 130, walking to the right: a shape, and then, by its own light, its stripes.
    const BODY = 'M30 66 C12 60 8 40 18 26 C10 26 4 34 4 46 C6 66 16 78 32 80 L30 124 H46 L54 92 C72 98 98 98 118 92 L124 124 H140 L148 84 C158 78 164 70 168 62 L176 30 C160 22 140 32 120 34 C90 30 50 32 36 44 C32 50 30 58 30 66 Z';
    const HEADS = '<g transform="translate(152 0) scale(1.250)">';
    const shade = p.prop(svg('0 0 240 130', `<g fill="#2c1606"><path d="${BODY}"/><path d="M56 82 L62 124 H76 L78 88 Z M100 86 L98 124 H112 L118 86 Z"/>${HEADS}<circle cx="13" cy="12" r="10"/><circle cx="47" cy="12" r="10"/><path d="M30 4 C49 4 58 16 57 29 C56 44 44 53 30 53 C16 53 4 44 3 29 C2 16 11 4 30 4 Z"/></g></g>`), 0, size * 1.300, size * 0.705, foot - h * 0.02);
    const tigerX = darkX + size * (phone ? 0.2 : 0.4);
    const away = w + size * 1.500;
    const prowl = (from: number, to: number, begin: number, stop: number): Key[] => range(8, (one): Key => [begin + ((one + 1) / 8) * (stop - begin), { x: from + ((to - from) * (one + 1)) / 8, y: one % 2 ? 0 : -h * 0.008, r: one % 2 ? 0.600 : -0.600 }, SOFT]);
    const up: Key[] = [[stirs, { x: darkX, sy: 0.12, o: 0 }], [stirs + 400, { o: 0.550 }, SOFT], [stirs + 1300, { sy: 1.060, x: darkX + size * 0.050 }, SOFT], [stirs + 1600, { sy: 1 }], [6300, {}]];
    const path: Key[] = [...prowl(darkX + size * 0.05, tigerX, 6300, 7500), [8300, { r: 0 }], ...prowl(tigerX, away, 8300, 9800)];
    track(shade, [...up, ...path]);
    const stripes = 'M52 34 L58 56 M68 32 L72 58 M84 32 L86 60 M100 33 L100 58 M116 34 L112 56 M132 33 L126 54 M146 30 L142 50 M60 92 L64 76 M80 95 L82 78 M100 94 L100 78 M32 92 h12 M33 104 h12 M126 100 h12 M127 112 h11 M6 40 l8 3 M8 54 l9 1 M14 66 l8 -4';
    const real = p.prop(svg('0 0 240 130', `<g stroke="#2c1606" stroke-width="2.600" stroke-linejoin="round"><path d="M56 82 L62 124 H76 L78 88 Z M100 86 L98 124 H112 L118 86 Z" fill="#c87828"/><path d="${BODY}" fill="#f0943c"/></g><path d="M54 88 C72 95 98 95 116 89 C100 84 72 84 54 88 Z" fill="#fff0d8"/><path d="${stripes}" stroke="#2c1606" stroke-width="5" stroke-linecap="round" fill="none"/>${HEADS}${wildFace({ fur: '#f0943c', line: '#2c1606', mark: '#2c1606', pale: '#fff0d8' })}</g>`), 0, size * 1.300, size * 0.705, foot - h * 0.02);
    track(real, [[7400, { x: tigerX, o: 0 }], [7900, { o: 1 }], [8300, {}], [8310, { o: 1 }], ...prowl(tigerX, away, 8300, 9800).map(([at, pose, easing]): Key => [Math.max(8320, at), { ...pose, o: Math.max(0, 1 - (at - 8300) / 700) }, easing])]);
    for (const [index, x] of [0.42, 0.58].entries()) {
      const eye = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="10" rx="9" ry="8" fill="#ffe27a"/><ellipse cx="10" cy="10" rx="3" ry="7" fill="#2c1606"/></svg>', 0, size * 0.066, size * 0.066, foot - h * 0.02 - size * 0.515);
      const at = (base: number) => base + size * (0.29 + (x - 0.42) * 0.93);
      eye.style.transformOrigin = '50% 50%';
      track(eye, [[5500, { x: at(darkX + size * 0.05), s: 0, o: 0 }], [5510, { o: 1 }, OUT], [5700, { s: 1 }], [6000, { sy: 1 }], [6060, { sy: 0.1 }], [6120, { sy: 1 }], [6300, {}], ...prowl(at(darkX + size * 0.05), at(tigerX), 6300, 7500), [7700, { o: 1 }], [7900, { o: 0 }]]);
      if (!index) p.say('pluck', 5550);
    }
    // The cat has one eye open. It knew.
    const front = p.prop(grass(0.5, phone ? 16 : 34, ['#a86c24', '#c08838', '#96601c']), mid, w * 1.040, h * 0.2);
    track(front, range(7, (one): Key => [one * 1500, { r: one % 2 ? -0.600 : 0.600 }, SOFT]));
    const wink = p.prop(svg('0 0 40 14', `<ellipse cx="20" cy="7" rx="7" ry="6" fill="#c9d64a" stroke="${LINE}" stroke-width="1.600"/><ellipse cx="20" cy="7" rx="2.200" ry="5" fill="#17120f"/>`), catX + size * 0.115, size * 0.13, size * 0.046, foot - size * 0.085);
    track(wink, [[7900, { sy: 0, o: 0 }], [7910, { o: 1 }, OUT], [8060, { sy: 1 }], [8800, {}], [8900, { sy: 0 }], [8910, { o: 0 }]]);
    p.say('gust', 500);
    p.voice('purr', lies + 200);
    p.say('drum-low', stirs + 600, stirs + 1300);
    p.say('snow', 6500, 6900, 7300, 8600);
    p.voice('meow5', 7600, 0.500, 0.45);
  }],
  show: { shapes: ['paw', 'leaf', 'spark'], colors: [FUR, MARK, '#fff0d8', '#ffe27a'] },
};
export default day;
