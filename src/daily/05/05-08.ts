/** No Socks Day: socks are pulled off the tiles, tossed over a shoulder, and the bare squares wriggle away; cats put bare paws in wet sand, and the footprints walk on without them. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const YARNS = [['#d8486c', '#fff0d8'], ['#3c8ab8', '#ffd45c'], ['#5ca868', '#fff0d8'], ['#e08a3c', '#5c3a7a'], ['#7a5ab0', '#a8e0d0']] as const;
const SOCK = (one: string, two: string) => `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="M10 2 H28 V20 C36 22 40 28 38 34 C36 39 28 38 20 38 C12 38 10 32 10 24 Z" fill="${one}" stroke="#2c2420" stroke-width="2" stroke-linejoin="round"/><path d="M10 2 H28 V9 H10 Z" fill="${two}" stroke="#2c2420" stroke-width="1.800"/><path d="M10 14 H28 M10 19 H28" stroke="${two}" stroke-width="2.600"/><path d="M38 34 C36 39 31 38 27 38 C27 32 32 28 38 30 Z" fill="${two}"/></svg>`;

const day: DayScene = {
  reload: [5400, (b) => {
    const { top, height } = b.box;
    for (const tile of b.tiles) {
      const on = 350 + ((tile.row + tile.col) / (b.rows + b.cols)) * 700;
      const [one, two] = YARNS[(tile.row * 2 + tile.col * 3) % 5]!;
      const sock = cover(tile, 'inset:-8%;z-index:6', SOCK(one, two));
      const off = 1650 + (1 - (tile.y - top) / height) * 1300 + b.random() * 300;
      const side = tile.dx < 0 ? 1 : -1;
      const wide = b.view.width * (0.2 + b.random() * 0.3);
      // Pulled: it stretches, it holds on, it lets go; and over the shoulder with it.
      track(sock, [[on, { y: -b.size, s: 0.7, o: 0 }], [on + 10, { o: 1 }, OUT], [on + 220, { y: 0, s: 1 }], [off, {}, SOFT], [off + 150, { sy: 1.350, y: -b.size * 0.16 }, IN], [off + 230, { sy: 0.9, y: -b.size * 0.5 }, OUT], [off + 560, { x: side * wide * 0.5, y: -height * 0.24, r: side * 200, s: 1.500 }, IN], [off + 1150, { x: side * wide, y: b.view.height, r: side * 520, s: 2 }]]);
      sock.style.transformOrigin = '50% 50%';
      // Five toes to wriggle, for a moment.
      const go = off + 330 + b.random() * 200;
      const way = tile.dx < 0 ? -1 : 1;
      const far = b.view.width * 0.75;
      track(tile.el, [[off + 150, { r: 0 }], [off + 240, { sy: 0.85 }], [off + 320, { sy: 1 }], ...range(4, (step): Key => [go + step * 90, { r: step % 2 ? -11 : 11 }, SOFT]), ...range(8, (step): Key => [go + 380 + (step + 1) * 110, { x: way * far * ((step + 1) / 8) ** 1.300, y: (step % 2 ? 1 : -1) * b.size * 0.14, r: step % 2 ? -13 : 13, sx: step % 2 ? 0.85 : 1.120 }, SOFT])]);
    }
    b.say('hop', 500, 800);
    b.say('pop', 1900, 2150, 2400, 2700, 3000);
    b.say('swish', 2050, 2600, 3100);
    b.say('scuttle', 2700, 3400, 4100);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#8ad4f4, #d8f2f6 60%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#fff6c0" opacity="0.500"/><circle cx="40" cy="40" r="26" fill="#ffe27a"/></svg>', w * 0.8, h * 0.26, h * 0.26, p.floor - h * 0.64);
    const shore = p.floor - h * 0.36;
    p.prop('', mid, w, h * 0.16, shore + h * 0.020).style.background = 'linear-gradient(#3c9cc8, #7accdc)';
    p.prop('', mid, w, h * 0.36).style.background = 'linear-gradient(#e8d09c, #f0dcae 40%, #dcc088)';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V62 C330 76 260 54 190 66 C120 78 60 58 0 70 Z" fill="#c8a86c" opacity="0.700"/></svg>', mid, w, h * 0.3, p.floor - h * 0.060);
    const bumps = phone ? 6 : 14;
    const foam = p.prop(`<svg viewBox="0 0 ${bumps * 40} 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H${bumps * 40} V20 ${range(bumps, (one) => `q-20 ${one % 2 ? 18 : 10} -40 0`).join(' ')} Z" fill="#a8e4ec" stroke="#fff" stroke-width="5"/></svg>`, mid, w * 1.040, h * 0.1, shore + h * 0.080);
    foam.style.transformOrigin = '50% 0';
    track(foam, range(7, (one): Key => [one * 1600, { sy: one % 2 ? 1.500 : 0.8 }, SOFT]));
    // Three bare walkers in a line. They get to the middle, and sit down with a look at each other.
    const size = Math.min(h * 0.26, w * 0.3);
    const path = p.floor - h * 0.1;
    const walkers = 3;
    const halt = phone ? w * 0.44 : mid - h * 0.1;
    const [start, stop] = [400, 3700];
    const gap = size * 0.85;
    const speed = (halt + size) / (stop - start);
    const LEFT = '<svg viewBox="0 0 30 30" aria-hidden="true"><g fill="#a07c44"><path d="M15 14 C7 14 4 22 7 26 C10 29 20 29 23 26 C26 22 23 14 15 14 Z"/><ellipse cx="5" cy="13" rx="3" ry="4.200"/><ellipse cx="11.500" cy="6.500" rx="3" ry="4.400"/><ellipse cx="18.500" cy="6.500" rx="3" ry="4.400"/><ellipse cx="25" cy="13" rx="3" ry="4.200"/></g></svg>';
    const paw = size * 0.17;
    const print = (x: number, y: number, at: number, turn: number) => {
      const one = p.prop(LEFT, x, paw, paw * 0.7, y);
      one.style.transformOrigin = '50% 50%';
      track(one, [[at, { o: 0, s: 1.500, r: turn }], [at + 70, { o: 1, s: 1 }]]);
    };
    const stride = size * 0.3;
    for (let x = size * 0.2; x < halt; x += stride) print(x, path + (Math.round(x / stride) % 2 ? h * 0.022 : h * 0.002), start + (x + size * 0.6) / speed, 90);
    for (const index of range(walkers, (one) => one)) {
      const cat = p.prop(sideSvg([5, 0, 1][index]!), 0, size, size * 0.6, path);
      const home = halt - index * gap;
      const lift = h * 0.016;
      const steps = 16;
      track(cat, [[start, { x: home - (halt + size) }], ...range(steps, (one): Key => [start + ((one + 1) / steps) * (stop - start), { x: home - (halt + size) * (1 - (one + 1) / steps), y: one % 2 ? 0 : -lift, r: one % 2 ? 2 : -2 }]), [stop + 100, { r: 0 }], [stop + 700 + index * 70, { y: 0 }, OUT], [stop + 850 + index * 70, { y: -h * 0.050 }, IN], [stop + 1000 + index * 70, { y: 0 }], [6300, { sx: 1 }, SOFT], [6700, { r: -4 }, SOFT], [7600, { r: 2 }, SOFT], [8400, { r: 0 }]]);
    }
    // The prints have not noticed. On they go, round once, a jump, another, and into the sea.
    const from = halt + stride;
    const room = w - from;
    const loop = Math.min(room * 0.24, h * 0.080);
    const cx = from + room * 0.4;
    const cy = path - h * 0.070;
    const trail: { x: number; y: number; r: number }[] = [
      ...range(4, (one) => ({ x: from + ((cx - from) * (one + 0.5)) / 4, y: path + (one % 2 ? h * 0.022 : h * 0.002), r: 90 })),
      ...range(9, (one) => { const turn = Math.PI / 2 - ((one + 0.5) / 9) * Math.PI * 2; return { x: cx + Math.cos(turn) * loop * 1.500, y: cy + Math.sin(turn) * loop, r: 90 - ((one + 0.5) / 9) * 360 }; }),
      ...range(4, (one) => ({ x: cx + ((w * 0.93 - cx) * (one + 1)) / 5, y: path + (one % 2 ? h * 0.022 : h * 0.002), r: 90 })),
      ...range(6, (one) => ({ x: w * 0.93 + (one % 2 ? paw * 0.5 : -paw * 0.5), y: path - ((path - shore - h * 0.070) * (one + 1)) / 6, r: 0 })),
    ];
    const [go, end] = [stop + 250, 8300];
    for (const [index, one] of trail.entries()) {
      const at = go + (index / trail.length) * (end - go);
      print(one.x, one.y, at, one.r);
      if (index % 2 === 0) p.say('snow', at);
    }
    const plop = p.prop(svg('0 0 60 40', '<path d="M6 36 C10 20 4 14 10 4 C16 14 18 22 20 28 C22 14 26 6 30 0 C34 8 36 18 38 28 C42 18 46 12 52 6 C54 18 50 26 54 36 Z" fill="#d8f4fc" stroke="#3c9cc8" stroke-width="2" stroke-linejoin="round"/>'), w * 0.93, h * 0.12, h * 0.080, shore + h * 0.050);
    track(plop, [[end + 60, { sy: 0, o: 0 }], [end + 70, { o: 1 }, OUT], [end + 260, { sy: 1.200 }, IN], [end + 560, { sy: 0 }]]);
    p.say('splash', end + 80);
    p.say('gust', 500);
    p.voice('meow4', stop + 900, 1.200);
    p.voice('chitter', 6400, 1, 0.4);
    p.voice('trill2', end + 500, 1);
  }],
  show: { shapes: ['paw', 'bubble', 'dot'], colors: ['#d8486c', '#3c8ab8', '#ffd45c', '#e8d09c'] },
};
export default day;
