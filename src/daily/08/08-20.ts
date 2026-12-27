/** World Mosquito Day: a whine circles in the dark, a hand claps here, claps there, and each clap takes tiles; a cat in bed, a buzz, a lamp on, silence, a lamp off, and a treaty with a drop of jam. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHeadSvg, catSitSvg } from '../../ui/pets';

const GNAT = svg('0 0 40 36', '<g class="wings" style="transform-origin:20px 18px"><path d="M19 17 C8 0 -2 4 6 13 C9 17 15 18 19 17 Z M22 16 C22 -2 34 -4 32 8 C31 14 26 17 22 16 Z" fill="#e4f0fc" fill-opacity="0.850" stroke="#54586c" stroke-width="1.400"/></g><path d="M16 22 L10 32 M21 23 L19 34 M26 22 L29 32" fill="none" stroke="#2c2c3c" stroke-width="1.800" stroke-linecap="round"/><path d="M8 24 C12 16 22 14 27 17 C29 21 18 25 8 24 Z" fill="#6c6c84" stroke="#2c2c3c" stroke-width="1.800"/><circle cx="29" cy="16" r="5" fill="#6c6c84" stroke="#2c2c3c" stroke-width="1.800"/><circle cx="31" cy="15" r="1.800" fill="#fff"/><circle cx="31.500" cy="15" r="1" fill="#17120f"/><path d="M33 18 L40 23" stroke="#2c2c3c" stroke-width="1.800" stroke-linecap="round"/>');
const whir = (box: HTMLElement) => box.querySelector('.wings')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.300)' }], { duration: 60, iterations: Infinity, direction: 'alternate' });

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [dark, first] = [100, 1000];
    const claps = 6;
    const each = 640;
    for (const tile of b.tiles) tile.el.animate([{ filter: 'none' }, { filter: 'brightness(0.420) saturate(0.600)' }], { delay: dark, duration: 500, fill: 'both' });
    // Where it was, a moment ago.
    const spots = [[0.260, 0.240], [0.750, 0.360], [0.300, 0.560], [0.740, 0.700], [0.280, 0.860], [0.660, 0.140]].map(([x, y]) => ({ x: left + x! * width, y: top + y! * height }));
    const nearest = b.tiles.map((tile) => ({ tile, which: spots.map((spot, index) => ({ index, far: Math.hypot(tile.x - spot.x, tile.y - spot.y) })).sort((one, two) => one.far - two.far)[0]!.index }));
    for (const { tile, which } of nearest) {
      const own = b.random();
      const at = first + which * each;
      const spot = spots[which]!;
      const [dx, dy] = [tile.x - spot.x, tile.y - spot.y];
      const far = Math.hypot(dx, dy) || 1;
      const hit = at + far * 0.250;
      // The other claps are felt here too.
      const jolts = range(which, (one): Key[] => [[first + one * each + 10, { y: 0 }, OUT], [first + one * each + 70, { y: -3 }], [first + one * each + 170, { y: 0 }]]).flat();
      track(tile.el, [...jolts, [hit, { x: 0, y: 0, r: 0 }, OUT], [hit + 260, { x: (dx / far) * b.size * (1.500 + own * 2), y: (dy / far) * b.size - b.size * (1 + own), r: own * 260 - 130 }, IN], [Math.min(5560, hit + 1000), { x: (dx / far) * b.size * (3 + own * 3), y: b.view.height - tile.y + b.size * 2, r: own * 700 - 350 }]]);
    }
    const coat = catCoat(4);
    const size = Math.max(60, Math.min(width * 0.360, height * 0.300));
    const long = Math.max(size * 3, b.view.width * 0.900);
    const more = (long / size - 3) * (200 / 3);
    // Two paws, from the two sides, always exactly where it is not.
    for (const side of [-1, 1] as const) {
      const paw = b.prop(svg(`0 0 ${200 + more} 60`, `<g transform="${side > 0 ? `translate(${200 + more} 0) scale(-1 1)` : ''} translate(${more} 0)"><path d="M${-more - 10} 12 H164 C196 6 204 54 164 48 H${-more - 10} Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3.600" stroke-linejoin="round"/><path d="M178 18 h14 M182 28 h14 M178 39 h14" stroke="${coat.line}" stroke-width="3" stroke-linecap="round"/><path d="M${-more - 10} 5 H112 V55 H${-more - 10} Z" fill="#8cb4e4" stroke="${coat.line}" stroke-width="3.600"/>${range(Math.ceil((more + 110) / 30), (one) => `<path d="M${84 - one * 30} 7 V53" stroke="#fff" stroke-width="8"/>`).join('')}<path d="M100 5 H116 V55 H100 Z" fill="#fff" stroke="${coat.line}" stroke-width="3.600" stroke-linejoin="round"/></g>`), side < 0 ? size * 0.700 - long / 2 : b.view.width - size * 0.700 + long / 2, spots[0]!.y, long, size * 0.900);
      // Somebody sits up in bed to do this: the arms come from below.
      paw.firstElementChild!.setAttribute('style', `display:block;width:100%;height:100%;transform-origin:${side < 0 ? 100 : 0}% 50%;transform:rotate(${side * 28}deg)`);
      paw.style.zIndex = '7';
      const reach = (spot: { x: number }) => (side < 0 ? spot.x - size * 0.700 : spot.x - b.view.width + size * 0.700);
      track(paw, spots.flatMap((spot, index): Key[] => { const at = first + index * each; const y = spot.y - spots[0]!.y; return [[at - 230, { x: reach(spot) - side * -1 * size * -0.900 * 1, y }, IN], [at, { x: reach(spot), y }], [at + 120, { x: reach(spot) }, SOFT], [at + 330, { x: side * -1 * -size * 0.200 + (reach(spot) + side * size * 0.900) }]]; }).concat([[first + (claps - 1) * each + 800, { x: side * size * 2 }]]));
    }
    for (const [index, { x, y }] of spots.entries()) { const at = first + index * each; const star = b.prop(svg('0 0 60 60', '<path d="M30 2 L35 22 L54 12 L42 29 L58 38 L39 40 L42 58 L30 43 L18 58 L21 40 L2 38 L18 29 L6 12 L25 22 Z" fill="#ffe05c" stroke="#6c5404" stroke-width="2.600" stroke-linejoin="round"/>'), x, y, size * 0.900); star.style.zIndex = '6'; track(star, [[at - 1, { s: 0.200, o: 0 }], [at, { o: 1 }, OUT], [at + 130, { s: 1.200, r: 12 }], [at + 300, { s: 0.900, o: 0 }]]); b.say('stamp', at); b.say('tok', at + 20); }
    const gnat = b.prop(GNAT, spots[0]!.x, spots[0]!.y, Math.max(26, b.size * 1.150));
    gnat.style.zIndex = '8';
    whir(gnat);
    // It has time to think about where to go next.
    track(gnat, [[dark + 200, { x: -b.view.width * 0.500, y: -height * 0.200 }, SOFT], ...spots.flatMap((spot, index): Key[] => { const at = first + index * each; const [x, y] = [spot.x - spots[0]!.x, spot.y - spots[0]!.y]; const jump = index % 2 ? -1 : 1; return [[at - 200, { x, y }, SOFT], [at - 90, { x: x + 4, y: y - 5 }, OUT], [at + 60, { x: x + jump * size * 0.500, y: y - size * 0.750 }, SOFT], [at + 230, { x: x + jump * size * 0.200, y: y - size * 0.500 }, SOFT]]; }), [first + claps * each + 100, { x: b.mid.x - spots[0]!.x, y: b.mid.y - spots[0]!.y }, SOFT], ...range(3, (one): Key => [first + claps * each + 250 + one * 130, { r: one % 2 ? 14 : -14 }]), [5550, { x: b.view.width, y: -height * 0.300, r: 0 }]]);
    b.say('beam', 300);
    if (right < bottom) b.say('hum', first + claps * each);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const L = '#241c34';
    p.sky('linear-gradient(#f0c88c, #d89c6c)');
    const span = Math.min(w * 0.980, h * 1.200);
    // Lamp on, lamp off. Each has its own opinion of what goes on in here.
    const on = [2300, 4600];
    const off = [0, 3500];
    const treaty = 5700;
    p.prop('', mid, w, h * 0.160).style.cssText += ';background:#8c5c44;z-index:1';
    const bedW = span * (phone ? 0.780 : 0.660);
    const bedX = mid - span * (phone ? 0.090 : 0.100);
    p.prop(`<svg viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true"><path d="M6 156 V20 C6 4 30 4 30 20 V156 Z M272 156 V74 C272 62 294 62 294 74 V156 Z" fill="#a86c40" stroke="${L}" stroke-width="4"/><path d="M20 92 H282 V134 H20 Z" fill="#c88c5c" stroke="${L}" stroke-width="4"/><path d="M22 66 H280 V96 H22 Z" fill="#fff" stroke="${L}" stroke-width="3.600"/></svg>`, bedX, bedW, h * 0.420, p.floor - h * 0.030).style.zIndex = '2';
    const bedTop = p.floor - h * 0.280;
    const headX = bedX - bedW * 0.250;
    const face = h * 0.190;
    p.prop(svg('0 0 120 60', `<path d="M10 52 C-2 40 4 12 18 8 C44 2 80 2 104 8 C118 14 120 42 108 52 C80 60 34 60 10 52 Z" fill="#fff" stroke="${L}" stroke-width="3"/><path d="M14 16 l12 8 M104 16 l-12 8" stroke="#c8ccdc" stroke-width="3" stroke-linecap="round"/>`), headX, h * 0.320, h * 0.160, bedTop + h * 0.030).style.zIndex = '2';
    const quilt = p.prop(`<svg viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M2 88 V34 C12 14 34 10 60 18 C90 6 150 6 184 20 C198 28 198 60 197 88 Z" fill="#5c84c8" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M2 40 C12 20 34 16 60 24 L60 40 C34 32 14 36 2 54 Z" fill="#fff" stroke="${L}" stroke-width="2.600" vector-effect="non-scaling-stroke"/><path d="M80 34 h1 M110 28 h1 M144 32 h1 M96 54 h1 M130 52 h1 M164 54 h1 M80 72 h1 M114 74 h1 M148 72 h1 M178 74 h1" stroke="#ffe05c" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`, bedX + bedW * 0.100, bedW * 0.780, h * 0.270, p.floor - h * 0.110);
    quilt.style.zIndex = '4';
    // Lying: the head on the pillow, and the rest a hill. Sitting up: very much so.
    const lay = p.prop(catHeadSvg(0, 'happy'), headX, face * 1.150, face, bedTop + h * 0.020);
    lay.style.zIndex = '3';
    const upTall = h * 0.380;
    const up = p.prop(catSitSvg(0, 'scared'), headX + h * 0.020, upTall * 0.780, upTall, bedTop + h * 0.110);
    up.style.zIndex = '3';
    const cap = `<path d="M11 13 C11 -2 24 -10 44 -8 C40 -2 39 6 39 13 C30 9 20 9 11 13 Z" fill="#e8504c" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><circle cx="45" cy="-7" r="3.600" fill="#fff" stroke="${L}" stroke-width="1.500"/><path d="M11 13 C20 9 30 9 39 13" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>`;
    up.innerHTML = catSitSvg(0, 'scared').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${cap}</svg>`);
    track(lay, [[0, { o: 1, r: -10 }], [900, { r: -10 }, SOFT], [1200, { r: -4 }, SOFT], [1500, { r: -12 }, SOFT], [1800, { r: -4 }], [on[0]! - 60, { o: 1 }], [on[0]! - 59, { o: 0 }], [off[1]! + 200, { o: 0 }], [off[1]! + 201, { o: 1, r: -10 }], [4100, { r: -10 }, SOFT], [4350, { r: -3 }], [on[1]! - 60, { o: 1 }], [on[1]! - 59, { o: 0 }], [8900, { o: 0 }], [8901, { o: 1, r: -10 }]]);
    const looks = (from: number): Key[] => [[from - 60, { o: 0, sy: 0.600 }], [from - 59, { o: 1 }, OUT], [from + 120, { sy: 1.100 }, SOFT], [from + 260, { sy: 1 }], [from + 500, { r: 0 }, SOFT], [from + 700, { r: -7 }], [from + 850, { r: -7 }, SOFT], [from + 1000, { r: 7 }]];
    track(up, [...looks(on[0]!), [off[1]!, { r: 0 }], [off[1]! + 199, { sy: 0.700 }], [off[1]! + 200, { o: 0 }], ...looks(on[1]!), [treaty, { r: 0 }, SOFT], [treaty + 500, { r: 6 }], [treaty + 600, { o: 1 }], [treaty + 601, { o: 0 }]]);
    // The peace has two parties. One of them is holding a spoon.
    const kind = p.prop(catSitSvg(0, 'happy').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${cap}</svg>`), headX + h * 0.020, upTall * 0.780, upTall, bedTop + h * 0.110);
    kind.style.zIndex = '3';
    track(kind, [[treaty + 600, { o: 0 }], [treaty + 601, { o: 1, r: 6 }, SOFT], [treaty + 1200, { r: 0 }, SOFT], [7700, { r: 0 }, SOFT], [8000, { r: 8 }, SOFT], [8300, { r: 0 }], [8890, { sy: 0.800 }], [8900, { o: 0 }]]);
    // The night table, the lamp, the jar that has been there since breakfast.
    const tableX = mid + span * (phone ? 0.390 : 0.360);
    const tableTop = p.floor - h * 0.270;
    p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12 14 H88 V98 H12 Z" fill="#a86c40" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M2 2 H98 V16 H2 Z" fill="#c88c5c" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M22 34 H78 V60 H22 Z" fill="none" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, tableX, h * 0.250, h * 0.240, p.floor - h * 0.030).style.zIndex = '2';
    const lamp = p.prop(svg('0 0 60 80', `<path d="M26 40 H34 V72 H26 Z M14 72 H46 V78 H14 Z" fill="#e8504c" stroke="${L}" stroke-width="2.800"/><path d="M18 4 H42 L56 42 H4 Z" fill="#fff0b0" stroke="${L}" stroke-width="2.800" stroke-linejoin="round"/>`), tableX - h * 0.050, h * 0.140, h * 0.187, tableTop);
    lamp.style.zIndex = '3';
    const jar = p.prop(svg('0 0 40 44', `<path d="M6 12 H34 V38 C34 43 6 43 6 38 Z" fill="#c81c4c" stroke="${L}" stroke-width="2.600"/><path d="M3 3 H37 V12 H3 Z" fill="#fff" stroke="${L}" stroke-width="2.600"/><path d="M11 20 H29 V32 H11 Z" fill="#fff4dc" stroke="${L}" stroke-width="1.600"/><path d="M20 30 C15 26 15 23 18 23 L20 25 L22 23 C25 23 25 26 20 30 Z" fill="#c81c4c"/>`), tableX + h * 0.065, h * 0.075, h * 0.083, tableTop);
    jar.style.zIndex = '3';
    // One drop, on a saucer, on the edge of the bed: terms agreed.
    const dishX = bedX + bedW * 0.200;
    const dishY = p.floor - h * 0.340;
    const dish = p.prop(svg('0 0 60 26', `<ellipse cx="30" cy="17" rx="28" ry="8" fill="#fff" stroke="${L}" stroke-width="2.600"/><path class="drop" d="M18 16 C18 8 42 8 42 16 C42 21 18 21 18 16 Z" fill="#c81c4c" stroke="#5c0c24" stroke-width="2"/><ellipse cx="26" cy="13" rx="3" ry="1.600" fill="#ff8cac"/>`), dishX, h * 0.150, h * 0.065, dishY + h * 0.030);
    dish.style.zIndex = '5';
    track(dish, [[treaty + 200, { x: tableX - dishX, y: tableTop - dishY - h * 0.060, o: 0 }], [treaty + 201, { o: 1 }, OUT], [treaty + 600, { x: (tableX - dishX) * 0.500, y: -h * 0.130 }, IN], [treaty + 1000, { x: 0, y: 0 }]]);
    // The other party.
    const size = h * 0.105;
    const gnat = p.prop(GNAT, dishX, size, size * 0.900, dishY);
    gnat.style.zIndex = '10';
    whir(gnat);
    const rounds = (from: number, to: number, x: number, y: number, r: number): Key[] => range(Math.floor((to - from) / 130), (one): Key => { const a = one * 0.900; return [from + one * 130, { x: x - dishX + Math.cos(a) * r * 1.500, y: y - dishY + Math.sin(a * 1.300) * r }, SOFT]; });
    const wall = { x: mid + span * 0.100, y: p.floor - h * 0.640 };
    track(gnat, [...rounds(300, on[0]! - 60, headX, bedTop - h * 0.140, h * 0.080), [on[0]!, { x: wall.x - dishX, y: wall.y - dishY, r: -20 }], [off[1]!, { x: wall.x - dishX, y: wall.y - dishY }, SOFT], ...rounds(off[1]! + 200, on[1]! - 60, headX, bedTop - h * 0.120, h * 0.070), [on[1]!, { x: wall.x - dishX - h * 0.240, y: wall.y - dishY - h * 0.060, r: 20 }], [treaty + 1050, { r: 20 }, SOFT], ...rounds(treaty + 1100, treaty + 1700, dishX, dishY - h * 0.090, h * 0.050), [treaty + 1900, { x: -h * 0.050, y: -h * 0.004, r: 0 }, SOFT], ...range(8, (one): Key => [treaty + 2050 + one * 150, { r: one % 2 ? 0 : 9 }, SOFT]), [9000, { r: 0 }], [9900, { r: 0 }]]);
    // The dark is a cloth over everything, with a window in it.
    const night = p.sky('#10143cc4');
    night.style.zIndex = '7';
    track(night, [[0, { o: 1 }], [on[0]! - 1, { o: 1 }], [on[0]!, { o: 0 }], [off[1]! - 1, { o: 0 }], [off[1]!, { o: 1 }], [on[1]! - 1, { o: 1 }], [on[1]!, { o: 0 }], [8899, { o: 0 }], [8900, { o: 0.900 }]]);
    const eyes = p.prop(svg('0 0 60 24', '<ellipse cx="14" cy="12" rx="10" ry="10" fill="#ffe05c"/><ellipse cx="46" cy="12" rx="10" ry="10" fill="#ffe05c"/><path d="M14 4 V20 M46 4 V20" stroke="#17120f" stroke-width="5" stroke-linecap="round"/>'), headX, face * 0.660, face * 0.264, bedTop - face * 0.340);
    eyes.style.zIndex = '8';
    track(eyes, [[1500, { sy: 0, o: 0 }], [1501, { o: 1 }, OUT], [1640, { sy: 1 }], [on[0]! - 60, { o: 1 }], [on[0]! - 59, { o: 0 }], [4150, { o: 0, sy: 0 }], [4151, { o: 1 }, OUT], [4250, { sy: 1 }], [on[1]! - 60, { o: 1 }], [on[1]! - 59, { o: 0 }]]);
    p.say('tok', on[0]!, off[1]!, on[1]!, 8900);
    p.say('beam', 400, 1300, 3800);
    p.voice('meow3', on[1]! + 300, 0.800, 0.500);
    p.say('coin', treaty + 1000);
    p.voice('trill1', 7800, 0.900);
    p.say('squeak', 8100);
    p.voice('purr', 9100);
  }],
  show: { shapes: ['drop', 'star', 'heart'], colors: ['#c81c4c', '#ffe05c', '#5c84c8', '#fff'] },
};
export default day;
