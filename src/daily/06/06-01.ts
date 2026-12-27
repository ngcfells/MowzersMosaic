/** World Milk Day: milk crowns rise where drops land, and the tiles go white and spill over the rim; a milk float stops at dawn, and at every step a bottle is swapped and a cat appears. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const MILK = '#fdfcf6';
const SHADE = '#9cb4d4';
/** A bottle, 30 x 70: full, or empty. */
const bottle = (full: boolean) => svg('0 0 30 70', `<path d="M9 8 H21 V20 C27 26 28 30 28 36 V64 C28 68 25 69 22 69 H8 C5 69 2 68 2 64 V36 C2 30 3 26 9 20 Z" fill="${full ? MILK : '#e4f0f8'}" fill-opacity="${full ? 1 : 0.600}" stroke="#4c6484" stroke-width="2.200" stroke-linejoin="round"/>${full ? '' : `<path d="M4 60 H26 V64 C26 67 24 67.500 22 67.500 H8 C5 67.500 4 66 4 64 Z" fill="${MILK}"/>`}<path d="M7 36 V58" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M7 3 H23 V10 H7 Z" fill="#4a90d0" stroke="#24486c" stroke-width="1.800" stroke-linejoin="round"/>`);

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height } = b.box;
    const wide = Math.min(width * 0.46, height * 0.3);
    const lands = range(7, (one) => ({ at: 650 + one * 330, x: left + width * [0.300, 0.720, 0.500, 0.180, 0.840, 0.360, 0.640][one]!, y: top + height * [0.280, 0.420, 0.680, 0.560, 0.140, 0.880, 0.860][one]! }));
    const spills = 3350;
    for (const tile of b.tiles) {
      // White from the nearest drop outward, as soon as the first ring of it gets there.
      const at = Math.min(...lands.map((drop) => drop.at + Math.hypot(tile.x - drop.x, tile.y - drop.y) * (900 / Math.hypot(width, height)) * 1.500));
      const white = cover(tile, `inset:-1.500px;background:${MILK};box-shadow:inset 0 0 0 1px #d4e0ee`);
      track(white, [[at, { o: 0 }], [at + 170, { o: 1 }]]);
      track(tile.el, [[at, { y: 0 }, OUT], [at + 130, { y: -b.size * 0.260 }, SOFT], [at + 330, { y: b.size * 0.080 }, SOFT], [at + 480, { y: 0 }], [Math.max(at + 500, spills + Math.abs(Math.sin(tile.col * 1.700)) * 380), { y: 0, sy: 1 }, IN], [spills + 1500 + Math.abs(Math.sin(tile.col * 1.700)) * 380, { y: b.view.height * 1.050, sy: 2.600 }]]);
    }
    for (const { at, x, y } of lands) {
      const drop = b.prop(svg('0 0 30 40', `<path d="M15 2 C20 14 27 20 27 27 C27 35 21 39 15 39 C9 39 3 35 3 27 C3 20 10 14 15 2 Z" fill="${MILK}" stroke="${SHADE}" stroke-width="2"/>`), x, y - wide * 0.120, wide * 0.170, wide * 0.227);
      drop.style.zIndex = '6';
      track(drop, [[at - 420, { y: -y - 60 }, IN], [at, { y: 0 }], [at + 1, { o: 0 }]]);
      // The crown: a ring of peaks, each with its own small drop, up and down in a moment.
      const crown = b.prop(svg('0 0 120 80', `<ellipse cx="60" cy="62" rx="54" ry="14" fill="none" stroke="${SHADE}" stroke-width="2"/><path d="M22 60 C20 42 14 34 8 26 C20 30 26 36 32 44 C32 28 30 18 26 8 C36 18 42 28 46 42 C50 26 56 14 60 2 C64 14 70 26 74 42 C78 28 84 18 94 8 C90 18 88 28 88 44 C94 36 100 30 112 26 C106 34 100 42 98 60 C94 74 26 74 22 60 Z" fill="${MILK}" stroke="${SHADE}" stroke-width="2.400" stroke-linejoin="round"/><ellipse cx="60" cy="58" rx="34" ry="8" fill="#e4ecf6" stroke="${SHADE}" stroke-width="1.600"/><g fill="${MILK}" stroke="${SHADE}" stroke-width="1.800"><circle cx="6" cy="18" r="4"/><circle cx="24" cy="0" r="4"/><circle cx="60" cy="-8" r="5"/><circle cx="97" cy="0" r="4"/><circle cx="115" cy="18" r="4"/></g>`), x, y - wide * 0.180, wide, wide * 0.667);
      crown.style.zIndex = '6';
      crown.style.transformOrigin = '50% 82%';
      track(crown, [[at - 1, { sx: 0.300, sy: 0.050, o: 0 }], [at, { sx: 0.300, sy: 0.050, o: 1 }, OUT], [at + 260, { sx: 1, sy: 1.120 }, SOFT], [at + 420, { sx: 1.080, sy: 0.900 }, IN], [at + 640, { sx: 1.250, sy: 0.050 }], [at + 660, { o: 0 }]]);
    }
    b.say('bubble', ...lands.map(({ at }) => at));
    b.say('splash', spills + 300, spills + 900);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c78b0, #f0b898 80%)');
    const morning = p.sky('linear-gradient(#a4d8f4, #fff0cc 80%)');
    track(morning, [[1500, { o: 0 }, SOFT], [8000, { o: 1 }]]);
    const count = phone ? 3 : Math.min(6, Math.max(4, Math.round(w / (h * 0.500))));
    const lane = w / count;
    const pave = p.floor - h * 0.200;
    // A terrace of brick, one door like the next but for its color.
    p.prop('', w / 2, w, h * 0.560, pave).style.background = 'repeating-linear-gradient(0deg, #00000018 0 2px, transparent 2px 13px), #c07c64';
    p.prop('', w / 2, w, h * 0.040, pave - h * 0.550).style.background = '#5c4450';
    p.prop('', w / 2, w, h * 0.200).style.background = 'linear-gradient(#c8c0b8 0 24%, #7c7480 24% 30%, #6c6874 30%)';
    const DOORS = ['#3c8a70', '#d85c5c', '#3c6cb0', '#e0a030', '#8a5cb0', '#4c9cb0'];
    const doorTall = h * 0.400;
    const doorWide = Math.min(lane * 0.420, doorTall * 0.560);
    const tall = h * 0.230;
    const small = h * 0.110;
    const [start, end] = [900, 8000];
    const cart = h * 0.380;
    const from = -cart;
    const drive = w + cart * 2;
    const stops = range(count, (one) => (one + 0.500) * lane);
    // It is under way for some of the time and stands at each door for the rest.
    const stand = 480;
    const moving = end - start - stand * count;
    const keys: Key[] = [[start, { x: from }, SOFT]];
    const rings: number[] = [];
    let now = start;
    for (const [index, x] of stops.entries()) {
      const before = index ? stops[index - 1]! : from;
      now += ((x - before) / drive) * moving;
      keys.push([now, { x: x - lane * 0.050 }, SOFT], [now + stand, { x: x - lane * 0.050 }, SOFT]);
      rings.push(now);
      now += stand;
    }
    keys.push([end, { x: w + cart }]);
    for (const [index, x] of stops.entries()) {
      const at = rings[index]!;
      const doorX = x - lane * 0.100;
      p.prop('', doorX, doorWide * 1.200, doorTall * 1.050, pave).style.background = '#f4ece0';
      const hall = p.prop('', doorX, doorWide, doorTall, pave);
      hall.style.background = 'linear-gradient(#ffdc8c, #e8a860)';
      const leaf = p.prop(svg('0 0 56 100', `<path d="M1 1 H55 V99 H1 Z" fill="${DOORS[index % 6]!}" stroke="#2c2434" stroke-width="1.800"/><path d="M9 10 H25 V40 H9 Z M31 10 H47 V40 H31 Z M9 58 H25 V90 H9 Z M31 58 H47 V90 H31 Z" fill="#ffffff28" stroke="#2c2434" stroke-width="1.200"/><path d="M19 49 H37" stroke="#f0d070" stroke-width="3.500" stroke-linecap="round"/>`).replace('<svg ', '<svg preserveAspectRatio="none" '), doorX, doorWide, doorTall, pave);
      leaf.style.transformOrigin = '0 50%';
      track(leaf, [[at + 620, { ry: 0 }, SOFT], [at + 980, { ry: -78 }]]);
      p.prop('', doorX, doorWide * 1.500, h * 0.030, pave + h * 0.024).style.background = 'linear-gradient(#ece4d8 0 50%, #a89c90 50%)';
      const cat = p.prop(catSitSvg([0, 1, 5, 3, 4, 6][index % 6]!, 'happy'), doorX, tall * 0.780, tall, pave + h * 0.020);
      track(cat, [[at + 760, { y: 0, s: 0.700, o: 0 }], [at + 780, { o: 1 }, OUT], [at + 1080, { s: 1.050 }, SOFT], [at + 1200, { s: 1 }], [Math.min(8900, 8300 + index * 60), { r: 0 }, SOFT], [Math.min(9200, 8600 + index * 60), { r: index % 2 ? 7 : -7 }]]);
      const spot = doorX + doorWide * 0.720;
      const empty = p.prop(bottle(false), spot, small * 0.429, small, pave + h * 0.026);
      track(empty, [[at + 60, { y: 0, x: 0, r: 0 }, OUT], [at + 330, { y: -h * 0.090, x: cart * 0.050, r: 30, o: 1 }], [at + 340, { o: 0 }]]);
      const fresh = p.prop(bottle(true), spot, small * 0.429, small, pave + h * 0.026);
      track(fresh, [[at + 150, { y: -h * 0.110, x: cart * 0.050, r: -20, o: 0 }], [at + 160, { o: 1 }, IN], [at + 400, { y: 0, x: 0, r: 0 }, OUT], [at + 460, { y: -h * 0.010 }, IN], [at + 520, { y: 0 }]]);
      p.say('tok', at + 400);
      if (index % 2 === 0) p.voice(index % 4 ? 'trill1' : 'meow1', at + 900, 1 + index * 0.060, 0.350);
    }
    // The float: electric, open at the sides, with its crates; the milkman is in no hurry.
    const crates = range(4, (one) => `<g transform="translate(${8 + one * 17} 26)">${range(3, (each) => `<path d="M${1 + each * 5} 3 h3.500 v5 l1 2 v7 h-5.500 v-7 l1 -2 Z" fill="${MILK}" stroke="#4c6484" stroke-width="0.700"/><path d="M${1 + each * 5} 1.500 h3.500 v2 h-3.500 Z" fill="#4a90d0"/>`).join('')}<path d="M0 10 H16 V21 H0 Z" fill="#e8b45c" stroke="#7a5018" stroke-width="1.200"/><path d="M0 15 H16" stroke="#7a5018" stroke-width="1"/></g>`).join('');
    const milkman = catSitSvg(4, 'calm').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const float = p.prop(svg('0 0 130 90', `<path d="M4 10 H112 C120 10 122 14 123 20 L127 46 V74 H4 Z" fill="#f4f8fc" stroke="#2c4464" stroke-width="2.600" stroke-linejoin="round"/><path d="M8 17 H78 V48 H8 Z" fill="#7c94b4"/><path d="M84 17 H111 C115 17 116 19 117 23 L120 46 H84 Z" fill="#c4e4f4" stroke="#2c4464" stroke-width="1.800"/><g transform="translate(83 14) scale(0.620)">${milkman}<path d="M10 12 C10 2 40 2 40 12 L43 14 H8 Z" fill="#fff" stroke="#2c4464" stroke-width="2" stroke-linejoin="round"/></g><path d="M84 46 H126.500 V73 H84 Z" fill="#4a90d0" stroke="#2c4464" stroke-width="2"/><path d="M5 48 H84 V73 H5 Z" fill="#4a90d0" stroke="#2c4464" stroke-width="2"/>${crates}<path d="M4 17 H80 M80 17 V48" stroke="#2c4464" stroke-width="2.400"/><circle cx="122" cy="60" r="4" fill="#ffe890" stroke="#2c4464" stroke-width="1.500"/><path d="M30 55 c2 7 7 7 7 11 a7 7 0 0 1 -14 0 c0 -4 5 -4 7 -11 Z" transform="translate(12 -1) scale(0.900)" fill="${MILK}"/><g fill="#2c2c34"><circle cx="26" cy="77" r="12"/><circle cx="102" cy="77" r="12"/></g><g fill="#d8dce4"><circle cx="26" cy="77" r="5"/><circle cx="102" cy="77" r="5"/></g>`), 0, cart, cart * 0.692, p.floor - h * 0.020);
    float.style.zIndex = '4';
    track(float, keys);
    p.say('hum', start + 200, 3400, 5600);
    p.say('rattle', start + 300, 4200, 7300);
    p.say('cheep', 1100, 7900, 8500);
    p.voice('purr', 8600, 0.900, 0.600);
  }],
  show: { shapes: ['drop', 'dot', 'paw'], colors: ['#fdfcf6', '#4a90d0', '#f0b898', '#e8b45c'] },
};
export default day;
