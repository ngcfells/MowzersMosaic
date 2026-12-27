/** Swap Ideas Day: light bulbs come on over tiles, are handed across, and everyone moves to another place; two cats each hold half a machine, turn them round, and it is a boat, and a kite, and a boat that flies. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3048';
const BULB = (glass: string) => `<path d="M20 4 C36 4 40 20 32 29 C29 32 28 35 28 38 H12 C12 35 11 32 8 29 C0 20 4 4 20 4 Z" fill="${glass}" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M13 40 H27 M14 45 H26" stroke="${L}" stroke-width="3.600" stroke-linecap="round"/><path d="M15 26 L18 18 L20 24 L22 18 L25 26" fill="none" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [thinks, hands, moves, leaves] = [250, 1500, 2700, 4300];
    // Two by two they stand face to face, and in between there is somewhere to put things down.
    const [cols, rows] = [2, Math.max(3, Math.min(5, Math.round((height / width) * 2.600)))];
    const [cw, rh] = [width / cols, height / rows];
    const tones = ['#ffe05c', '#8cdcf4', '#ffa4c0', '#b4e88c', '#d4b4f8'];
    const size = Math.min(cw * 0.560, rh * 0.700);
    for (const row of range(rows, (index) => index)) for (const col of [0, 1]) {
      const [x, y] = [left + (col + 0.500) * cw, top + (row + 0.500) * rh];
      const at = thinks + row * 170 + col * 90;
      const tone = tones[(row * 2 + col * 3) % 5]!;
      const bulb = b.prop(svg('0 0 40 50', `<circle class="shine" cx="20" cy="18" r="26" fill="${tone}" opacity="0.350"/>${BULB(tone)}`).replace('<svg ', '<svg overflow="visible" '), x, y, size * 0.800, size);
      bulb.style.zIndex = '7';
      const over = (col ? -1 : 1) * cw;
      const cross = hands + row * 90;
      track(bulb, [[at, { s: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 240, { s: 1.200 }, SOFT], [at + 380, { s: 1 }], [cross, { x: 0, y: 0 }, SOFT], [cross + 350, { x: over * 0.500, y: (col ? 1 : -1) * rh * 0.260, r: col ? -14 : 14, s: 1.150 }, SOFT], [cross + 700, { x: over, y: 0, r: 0, s: 1 }], [moves + row * 70, {}, OUT], [moves + row * 70 + 250, { s: 1.400 }, IN], [moves + row * 70 + 480, { s: 0 }]]);
      b.say('pop', at);
      if (!col) b.say('swish', cross);
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const [col, row] = [tile.dx < 0 ? 0 : 1, Math.min(rows - 1, Math.floor((tile.y - top) / rh))];
      const nod = thinks + row * 170 + col * 90;
      // To the other's place, and round one another on the way, as people do in corridors.
      const over = (col ? -1 : 1) * cw;
      const at = moves + row * 70 + own * 160;
      const out = leaves + own * 700;
      const way = row % 2 ? 1 : -1;
      track(tile.el, [[nod, { y: 0 }, OUT], [nod + 110, { y: -b.size * 0.160 }, IN], [nod + 230, { y: 0 }], [at, { x: 0, y: 0 }, SOFT], [at + 380, { x: over * 0.500, y: (col ? 1 : -1) * rh * 0.300, r: col ? -20 : 20, s: 0.800 }, SOFT], [at + 760, { x: over, y: 0, r: 0, s: 1 }], [out, {}, IN], [Math.min(5580, out + 620), { x: over + way * (b.view.width * 0.600 + width * 0.500), r: way * 90 }]]);
    }
    b.say('hum', hands + 200);
    b.say('scuttle', moves + 200, moves + 600);
    b.voice('trill1', moves + 1000);
    b.say('whoosh', leaves + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.sky('linear-gradient(#a4dcf4, #fff4d4 75%)');
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C80 10 160 20 230 36 C300 50 350 20 400 24 V100 H0 Z" fill="#a4d47c"/><path d="M0 62 C90 44 200 62 280 60 C330 58 370 50 400 52 V100 H0 Z" fill="#84c064"/></svg>', mid, w * 1.010, h * 0.340).style.zIndex = '1';
    const [first, second, third, boards] = [1500, 3300, 5100, 6500];
    const tall = h * 0.400;
    const apart = Math.min(w * 0.330, h * 0.440);
    const foot = p.floor - h * 0.050;
    const size = h * (phone ? 0.360 : 0.440);
    const hub = { x: mid, y: foot - tall * 0.950 };
    // Half a something each. It has holes for screws, and no instructions.
    const halves = [-1, 1].map((side) => {
      const half = p.prop(svg('0 0 60 120', `<g transform="${side > 0 ? 'translate(60 0) scale(-1 1)' : ''}"><path d="M60 4 L10 74 H60 Z" fill="${side < 0 ? '#ff7c6c' : '#ffd84c'}" ${S}/><path d="M60 82 H2 C6 104 24 116 60 116 Z" fill="${side < 0 ? '#5c94d0' : '#6cbc84'}" ${S}/><path d="M56 74 V84" ${S}/><circle cx="48" cy="62" r="3" fill="${L}"/><circle cx="48" cy="96" r="3" fill="${L}"/></g>`).replace('<svg ', '<svg overflow="visible" '), hub.x + side * size * 0.250, size * 0.500, size, hub.y + size * 0.500);
      half.style.zIndex = '5';
      half.style.transformOrigin = '50% 50%';
      return { side, half };
    });
    const home = apart - size * 0.250;
    for (const { side, half } of halves) {
      // Together: a boat. Each upside down and swapped: points up and points down, and that is a kite.
      track(half, [[0, { x: side * home, y: tall * 0.180, r: side * 24, s: 0.700 }], ...range(3, (one): Key => [400 + one * 330, { r: side * (one % 2 ? 24 : 12) }, SOFT]), [first - 350, { x: side * home }, IN], [first, { x: 0, y: 0, r: 0, s: 1 }, OUT], [first + 120, { s: 1.080 }, SOFT], [first + 260, { s: 1 }], [first + 900, { y: 0, r: 0 }, SOFT], [first + 1100, { r: side * 8, y: h * 0.020 }], [second - 600, { x: 0 }, OUT], [second - 350, { x: side * home * 0.700, r: side * 100, s: 0.800 }, IN], [second, { x: -side * size * 0.500, y: 0, r: side * 180, s: 1 }, OUT], [second + 120, { s: 1.080 }, SOFT], [second + 260, { s: 1 }], [second + 700, { y: -h * 0.050 }, SOFT], [third - 600, { y: 0 }, OUT], [third - 350, { x: side * home * 0.700, r: side * 270, s: 0.800 }, IN], [third, { x: 0, r: side * 360, s: 1 }], [third + 60, { o: 1 }], [third + 61, { o: 0 }]]);
    }
    const flash = (at: number) => { const star = p.prop(svg('0 0 100 100', `<path d="M50 4 V22 M50 78 V96 M4 50 H22 M78 50 H96 M17 17 L30 30 M83 17 L70 30 M17 83 L30 70 M83 83 L70 70" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`), hub.x, size * 1.500, size * 1.500, hub.y + size * 0.750); star.style.zIndex = '4'; track(star, [[at, { s: 0.500, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 420, { s: 1.150, o: 0 }]]); p.say('clank', at); p.say('jingle', at + 60); };
    for (const at of [first, second, third]) flash(at);
    // Two heads: a boat that hangs from a kite. Neither would have thought of it.
    const vessel = p.prop(svg('0 0 200 240', `<path d="M56 74 L44 170 M144 74 L156 170 M100 96 V170" stroke="${L}" stroke-width="2.600"/><path d="M100 2 L56 58 H100 Z" fill="#ff7c6c" ${S}/><path d="M100 2 L144 58 H100 Z" fill="#ffd84c" ${S}/><path d="M56 58 L100 112 V58 Z" fill="#6cbc84" ${S}/><path d="M144 58 L100 112 V58 Z" fill="#5c94d0" ${S}/><path class="tail" d="M144 58 C166 62 170 44 190 52" fill="none" ${S}/><path d="M160 50 l12 -5 l-2 12 Z M184 44 l12 2 l-6 10 Z" fill="#ff7c6c" stroke="${L}" stroke-width="2"/><g class="crew"></g><path d="M22 168 H178 C174 206 146 226 100 226 C54 226 26 206 22 168 Z" fill="#5c94d0" ${S}/><path d="M100 168 H178 C174 206 146 226 100 226 Z" fill="#6cbc84" ${S}/><path d="M22 168 H178" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), hub.x, size * 1.050, size * 1.260, hub.y + size * 0.640);
    vessel.style.zIndex = '6';
    vessel.querySelector('.crew')!.innerHTML = [[0, 46], [1, 100]].map(([paint, x]) => catSitSvg(paint!, 'happy').replace(/<svg [^>]*>/, `<g transform="translate(${x} 122) scale(1.060)">`).replace(/<\/svg>$/, '</g>')).join('');
    const crew = vessel.querySelector('.crew')!;
    crew.animate([{ opacity: 0 }, { opacity: 1 }], { delay: boards + 330, duration: 60, fill: 'both' });
    track(vessel, [[third + 59, { o: 0, s: 0.800 }], [third + 60, { o: 1 }, OUT], [third + 250, { s: 1.080 }, SOFT], [third + 420, { s: 1, r: 0 }, SOFT], [third + 900, { y: -h * 0.030, r: 3 }, SOFT], [boards - 100, { y: h * 0.060, r: 0 }], [boards + 330, { y: h * 0.060 }, OUT], [boards + 430, { y: h * 0.090 }, SOFT], [boards + 900, { y: 0, r: -4 }, SOFT], [boards + 1700, { x: w * 0.060, y: -h * 0.120, r: 4 }, SOFT], [boards + 2500, { x: -w * 0.020, y: -h * 0.190, r: -4 }, SOFT], [9900, { x: w * 0.060, y: -h * 0.250, r: 3 }]]);
    for (const [index, side] of ([-1, 1] as const).entries()) {
      const paint = index;
      const coat = catCoat(paint);
      const cat = p.prop(catSitSvg(paint, 'happy', 'up', { front: side < 0 ? 'left' : 'right' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, '', [[side < 0 ? 1 : -1, side < 0 ? [47, 25] : [3, 25]]])}</svg>`), mid + side * apart, tall * 0.780, tall, foot);
      cat.style.zIndex = '3';
      track(cat, [[0, { r: 0 }], ...[first, second, third].flatMap((at): Key[] => [[at - 350, { r: 0, y: 0 }, IN], [at, { r: -side * 9 }, OUT], [at + 200, { r: 0, y: -h * 0.030 }, IN], [at + 380, { y: 0 }]]), [boards - 80 + index * 60, { y: 0, x: 0 }, OUT], [boards + 170, { x: -side * apart * 0.550, y: -h * 0.300, s: 0.900 }, IN], [boards + 340, { x: -side * apart * 0.750, y: -h * 0.110, s: 0.700, o: 1 }], [boards + 341, { o: 0 }]]);
      const thought = p.prop(svg('0 0 40 50', BULB(index ? '#ffd84c' : '#ff9c8c')), mid + side * apart, h * 0.090, h * 0.112, foot - tall * 1.040);
      thought.style.zIndex = '3';
      track(thought, [[300 + index * 250, { s: 0, o: 0 }], [301 + index * 250, { o: 1 }, OUT], [550 + index * 250, { s: 1 }], [first - 200, { s: 1 }], [first, { s: 0 }], [second - 1000, { s: 0 }, OUT], [second - 800, { s: 1 }], [second - 100, { s: 1 }], [second, { s: 0 }], [third - 1000, { s: 0 }, OUT], [third - 800, { s: 1 }], [third - 100, { s: 1 }], [third, { s: 0 }]]);
    }
    p.say('pop', 300, 550, second - 1000, third - 1000);
    p.say('swish', second - 500, third - 500);
    p.voice('trill1', first + 300);
    p.voice('trill2', second + 400);
    p.say('hop', boards);
    p.say('gust', boards + 700, boards + 2000);
    p.voice('meow1', boards + 1200, 1.100);
    p.voice('purr', boards + 2300);
  }],
  show: { shapes: ['star', 'heart', 'paper'], colors: ['#ffd84c', '#ff7c6c', '#5c94d0', '#6cbc84'] },
};
export default day;
