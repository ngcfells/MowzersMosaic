/** Day of the Girl: a stone skips over the board, and a kitten hops after it, one foot, two feet; a girl kitten climbs a chair, a table and a ladder, and moves a star to where she wants it. */
import { IN, OUT, SOFT, backCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#382c54';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5400, (b) => {
    const { bottom, width, height } = b.box;
    const [draws, throws, ends] = [80, 1000, 4500];
    // One, then two and three, then four; the way it is on every street on earth.
    const lanes = [1, 2, 1, 2, 1, 2];
    const n = lanes.length;
    const tall = height / n;
    const y = (one: number) => bottom - (one + 0.500) * tall;
    const chalk = ['#ff7ca4', '#4cb4ec', '#5cc47c', '#f8a43c'];
    let number = 0;
    for (const [one, lane] of lanes.entries()) for (const side of range(lane, (index) => index)) {
      number += 1;
      const wide = lane === 1 ? width * 0.480 : width * 0.480;
      const x = b.mid.x + (lane === 1 ? 0 : (side - 0.500) * width * 0.490);
      const box = b.prop(`<svg viewBox="0 0 100 60" preserveAspectRatio="none" overflow="visible" aria-hidden="true"><path pathLength="100" d="M3 4 C30 2 70 5 97 3 C98 20 96 40 98 57 C70 59 30 55 3 57 C2 40 5 20 3 4" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="100 100"/><path pathLength="100" d="M3 4 C30 2 70 5 97 3 C98 20 96 40 98 57 C70 59 30 55 3 57 C2 40 5 20 3 4" fill="none" stroke="${chalk[number % 4]!}" stroke-width="4" stroke-linecap="round" stroke-dasharray="100 100"/></svg><div style="position:absolute;inset:0;display:grid;place-items:center;font:800 ${(tall * 0.560).toFixed(0)}px ui-rounded,'Trebuchet MS',sans-serif;color:${chalk[number % 4]!};-webkit-text-stroke:${(tall * 0.090).toFixed(1)}px #fff;paint-order:stroke fill">${number}</div>`, x, y(one), wide, tall * 0.900);
      box.style.zIndex = '5';
      const at = draws + number * 80;
      box.querySelectorAll('path').forEach((line) => line.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: at, duration: 320, fill: 'both' }));
      const leaves = throws + 420 + one * ((ends - throws - 400) / n) + 320;
      track(box, [[at - 1, { o: 0 }], [at, { o: 1 }], [leaves, { o: 1 }], [leaves + 300, { o: 0 }]]);
    }
    const each = (ends - throws - 400) / n;
    const lands = range(n, (one) => throws + 420 + one * each + 240);
    for (const tile of b.tiles) {
      const one = Math.min(n - 1, Math.floor((bottom - tile.y) / tall));
      const own = b.random();
      const side = tile.dx < 0 ? -1 : 1;
      const at = lands[one]! + Math.abs(tile.dx) * 0.350;
      track(tile.el, [[at - 1, { x: 0, y: 0, r: 0 }, OUT], [at + 330, { x: side * width * (0.150 + own * 0.150), y: -tall * (0.600 + own), r: side * 80 }, IN], [at + 1000, { x: side * (width * 0.400 + own * b.view.width * 0.300), y: bottom - tile.y + b.view.height * 0.450, r: side * (240 + own * 200) }]]);
      tile.el.style.zIndex = '3';
    }
    const size = Math.min(tall * 1.500, width * 0.330);
    const stone = b.prop(svg('0 0 40 30', `<path d="M4 18 C4 8 16 3 26 5 C36 7 39 16 34 23 C26 29 6 28 4 18 Z" fill="#a4a4bc" ${S}/><path d="M12 12 C16 9 20 9 24 10" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`), b.mid.x, y(0), size * 0.300, size * 0.225);
    stone.style.zIndex = '6';
    const skid = (one: number) => (lanes[one] === 2 ? (one % 4 === 1 ? -1 : 1) * width * 0.240 : 0);
    track(stone, [[throws - 450, { y: b.view.height * 0.500, x: -width * 0.100 }, OUT], ...range(n, (one): Key[] => { const at = throws + one * each; return [[at, { x: skid(one), y: y(one) - y(0) }, OUT], [at + each * 0.560, { x: skid(one), y: y(one) - y(0), r: one * 90 }, OUT], [at + each * 0.780, { x: (skid(one) + skid(Math.min(n - 1, one + 1))) / 2, y: y(one + 0.500) - y(0) - tall * 0.300, r: one * 90 + 60 }, IN]]; }).flat(), [throws + n * each, { y: y(n) - y(0) - tall }, IN], [ends + 400, { y: -b.view.height * 0.600 - height }]]);
    // One foot in a one, two feet in a two, and never a line.
    const kitten = b.prop(backCat(0).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M30 13 C22 4 14 6 16 13 C15 20 23 20 30 13 C38 4 46 6 44 13 C45 20 37 20 30 13 Z" fill="#ff7ca4" stroke="${L}" stroke-width="2" stroke-linejoin="round"/></svg>`), b.mid.x, y(0) - size * 0.200, size * 0.710, size);
    kitten.style.zIndex = '7';
    track(kitten, [[throws - 300, { y: b.view.height * 0.600 }, OUT], [throws + 100, { y: tall * 1.100 }], ...lands.flatMap((at, one): Key[] => { const two = lanes[one] === 2; const tilt = two ? 0 : one % 4 ? 10 : -10; return [[at - 240, { y: y(one - 1) - y(0) + (one ? 0 : tall * 0.100), sy: 0.860, sx: 1.080 }, OUT], [at - 110, { y: y(one - 0.350) - y(0) - tall * 0.500, sy: 1.120, sx: 0.920, r: tilt }, IN], [at, { y: y(one) - y(0), sy: 0.880, sx: 1.080 }, OUT], [at + 90, { sy: 1, sx: 1 }]]; }), [ends + 100, { r: 0, sy: 0.800 }, OUT], [5350, { y: -b.view.height * 0.600 - height, sy: 1.200 }]]);
    b.say('stamp', ...range(6, (one) => draws + 130 + one * 130));
    b.say('tok', ...range(n, (one) => throws + one * each));
    b.say('hop', ...lands);
    b.voice('kitten1', ends + 150, 1, 0.500);
    b.say('swish', ends + 150);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#241c54, #5c4c9c 62%, #c484b4)');
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34 C80 10 160 8 230 18 C300 28 350 20 400 26 V60 H0 Z" fill="#3c3470"/></svg>', mid, w * 1.020, h * 0.200).style.zIndex = '1';
    const STAR = (tone: string) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L25.500 13.500 L38 15.200 L29 24 L31.200 37 L20 30.800 L8.800 37 L11 24 L2 15.200 L14.500 13.500 Z" fill="${tone}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/></svg>`;
    // The others are where they have been for four thousand years. Which does not mean that it was a good idea.
    const u = Math.min(w * (phone ? 0.860 : 0.500), h * 0.840);
    const ox = phone ? mid - u * 0.500 : mid + h * 0.060;
    const oy = p.floor - h * 0.985;
    const plan: readonly (readonly [number, number])[] = [[0.060, 0.330], [0.200, 0.140], [0.350, 0.220], [0.620, 0.190], [0.820, 0.050], [0.930, 0.210], [0.840, 0.390]];
    const at = ([x, y]: readonly [number, number]) => ({ x: ox + x * u, y: oy + y * u });
    const size = h * 0.062;
    const [climbs, takes, carries, sets, joins] = [500, 4100, 4600, 5700, 6500];
    const wrong = { x: phone ? mid + w * 0.080 : mid - h * 0.270, y: oy + h * 0.240 };
    const right = at(plan[2]!);
    for (const [one, spot] of plan.entries()) { if (one === 2) continue; const { x, y } = at(spot); const star = p.prop(STAR('#fff4c4'), x, size * 0.800, size * 0.800, y + size * 0.400); star.style.zIndex = '3'; star.style.transformOrigin = '50% 50%'; track(star, [...range(8, (beat): Key => [beat * 800 + one * 90, { s: beat % 2 ? 0.800 : 1 }, SOFT]), [joins + one * 110, { s: 0.900 }, OUT], [joins + 200 + one * 110, { s: 1.400 }, SOFT], [joins + 400 + one * 110, { s: 1.100 }]]); }
    for (const one of range(phone ? 14 : 30, (index) => index)) { const dot = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#fff" opacity="0.700"/></svg>', ((one * 0.755) % 1) * w, h * 0.011, h * 0.011, p.floor - h * (0.300 + ((one * 0.570) % 1) * 0.700)); dot.style.zIndex = '1'; }
    const lines = p.prop(`<svg viewBox="0 0 100 50" overflow="visible" aria-hidden="true"><path pathLength="100" d="M${plan.map(([x, y]) => `${x * 100} ${y * 100}`).join(' L')} L62 34 L35 38 L${plan[0]![0] * 100} ${plan[0]![1] * 100}" fill="none" stroke="#fff4c4" stroke-width="0.900" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="100 100"/></svg>`, ox + u / 2, u, u / 2, oy + u / 2);
    lines.style.zIndex = '2';
    lines.querySelector('path')!.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 99, opacity: 1, offset: 0.010 }, { strokeDashoffset: 0, opacity: 1 }], { delay: joins, duration: 1300, easing: 'ease-in-out', fill: 'both' });
    // It turns out to have been a cat all along; it only wanted the one star.
    const leaper = p.prop(svg('0 0 100 50', `<path d="M6 33 C10 20 14 16 20 14 L24 21 L30 20 L35 22 C46 17 54 17 62 19 C72 18 76 6 82 5 C87 4 88 9 84 12 C80 17 80 21 84 24 L93 21 L94 25 L84 31 L84 39 L79 39 L76 31 L62 34 L35 38 L28 36 L20 44 L16 42 L20 34 C14 38 8 38 6 33 Z" fill="#fff4c4"/>`), ox + u / 2, u, u / 2, oy + u / 2);
    leaper.style.zIndex = '1';
    track(leaper, [[joins + 1100, { o: 0 }], [joins + 1800, { o: 0.300 }, SOFT], [joins + 2500, { o: 0.200 }, SOFT], [joins + 3200, { o: 0.320 }]]);
    // A chair on a table, a ladder on a chair. She has thought about it, and it is fine.
    const tx = phone ? mid - w * 0.140 : mid - h * 0.330;
    const th = h * (phone ? 0.200 : 0.250);
    const furniture = p.prop(svg('0 0 200 300', `<path d="M92 2 L70 178 M136 2 L152 178" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M92 2 L70 178 M136 2 L152 178" stroke="#f8c45c" stroke-width="5.500" stroke-linecap="round"/><path d="M89 26 H139 M86 54 H141 M82 84 H144 M79 114 H147 M75 146 H150" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M89 26 H139 M86 54 H141 M82 84 H144 M79 114 H147 M75 146 H150" stroke="#f8c45c" stroke-width="4.600" stroke-linecap="round"/><path d="M8 208 H192 V222 H8 Z" fill="#e87c9c" ${S}/><path d="M22 222 L16 298 H30 L38 222 Z M178 222 L184 298 H170 L162 222 Z" fill="#c85c84" ${S}/><path d="M52 178 H170 V190 H52 Z" fill="#5cb4d4" ${S}/><path d="M60 190 V208 M162 190 V208" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M60 190 V207 M162 190 V207" stroke="#5cb4d4" stroke-width="4"/>`), tx, th * 1.660, th * 2.490, p.floor - h * 0.020);
    furniture.style.zIndex = '4';
    const ladderTop = p.floor - h * 0.020 - th * 2.490;
    const stool = p.prop(svg('0 0 100 100', `<path d="M10 8 H90 V24 H10 Z" fill="#8cd49c" ${S}/><path d="M20 24 L14 98 M80 24 L86 98" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M20 24 L14 97 M80 24 L86 97" stroke="#8cd49c" stroke-width="6.500" stroke-linecap="round"/><path d="M18 62 H82" stroke="${L}" stroke-width="5"/>`), tx - th * 1.230, th * 0.560, th * 0.460, p.floor - h * 0.020);
    stool.style.zIndex = '4';
    const tall = h * 0.250;
    const BOW = `<path d="M34 8 C28 0 21 2 23 8 C21 14 28 15 34 8 C40 0 47 2 45 8 C47 14 40 15 34 8 Z" fill="#ff7ca4" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`;
    const coat = catCoat(5);
    const back = p.prop(backCat(5).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M40 12 C33 4 26 6 28 12 C26 18 33 19 40 12 C47 4 54 6 52 12 C54 18 47 19 40 12 Z" fill="#ff7ca4" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/></svg>`), 0, tall * 0.710, tall, 0);
    back.style.zIndex = '6';
    const start = -tall;
    const stops: readonly (readonly [number, number])[] = [[tx - th * 1.230, p.floor - h * 0.020 - th * 0.440], [tx - th * 0.620, p.floor - h * 0.020 - th * 0.740], [tx - th * 0.100, p.floor - h * 0.020 - th * 1.000]];
    const rungs = range(4, (one): readonly [number, number] => [tx + th * 0.080, p.floor - h * 0.020 - th * (1.180 + one * 0.330)]);
    const route = [[tx - th * 1.800, p.floor - h * 0.020] as const, ...stops, ...rungs, [tx + th * 0.080, ladderTop + h * 0.015] as const];
    const each = (takes - 300 - climbs) / route.length;
    track(back, [[0, { x: start, y: p.floor }], ...route.flatMap(([x, y], one): Key[] => [[climbs + one * each, {}, OUT], [climbs + (one + 0.550) * each, { x, y: y - h * (one < 4 ? 0.030 : 0.004), r: one % 2 ? 6 : -6 }, IN], [climbs + (one + 0.850) * each, { x, y, r: 0 }]]), [takes - 200, { o: 1 }], [takes - 199, { o: 0 }]]);
    const [cx, cy] = [tx + th * 0.080, ladderTop + h * 0.020];
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const pose = (mood: 'calm' | 'happy', arms: Arms) => { const cat = p.prop(catSitSvg(5, mood, 'up', { front: arms.length > 1 ? 'none' : 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${BOW}${catHold(coat, '', arms as never)}</svg>`), cx, tall * 0.780, tall, cy); cat.style.zIndex = '6'; return cat; };
    const [reaches, points, proud] = [pose('calm', [[1, [46, 14]]]), pose('calm', [[1, [50, 22]]]), pose('happy', [[-1, [13, 48]], [1, [37, 48]]])];
    track(reaches, [[takes - 200, { o: 0 }], [takes - 199, { o: 1, r: 0 }, SOFT], [takes, { r: 6 }, SOFT], [carries, { r: 4, o: 1 }], [carries + 1, { o: 0 }]]);
    track(points, [[carries, { o: 0 }], [carries + 1, { o: 1 }, SOFT], [carries + 500, { r: 8 }, SOFT], [sets, { r: 10 }], [sets + 300, { r: 4 }], [joins - 100, { o: 1 }], [joins - 99, { o: 0 }]]);
    track(proud, [[joins - 100, { o: 0 }], [joins - 99, { o: 1 }, OUT], [joins + 60, { y: -h * 0.030 }, IN], [joins + 200, { y: 0 }], ...range(7, (one): Key => [joins + 500 + one * 400, { r: one % 2 ? 3 : -3 }, SOFT])]);
    const hers = p.prop(STAR('#fcd048'), 0, size * 1.200, size * 1.200, 0);
    hers.style.zIndex = '7';
    hers.style.transformOrigin = '50% 50%';
    const hand = { x: cx + tall * 0.330, y: cy - tall * 0.780 };
    track(hers, [[0, { x: wrong.x, y: wrong.y, s: 0.900 }], ...range(4, (one): Key => [900 + one * 750, { s: one % 2 ? 0.900 : 1.100 }, SOFT]), [takes, { x: wrong.x, y: wrong.y, s: 1 }, SOFT], [takes + 250, { x: hand.x, y: hand.y, s: 1.150 }], [carries, { r: 0 }, SOFT], [carries + 550, { x: (hand.x + right.x) / 2, y: Math.min(hand.y, right.y) - h * 0.030, r: 200 }, SOFT], [sets, { x: right.x, y: right.y + size * 0.600, r: 360 }], [sets + 180, { r: 375 }], [sets + 360, { r: 352 }], [sets + 520, { r: 360 }], [joins, { s: 1.150 }, OUT], [joins + 200, { s: 1.600 }, SOFT], [joins + 450, { s: 1.200 }]]);
    p.say('hop', ...range(route.length, (one) => climbs + (one + 0.700) * each));
    p.say('squeak', climbs + 5.700 * each, sets + 150);
    p.say('pluck', takes + 60);
    p.say('beam', carries + 200);
    p.say('jingle', joins, joins + 900);
    p.voice('kitten2', takes - 150, 1, 0.450);
    p.voice('trill1', joins + 300, 1.200, 0.500);
  }],
  show: { shapes: ['star', 'heart', 'spark'], colors: ['#fcd048', '#ff7ca4', '#5cb4d4', '#fff4c4'] },
};
export default day;
