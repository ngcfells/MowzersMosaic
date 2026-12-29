/** Mad Hatter Day: no room, no room: everybody moves one place on, till cups and tiles have run out; a very long tea table where it is always six, and a grin that stays after its cat. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { tailRoot } from '../../ui/tabby-marks';
import { catSitSvg } from '../../ui/pets';

const L = '#3a2a44';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A tall hat, 120 x 110, with its price still on it. */
const HAT = `<path d="M26 92 C20 60 14 30 16 14 C44 4 76 4 104 14 C106 30 100 60 94 92 Z" fill="#4c9c84" ${S}/><path d="M23 66 C44 74 76 74 97 66 L94 92 H26 Z" fill="#f0a43c" ${S}/><path d="M4 92 C20 80 100 80 116 92 C104 108 16 108 4 92 Z" fill="#4c9c84" ${S}/><g transform="rotate(8 80 60)"><path d="M58 42 H106 V72 H58 Z" fill="#fffbe8" ${S}/><text x="82" y="64" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="20" fill="${L}">10/6</text></g>`;
const CUP = (tone: string) => `<ellipse cx="20" cy="33" rx="16" ry="4" fill="#fff" stroke="${L}" stroke-width="1.800"/><path d="M8 14 H31 C31 26 27 31 19.500 31 C12 31 8 26 8 14 Z" fill="${tone}" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M31 17 C38 16 37 25 29 25" fill="none" stroke="${L}" stroke-width="2.200"/><ellipse cx="19.500" cy="14" rx="11.500" ry="3" fill="#a8683c" stroke="${L}" stroke-width="1.600"/>`;
const CUPS = ['#f8b4c4', '#a4d4ec', '#f8dc84', '#c4b4ec'];

