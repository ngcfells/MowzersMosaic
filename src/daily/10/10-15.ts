/** Grouch Day: a bin lid opens, a paw takes the noisy tiles, and the lid bangs shut; a cat under its own rain cloud is offered a flower, a smile and a cake, and keeps the cake. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#303040';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [comes, sings, ends] = [60, 350, 4750];
    const grabs = 6;
    const each = (ends - 1000) / grabs;
    const takes = range(grabs, (one) => 1000 + one * each + each * 0.420);
    const bw = Math.min(width * 0.440, 160);
    const bh = bw * 0.900;
    const rim = bottom + bh * 0.080;
    // They sing. They have been singing since seven, and there is a song they know only half of.
    const deal = b.tiles.map((tile) => ({ tile, turn: Math.min(grabs - 1, Math.floor(b.random() * grabs)) }));
    for (const { tile, turn } of deal) {
      const own = b.random();
      const at = takes[turn]!;
      const beats = Math.max(1, Math.floor((at - 250 - sings) / 230));
      const paw = { x: Math.sin(turn * 2.300) * width * 0.260, y: bottom - height * (0.280 + ((turn * 0.618) % 1) * 0.520) };
      track(tile.el, [[sings, { x: 0, y: 0, r: 0 }], ...range(beats, (beat): Key => [sings + (beat + 1) * 230, { y: (beat + tile.col) % 2 ? -b.size * 0.240 : 0, r: ((beat + tile.row) % 2 ? 1 : -1) * 11 }, SOFT]), [at - 1, { y: 0, r: 0 }, IN], [at + 90 + own * 60, { x: b.mid.x + paw.x - tile.x + (own - 0.500) * bw * 0.340, y: paw.y - tile.y + (own - 0.500) * bw * 0.200, s: 0.620, r: own * 200 }, IN], [at + 280 + own * 30, { x: b.mid.x - tile.x + (own - 0.500) * bw * 0.400, y: rim - tile.y + bh * 0.250 }], [at + 320, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    for (const one of range(18, (index) => index)) { const note = b.prop(`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 31 V7 L33 3 V27" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M14 31 V7 L33 3 V27" fill="none" stroke="${['#e8545c', '#4c9ce0', '#f0a43c'][one % 3]!}" stroke-width="4.400" stroke-linejoin="round"/><ellipse cx="10" cy="31" rx="6.500" ry="5" fill="${['#e8545c', '#4c9ce0', '#f0a43c'][one % 3]!}"/><ellipse cx="29" cy="27" rx="6.500" ry="5" fill="${['#e8545c', '#4c9ce0', '#f0a43c'][one % 3]!}"/></svg>`, b.box.left + ((one * 0.755) % 1) * width, b.box.top + ((one * 0.570) % 1) * height * 0.850, Math.min(width * 0.130, 44)); note.style.zIndex = '6'; const at = sings + 100 + one * 195; track(note, [[at, { s: 0, o: 1 }, OUT], [at + 170, { s: 1.100, r: 12 }, SOFT], [at + 420, { y: -b.size, r: -12 }, SOFT], [at + 620, { y: -b.size * 1.700, o: 0 }]]); }
    const body = (html: string, x: number, y: number, ww: number, hh: number, z: string) => { const el = b.prop(html, x, y, ww, hh); el.style.zIndex = z; return el; };
    const inside = body(svg('0 0 120 30', `<path d="M8 15 C8 2 112 2 112 15 C112 28 8 28 8 15 Z" fill="#1c1c28" ${S}/>`), b.mid.x, rim, bw, bw * 0.250, '3');
    const bin = body(svg('0 0 120 108', `<path d="M8 4 C20 17 100 17 112 4 L104 98 C96 108 24 108 16 98 Z" fill="#8c98a4" ${S}/><path d="M32 16 L36 102 M60 18 V104 M88 16 L84 102" stroke="#64707c" stroke-width="6" stroke-linecap="round"/><path d="M9 14 C24 28 96 28 111 14" fill="none" stroke="#b4c0cc" stroke-width="5"/>`), b.mid.x, rim + bh * 0.500, bw, bh, '7');
    const eyes = body(svg('0 0 80 30', '<ellipse cx="22" cy="17" rx="13" ry="11" fill="#d8ec6c"/><ellipse cx="58" cy="17" rx="13" ry="11" fill="#d8ec6c"/><circle cx="24" cy="17" r="4.600" fill="#1c1c28"/><circle cx="56" cy="17" r="4.600" fill="#1c1c28"/><path d="M4 2 L36 13 V0 H4 Z M76 2 L44 13 V0 H76 Z" fill="#1c1c28"/>'), b.mid.x, rim - bw * 0.010, bw * 0.560, bw * 0.210, '4');
    const lid = body(svg('0 0 130 44', `<path d="M50 14 C50 0 80 0 80 14" fill="none" stroke="${L}" stroke-width="8"/><path d="M50 14 C50 0 80 0 80 14" fill="none" stroke="#b4c0cc" stroke-width="3.400"/><path d="M4 32 C16 10 114 10 126 32 C114 44 16 44 4 32 Z" fill="#a4b0bc" ${S}/>`), b.mid.x, rim - bw * 0.090, bw * 1.080, bw * 0.366, '8');
    lid.style.transformOrigin = '4% 90%';
    const low = b.view.height * 0.500;
    track(bin, [[comes, { y: low }, OUT], [comes + 400, { y: 0 }], ...takes.flatMap((at): Key[] => [[at + 385, { sy: 1 }], [at + 420, { sy: 0.940 }], [at + 490, { sy: 1 }]]), [5000, { y: 0 }, IN], [5500, { y: low }]]);
    track(inside, [[comes, { y: low }, OUT], [comes + 400, { y: 0 }], [5000, { y: 0 }, IN], [5500, { y: low }]]);
    track(eyes, [[comes, { y: low, o: 0 }], [600, { y: 0, o: 0 }], [601, { o: 1 }], [ends, { o: 1 }], [ends + 1, { o: 0 }]]);
    // Up, a paw, down, bang. It says nothing. The bang says it.
    track(lid, [[comes, { y: low }, OUT], [comes + 400, { y: 0, r: 0 }], [600, { r: 0 }, OUT], [720, { r: -16 }], ...takes.flatMap((at): Key[] => [[at - 130, { r: -16 }, OUT], [at - 40, { r: -96 }], [at + 320, { r: -96 }, IN], [at + 385, { r: 0 }], [at + 420, { r: -7 }], [at + 460, { r: 0 }]]), [5000, { y: 0, r: 0 }, IN], [5500, { y: low }]]);
    const coat = catCoat(1);
    const aw = bw * 0.360;
    for (const [one, at] of takes.entries()) {
      const to = { x: Math.sin(one * 2.300) * width * 0.260, y: height * (0.280 + ((one * 0.618) % 1) * 0.520) };
      const long = Math.hypot(to.x, to.y) + bh * 0.500;
      const units = (long / aw) * 60;
      const bend = one % 2 ? 26 : -26;
      const curve = `M30 ${units.toFixed(0)} C${30 + bend} ${(units * 0.660).toFixed(0)} ${30 - bend} ${(units * 0.330).toFixed(0)} 30 34`;
      const arm = b.prop(`<svg viewBox="0 0 60 ${units.toFixed(0)}" overflow="visible" aria-hidden="true"><path d="${curve}" fill="none" stroke="${coat.line}" stroke-width="35" stroke-linecap="round"/><path d="${curve}" fill="none" stroke="${coat.fur}" stroke-width="29"/><g fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"><ellipse cx="2" cy="12" rx="10" ry="12" transform="rotate(-28 2 12)"/><ellipse cx="20" cy="0" rx="10" ry="13"/><ellipse cx="40" cy="0" rx="10" ry="13"/><ellipse cx="58" cy="12" rx="10" ry="12" transform="rotate(28 58 12)"/><path d="M4 26 C6 8 54 8 56 26 C58 50 2 50 4 26 Z"/></g><path d="M18 32 C18 22 42 22 42 32 C42 42 18 42 18 32 Z" fill="#f4a8b4"/><g fill="#f4a8b4"><circle cx="2" cy="10" r="4.500"/><circle cx="20" cy="-2" r="4.800"/><circle cx="40" cy="-2" r="4.800"/><circle cx="58" cy="10" r="4.500"/></g><path d="M12 ${(units * 0.420).toFixed(0)} h36 M12 ${(units * 0.600).toFixed(0)} h36" stroke="${coat.mark ?? coat.line}" stroke-width="7" opacity="0.500"/></svg>`, b.mid.x, rim + bh * 0.500 - long / 2, aw, long);
      arm.style.zIndex = '5';
      arm.style.transformOrigin = '50% 100%';
      const lean = (Math.atan2(to.x, to.y + bh * 0.500) * 180) / Math.PI;
      track(arm, [[at - 60, { sy: 0.050, r: lean, o: 0 }], [at - 59, { o: 1 }, OUT], [at + 90, { sy: 1 }], [at + 150, { sy: 1.020 }, IN], [at + 300, { sy: 0.050 }], [at + 301, { o: 0 }]]);
    }
    b.say('fife', sings + 100, sings + 900, sings + 1800, sings + 2700);
    b.say('clank', ...takes.map((at) => at + 385));
    b.say('swish', ...takes.map((at) => at - 80));
    b.voice('meow3', ends - 50, 0.700, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4e0f4, #fcf4c4 75%)');
    p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" fill="#fcdc5c"/></svg>', w * (phone ? 0.880 : 0.820), h * 0.200, h * 0.200, p.floor - h * 0.760).style.zIndex = '1';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 C80 8 160 22 240 14 C300 8 360 20 400 14 V100 H0 Z" fill="#94d06c"/></svg>', mid, w * 1.020, h * 0.300).style.zIndex = '1';
    for (const one of range(phone ? 7 : 16, (index) => index)) p.prop(svg('0 0 20 24', `<path d="M10 24 V11" stroke="#4c9c44" stroke-width="2.400"/><circle cx="10" cy="8" r="6.500" fill="${['#fff', '#fcdc5c', '#f8a4c4'][one % 3]!}" stroke="${L}" stroke-width="1.400"/><circle cx="10" cy="8" r="2.400" fill="#f0943c"/>`), ((one * 0.755 + 0.080) % 1) * w, h * 0.034, h * 0.041, p.floor - h * (0.030 + ((one * 0.570) % 1) * 0.160)).style.zIndex = '2';
    const tall = h * (phone ? 0.460 : 0.540);
    const foot = p.floor - h * 0.060;
    const [first, second, third, keeps] = [1000, 3300, 5600, 6900];
    // The weather everywhere: lovely. The weather here: private.
    const SCOWL = `<path d="M14 13 L22 17 M36 13 L28 17" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`;
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const CAKE = '<path d="M-12 6 H12 L10 9 H-10 Z" fill="#fff" stroke="#303040" stroke-width="1.300" stroke-linejoin="round"/><path d="M-10 -6 H10 V6 H-10 Z" fill="#f8d4a4" stroke="#303040" stroke-width="1.500"/><path d="M-10.500 -7 C-6 -11 6 -11 10.500 -7 V-2 C7 2 5 -3 2 -1 C-1 2 -4 -3 -6 -1 C-8 1 -10.500 -1 -10.500 -2 Z" fill="#f87c94" stroke="#303040" stroke-width="1.300" stroke-linejoin="round"/><circle cx="0" cy="-12" r="3.200" fill="#d8344c" stroke="#303040" stroke-width="1.200"/>';
    const FLOWER = '<path d="M0 13 V0" stroke="#4c9c44" stroke-width="2.600" stroke-linecap="round"/><g fill="#f8a4c4" stroke="#303040" stroke-width="1.200"><circle cx="0" cy="-10" r="4"/><circle cx="5.500" cy="-6" r="4"/><circle cx="3.500" cy="0" r="4"/><circle cx="-3.500" cy="0" r="4"/><circle cx="-5.500" cy="-6" r="4"/></g><circle cx="0" cy="-4.500" r="3.400" fill="#fcdc5c" stroke="#303040" stroke-width="1.200"/>';
    const SMILE = '<path d="M0 14 V4" stroke="#a8703c" stroke-width="2.600" stroke-linecap="round"/><circle cx="0" cy="-6" r="11" fill="#fcdc5c" stroke="#303040" stroke-width="1.600"/><circle cx="-4" cy="-9" r="1.600" fill="#303040"/><circle cx="4" cy="-9" r="1.600" fill="#303040"/><path d="M-6 -4 C-4 3 4 3 6 -4 Z" fill="#fff" stroke="#303040" stroke-width="1.400" stroke-linejoin="round"/>';
    const hold = (html: string, x: number, y: number) => `<g transform="translate(${x} ${y})">${html}</g>`;
    const make = (paint: number, mood: 'calm' | 'happy' | 'scared', ears: 'up' | 'flat', arms: Arms, thing: string, x: number, size: number, extra = '') => p.prop(catSitSvg(paint, mood, ears, { front: arms.length > 1 ? 'none' : arms.length ? (arms[0]![0] > 0 ? 'left' : 'right') : undefined } as never).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}${arms.length ? catHold(catCoat(paint), thing, arms as never) : ''}</svg>`), x, size * 0.780, size, foot);
    const folded: Arms = [[-1, [31, 44]], [1, [19, 46]]];
    const [sulks, holdsCake] = [make(2, 'calm', 'flat', folded, '', mid, tall, SCOWL), make(2, 'calm', 'up', [[-1, [15, 46]], [1, [35, 46]]], hold(CAKE, 25, 39), mid, tall, SCOWL)];
    for (const cat of [sulks, holdsCake]) cat.style.zIndex = '4';
    const turnsAway = [first, second].flatMap((at): Key[] => [[at + 900, { r: 0 }, SOFT], [at + 1100, { r: at === first ? 8 : -8 }, SOFT], [at + 1600, { r: at === first ? 8 : -8 }, SOFT], [at + 1850, { r: 0 }]]);
    track(sulks, [[0, { o: 1, r: 0 }], ...turnsAway, [keeps, { o: 1 }], [keeps + 1, { o: 0 }]]);
    track(holdsCake, [[keeps, { o: 0 }], [keeps + 1, { o: 1 }, OUT], [keeps + 120, { sy: 1.030 }, SOFT], [keeps + 260, { sy: 1 }]]);
    // They mean it well. They always mean it well; that is what is so tiring.
    const near = phone ? w * 0.300 : h * 0.460;
    const small = tall * 0.780;
    const guest = (at: number, side: 1 | -1, paint: number, thing: string, taken: boolean) => {
      const arm: Arms = [[side < 0 ? 1 : -1, [side < 0 ? 46 : 4, 32]]];
      const x = mid + side * near;
      const gives = make(paint, 'happy', 'up', arm, hold(thing, side < 0 ? 47 : 3, 24), x, small);
      const empty = make(paint, taken ? 'happy' : 'calm', taken ? 'up' : 'flat', [], '', x, small);
      for (const cat of [gives, empty]) cat.style.zIndex = '5';
      const away = side * (w * 0.500 + small);
      const swaps = taken ? keeps : at + 1500;
      track(gives, [[at, { x: away }], ...range(4, (one): Key => [at + (one + 1) * 175, { x: away * (1 - (one + 1) / 4), y: one % 2 ? 0 : -h * 0.030 }, SOFT]), [at + 900, { r: -side * 5 }, SOFT], [swaps, { r: 0, o: 1 }], [swaps + 1, { o: 0 }]]);
      track(empty, taken ? [[swaps, { o: 0 }], [swaps + 1, { o: 1 }], ...range(7, (one): Key => [swaps + 250 + one * 380, { r: one % 2 ? 4 : -4 }, SOFT])] : [[swaps, { o: 0, x: 0 }], [swaps + 1, { o: 1 }], [swaps + 250, { x: 0 }], ...range(4, (one): Key => [swaps + 250 + (one + 1) * 160, { x: away * ((one + 1) / 4), y: one % 2 ? 0 : -h * 0.020 }, SOFT])]);
    };
    guest(first, -1, 4, FLOWER, false);
    guest(second, 1, 0, SMILE, false);
    guest(third, -1, 6, CAKE, true);
    for (const [at, side, thing] of [[first + 1500, -1, FLOWER], [second + 1500, 1, SMILE]] as const) { const lost = p.prop(svg('-16 -20 32 36', thing), mid + side * near * 0.600, small * 0.500, small * 0.560, foot); lost.style.zIndex = '6'; track(lost, [[at, { o: 0 }], [at + 1, { o: 1, y: -small * 0.420, x: -side * -h * 0.010 }, OUT], [at + 200, { y: -small * 0.560, r: side * 40 }, IN], [at + 560, { y: 0, x: side * h * 0.100, r: side * 84 }], [at + 1100, { o: 1 }], [at + 1500, { o: 0 }]]); }
    const cw = tall * 0.960;
    const cloudFoot = foot - tall * 1.020;
    const cloud = p.prop(svg('0 0 160 80', `<path d="M30 70 C4 72 0 42 24 38 C22 14 54 6 66 22 C80 0 118 4 122 28 C154 24 164 64 134 70 Z" fill="#7c84a0" ${S}/><path d="M34 44 C40 36 48 34 54 36 M80 28 C88 20 98 20 104 26" fill="none" stroke="#a4acc4" stroke-width="5" stroke-linecap="round"/>`), mid, cw, cw * 0.500, cloudFoot);
    cloud.style.zIndex = '6';
    // Even the cloud steps aside a little. One does not rain on cake.
    const aside = cw * (phone ? 0.420 : 0.620);
    track(cloud, [[0, { x: 0 }, SOFT], ...range(11, (one): Key => [600 * (one + 1), { x: one % 2 ? -h * 0.012 : h * 0.012, sy: one % 2 ? 1 : 1.030 }, SOFT]), [keeps + 350, { x: 0 }, SOFT], [keeps + 1100, { x: aside, s: 0.700 }, SOFT], [keeps + 1900, { x: aside * 0.960 }, SOFT], [9800, { x: aside }]]);
    for (const one of range(18, (index) => index)) { const x = ((one * 0.755) % 1 - 0.500) * cw * 0.760; const drop = p.prop('<svg viewBox="0 0 12 24" aria-hidden="true"><path d="M6 2 C10 11 11 21 6 22 C1 21 2 11 6 2 Z" fill="#5c9ce0" stroke="#303040" stroke-width="1.200"/></svg>', mid + x, h * 0.018, h * 0.036, cloudFoot); drop.style.zIndex = '7'; const at = ((one * 0.618) % 1) * 600; track(drop, range(16, (turn): Key[] => { const time = at + turn * 600; const late = time > keeps + 900; const [dx, s] = late ? [aside, 0.700] : [0, 1]; return [[time, { x: dx + x * (s - 1), y: 0, o: time > keeps + 300 && !late ? 0 : 1, s }, IN], [time + 480, { y: tall * (late ? 0.970 : 0.900 - Math.max(0, 0.500 - Math.abs(x / cw) * 1.900)) }], [time + 481, { o: 0 }]]; }).flat()); }
    p.say('rumble', 200, 4700);
    p.say('splash', 700);
    p.say('hop', first + 350, first + 700, second + 350, second + 700, third + 350, third + 700);
    p.say('tok', first + 2060, second + 2060);
    p.say('jingle', keeps + 1000);
    p.voice('meow3', first + 1250, 0.700, 0.500);
    p.voice('meow3', second + 1250, 0.650, 0.550);
    p.voice('meow4', third + 800, 1.200, 0.400);
    p.voice('smack', keeps + 1500, 0.900, 0.500);
  }],
  show: { shapes: ['drop', 'flower', 'heart'], colors: ['#7c84a0', '#fcdc5c', '#f87c94', '#5c9ce0'] },
};
export default day;
