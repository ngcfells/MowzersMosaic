/** World Oceans Day: the water rises, the light goes blue, then dark, and the tiles sink past lantern fish; a dive goes down from sunlit reef to the deep, where the sea folk light the last lamp. */
import { OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const picture = (name: string) => `<img src="sprites/${name}.webp" alt="" draggable="false" style="display:block;width:100%;height:100%">`;
/** A fish with a lamp of its own, 90 x 70, going left. */
const LANTERN = svg('0 0 90 70', '<path d="M74 42 L90 28 C86 40 86 48 90 60 Z" fill="#34406c" stroke="#8c9cd8" stroke-width="2" stroke-linejoin="round"/><path d="M78 43 C66 64 26 66 12 46 L6 40 C20 16 62 16 78 43 Z" fill="#34406c" stroke="#8c9cd8" stroke-width="2.200" stroke-linejoin="round"/><path d="M8 42 L14 48 L19 43 L24 51 L30 45 L35 53 L41 47" fill="none" stroke="#e8f0ff" stroke-width="2.200" stroke-linejoin="round"/><circle cx="30" cy="34" r="5.500" fill="#e8f0ff"/><circle cx="29" cy="34" r="2.600" fill="#10142c"/><path d="M38 23 C34 4 18 2 12 12" fill="none" stroke="#8c9cd8" stroke-width="2.400" stroke-linecap="round"/><circle cx="11" cy="15" r="14" fill="#fff0a0" opacity="0.300"/><circle cx="11" cy="15" r="5.500" fill="#fff4b0"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, top } = b.box;
    const full = b.view;
    const [fills, dark, clears] = [300, 2300, 5000];
    const sea = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(#54b8e0, #2474b4)"></div><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:0;top:-14px;width:100%;height:16px"><path d="M0 20 V10 ${range(10, (one) => `q10 ${one % 2 ? 8 : -8} 20 0 t20 0`).join(' ')} V20 Z" fill="#54b8e0"/></svg>`, full.width / 2, full.height / 2, full.width, full.height, true);
    track(sea, [[fills, { y: full.height + 20, o: 1 }, SOFT], [fills + 1500, { y: 0 }], [clears, { o: 1 }], [clears + 550, { o: 0 }]]);
    const deep = b.prop('<div style="position:absolute;inset:0;background:linear-gradient(#0c1c4c, #040818)"></div>', full.width / 2, full.height / 2, full.width, full.height, true);
    b.layer.insertBefore(sea, deep);
    track(deep, [[dark - 900, { o: 0 }], [dark + 900, { o: 1 }], [clears, { o: 1 }], [clears + 550, { o: 0 }]]);
    // The tiles go down as they were let go, each by its own way, and each is seen once more by a lamp.
    for (const tile of b.tiles) {
      const at = fills + 1200 - ((tile.y - top) / height) * 700 + b.random() * 500;
      const far = full.height - tile.y + b.size;
      const swing = b.size * (0.500 + b.random() * 0.900);
      const slow = 2300 + b.random() * 900;
      track(tile.el, [[at, { x: 0, y: 0, r: 0 }, SOFT], [at + 250, { y: -b.size * 0.300, r: -8 }, SOFT], ...range(5, (one): Key => [at + 250 + ((one + 1) / 5) * slow, { x: (one % 2 ? 1 : -1) * swing, y: far * ((one + 1) / 5) ** 1.300, r: (one % 2 ? 1 : -1) * (14 + b.random() * 16) }, SOFT])]);
      tile.el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(0.35) saturate(0.6) hue-rotate(160deg)' }], { delay: dark - 600, duration: 1200, fill: 'both' });
    }
    const wide = Math.min(full.width * 0.300, 190);
    for (const [index, [y, at, way]] of ([[0.240, 1900, -1], [0.460, 2500, 1], [0.680, 2100, -1], [0.860, 3000, 1]] as const).entries()) {
      const fish = b.prop(LANTERN, full.width / 2, full.height * y, wide, wide * 0.778);
      fish.style.zIndex = '6';
      const reach = full.width / 2 + wide;
      track(fish, [[at, { x: -way * reach, sx: -way, s: 0.800 + index * 0.080, r: 0 }], ...range(7, (one): Key => [at + ((one + 1) / 7) * 2500, { x: way * reach * (((one + 1) / 7) * 2 - 1), y: (one % 2 ? 1 : -1) * wide * 0.080 }, SOFT])]);
    }
    for (const one of range(16, (each) => each)) {
      const at = 700 + one * 250;
      const size = 8 + ((one * 7) % 5) * 5;
      const bubble = b.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.500" fill="#ffffff30" stroke="#d4f0ff" stroke-width="1.600"/><path d="M6 8 C7 5 9 4 11 4" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></svg>', b.mid.x + (((one * 0.618) % 1) - 0.500) * width * 1.200, full.height, size);
      track(bubble, [[at, { y: 20 }], ...range(4, (each): Key => [at + (each + 1) * 340, { y: -((each + 1) / 4) * full.height, x: each % 2 ? 0 : size }, SOFT])]);
    }
    b.say('splash', 400);
    b.say('bubble', 900, 1700, 2600, 3500, 4300);
    b.say('beam', 2500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const page = p.floor;
    p.sky('#081430');
    // The whole sea in one long drawing, and we go down past it: four pages of water.
    const pages = 4;
    const long = page * pages;
    const water = p.prop('', mid, w, long, long);
    water.style.background = 'linear-gradient(#a4e8f4 0, #4cc0e4 9%, #2c94cc 26%, #1c5ca0 46%, #102c68 66%, #081438 84%, #060c24)';
    const put = (html: string, x: number, y: number, wide: number, tall: number, parent = water) => {
      const box = document.createElement('div');
      box.style.cssText = `position:absolute;left:${(x - wide / 2).toFixed(1)}px;top:${(y - tall / 2).toFixed(1)}px;width:${wide.toFixed(1)}px;height:${tall.toFixed(1)}px`;
      box.innerHTML = html;
      for (const art of box.querySelectorAll('svg')) Object.assign(art.style, { display: 'block', width: '100%', height: '100%' });
      parent.append(box);
      return box;
    };
    const [down, lands] = [1100, 7000];
    track(water, [[0, { y: 0 }], [down, { y: 0 }, 'cubic-bezier(0.4, 0, 0.4, 1)'], [lands, { y: -page * (pages - 1) }]]);
    // Light from above, for the first page.
    put(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">${[40, 110, 190, 260, 340].map((x, one) => `<path d="M${x} 0 H${x + 30} L${x + 70 - one * 12} 200 H${x - 40 - one * 8} Z" fill="#fff" opacity="${one % 2 ? 0.120 : 0.200}"/>`).join('')}</svg>`, mid, page * 0.600, w, page * 1.200);
    // A wall of reef at both sides that ends where the light does.
    const coral = (color: string, line: string) => svg('0 0 80 90', `<path d="M36 90 C36 70 24 66 18 50 C14 38 10 34 12 24 M30 64 C30 50 34 40 32 22 M40 90 C42 66 54 62 58 44 C60 34 70 32 68 18 M52 56 C50 42 48 34 52 12 M24 58 C14 56 6 50 4 40" fill="none" stroke="${line}" stroke-width="13" stroke-linecap="round"/><path d="M36 90 C36 70 24 66 18 50 C14 38 10 34 12 24 M30 64 C30 50 34 40 32 22 M40 90 C42 66 54 62 58 44 C60 34 70 32 68 18 M52 56 C50 42 48 34 52 12 M24 58 C14 56 6 50 4 40" fill="none" stroke="${color}" stroke-width="8.500" stroke-linecap="round"/>`);
    const rock = (flip: boolean) => `<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true" style="${flip ? 'transform:scaleX(-1)' : ''}"><path d="M0 10 C40 4 60 14 66 30 C90 36 78 58 60 64 C70 84 50 96 44 112 C56 130 34 142 26 160 C22 180 8 190 0 200 Z" fill="#7c6c9c" stroke="#3c3460" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M8 40 C24 36 40 44 44 52 M8 90 C18 84 30 88 32 98 M6 140 C12 136 18 140 18 146" fill="none" stroke="#5c4c80" stroke-width="4" stroke-linecap="round"/></svg>`;
    const side = Math.min(w * 0.340, h * 0.500);
    put(rock(false), side / 2, page * 1.120, side, page * 1.300);
    put(rock(true), w - side / 2, page * 1.250, side, page * 1.300);
    const big = h * 0.210;
    for (const [index, [x, y]] of ([[side * 0.340, 0.480], [w - side * 0.340, 0.610], [side * 0.700, 0.640], [w - side * 0.760, 0.800], [side * 0.420, 0.930], [w - side * 0.400, 1.090]] as const).entries()) put(coral(['#ff7c8c', '#ffb03c', '#c87ce8', '#ff9c5c', '#5cd0b0', '#ff7cb4'][index]!, '#4c1c40'), x, page * y, big * 0.890, big);
    // Those who live on each floor. All of them painted, all of them at home.
    const swim = (name: string, y: number, at: number, ms: number, size: number, ratio: number, way: 1 | -1, looks: 1 | -1) => {
      const wide = h * size;
      const fish = put(picture(name), mid, page * y, wide, wide / ratio);
      const reach = w / 2 + wide;
      track(fish, [[at, { x: -way * reach, sx: way * looks }], ...range(8, (one): Key => [at + ((one + 1) / 8) * ms, { x: way * reach * (((one + 1) / 8) * 2 - 1), y: (one % 2 ? 1 : -1) * h * 0.020 }, SOFT])]);
    };
    swim('fish-1', 0.420, 300, 3600, 0.200, 1.500, 1, 1);
    swim('fish-3', 0.660, 700, 3800, 0.160, 1.500, -1, 1);
    swim('fish-5', 0.900, 1200, 3800, 0.180, 1.500, 1, 1);
    swim('sea/seadragon', 1.250, 2100, 3600, 0.300, 1.589, -1, -1);
    for (const [index, [x, y, name, ratio]] of ([[0.300, 1.620, 'jelly-moon', 1], [0.700, 1.800, 'jelly-parasol', 0.716], [0.420, 2.060, 'jelly-lantern', 0.520], [0.800, 2.250, 'jelly-star', 0.642], [0.180, 2.330, 'jelly-ghost', 0.543]] as const).entries()) {
      const tall = h * [0.240, 0.360, 0.360, 0.300, 0.340][index]!;
      const jelly = put(picture(`sea/${name}`), mid + (x - 0.500) * Math.min(w, h * 1.900), page * y, tall * ratio, tall);
      track(jelly, range(9, (one): Key => [1500 + one * 750 + index * 80, { y: -one * h * 0.018, sy: one % 2 ? 0.920 : 1.030, sx: one % 2 ? 1.060 : 0.970 }, SOFT]));
    }
    for (const [index, y] of [2.480, 2.750].entries()) {
      const wide = h * 0.300;
      const lamp = put(LANTERN, mid, page * y, wide, wide * 0.778);
      const way = index ? 1 : -1;
      track(lamp, [[3200 + index * 700, { x: -way * (w / 2 + wide), sx: -way }], ...range(6, (one): Key => [3200 + index * 700 + ((one + 1) / 6) * 2900, { x: way * (w / 2 + wide) * (((one + 1) / 6) * 2 - 1), y: (one % 2 ? 1 : -1) * h * 0.020 }, SOFT])]);
    }
    // The bottom of it all.
    const ground = page * pages - page + page;
    put('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V44 C60 30 110 40 170 36 C240 30 300 44 400 30 V100 Z" fill="#3c4880" stroke="#6c7cc0" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>', mid, ground - h * 0.110, w, h * 0.240);
    const span = Math.min(w, h * 1.500);
    const post = { x: mid, y: p.floor - h * 0.110 };
    // One lamp has been lit already on either side; the last is the big one, in the middle.
    const glow = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="ocean-lamp"><stop offset="0" stop-color="#fff4b8" stop-opacity="0.950"/><stop offset="0.450" stop-color="#ffd87c" stop-opacity="0.420"/><stop offset="1" stop-color="#ffd87c" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#ocean-lamp)"/></svg>', post.x, h * 1.500, h * 1.500, post.y - h * 0.420 + h * 0.750);
    const lit = 8300;
    const arrive = (x: number): Key[] => [[down, { y: page * (pages - 1), x }, 'cubic-bezier(0.4, 0, 0.4, 1)'], [lands, { y: 0, x }]];
    glow.style.transformOrigin = '50% 50%';
    track(glow, [[lit, { s: 0.050, o: 0 }, OUT], [lit + 700, { s: 1.080, o: 1 }, SOFT], [lit + 1150, { s: 0.960 }, SOFT], [lit + 1600, { s: 1.040 }]]);
    const lamp = p.prop(svg('0 0 60 140', '<path d="M30 138 V52" stroke="#1c1c30" stroke-width="8" stroke-linecap="round"/><path d="M30 138 V52" stroke="#8c94b8" stroke-width="4" stroke-linecap="round"/><path d="M14 138 H46" stroke="#1c1c30" stroke-width="7" stroke-linecap="round"/><path d="M16 14 H44 L40 52 H20 Z" fill="#40486c" stroke="#1c1c30" stroke-width="2.600" stroke-linejoin="round"/><path class="flame" d="M17 15 H43 L39.500 51 H20.500 Z" fill="#fff0a4"/><path d="M12 14 H48 L30 0 Z" fill="#8c94b8" stroke="#1c1c30" stroke-width="2.600" stroke-linejoin="round"/>'), post.x, h * 0.220, h * 0.510, post.y);
    lamp.querySelector('.flame')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: lit, duration: 200, fill: 'both' });
    track(lamp, arrive(0));
    // The snail cat stands under it, a crab on either hand, and the fish that has a light comes to lend it.
    const folk = h * (phone ? 0.230 : 0.300);
    for (const [index, [name, ratio, x, own]] of ([['grumpy-crab', 420 / 411, -0.350, 0.850], ['pearl-crab', 420 / 383, 0.370, 0.820], ['snail-cat', 364 / 420, -0.150, 1.150]] as const).entries()) {
      const tall = folk * own;
      const one = p.prop(picture(name), mid + x * span, tall * ratio, tall, post.y + h * (index === 2 ? 0.070 : 0.040));
      track(one, [...arrive(0), [lit + 100, { y: 0 }, OUT], ...range(4, (each): Key => [lit + 300 + index * 70 + each * 260, { y: each % 2 ? 0 : -h * 0.035 }, SOFT])]);
    }
    const lender = p.prop(LANTERN, post.x + h * 0.220, h * 0.260, h * 0.202, post.y - h * 0.330);
    track(lender, [[lands - 100, { x: w, y: -h * 0.100, r: 0 }, OUT], [lit - 300, { x: h * 0.060, y: 0 }, SOFT], [lit - 20, { x: -h * 0.040, r: -8 }, OUT], [lit + 400, { x: h * 0.080, r: 0 }, SOFT], [lit + 1000, { y: -h * 0.020 }, SOFT], [lit + 1600, { y: 0 }]]);
    p.say('splash', 200);
    p.say('bubble', 900, 2200, 3600, 5100, 6600);
    p.say('beam', 4300);
    p.say('jingle', lit);
    p.say('scuttle', lit + 300);
    p.voice('trill2', lit + 350, 0.900);
  }],
  show: { shapes: ['bubble', 'fish', 'pearl'], colors: ['#4cc0e4', '#fff4b0', '#ff7c8c', '#8c9cd8'] },
};
export default day;
