/** Día de los Muertos: a petal is laid on each name, and the names go up with the smoke of copal; a song is played on an old guitar, and at the empty chair another voice comes in. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c2830';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const PETAL = (tone: string) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 37 C6 28 2 12 12 5 C16 2 19 6 20 9 C21 6 24 2 28 5 C38 12 34 28 20 37 Z" fill="${tone}" stroke="#c4641c" stroke-width="2"/><path d="M20 32 V16" stroke="#c4641c" stroke-width="1.600"/></svg>`;
const MARIGOLD = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y})">${range(10, (one) => `<circle cx="${(Math.cos(one * 0.628) * r).toFixed(1)}" cy="${(Math.sin(one * 0.628) * r).toFixed(1)}" r="${(r * 0.480).toFixed(1)}" fill="#fc9424" stroke="#c4641c" stroke-width="1"/>`).join('')}<circle r="${(r * 0.800).toFixed(1)}" fill="#fcb43c"/><circle r="${(r * 0.350).toFixed(1)}" fill="#fc9424"/></g>`;
const CANDLE = (x: number, y: number, tall: number) => `<path d="M${x - 6} ${y} V${y - tall} H${x + 6} V${y} Z" fill="#fffaf0" ${S}/><path class="flame" d="M${x} ${y - tall - 2} C${x - 7} ${y - tall - 9} ${x - 2} ${y - tall - 15} ${x} ${y - tall - 21} C${x + 2} ${y - tall - 15} ${x + 7} ${y - tall - 9} ${x} ${y - tall - 2} Z" fill="#fcc44c" stroke="#e8842c" stroke-width="1.600" style="transform-origin:${x}px ${y - tall - 2}px"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height, left } = b.box;
    const [falls, burns, rises] = [80, 1900, 2600];
    const night = b.prop('', b.mid.x, b.mid.y, width, height, true);
    night.style.cssText += ';background:linear-gradient(#3c2844, #7c4448);border-radius:6px;z-index:1';
    track(night, [[4700, { o: 1 }], [5400, { o: 0 }]]);
    // One each. Nobody is left out; that is what the list is for.
    for (const tile of b.tiles) {
      const own = b.random();
      const at = falls + own * 1500;
      const petal = b.prop(PETAL(own > 0.500 ? '#fc9c2c' : '#fcb43c'), tile.x, tile.y, b.size * 0.720);
      petal.style.zIndex = '4';
      const turn = own * 360;
      track(petal, [[at, { y: -b.size * 3.500, x: b.size * 0.800, r: turn - 90, o: 0 }], [at + 80, { o: 1 }, SOFT], [at + 300, { y: -b.size * 1.600, x: -b.size * 0.400, r: turn - 30 }, SOFT], [at + 560, { y: 0, x: 0, r: turn }], [4300 + own * 500, { o: 1, y: 0 }, IN], [5100 + own * 300, { o: 0, y: b.size * 0.600 }]]);
      const go = rises + ((bottom - tile.y) / height) * 1300 + own * 200;
      const side = Math.sin(tile.y * 0.030 + tile.x * 0.020);
      tile.el.style.zIndex = '3';
      track(tile.el, [[go, { x: 0, y: 0, o: 1, s: 1 }, SOFT], [go + 450, { x: side * b.size * 0.900, y: -b.size * 1.600, o: 0.750, s: 0.900, r: side * 8 }, SOFT], [go + 900, { x: -side * b.size * 1.100, y: -b.size * 3.600, o: 0.350, s: 0.800, r: -side * 8 }, SOFT], [go + 1300, { x: side * b.size, y: -b.size * 5.600, o: 0, s: 0.700 }]]);
    }
    const size = Math.min(width * 0.340, 120);
    const bowl = b.prop(svg('0 0 100 70', `<path d="M8 14 C10 44 30 52 50 52 C70 52 90 44 92 14 Z" fill="#b4543c" ${S}/><path d="M38 52 H62 L70 67 H30 Z" fill="#b4543c" ${S}/><ellipse cx="50" cy="14" rx="42" ry="8" fill="#5c2c28" ${S}/><path d="M30 13 l8 -6 l8 5 l8 -7 l8 6 l8 -2" fill="none" stroke="#fca43c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 30 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6" fill="none" stroke="#fcd48c" stroke-width="3" stroke-linecap="round"/>`), b.mid.x, bottom - size * 0.300, size, size * 0.700);
    bowl.style.zIndex = '6';
    track(bowl, [[burns - 700, { y: b.view.height * 0.600, o: 1 }, OUT], [burns - 100, { y: 0 }], [4900, { o: 1 }], [5400, { o: 0 }]]);
    for (const one of range(9, (index) => index)) { const smoke = b.prop('<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 98 C6 80 52 66 28 48 C8 32 48 22 32 2" fill="none" stroke="#fff4e4" stroke-width="9" stroke-linecap="round" opacity="0.600"/></svg>', left + width * (0.300 + ((one * 0.755) % 1) * 0.400), bottom - size * 0.700, size * 0.620, size); smoke.style.zIndex = '5'; const at = burns + one * 270; track(smoke, [[at, { o: 0, s: 0.500, y: 0 }], [at + 250, { o: 0.900 }], [at + 1200, { y: -height * 0.550, s: 1.500, o: 0.550, x: ((one % 3) - 1) * width * 0.120 }], [Math.min(5500, at + 1900), { y: -height * 0.950, s: 2.100, o: 0 }]]); }
    b.say('swish', falls + 200, falls + 900);
    b.say('candle', burns - 50);
    b.say('hum', rises);
    b.say('gust', rises + 500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#2c2448, #6c3c54 70%, #a4604c)');
    p.prop('', mid, w * 1.020, h * 0.170).style.cssText += `;background:#6c4438;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const [plays, answers, glows] = [500, 4300, 4300];
    // Two steps, candles, bread, a cup, and a picture that was not a good likeness, but it was the only smile.
    const aw = phone ? w * 0.660 : h * 0.780;
    const altar = p.prop(svg('0 0 260 220', `<path d="M10 216 V150 H250 V216 Z" fill="#c8446c" ${S}/><path d="M50 150 V96 H210 V150 Z" fill="#e8747c" ${S}/><path d="M10 160 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0" fill="none" stroke="#fff4dc" stroke-width="4"/><path d="M50 106 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0" fill="none" stroke="#fff4dc" stroke-width="4"/><path d="M96 96 V32 H164 V96 Z" fill="#dcac4c" ${S}/><path d="M104 88 V40 H156 V88 Z" fill="#f4e4cc" ${S}/><path d="M116 62 L114 46 L124 52 H136 L146 46 L144 62 C146 76 138 82 130 82 C122 82 114 76 116 62 Z" fill="#8c7c74" ${S}/><path d="M121 63 q3 -4 6 0 M133 63 q3 -4 6 0 M125 71 q5 5 10 0" fill="none" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/>${range(9, (one) => MARIGOLD(62 + one * 17, 26 - Math.sin((one / 8) * Math.PI) * 22, 8)).join('')}${CANDLE(66, 96, 26)}${CANDLE(194, 96, 26)}${CANDLE(26, 150, 32)}${CANDLE(234, 150, 32)}<path d="M66 150 C66 134 98 134 98 150 Z" fill="#dc9c54" ${S}/><path d="M76 143 l12 -6 M76 137 l12 6" stroke="#fff4dc" stroke-width="4" stroke-linecap="round"/><path d="M168 134 H186 L184 150 H170 Z M186 138 c8 0 8 8 -1 8" fill="#fffaf0" ${S}/>${[14, 246, 110, 146].map((x) => MARIGOLD(x, 208, 10)).join('')}`), phone ? mid : mid + h * 0.020, aw, aw * 0.846, p.floor - h * (phone ? 0.330 : 0.110));
    altar.style.zIndex = '2';
    altar.querySelectorAll('.flame').forEach((flame, one) => flame.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.880, 1.120)' }, { transform: 'scale(1.050, 0.940)' }], { duration: 900 + one * 90, iterations: 12, direction: 'alternate', easing: SOFT }));
    const shine = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fcc46c80 0 20%, #fcc46c00 70%)"></div>', phone ? mid : mid + h * 0.020, aw * 1.600, aw * 1.300, p.floor - h * (phone ? 0.200 : -0.050));
    shine.style.zIndex = '1';
    const ground = p.floor - h * 0.045;
    const chairX = phone ? w * 0.780 : mid + h * 0.760;
    const ch = h * (phone ? 0.330 : 0.420);
    const chair = p.prop(svg('0 0 80 110', `<path d="M14 108 V6 M66 108 V6 M14 60 H66" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M14 107 V6 M66 107 V6" fill="none" stroke="#4c8c9c" stroke-width="5" stroke-linecap="round"/><path d="M14 14 H66 M14 28 H66 M14 42 H66" stroke="${L}" stroke-width="9"/><path d="M15 14 H65 M15 28 H65 M15 42 H65" stroke="#5ca4b4" stroke-width="4"/><path d="M8 60 H72 L76 72 H4 Z" fill="#ecc47c" ${S}/><path d="M16 66 H64" stroke="#b48c4c" stroke-width="2.400" stroke-dasharray="5 4"/>`), chairX, ch * 0.727, ch, ground);
    chair.style.zIndex = '4';
    for (const one of range(phone ? 9 : 16, (index) => index)) { const part = one / (phone ? 8 : 15); const petal = p.prop(PETAL(one % 2 ? '#fc9c2c' : '#fcb43c'), (phone ? w * 0.440 : mid + h * 0.240) + part * (chairX - (phone ? w * 0.440 : mid + h * 0.240)) , h * 0.034, h * 0.034, p.floor - h * (0.020 + (one % 3) * 0.016)); petal.style.zIndex = '3'; petal.style.rotate = `${one * 67}deg`; }
    // The old one plays. It was their song; one of them always came in late.
    const tall = h * (phone ? 0.420 : 0.520);
    const cx = phone ? w * 0.240 : mid - h * 0.660;
    const coat = catCoat(1);
    const GUITAR = `<g class="wood"><path d="M30 44 L53 28 L55 31 L33 48 Z" fill="#6c3c28" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/><path d="M52 26 l6 -3 l2 5 l-6 3 Z" fill="#6c3c28" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/><path d="M33 40 C38 45 36 50 31 50 C32 58 22 64 14 60 C6 56 8 46 16 45 C16 39 26 35 33 40 Z" fill="#dc8c44" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><circle cx="25" cy="48" r="4" fill="${L}"/><path d="M14 55 L54 27" stroke="#fff4dc" stroke-width="0.900"/></g>`;
    const HAT = `<path d="M3 9 C14 15 36 15 47 9 C43 4 36 5 34 6 C33 -4 17 -4 16 6 C14 5 7 4 3 9 Z" fill="#ecd494" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M16 6 C22 9 28 9 34 6" fill="none" stroke="#c8446c" stroke-width="2.400"/>`;
    const old = (strum: readonly [number, number]) => { const el = p.prop(catSitSvg(1, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, GUITAR, [[-1, strum], [1, [45, 34]]] as never)}${HAT}</svg>`), cx, tall * 0.780, tall, ground); el.style.zIndex = '5'; return el; };
    const strums = [old([24, 46]), old([22, 52])];
    const change: Key[][] = [[[0, { o: 1 }]], [[0, { o: 0 }]]];
    for (const one of range(26, (index) => index)) { const at = plays + one * 350; for (const which of [0, 1]) change[which]!.push([at, { o: (one + which) % 2 ? 0 : 1 }], [at + 1, { o: (one + which) % 2 ? 1 : 0 }]); }
    for (const [which, el] of strums.entries()) track(el, change[which]!.map(([at, pose], index): Key => [at, { ...pose, r: Math.floor(index / 6) % 2 ? 2 : -2 }]));
    // The other voice. Nobody is there. It is a third above, and it is still late.
    const light = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff0c4c0 0 12%, #fcd48c60 40%, #fcd48c00 70%)"></div>', chairX, ch * 1.700, ch * 1.700, ground + ch * 0.300);
    light.style.zIndex = '3';
    track(light, [[glows, { o: 0, s: 0.700 }], [glows + 1600, { o: 0.900, s: 1 }, SOFT], [glows + 3200, { o: 0.700, s: 0.950 }, SOFT], [9700, { o: 0.900, s: 1 }]]);
    const SHAPE = 'M27 26 L25 8 L36 15 C39 14 45 14 48 15 L59 8 L57 26 C59 34 56 40 51 43 C62 52 68 72 66 92 H18 C16 72 22 52 33 43 C28 40 25 34 27 26 Z';
    const guest = p.prop(svg('0 0 84 96', `<path d="${SHAPE}" fill="#fff4d0" opacity="0.220"/><path pathLength="100" class="edge" d="${SHAPE}" fill="none" stroke="#fff4d0" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="0.100 2.400"/><path d="M34 28 q4 -4 7 0 M44 28 q4 -4 7 0 M38 35 q5 4 9 0" fill="none" stroke="#fff4d0" stroke-width="2.400" stroke-linecap="round"/>`), chairX, ch * 0.700, ch * 0.800, ground - ch * 0.400);
    guest.style.zIndex = '5';
    track(guest, [[glows + 700, { o: 0 }], [glows + 2300, { o: 1, r: 0 }, SOFT], [glows + 3200, { r: 2 }, SOFT], [glows + 4100, { r: -2 }, SOFT], [glows + 5000, { r: 1 }]]);
    const note = (from: number, x: number, y: number, to: number, tone: string, one: number) => { const el = p.prop(`<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M10 29 V6 L25 3 V25" fill="none" stroke="${tone}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="6.500" cy="29.500" rx="5" ry="4" fill="${tone}"/><ellipse cx="21.500" cy="25.500" rx="5" ry="4" fill="${tone}"/></svg>`, x, h * 0.060, h * 0.072, y); el.style.zIndex = '6'; track(el, [[from, { o: 0, s: 0.500 }], [from + 200, { o: 1, s: 1 }, SOFT], [from + 800, { x: to * 0.450, y: -h * 0.150, r: one % 2 ? 9 : -9 }, SOFT], [from + 1500, { x: to, y: -h * 0.260, r: one % 2 ? -6 : 6, o: 0.900 }], [Math.min(9950, from + 2100), { x: to, y: -h * 0.380, o: 0 }]]); };
    const reach = phone ? w * 0.200 : h * 0.420;
    for (const one of range(11, (index) => index)) note(plays + 100 + one * 700, cx + tall * 0.200, ground - tall * 0.600, reach * (0.700 + (one % 3) * 0.200), '#fcc46c', one);
    for (const one of range(7, (index) => index)) note(answers + 700 + one * 640, chairX - ch * 0.100, ground - ch * 0.800, -reach * (0.500 + (one % 3) * 0.220), '#fff4d0', one);
    p.say('pluck', ...range(22, (one) => plays + one * 350));
    p.say('twang', plays + 1400, plays + 2800, answers);
    p.voice('purr', answers + 800, 0.900, 0.400);
    p.voice('trill1', answers + 1200, 0.800, 0.250);
    p.voice('trill2', answers + 2600, 0.800, 0.250);
  }],
  show: { calm: true, shapes: ['petal', 'flower'], colors: ['#fc9c2c', '#fcb43c', '#fff4d0'] },
};
export default day;