const day: DayScene = {
  reload: [5400, (b) => {
    const { bottom, width } = b.box;
    const [lays, moves, ends] = [80, 900, 4400];
    // The calls come faster and faster; that is how they are at this table.
    const calls = range(b.cols, (one) => moves + (ends - moves) * (1 - (1 - one / b.cols) ** 1.350));
    for (const tile of b.tiles) {
      const own = b.random();
      if ((tile.row * 2 + tile.col) % 3 === 0) {
        const cup = cover(tile, 'inset:-6%', `<svg viewBox="0 0 40 40" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M0 0 H40 V40 H0 Z" fill="#fffbe8"/>${CUP(CUPS[(tile.row + tile.col) % 4]!)}</svg>`);
        const at = lays + own * 420;
        track(cup, [[at, { y: -b.size * 0.800, o: 0 }], [at + 1, { o: 1 }, IN], [at + 200, { y: 0 }]]);
      }
      const way = tile.row % 2 ? -1 : 1;
      const steps = way > 0 ? b.cols - tile.col : tile.col + 1;
      const keys: Key[] = [[lays, { x: 0, y: 0 }]];
      for (const one of range(steps, (index) => index)) {
        const at = calls[one]!;
        const gap = (calls[one + 1] ?? ends) - at;
        const ms = Math.min(230, gap * 0.850);
        const last = one === steps - 1;
        keys.push([at, { x: way * one * b.size, y: 0 }, OUT], [at + ms * 0.500, { x: way * (one + 0.500) * b.size, y: -b.size * 0.330, r: way * 10 }, IN], [at + ms, { x: way * (one + 1) * b.size, y: 0, r: last ? way * 24 : 0 }]);
        // Whoever has the end of the table has no table any more.
        if (last) keys.push([at + ms + 80, { r: way * 40 }, IN], [at + ms + 720, { x: way * (one + 1.700 + own) * b.size, y: bottom - tile.y + b.view.height * 0.500, r: way * (200 + own * 200) }], [at + ms + 721, { o: 0 }]);
      }
      track(tile.el, keys);
      tile.el.style.zIndex = '3';
    }
    for (const row of range(b.rows, (index) => index)) {
      const cloth = b.prop('', b.mid.x, b.box.top + (row + 0.500) * b.size, width, b.size * 0.900, true);
      cloth.style.cssText += `;background:${row % 2 ? '#f8e4ec' : '#e4f0ec'};border-radius:5px`;
      const at = ends + 150 + row * (500 / b.rows);
      track(cloth, [[lays, { o: 0 }], [lays + 300, { o: 1 }], [at, { sx: 1, x: 0 }, IN], [at + 300, { sx: 0, x: (row % 2 ? -1 : 1) * width / 2 }]]);
    }
    const size = Math.min(width * 0.360, 130);
    const hat = b.prop(svg('0 0 120 110', HAT), b.mid.x, bottom - size * 0.250, size, size * 0.917);
    hat.style.zIndex = '6';
    hat.style.transformOrigin = '50% 100%';
    const beats = calls.filter((at, one) => !one || at - calls[one - 1]! > 90);
    track(hat, [[lays, { y: b.view.height * 0.600 }, OUT], [lays + 500, { y: 0 }], ...beats.flatMap((at, one): Key[] => [[at, { y: 0, sy: 0.880, r: 0 }, OUT], [at + 60, { y: -size * 0.220, sy: 1.060, r: one % 2 ? 10 : -10 }, IN], [at + 88, { y: 0, sy: 1, r: 0 }]]), [ends + 200, { y: 0, sy: 0.800 }, OUT], [ends + 420, { y: -size * 0.700, sy: 1.100, r: 0 }, IN], [5380, { y: b.view.height * 0.700, r: 180 }]]);
    b.say('jingle', lays + 200);
    b.say('tok', ...beats);
    b.say('rattle', moves + 700, moves + 1900);
    b.say('stamp', ends);
    b.say('horn', ends + 200);
    b.voice('snicker', 2500, 1.100, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f8d4a4, #f0b4b4 60%, #c8a4cc)');
    // One long picture, 400 high; the walk along it is the scene.
    const unit = h / 400;
    const seen = w / unit;
    const long = Math.round(seen + (phone ? 1250 : 1150));
    const end = long - seen / 2;
    const nested = (html: string, x: number, y: number, ww: number, hh: number) => html.replace('<svg ', `<svg x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${ww}" height="${hh}" `);
    // It has been six since a quarrel with Time, and that was in March.
    const clock = (x: number, y: number, r: number) => `<path d="M${x} -40 V${y - r}" stroke="${L}" stroke-width="2.400"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fffbe8" ${S}/>${range(12, (one) => `<path d="M${(x + Math.sin((one / 6) * Math.PI) * r * 0.780).toFixed(1)} ${(y - Math.cos((one / 6) * Math.PI) * r * 0.780).toFixed(1)} L${(x + Math.sin((one / 6) * Math.PI) * r * 0.900).toFixed(1)} ${(y - Math.cos((one / 6) * Math.PI) * r * 0.900).toFixed(1)}" stroke="${L}" stroke-width="2.400"/>`).join('')}<path d="M${x} ${y} V${y + r * 0.480}" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path class="minute" d="M${x} ${y} V${y - r * 0.700}" stroke="#c8445c" stroke-width="3.400" stroke-linecap="round" style="transform-origin:${x}px ${y}px"/><circle cx="${x}" cy="${y}" r="4" fill="${L}"/>`;
    const guests: string[] = [];
    const things: string[] = [];
    const clocks: string[] = [];
    const paints = [4, 1, 3, 6, 0];
    const hats = [
      '<path d="M15 9 L14 -13 C21 -16 29 -16 36 -13 L35 9 Z" fill="#4c9c84" stroke="#3a2a44" stroke-width="1.800"/><path d="M9 9 C16 5 34 5 41 9 C35 14 15 14 9 9 Z" fill="#4c9c84" stroke="#3a2a44" stroke-width="1.800"/><path d="M14.500 1 H35.500 L35 7 H15 Z" fill="#f0a43c"/>',
      '<path d="M12 10 C12 -4 38 -4 38 10 Z" fill="#8c5cb4" stroke="#3a2a44" stroke-width="1.800"/><path d="M8 11 C16 7 34 7 42 11" fill="none" stroke="#3a2a44" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="-3" r="3.400" fill="#f8dc84" stroke="#3a2a44" stroke-width="1.400"/>',
      '<path d="M14 9 L25 -20 L36 9 Z" fill="#e8545c" stroke="#3a2a44" stroke-width="1.800" stroke-linejoin="round"/><circle cx="25" cy="-20" r="4" fill="#fffbe8" stroke="#3a2a44" stroke-width="1.400"/>',
      '<path d="M11 13 C6 0 16 -9 25 -7 C36 -10 44 0 39 13 C32 8 18 8 11 13 Z" fill="#f8b4c4" stroke="#3a2a44" stroke-width="1.800"/><path d="M14 10 C20 6 30 6 36 10" stroke="#4c9ce0" stroke-width="3" fill="none"/>',
    ];
    const places = Math.floor((end - 260) / 190);
    for (const one of range(places, (index) => index)) {
      const x = 90 + one * 190;
      if (one % 3 === 2) {
        // Someone small lives in this teapot, and is asleep.
        things.push(`<path d="M${x - 40} 262 C${x - 72} 252 ${x - 62} 222 ${x - 84} 214 L${x - 74} 208 C${x - 52} 214 ${x - 58} 236 ${x - 36} 238 Z" fill="#a4d4ec" ${S}/><path d="M${x + 38} 236 C${x + 74} 224 ${x + 74} 274 ${x + 36} 268" fill="none" stroke="${L}" stroke-width="12"/><path d="M${x + 38} 236 C${x + 74} 224 ${x + 74} 274 ${x + 36} 268" fill="none" stroke="#a4d4ec" stroke-width="6"/><path d="M${x - 44} 252 C${x - 44} 214 ${x + 44} 214 ${x + 44} 252 C${x + 44} 288 ${x + 24} 292 ${x} 292 C${x - 24} 292 ${x - 44} 288 ${x - 44} 252 Z" fill="#a4d4ec" ${S}/><path d="M${x - 26} 262 a9 9 0 1 0 0.100 0 M${x + 22} 258 a7 7 0 1 0 0.100 0" fill="#fffbe8"/><g class="mouse"><circle cx="${x - 13}" cy="206" r="9" fill="#c8b4a4" ${S}/><circle cx="${x + 13}" cy="206" r="9" fill="#c8b4a4" ${S}/><path d="M${x - 19} 228 C${x - 21} 204 ${x + 21} 204 ${x + 19} 228 Z" fill="#d8c8b8" ${S}/><path d="M${x - 11} 218 q4 3 7 0 M${x + 4} 218 q4 3 7 0" fill="none" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/><circle cx="${x}" cy="223" r="2.600" fill="${L}"/></g><path d="M${x - 24} 226 H${x + 24}" stroke="${L}" stroke-width="5" stroke-linecap="round"/><g class="lid"><path d="M${x - 24} 200 C${x - 20} 186 ${x + 20} 186 ${x + 24} 200 Z" fill="#a4d4ec" ${S}/><circle cx="${x}" cy="186" r="6" fill="#f8dc84" ${S}/></g>`);
      } else {
        const who = catSitSvg(paints[one % 5]!, one % 2 ? 'happy' : 'calm').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${hats[one % 4]!}</svg>`);
        guests.push(`<g class="guest" style="transform-origin:${x}px 300px"><path d="M${x - 46} 330 V170 C${x - 46} 130 ${x + 46} 130 ${x + 46} 170 V330 Z" fill="${['#8c5cb4', '#c8445c', '#4c7cb4'][one % 3]!}" ${S}/>${nested(who, x - 68, 148, 136, 174)}</g>`);
        things.push(`<g transform="translate(${x + 60} 246) scale(1.300)">${CUP(CUPS[one % 4]!)}</g>`);
      }
      if (one % 3 === 1) things.push(`<path d="M${x - 88} 290 H${x - 32} M${x - 60} 290 V268" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 98} 266 H${x - 22} L${x - 28} 274 H${x - 92} Z" fill="#fffbe8" ${S}/><path d="M${x - 86} 266 V240 C${x - 70} 232 ${x - 50} 232 ${x - 34} 240 V266 Z" fill="#f8b4c4" ${S}/><path d="M${x - 86} 252 H${x - 34}" stroke="#fffbe8" stroke-width="5"/><circle cx="${x - 60}" cy="232" r="6" fill="#e8445c" ${S}/>`);
      clocks.push(clock(x + 95, 70 + ((one * 0.618) % 1) * 60, 26 + ((one * 0.381) % 1) * 14));
    }
    // The last place at the table; it is more of a somebody than a somewhere.
    const [fur, dark] = ['#b47cc8', '#7c4c98'];
    const grinner = `<g class="tail"><path d="M${end + 88} 262 C${end + 150} 262 ${end + 150} 200 ${end + 112} 204" fill="none" stroke="${L}" stroke-width="26" stroke-linecap="round"/><path d="M${end + 88} 262 C${end + 150} 262 ${end + 150} 200 ${end + 112} 204" fill="none" stroke="${fur}" stroke-width="20" stroke-linecap="round"/><path d="M${end + 88} 262 C${end + 150} 262 ${end + 150} 200 ${end + 112} 204" fill="none" stroke="${dark}" stroke-width="20" stroke-dasharray="10 14"/></g><g class="body"><path d="M${end - 92} 292 C${end - 110} 232 ${end - 50} 206 ${end} 206 C${end + 60} 206 ${end + 116} 236 ${end + 98} 292 Z" fill="${fur}" ${S}/></g><g class="tail">${tailRoot(`M${end + 88} 262 C${end + 150} 262 ${end + 150} 200 ${end + 112} 204`, 20, fur, 22)}</g><g class="body"><path d="M${end + 40} 214 q10 26 4 50 M${end + 68} 226 q10 22 4 44 M${end - 70} 238 q-8 14 -4 34" fill="none" stroke="${dark}" stroke-width="9" stroke-linecap="round"/></g><g class="head"><path d="M${end - 66} 168 L${end - 72} 104 L${end - 30} 128 M${end + 66} 168 L${end + 72} 104 L${end + 30} 128" fill="${fur}" ${S}/><path d="M${end} 118 C${end + 56} 118 ${end + 82} 148 ${end + 82} 186 C${end + 82} 232 ${end + 46} 254 ${end} 254 C${end - 46} 254 ${end - 82} 232 ${end - 82} 186 C${end - 82} 148 ${end - 56} 118 ${end} 118 Z" fill="${fur}" ${S}/><path d="M${end} 122 v22 M${end - 24} 126 l5 18 M${end + 24} 126 l-5 18 M${end - 80} 186 h16 M${end + 80} 186 h-16" stroke="${dark}" stroke-width="8" stroke-linecap="round"/><path d="M${end - 9} 192 H${end + 9} L${end} 202 Z" fill="#f8b4c4" ${S}/></g><g class="eyes"><ellipse cx="${end - 32}" cy="172" rx="16" ry="18" fill="#f8f08c" ${S}/><ellipse cx="${end + 32}" cy="172" rx="16" ry="18" fill="#f8f08c" ${S}/><ellipse class="look" cx="${end - 32}" cy="172" rx="5" ry="13" fill="${L}"/><ellipse class="look" cx="${end + 32}" cy="172" rx="5" ry="13" fill="${L}"/></g><g class="grin" style="transform-origin:${end}px 218px"><path d="M${end - 60} 200 C${end - 40} 220 ${end + 40} 220 ${end + 60} 200 C${end + 56} 252 ${end - 56} 252 ${end - 60} 200 Z" fill="#fffdf4" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M${end - 54} 219 C${end - 30} 234 ${end + 30} 234 ${end + 54} 219 ${range(9, (one) => { const x = end - 44 + one * 11; const up = Math.abs(one - 4); return `M${x} ${215 - up * 2.200} V${238 - up * 4}`; }).join(' ')}" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/></g>`;
    const trees = range(Math.ceil(long / 150), (one) => { const x = one * 150 + 30; const y = 150 + ((one * 0.618) % 1) * 50; return `<path d="M${x - 70} 300 C${x - 90} ${y + 20} ${x - 30} ${y - 40} ${x} ${y} C${x + 40} ${y - 44} ${x + 90} ${y + 20} ${x + 74} 300 Z" fill="${one % 2 ? '#8cac84' : '#7c9c84'}"/>`; }).join('');
    const scene = p.prop(`<svg viewBox="0 0 ${long} 400" overflow="visible" aria-hidden="true" style="display:block;width:100%;height:100%">${trees}<path d="M0 290 H${long} V402 H0 Z" fill="#7c9c6c"/>${clocks.join('')}${guests.join('')}<path d="M0 286 H${end + 170} V300 H0 Z" fill="#fffbe8" ${S}/><path d="M0 300 ${range(Math.ceil((end + 170) / 40), (one) => `Q${one * 40 + 20} 336 ${Math.min(one * 40 + 40, end + 170)} 300`).join(' ')} Z" fill="#fff" ${S}/><path d="M${end + 130} 312 V392" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M${end + 130} 312 V392" stroke="#a8683c" stroke-width="6" stroke-linecap="round"/>${range(places, (one) => `<path d="M${180 + one * 190} 318 V392" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M${180 + one * 190} 318 V392" stroke="#a8683c" stroke-width="6" stroke-linecap="round"/>`).join('')}${things.join('')}${grinner}</svg>`, (long * unit) / 2, long * unit, h, p.floor + 1);
    scene.style.zIndex = '2';
    const arrives = 5600;
    track(scene, [[200, { x: 0 }, SOFT], [arrives, { x: -(long - seen) * unit }]]);
    const part = (name: string) => [...scene.querySelectorAll<SVGElement>(name)];
    for (const [one, hand] of part('.minute').entries()) hand.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }], { delay: 500 + one * 650, duration: 1500, easing: 'ease-in-out', fill: 'both' });
    for (const [one, guest] of part('.guest').entries()) guest.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px) rotate(2deg)' }, { transform: 'translateY(0)' }], { delay: one * 170, duration: 560, iterations: 16, easing: 'ease-in-out' });
    for (const lid of part('.lid')) lid.animate([{ transform: 'translateY(38px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(38px)' }], { duration: 1800, iterations: 5, easing: 'ease-in-out' });
    for (const mouse of part('.mouse')) mouse.animate([{ transform: 'translateY(34px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(34px)' }], { duration: 1800, iterations: 5, easing: 'ease-in-out' });
    // First the tail, then the rest; in no hurry, and with its best side last.
    for (const [name, at] of [['.tail', 6100], ['.body', 6600], ['.head', 7150], ['.eyes', 7900]] as const) for (const one of part(name)) one.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at, duration: 550, easing: 'ease-in-out', fill: 'both' });
    for (const eye of part('.look')) eye.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)', offset: 0.300 }, { transform: 'translateX(7px)', offset: 0.700 }, { transform: 'translateX(0)' }], { delay: 6300, duration: 1400, easing: 'ease-in-out', fill: 'both' });
    for (const grin of part('.grin')) grin.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.250) rotate(-6deg)', offset: 0.350 }, { transform: 'scale(1.150) rotate(6deg)', offset: 0.700 }, { transform: 'scale(1.200)' }], { delay: 8400, duration: 1300, easing: 'ease-in-out', fill: 'both' });
    p.say('rattle', 700, 2100, 3700);
    p.say('tok', 1200, 1700, 2600, 3200, 4100, 4800);
    p.say('servo', 500);
    p.say('spook', 6300);
    p.voice('meow2', 1500, 1.100, 0.400);
    p.voice('purr', arrives + 200, 0.900);
    p.voice('snicker', 8450, 0.900, 0.600);
  }],
  show: { shapes: ['star', 'heart', 'spark'], colors: ['#4c9c84', '#f0a43c', '#b47cc8', '#f8b4c4'] },
};
export default day;
