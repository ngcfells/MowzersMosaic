/** Caracal Day: one great leap goes up past the board, and the tiles are swatted out of the air one after another; two tufted ears are all that shows above the grass, and they talk to each other in signs. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { tailRoot } from '../../ui/tabby-marks';

const FUR = '#d8945c';
const LINE = '#4a2810';
const edge = `stroke="${LINE}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"`;
/** One ear with its black back and long tuft, 40 x 90; it turns about 20, 86. */
const EAR = `<path d="M20 30 C14 20 12 8 15 -6 C19 4 21 4 24 -8 C27 8 26 20 21 30 Z" fill="#241812"/><path d="M4 86 C4 58 12 38 20 26 C28 38 36 58 36 86 Z" fill="#33231a" ${edge}/><path d="M11 86 C12 66 16 52 20 43 C25 52 29 66 30 86 Z" fill="#f0d0b0"/>`;
const FACE = `<path d="M40 16 C58 16 68 28 67 42 C66 58 54 68 40 68 C26 68 14 58 13 42 C12 28 22 16 40 16 Z" fill="${FUR}" ${edge}/><path d="M40 42 C52 42 58 50 56 57 C53 65 47 67 40 67 C33 67 27 65 24 57 C22 50 28 42 40 42 Z" fill="#fff0dc"/><path d="M26 24 L30 33 M54 24 L50 33 M40 20 V32" stroke="#6a3c1c" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="28" cy="38" rx="5.500" ry="5.800" fill="#c8dc6c" ${edge}/><ellipse cx="52" cy="38" rx="5.500" ry="5.800" fill="#c8dc6c" ${edge}/><circle cx="28" cy="38" r="2.800" fill="#17120f"/><circle cx="52" cy="38" r="2.800" fill="#17120f"/><circle cx="29" cy="37" r="1" fill="#fff"/><circle cx="53" cy="37" r="1" fill="#fff"/><path d="M35 49 H45 L40 55 Z" fill="#a8505c" stroke="${LINE}" stroke-width="1.600" stroke-linejoin="round"/><path d="M40 55 V58 M40 58 Q35 63 31 59 M40 58 Q45 63 49 59" fill="none" stroke="${LINE}" stroke-width="1.900" stroke-linecap="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, width, height } = b.box;
    const wide = Math.min(width * 0.52, height * 0.36, 230);
    const tall = wide * 1.900;
    // Stretched to its whole length, belly to us, and one paw is always busy.
    const arm = (side: 1 | -1) => `<g class="${side < 0 ? 'one' : 'two'}" style="transform-origin:${50 + side * 13}px 74px"><path d="M${50 + side * 13} 76 C${50 + side * 30} 62 ${50 + side * 34} 40 ${50 + side * 32} 18" fill="none" stroke="${LINE}" stroke-width="18" stroke-linecap="round"/><path d="M${50 + side * 13} 76 C${50 + side * 30} 62 ${50 + side * 34} 40 ${50 + side * 32} 18" fill="none" stroke="${FUR}" stroke-width="13.500" stroke-linecap="round"/><path d="M${50 + side * 32 - 4} 13 v7 M${50 + side * 32} 11 v8 M${50 + side * 32 + 4} 13 v7" stroke="${LINE}" stroke-width="1.700" stroke-linecap="round"/></g>`;
    const leg = (side: 1 | -1) => `<path d="M${50 + side * 11} 132 C${50 + side * 26} 146 ${50 + side * 18} 166 ${50 + side * 22} 184" fill="none" stroke="${LINE}" stroke-width="18" stroke-linecap="round"/><path d="M${50 + side * 11} 132 C${50 + side * 26} 146 ${50 + side * 18} 166 ${50 + side * 22} 184" fill="none" stroke="${FUR}" stroke-width="13.500" stroke-linecap="round"/>`;
    const cat = b.prop(svg('0 0 100 190', `<path d="M50 140 C46 160 60 168 52 184" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M50 140 C46 160 60 168 52 184" fill="none" stroke="${FUR}" stroke-width="6" stroke-linecap="round"/>${leg(-1)}${leg(1)}<path d="M34 68 C28 96 30 128 38 146 C44 152 56 152 62 146 C70 128 72 96 66 68 Z" fill="${FUR}" ${edge}/>${tailRoot('M50 140 C46 160 60 168 52 184', 6, FUR, 31)}<path d="M42 74 C38 98 40 124 45 140 C48 144 52 144 55 140 C60 124 62 98 58 74 Z" fill="#fff0dc"/>${arm(-1)}${arm(1)}<g transform="translate(18 30) scale(0.800)"><g transform="translate(8 -34) rotate(-16 20 86) scale(0.720)">${EAR}</g><g transform="translate(43 -34) rotate(16 20 86) scale(0.720)">${EAR}</g>${FACE}</g>`), 0, 0, wide, tall);
    cat.style.zIndex = '7';
    const [start, end] = [500, 4300];
    const from = b.view.height + tall * 0.6;
    const to = top - tall * 0.9;
    // Slow at the top, as such leaps seem to be.
    const y = (part: number) => from + (to - from) * (1 - (1 - part) ** 1.500);
    const swats = 12;
    const keys: Key[] = [[start, { x: b.mid.x, y: from }]];
    for (const index of range(swats, (one) => one)) keys.push([start + ((index + 1) / swats) * (end - start), { x: b.mid.x + (index % 2 ? 1 : -1) * width * 0.120, y: y((index + 1) / swats), r: index % 2 ? 9 : -9 }]);
    track(cat, keys);
    const beat = (end - start) / swats;
    for (const [name, side, first] of [['.one', -1, 0], ['.two', 1, beat]] as const) cat.querySelector(name)!.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-side * 42}deg)`, offset: 0.300 }, { transform: `rotate(${side * 46}deg)`, offset: 0.550 }, { transform: 'rotate(0deg)' }], { delay: start + first, duration: beat * 2, iterations: swats / 2, easing: 'ease-in-out' });
    for (const tile of b.tiles) {
      // The row goes up like a flock when it comes by, and is knocked out of the sky.
      const part = 1 - (1 - Math.min(1, Math.max(0, (from - (tile.y + tall * 0.300)) / (from - to)))) ** (1 / 1.500);
      const at = start + part * (end - start) + b.random() * 130;
      const side = (tile.row + tile.col) % 2 ? 1 : -1;
      const up = 0.500 * height * (0.300 + b.random() * 0.300);
      const startle = Math.max(300, at - 260);
      track(tile.el, [[startle, { x: 0, y: 0, r: 0 }, OUT], [startle + 220, { y: -b.size * (0.500 + b.random() * 0.700), r: side * 14 }, OUT], [startle + 340, { x: side * b.size, y: -up * 0.300 }, OUT], [startle + 720, { x: side * b.view.width * 0.550, y: -up, r: side * 400 }, IN], [startle + 1150, { x: side * b.view.width * 0.850, y: bottom - tile.y + height * 0.300, r: side * 760 }]]);
    }
    b.say('swish', ...range(6, (one) => start + 300 + one * beat * 2));
    b.say('tok', ...range(6, (one) => start + 520 + one * beat * 2));
    b.voice('trill1', start, 0.700);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#ffdc9c, #ffc078 60%, #f0a468)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const sun = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff0c0" opacity="0.450"/><circle cx="50" cy="50" r="34" fill="#fff4d0"/></svg>', mid + Math.min(w * 0.3, h * 0.6), h * 0.32, h * 0.32, p.floor - h * 0.38);
    track(sun, [[0, { y: 0 }], [9900, { y: h * 0.060 }]]);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 C60 54 90 20 130 20 H190 C220 22 230 56 280 58 C330 60 360 44 400 48 V100 Z" fill="#d88c60"/><path d="M0 100 V78 C120 66 280 86 400 72 V100 Z" fill="#c8945c"/></svg>', mid, w, h * 0.44);
    const tree = h * 0.42;
    p.prop(svg('0 0 120 100', '<path d="M56 98 C60 76 56 60 48 44 M58 66 C66 54 76 48 86 42" fill="none" stroke="#5c3820" stroke-width="6" stroke-linecap="round"/><path d="M4 40 C10 22 44 14 66 20 C90 12 118 24 118 38 C96 46 80 40 62 44 C42 48 18 48 4 40 Z" fill="#7a8c44" stroke="#3c4a1c" stroke-width="2.400" stroke-linejoin="round"/>'), mid - Math.min(w * 0.38, h * 0.72), tree * 1.200, tree, p.floor - h * 0.17);
    const size = Math.min(h * 0.38, w * 0.4);
    const ground = p.floor - h * 0.26;
    const gap = size * 0.300;
    const ears = ([-1, 1] as const).map((side) => {
      const ear = p.prop(svg('0 0 40 90', EAR), mid + side * gap, size * 0.444, size, ground + size * 0.140);
      ear.style.transformOrigin = '50% 95%';
      return ear;
    });
    // Down, across, up: what the one says the other has an answer to. After each sign a small picture, for the rest of us.
    const signs: [at: number, left: number, right: number, says: string][] = [
      [1500, -75, 12, '<path d="M14 26 C10 26 6 22 10 16 C12 10 20 8 24 14 C32 12 36 20 30 25 Z" fill="#8a6cc0"/><path d="M30 17 l6 1 l-5 3" fill="#e08a18"/><circle cx="26" cy="17" r="1.400" fill="#fff"/>'],
      [2500, -12, 80, '<path d="M14 14 C14 4 28 4 28 14 C28 21 21 20 21 26" fill="none" stroke="#4a2810" stroke-width="4" stroke-linecap="round"/><circle cx="21" cy="33" r="2.600" fill="#4a2810"/>'],
      [3500, 45, -45, '<path d="M6 20 H30 M22 11 L32 20 L22 29" fill="none" stroke="#c84c3c" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'],
      [4500, -80, 80, '<g fill="#d8485c"><path d="M20 33 C4 21 6 8 13 8 C17 8 19 11 20 14 C21 11 23 8 27 8 C34 8 36 21 20 33 Z"/></g>'],
    ];
    const left: Key[] = [[600, { y: size, r: -10 }, OUT], [1000, { y: 0, r: -10 }, SOFT]];
    const right: Key[] = [[750, { y: size, r: 10 }, OUT], [1150, { y: 0, r: 10 }, SOFT]];
    for (const [index, [at, one, two, says]] of signs.entries()) {
      left.push([at, { r: -10 }, SOFT], [at + 200, { r: one }, SOFT], [at + 560, { r: one * 0.850 }, SOFT], [at + 780, { r: -10 }, SOFT]);
      right.push([at + 60, { r: 10 }, SOFT], [at + 300, { r: two }, SOFT], [at + 620, { r: two * 0.850 }, SOFT], [at + 840, { r: 10 }, SOFT]);
      const side = index % 2 ? 1 : -1;
      const cloud = p.prop(svg('0 0 42 46', `<path d="M4 4 H38 V36 H${side < 0 ? 32 : 18} L21 45 L${side < 0 ? 24 : 10} 36 H4 Z" fill="#fffaf0" stroke="#4a2810" stroke-width="2.200" stroke-linejoin="round"/><g transform="translate(1 0)">${says}</g>`), mid + side * (gap + size * 0.42), size * 0.38, size * 0.416, ground - size * 0.5);
      track(cloud, [[at + 150, { s: 0, o: 0 }], [at + 160, { o: 1 }, OUT], [at + 380, { s: 1.100 }, SOFT], [at + 480, { s: 1 }], [at + 900, { o: 1 }], [at + 1000, { o: 0 }]]);
      p.say('swish', at + 60);
      p.say(index % 2 ? 'tok' : 'pluck', at + 240);
    }
    // Somebody sits down on one of them. Both hold very still. Then, slowly, the rest comes up to see.
    const lands = 6100;
    const looks = 7500;
    left.push([looks, { y: 0, r: -10 }, OUT], [looks + 700, { y: -size * 0.75, r: -14 }, SOFT], [looks + 1300, { r: -8 }, SOFT], [looks + 1900, { r: -14 }]);
    right.push([lands, { r: 10 }, OUT], [lands + 120, { r: 20 }, SOFT], [lands + 320, { r: 14 }], [looks, { y: 0, r: 14 }, OUT], [looks + 700, { y: -size * 0.75, r: 14 }, SOFT], [looks + 1300, { r: 14 }]);
    track(ears[0]!, left);
    track(ears[1]!, right);
    const face = p.prop(`<svg viewBox="0 0 80 84" aria-hidden="true">${FACE}</svg>`, mid, size * 1.250, size * 1.312, ground + size * 0.350);
    track(face, [[looks, { y: size * 0.750, o: 0 }], [looks + 1, { o: 1 }, OUT], [looks + 700, { y: 0 }]]);
    const bird = p.prop(svg('0 0 40 34', '<path d="M8 20 L-2 14 L2 24 Z" fill="#8a6cc0" stroke="#3c2464" stroke-width="1.800" stroke-linejoin="round"/><path d="M6 24 C4 12 14 6 22 10 C26 4 36 6 36 14 C36 26 26 32 17 31 C11 31 7 28 6 24 Z" fill="#a88cdc" stroke="#3c2464" stroke-width="2" stroke-linejoin="round"/><path d="M36 12 L43 15 L36 18 Z" fill="#f0a030" stroke="#7a4408" stroke-width="1.400" stroke-linejoin="round"/><circle cx="30" cy="13" r="1.800" fill="#1c1030"/><path d="M12 20 C18 16 24 20 22 26 C17 28 13 26 12 20 Z" fill="#8a6cc0"/><path d="M17 31 V35 M22 31 V35" stroke="#7a4408" stroke-width="1.800"/>'), mid + gap + size * 0.16, size * 0.36, size * 0.306, ground - size * 0.840);
    track(bird, [[lands - 1100, { x: w * 0.5 + size, y: -h * 0.2, r: -10 }, OUT], [lands, { x: 0, y: 0, r: 0 }, SOFT], ...range(3, (one): Key => [lands + 300 + one * 320, { r: one % 2 ? 0 : 14 }, SOFT]), [looks, { y: 0, r: 0 }, OUT], [looks + 700, { y: -size * 0.75 }, SOFT], [looks + 1100, { r: 14 }, SOFT], [looks + 1500, { r: 0 }]]);
    p.say('cheep', lands + 200, looks + 1000);
    p.voice('trill2', looks + 500, 0.700);
    p.voice('purr', looks + 1100, 0.600, 0.600);
    // The grass in front of it all.
    const blades = phone ? 34 : 80;
    for (const layer of [0, 1]) {
      const grass = p.prop(`<svg viewBox="0 0 ${blades * 10} 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 ${range(blades, (one) => { const tip = 4 + ((one * 37 + layer * 13) % 30); return `L${one * 10 + 1} 52 L${one * 10 + 5 + ((one * 7) % 5) - 2} ${tip} L${one * 10 + 9} 52`; }).join(' ')} V100 Z" fill="${layer ? '#e0b45c' : '#c8984c'}" stroke="${layer ? '#a87c30' : '#94692c'}" stroke-width="1"/></svg>`, mid, w * 1.060, h * (layer ? 0.27 : 0.36));
      track(grass, range(9, (one): Key => [one * 1200, { x: (one % 2 ? 1 : -1) * w * 0.008 * (layer ? 1 : -1) }, SOFT]));
    }
    p.say('gust', 300, 5000);
  }],
  show: { shapes: ['paw', 'leaf', 'dot'], colors: ['#d8945c', '#ffdc9c', '#a88cdc', '#e0b45c'] },
};
export default day;
