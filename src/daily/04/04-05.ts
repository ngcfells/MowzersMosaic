/** Dandelion Day: the numbers turn to down, one breath comes from the side, and all float off on small parasols; a kitten makes one wish on a dandelion, and a thousand meadows later it comes up. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const seedOf = (down: string) => svg('0 0 40 50', `<path d="M20 18 V42" stroke="#8a7a5c" stroke-width="1.800"/><path d="M20 38 C16.500 42 17 48 20 50 C23 48 23.500 42 20 38 Z" fill="#7a5a34"/><g stroke="${down}" stroke-width="1.900" stroke-linecap="round"><path d="M20 19 L3 9 M20 19 L8 3 M20 19 L15 0 M20 19 L25 0 M20 19 L32 3 M20 19 L37 9"/></g><g fill="${down}"><circle cx="3" cy="9" r="2"/><circle cx="8" cy="3" r="2"/><circle cx="15" cy="0" r="2"/><circle cx="25" cy="0" r="2"/><circle cx="32" cy="3" r="2"/><circle cx="37" cy="9" r="2"/></g>`);
const SEED = seedOf('#ffffff');
/** On the pale page of the board, white down would not be seen. */
const DARKER = seedOf('#8fa3b4');
const PUFF = `<svg viewBox="0 0 60 60" aria-hidden="true" style="width:100%;height:100%;display:block;overflow:visible"><circle cx="30" cy="30" r="27" fill="#dfe9f1" opacity="0.850"/>${range(18, (one) => { const a = (one / 18) * Math.PI * 2; const [x, y] = [30 + Math.cos(a) * 25, 30 + Math.sin(a) * 25]; return `<path d="M30 30 L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#9fb0be" stroke-width="1.300"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#fff" stroke="#8fa3b4" stroke-width="1.200"/>`; }).join('')}<circle cx="30" cy="30" r="6" fill="#a08a5c"/></svg>`;
const FLOWER = '<path d="M20 60 C22 44 18 34 20 20" fill="none" stroke="#4d8a3c" stroke-width="3.400" stroke-linecap="round"/><path d="M20 58 C10 56 4 48 2 42 L9 44 L9 38 L15 44 L17 40 Z M20 58 C30 56 36 48 38 42 L31 44 L31 38 L25 44 L23 40 Z" fill="#5ca04a" stroke="#356b2a" stroke-width="1.400" stroke-linejoin="round"/>';
const BLOOM = `<g stroke="#d9940c" stroke-width="0.800">${range(16, (one) => `<path d="M20 16 L${(20 + Math.cos((one / 16) * Math.PI * 2 - 0.14) * 14).toFixed(1)} ${(16 + Math.sin((one / 16) * Math.PI * 2 - 0.14) * 14).toFixed(1)} L${(20 + Math.cos((one / 16) * Math.PI * 2 + 0.24) * 14).toFixed(1)} ${(16 + Math.sin((one / 16) * Math.PI * 2 + 0.24) * 14).toFixed(1)} Z" fill="#ffcf2c"/>`).join('')}</g><circle cx="20" cy="16" r="6" fill="#f0a818"/>`;

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    const breath = 2450;
    for (const tile of b.tiles) {
      const at = 500 + b.random() * 1100;
      const puff = cover(tile, 'inset:2%', PUFF);
      track(puff, [[at, { s: 0 }, OUT], [at + 380, { s: 1.08 }, SOFT], [at + 520, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at + 60, { o: 1, s: 1 }], [at + 420, { o: 0, s: 0.5 }]]);
      const go = breath + ((tile.x - b.box.left) / width) * 750 + b.random() * 260;
      track(tile.el, [[breath - 200, { r: 0 }, SOFT], [Math.max(breath, go - 260), { r: 10 }, SOFT], [go, { r: 16 }, IN], [go + 160, { s: 1.15, o: 0 }]]);
      const seeds = b.tiles.length > 130 ? 1 : 2;
      for (const index of range(seeds, (one) => one)) {
        const seed = b.prop(DARKER, tile.x, tile.y, b.size * 0.62, b.size * 0.78);
        const lift = -height * (0.12 + b.random() * 0.5);
        const long = 1500 + b.random() * 500;
        track(seed, [[go, { o: 0, s: 0.5 }], [go + 60, { o: 1 }, OUT], [go + 380, { s: 1, x: b.size * (0.8 + index), y: -b.size * 0.6, r: 24 }, SOFT], [go + 380 + long * 0.4, { x: width * 0.4, y: lift * 0.4, r: -12 }, SOFT], [go + 380 + long, { x: b.view.width * 1.15, y: lift, r: 22 }]]);
      }
    }
    b.say('hop', 700, 950, 1200, 1500);
    b.say('gust', breath - 150, breath + 800);
    b.voice('kitten1', 1900);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#4f9fd0, #a8d8e4 70%)');
    const [w, h] = [p.width, p.room];
    const size = Math.min(h * 0.32, w * 0.36);
    // One long land under one small seed: this meadow, a town, the sea, a desert, snow, and one more meadow.
    const world = p.sky('transparent');
    const lands = 6;
    const far = w * (lands - 1);
    const put = (land: number, html: string, x: number, wide: number, tall: number, foot = p.floor) => { const one = p.prop(html, land * w + x, wide, tall, foot); world.append(one); return one; };
    const ground = (land: number, color: string, back: string) => put(land, `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 100 V44 C60 14 130 40 200 30 C280 18 340 46 402 30 V100 Z" fill="${back}"/><path d="M-2 100 V70 C70 56 150 78 230 66 C300 56 350 74 402 66 V100 Z" fill="${color}"/></svg>`, w / 2, w + 4, h * 0.32);
    ground(0, '#7dbb5c', '#a5d07e');
    ground(1, '#b8a890', '#cfc0a8');
    put(1, svg('0 0 200 100', '<g stroke="#5c4a4a" stroke-width="1.800" stroke-linejoin="round"><path d="M10 100 V48 H44 V100 Z" fill="#e8a07a"/><path d="M4 48 L27 28 L50 48 Z" fill="#b0503c"/><path d="M50 100 V30 H82 V100 Z" fill="#f3dfb0"/><path d="M46 30 L66 8 L86 30 Z" fill="#5c7a9a"/><path d="M90 100 V56 H134 V100 Z" fill="#c9d8c0"/><path d="M84 56 L112 36 L140 56 Z" fill="#a85c4a"/><path d="M144 100 V24 H168 V100 Z" fill="#ecc8c0"/><path d="M140 24 L156 -6 L172 24 Z" fill="#6a5a8a"/></g><g fill="#fff3b0" stroke="#5c4a4a" stroke-width="1.200"><path d="M20 60 h10 v12 h-10 Z M60 44 h12 v14 h-12 Z M60 70 h12 v14 h-12 Z M100 68 h10 v12 h-10 Z M116 68 h10 v12 h-10 Z M151 40 h10 v14 h-10 Z"/></g>'), w / 2, Math.min(w * 0.9, h * 1.1), Math.min(w * 0.45, h * 0.55), p.floor - h * 0.06);
    put(2, '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 100 V20 H402 V100 Z" fill="#4aa0c8"/><path d="M-2 100 V50 C50 38 80 60 130 50 C190 38 220 60 270 50 C320 40 360 58 402 48 V100 Z" fill="#2f7fae"/></svg>', w / 2, w + 4, h * 0.32);
    put(2, svg('0 0 80 80', '<path d="M8 58 H72 L62 76 H18 Z" fill="#b0503c" stroke="#4a2418" stroke-width="2.200" stroke-linejoin="round"/><path d="M40 6 V58" stroke="#4a2418" stroke-width="3"/><path d="M43 10 C62 20 66 40 64 52 H43 Z M37 16 C24 26 18 40 16 52 H37 Z" fill="#fff8e8" stroke="#4a2418" stroke-width="2" stroke-linejoin="round"/>'), w * 0.5, size, size, p.floor - h * 0.17);
    ground(3, '#e8c07a', '#f3d79a');
    put(3, svg('0 0 60 90', '<path d="M24 90 V16 C24 4 38 4 38 16 V90 Z M24 58 H14 C6 58 6 50 6 44 V34 C6 28 14 28 14 34 V48 H24 Z M38 48 H46 V28 C46 22 54 22 54 28 V46 C54 56 48 58 38 58 Z" fill="#6aa05c" stroke="#33602c" stroke-width="2.200" stroke-linejoin="round"/>'), w * 0.36, size * 0.6, size * 0.9, p.floor - h * 0.06);
    ground(4, '#f4f9ff', '#d3e2f2');
    put(4, svg('0 0 200 90', '<path d="M0 90 L52 10 L86 58 L118 22 L200 90 Z" fill="#8a9ab8"/><path d="M52 10 L34 38 L46 34 L54 42 L62 32 L72 39 Z M118 22 L102 40 L114 38 L120 46 L130 34 Z" fill="#fff"/>'), w / 2, Math.min(w * 0.96, h * 1.1), Math.min(w * 0.44, h * 0.5), p.floor - h * 0.12);
    ground(5, '#7dbb5c', '#a5d07e');
    for (const [land, x] of [[0, 0.1], [0, 0.88], [5, 0.12], [5, 0.9], [5, 0.3]] as const) put(land, svg('0 0 40 60', FLOWER.replace('stroke-width="3.400"', 'stroke-width="2.400"') + `<circle cx="20" cy="16" r="9" fill="${land ? '#f6f0ff' : '#e88ab0'}" stroke="#7a5a7a" stroke-width="1.400"/><circle cx="20" cy="16" r="3.600" fill="#ffd45c"/>`), w * x, h * 0.05, h * 0.075, p.floor - h * 0.05);
    const pan = [2500, 6600] as const;
    track(world, [[pan[0], { x: 0 }, SOFT], [pan[1], { x: -far }]]);
    const foot = p.floor - h * 0.05;
    // The one who wishes.
    const wisher = put(0, catSitSvg(0, 'happy'), w * 0.32, size * 0.78, size, foot);
    track(wisher, [[900, { r: 0 }, SOFT], [1350, { r: -7, sy: 1.03 }, OUT], [1600, { r: 9, sy: 0.97 }, SOFT], [2300, { r: 0, sy: 1 }]]);
    const stalk = put(0, svg('0 0 40 60', FLOWER), w * 0.6, size * 0.5, size * 0.75, foot);
    track(stalk, [[1600, { r: 0 }, OUT], [1800, { r: 15 }, SOFT], [2300, { r: -4 }, SOFT], [2600, { r: 0 }]]);
    const clock = put(0, PUFF, w * 0.6, size * 0.44, size * 0.44, foot - size * 0.46);
    track(clock, [[1600, { r: 0, o: 1 }, OUT], [1760, { x: size * 0.08, r: 14 }], [1900, { s: 1.15, o: 0 }]]);
    for (const index of range(12, (one) => one)) {
      const other = put(0, SEED, w * 0.6, size * 0.15, size * 0.19, foot - size * 0.62);
      const at = 1650 + index * 45;
      track(other, [[at, { o: 0 }], [at + 30, { o: 1 }, OUT], [at + 600, { x: w * (0.1 + (index % 4) * 0.07), y: -h * (0.04 + (index % 5) * 0.06), r: 30 }, SOFT], [at + 1500, { x: w * 0.6, y: -h * (0.1 + (index % 6) * 0.09), r: -10 }]]);
    }
    // The wish itself stays in the middle of the page, in sun, over the sea and in snow.
    const land = 7150;
    const spot = w * 0.6;
    const seed = p.prop(SEED, spot, size * 0.36, size * 0.45, foot);
    track(seed, [[1650, { y: -size * 0.5, o: 0 }], [1700, { o: 1 }, OUT], [2300, { x: -w * 0.02, y: -h * 0.38, r: 16 }, SOFT], ...range(6, (one): Key => [2300 + (one + 1) * 640, { x: (one % 2 ? -1 : 1) * w * 0.07 - w * 0.08, y: -h * (one % 2 ? 0.34 : 0.48), r: one % 2 ? 14 : -14 }, SOFT]), [land, { x: 0, y: size * 0.02, r: 0 }], [land + 300, { o: 1 }], [land + 500, { o: 0 }]]);
    // Somebody sits there by itself.
    const lonely = put(5, catSitSvg(1, 'calm'), w * 0.8, size * 0.72, size * 0.92, foot);
    track(lonely, [[land - 300, { r: 0 }, SOFT], [land + 200, { r: -8 }], [8700, {}, SOFT], [8950, { r: 0 }], [9000, { o: 1 }], [9010, { o: 0 }]]);
    const glad = put(5, catSitSvg(1, 'happy'), w * 0.8, size * 0.72, size * 0.92, foot);
    track(glad, [[9000, { o: 0 }], [9010, { o: 1 }, SOFT], [9500, { r: -9 }]]);
    const grown = put(5, svg('0 0 40 60', FLOWER + BLOOM), spot, size * 0.42, size * 0.63, foot + 1);
    track(grown, [[land + 200, { s: 0 }, OUT], [land + 900, { s: 1.12 }, SOFT], [land + 1100, { s: 1 }]]);
    // And the one who wished has come after it, all that way.
    const friend = put(5, catSitSvg(0, 'happy'), w * 0.36, size * 0.78, size, foot);
    track(friend, [[7900, { x: -w * 0.7 }], ...range(8, (one): Key => [7900 + (one + 1) * 130, { x: -w * 0.7 * (1 - (one + 1) / 8), y: one % 2 ? 0 : -h * 0.03 }]), [9100, { r: 0 }, SOFT], [9500, { r: 8 }]]);
    const flake = range(9, (one) => put(4, svg('0 0 10 10', '<circle cx="5" cy="5" r="4" fill="#fff"/>'), w * ((one * 0.618) % 1), h * 0.014, h * 0.014, p.floor - h * 0.5));
    for (const [index, one] of flake.entries()) track(one, [[4300 + index * 60, { y: -h * 0.25 }], [6600 + index * 60, { y: h * 0.35, x: -w * 0.1 }]]);
    p.say('gust', 1600, 3800);
    p.voice('kitten1', 900);
    p.say('oar', 3900);
    p.say('jingle', 5500);
    p.say('hop', land + 300);
    p.voice('meow1', 8500);
    p.voice('trill1', 9050);
  }],
  show: { shapes: ['petal', 'star', 'heart'], colors: ['#ffcf2c', '#ffffff', '#7dbb5c', '#9fd4ee'] },
};
export default day;
