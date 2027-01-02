/** Sherlock Holmes Day: a magnifying glass goes from clue to clue, and what it has looked into is solved and gone; footprints lead a detective cat round the page to itself, with the missing biscuit. */
import { IN, OUT, SOFT, held, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

/** The cap with a peak before and one behind, 50 x 24. */
const CAP = '<path d="M8 17 C8 4 18 1 25 1 C32 1 42 4 42 17 Z" fill="#a8845c" stroke="#4a3018" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 9 H38 M9 14 H41 M18 2 V17 M25 1 V17 M32 2 V17" stroke="#7a5830" stroke-width="1.300"/><path d="M8 16 C2 17 0 20 1 23 C6 20 12 19 16 19 M42 16 C48 17 50 20 49 23 C44 20 38 19 34 19" fill="#a8845c" stroke="#4a3018" stroke-width="1.800" stroke-linejoin="round"/><path d="M22 1 C20 -3 24 -4 25 0 C26 -4 30 -3 28 1 Z" fill="#4a3018"/>';
const LENS = svg('0 0 100 150', '<path d="M50 92 V144" stroke="#4a2c14" stroke-width="13" stroke-linecap="round"/><path d="M50 98 V142" stroke="#a8683c" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="48" r="43" fill="#dff2ff" fill-opacity="0.340" stroke="#5c4414" stroke-width="10"/><circle cx="50" cy="48" r="43" fill="none" stroke="#e8c060" stroke-width="5"/><path d="M24 36 C28 24 38 18 48 17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.850"/>');
const PRINT = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#f4dcb4" stroke="#5c3018" stroke-width="0.7"><path d="M12 11 C17 11 20 16 18 19 C16 22 14 20 12 20 C10 20 8 22 6 19 C4 16 7 11 12 11 Z"/><ellipse cx="4" cy="10" rx="2.200" ry="3"/><ellipse cx="9" cy="5" rx="2.300" ry="3.200"/><ellipse cx="15" cy="5" rx="2.300" ry="3.200"/><ellipse cx="20" cy="10" rx="2.200" ry="3"/></g></svg>';
const BISCUIT = '<circle cx="12" cy="12" r="10.500" fill="#e8b468" stroke="#7a4c14" stroke-width="1.800"/><g fill="#5c3010"><circle cx="8" cy="9" r="1.700"/><circle cx="15" cy="8" r="1.500"/><circle cx="12" cy="14" r="1.700"/><circle cx="17" cy="14" r="1.300"/><circle cx="7" cy="15" r="1.300"/></g>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [across, down] = width < height * 0.8 ? [2, 4] : width > height * 1.250 ? [4, 2] : [3, 3];
    const cells = across! * down!;
    // From clue to clue, and never to the next one: that would be method, not genius.
    const order = range(cells, (one) => (one * (cells === 9 ? 4 : 3) + 1) % cells);
    const [start, each] = [600, 4100 / cells];
    const place = (cell: number) => ({ x: left + ((cell % across!) + 0.5) * (width / across!), y: top + (Math.floor(cell / across!) + 0.5) * (height / down!) });
    const reachOf = Math.hypot(width / across!, height / down!) / 2;
    const glass = Math.min(reachOf * 1.700, b.view.width * 0.62);
    const lens = b.prop(LENS, 0, glass * 0.27, glass, glass * 1.500);
    lens.style.zIndex = '7';
    lens.style.transformOrigin = '50% 32%';
    const keys: Key[] = [[start - 450, { x: b.mid.x + b.view.width, y: b.mid.y, r: -20 }, OUT]];
    for (const [turn, cell] of order.entries()) {
      const { x, y } = place(cell);
      const at = start + turn * each;
      keys.push([at, { x, y, r: turn % 2 ? -24 : -34 }, SOFT], [at + each * 0.250, { x: x + glass * 0.070, y: y - glass * 0.050 }, SOFT], [at + each * 0.500, { x: x - glass * 0.060, y: y + glass * 0.050 }, SOFT]);
      // Aha.
      const tick = b.prop(svg('0 0 40 40', '<path d="M6 22 L16 32 L35 8" fill="none" stroke="#1f5a2c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 22 L16 32 L35 8" fill="none" stroke="#6cc870" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>'), x, y, glass * 0.32);
      tick.style.zIndex = '6';
      const gone = at + each * 0.550;
      track(tick, [[gone, { s: 0, o: 0 }], [gone + 10, { o: 1 }, OUT], [gone + 200, { s: 1.200 }, SOFT], [gone + 300, { s: 1 }], [gone + 650, { o: 1 }], [gone + 850, { o: 0 }]]);
      b.say('tok', gone);
      b.say('jingle', gone + 60);
    }
    held(b, lens, 5, [0.5, 0.85], 0, [...keys, [start + cells * each, {}, IN], [start + cells * each + 600, { x: b.mid.x - b.view.width, r: 30 }]]);
    for (const tile of b.tiles) {
      const cell = Math.min(down! - 1, Math.floor((tile.y - top) / (height / down!))) * across! + Math.min(across! - 1, Math.floor((tile.x - left) / (width / across!)));
      const at = start + order.indexOf(cell) * each;
      const { x, y } = place(cell);
      const [dx, dy] = [tile.x - x, tile.y - y];
      const gone = at + each * 0.550 + (Math.hypot(dx, dy) / reachOf) * 130;
      track(tile.el, [[at - 60, { x: 0, y: 0, s: 1 }, OUT], [at + 90, { x: dx * 0.140, y: dy * 0.140, s: 1.160 }, SOFT], [gone, { r: 0 }, IN], [gone + 190, { s: 0, r: 90 }]]);
    }
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#5c3c44, #7a4c4c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const floorTall = h * 0.62;
    const line = p.floor - floorTall;
    // Rooms of the sort that has a consulting detective in them.
    p.prop(`<svg viewBox="0 0 ${phone ? 6 : 14} 1" preserveAspectRatio="none" aria-hidden="true">${range(phone ? 6 : 14, (one) => `<path d="M${one + 0.350} 0 h0.300 v1 h-0.300 Z" fill="#8a5c58"/>`).join('')}</svg>`, mid, w, h * 0.6, line);
    p.prop('', mid, w, floorTall).style.background = 'linear-gradient(#a8744c, #8c5c38)';
    p.prop('', mid, w, h * 0.030, line + h * 0.015).style.background = '#4c2c20';
    const hearth = h * 0.3;
    p.prop(svg('0 0 100 90', '<path d="M8 90 V16 H92 V90 Z" fill="#c8b8a0" stroke="#4c3c2c" stroke-width="2.600"/><path d="M0 6 H100 V17 H0 Z" fill="#dccdb4" stroke="#4c3c2c" stroke-width="2.600"/><path d="M24 90 V48 C24 28 76 28 76 48 V90 Z" fill="#2c1c18" stroke="#4c3c2c" stroke-width="2.400"/><path d="M50 50 C60 62 66 70 60 82 C56 90 44 90 40 82 C35 71 46 66 50 50 Z" fill="#ff9a3c"/><path d="M50 66 C56 74 56 80 50 86 C44 80 45 74 50 66 Z" fill="#ffe08a"/><path d="M14 5 V-6 H26 V5 Z" fill="#3c6a80" stroke="#1c3440" stroke-width="2"/><circle cx="80" cy="-3" r="8" fill="#fff8e8" stroke="#4c3c2c" stroke-width="2"/><path d="M80 -3 V-8 M80 -3 H84" stroke="#4c3c2c" stroke-width="1.500"/>'), mid, hearth * 1.111, hearth, line + h * 0.030);
    const far = Math.min(w * 0.36, h * 0.72);
    const deep = floorTall * 0.300;
    const center = p.floor - floorTall * 0.460;
    p.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="50" rx="98" ry="48" fill="#8c2c3c" stroke="#4c1420" stroke-width="2"/><ellipse cx="100" cy="50" rx="86" ry="40" fill="none" stroke="#f0c878" stroke-width="2.400"/><ellipse cx="100" cy="50" rx="52" ry="23" fill="#a83c4c" stroke="#f0c878" stroke-width="2"/></svg>', mid, far * 2.750, deep * 3, center + deep * 1.500);
    // Round this it goes: a small table, and on it a plate with nothing but crumbs.
    const table = h * 0.2;
    const goes = (part: number) => { const angle = Math.PI * 0.5 + part * Math.PI * 2; return { x: Math.cos(angle) * far, y: Math.sin(angle) * deep, depth: Math.sin(angle) }; };
    const size = h * 0.26;
    const steps = 26;
    const [start, lap] = [900, 5600];
    for (const index of range(steps, (one) => one)) {
      const part = index / steps;
      const { x, y, depth } = goes(part);
      const next = goes(part + 0.010);
      const turn = (Math.atan2((next.y - y) * 2.200, next.x - x) * 180) / Math.PI + 90;
      const big = h * 0.045 * (1 + depth * 0.180);
      const side = index % 2 ? 1 : -1;
      const print = p.prop(PRINT, mid + x + side * big * 0.200, big, big, center + y + big / 2 + side * big * 0.250);
      print.style.transformOrigin = '50% 50%';
      const at = start + part * lap - 750;
      // It finds them where it is just about to go. Whose can they be?
      track(print, [[at, { o: 0, r: turn, s: 0.600 }, OUT], [Math.max(at + 200, 300), { o: 0.850, s: 1 }]]);
    }
    p.prop(svg('0 0 80 70', '<path d="M38 24 H42 V62 H38 Z" fill="#6a4428" stroke="#2c1810" stroke-width="1.600"/><path d="M22 68 C26 58 54 58 58 68 Z" fill="#6a4428" stroke="#2c1810" stroke-width="2" stroke-linejoin="round"/><ellipse cx="40" cy="22" rx="38" ry="9" fill="#8c5c38" stroke="#2c1810" stroke-width="2.200"/><ellipse cx="40" cy="19" rx="20" ry="5" fill="#fffdf4" stroke="#5c5464" stroke-width="1.600"/><path d="M33 19 h1.500 M40 20 h2 M46 18 h1.500 M37 17.500 h1.500" stroke="#b07c34" stroke-width="2" stroke-linecap="round"/>'), mid, table * 1.143, table, center + table * 0.250);
    const walker = p.prop(`<div class="way" style="position:absolute;inset:0">${sideSvg(MOWZER)}<div style="position:absolute;left:62%;top:-14%;width:34%;height:27%">${svg('0 0 50 24', CAP)}</div><div style="position:absolute;left:86%;top:36%;width:30%;height:75%;transform:rotate(-50deg);transform-origin:50% 90%">${LENS}</div></div>`, mid, size, size * 0.6, center);
    const near = goes(0);
    const walk: Key[] = [];
    const looks: Keyframe[] = [];
    for (const index of range(53, (one) => one)) {
      const part = index / 52;
      const { x, y, depth } = goes(part);
      walk.push([start + part * lap, { x, y: y - (index % 2 ? size * 0.025 : 0), s: 1 + depth * 0.180 }]);
    }
    // Along the front it goes to the left, along the back to the right.
    for (const [offset, way] of [[0, -1], [0.240, -1], [0.260, 1], [0.740, 1], [0.760, -1], [1, -1]] as const) looks.push({ offset, transform: `scaleX(${way})` });
    walker.querySelector('.way')!.animate(looks, { delay: start, duration: lap, fill: 'both' });
    const ends = start + lap;
    track(walker, [...walk, [ends + 250, { o: 1 }], [ends + 251, { o: 0 }]]);
    // While it is behind the table it is behind the table.
    walker.animate([{ zIndex: 5 }, { zIndex: 5, offset: 0.250 }, { zIndex: 1, offset: 0.251 }, { zIndex: 1, offset: 0.750 }, { zIndex: 5, offset: 0.751 }, { zIndex: 5 }], { delay: start, duration: lap, fill: 'both' });
    const tall = size * 1.250;
    const own = (mood: 'scared' | 'happy', extra: string) => { const cat = p.prop(catSitSvg(MOWZER, mood, 'up', { front: mood === 'happy' ? 'none' : 'both' }).replace(/<\/svg>$/, `<g transform="translate(5 -6) scale(0.800)">${CAP}</g>${extra}</svg>`), mid + near.x, tall * 0.78, tall, center + near.y + size * 0.120); cat.style.zIndex = '6'; return cat; };
    const oh = own('scared', '<g fill="#b07c34"><circle cx="19" cy="29" r="1"/><circle cx="31" cy="28.500" r="1.200"/><circle cx="28" cy="32" r="0.900"/></g>');
    const well = own('happy', `${catHold(catCoat(MOWZER), `<g transform="translate(14 38) scale(0.920)">${BISCUIT}<path d="M18 0 C14 3 16 6 20 7 C21 10 24 9 26 7 V0 Z" fill="none"/></g>`, [[-1, [16, 49]], [1, [35, 49]]])}<g fill="#b07c34"><circle cx="19" cy="29" r="1"/><circle cx="31" cy="28.500" r="1.200"/></g>`);
    const knows = ends + 1450;
    track(oh, [[ends + 250, { o: 0 }], [ends + 251, { o: 1 }], [ends + 600, { r: 0 }, SOFT], [ends + 850, { r: -7 }, SOFT], [ends + 1100, { r: 5 }], [knows, { o: 1 }], [knows + 1, { o: 0 }]]);
    track(well, [[knows, { o: 0 }], [knows + 1, { o: 1 }, OUT], [knows + 160, { y: -h * 0.030 }, IN], [knows + 320, { y: 0 }], ...range(4, (one): Key => [knows + 600 + one * 350, { r: one % 2 ? 4 : -4 }, SOFT])]);
    const mark = p.prop(svg('0 0 20 40', '<path d="M10 4 V24" stroke="#4a2c14" stroke-width="11" stroke-linecap="round"/><circle cx="10" cy="35" r="5" fill="#4a2c14"/><path d="M10 4 V24" stroke="#ffd45c" stroke-width="6" stroke-linecap="round"/><circle cx="10" cy="35" r="2.800" fill="#ffd45c"/>'), mid + near.x + tall * 0.42, tall * 0.150, tall * 0.300, center + near.y - tall * 0.760);
    mark.style.zIndex = '6';
    track(mark, [[ends + 260, { s: 0, o: 0 }], [ends + 270, { o: 1 }, OUT], [ends + 420, { s: 1.200 }, SOFT], [ends + 560, { s: 1 }], [knows, { o: 1 }], [knows + 100, { o: 0 }]]);
    p.say('fiddle', 500, 1900, 3300, 4700);
    p.say('tok', ...range(10, (one) => start + 200 + one * 540));
    p.voice('meow3', ends + 270, 1.200);
    p.say('chomp', knows + 500);
    p.voice('purr', knows + 700);
  }],
  show: { shapes: ['paw', 'star', 'dot'], colors: ['#e8b468', '#f0c878', '#a83c4c', '#6cc870'] },
};
export default day;
