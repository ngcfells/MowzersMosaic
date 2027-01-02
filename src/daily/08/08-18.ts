/** Bad Poetry Day: a reading so bad that the tiles leave on tiptoe, excusing themselves along the row; a poet cat reads to a hall that empties, but for one, who weeps and throws a fish. */
import { patchedBack } from '../../ui/coat-marks';
import { IN, OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const [seats, reads, leaves] = [150, 700, 1800];
    // Everybody has a seat, a face, and an opinion.
    const colors = ['#e88c5c', '#8cb4d8', '#a4cc7c', '#d8a4d0', '#f4d070', '#b8a48c'];
    for (const tile of b.tiles) {
      const own = b.random();
      const seat = cover(tile, `inset:-1px;background:${colors[Math.floor(own * 60) % 6]!};overflow:visible`, '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><g class="wide"><circle cx="13" cy="17" r="3" fill="#2c1c18"/><circle cx="27" cy="17" r="3" fill="#2c1c18"/><path d="M15 28 H25" stroke="#2c1c18" stroke-width="2.600" stroke-linecap="round"/></g><g class="pain" opacity="0"><path d="M9 14 L16 18 L9 21 M31 14 L24 18 L31 21 M12 30 q4 -5 8 0 t8 0" fill="none" stroke="#2c1c18" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g><g class="feet" opacity="0"><path d="M13 39 V47 h4 M27 39 V47 h4" fill="none" stroke="#2c1c18" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g></svg>');
      track(seat, [[seats + own * 300, { o: 0 }], [seats + own * 300 + 220, { o: 1 }]]);
      const hurt = reads + 200 + own * 500;
      seat.querySelector('.wide')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: hurt, duration: 1, fill: 'both' });
      seat.querySelector('.pain')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: hurt, duration: 1, fill: 'both' });
      // Out along the row, past everyone's knees. The nearer to the aisle, the sooner.
      const way = tile.row % 2 ? 1 : -1;
      const part = way > 0 ? (right - tile.x) / width : (tile.x - left) / width;
      const go = leaves + part * 1300 + ((tile.row * 5) % 7) * 130;
      seat.querySelector('.feet')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: go - 120, duration: 1, fill: 'both' });
      const far = way * (part * width + b.view.width * 0.180 + b.size);
      const steps = Math.max(5, Math.round(Math.abs(far) / (b.size * 0.900)));
      const ms = Math.min(1500, 5560 - go);
      track(tile.el, [[hurt, { y: 0, r: 0 }, OUT], [hurt + 80, { sy: 0.860 }, SOFT], [hurt + 220, { sy: 1 }], [go - 120, { y: 0 }, OUT], [go, { y: -b.size * 0.220 }], ...range(steps, (step): Key => [go + ((step + 1) / steps) * ms, { x: far * ((step + 1) / steps), y: -b.size * (step % 2 ? 0.220 : 0.420), r: step % 2 ? 5 : -5 }, step % 2 ? OUT : SOFT])]);
    }
    // Over them all, what is being read. It goes on.
    for (const one of range(9, (index) => index)) { const word = b.prop(svg('0 0 60 26', `<path d="M4 16 ${range(4, (step) => `q3 -${10 + ((step + one) % 3) * 4} 6 0 t6 0`).join(' ')}" fill="none" stroke="#8c3c6c" stroke-width="4" stroke-linecap="round"/>`), b.mid.x + (((one * 0.755) % 1) - 0.500) * width * 0.800, top + height * (0.200 + ((one * 0.570) % 1) * 0.600), Math.min(90, width * 0.300), Math.min(39, width * 0.130)); word.style.zIndex = '7'; const at = reads + one * 420; track(word, [[at, { s: 0.300, o: 0, r: -8 }], [at + 160, { s: 1.150, o: 1 }, SOFT], [at + 500, { s: 1, r: 6, y: -b.size * 0.300 }, SOFT], [at + 900, { y: -b.size * 0.900, r: -6 }], [at + 1050, { o: 0 }]]); }
    b.voice('meow4', reads, 0.800, 0.700);
    b.voice('meow3', reads + 1200, 0.700, 0.700);
    b.voice('meow5', reads + 2500, 0.750, 0.700);
    b.say('tok', ...range(9, (one) => leaves + 200 + one * 330));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#4c1c34, #2c1024)');
    const L = '#1c0c14';
    const span = Math.min(w, h * 1.400);
    const [starts, empties, alone, throws] = [500, 1700, 5200, 7600];
    // The stage: a curtain, a lamp from above, a glass of water nobody has asked for.
    const stageTop = p.floor - h * 0.330;
    for (const side of [-1, 1]) { const curtain = p.prop(`<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H60 C52 70 40 130 58 200 H0 Z" fill="#c8303c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M14 0 C16 80 10 140 16 200 M32 0 C32 80 22 140 34 200 M47 0 C44 80 32 140 47 200" fill="none" stroke="#8c1c28" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, side < 0 ? (mid - span * 0.340) / 2 : w - (mid - span * 0.340) / 2, Math.max(mid - span * 0.340, 20), h * 1.080, stageTop + h * 0.020); if (side > 0) curtain.firstElementChild!.setAttribute('style', 'transform:scaleX(-1)'); }
    p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M42 0 H58 L98 100 H2 Z" fill="#fff0b8" opacity="0.300"/></svg>`, mid, h * 0.620, h * 0.640, stageTop + h * 0.030);
    p.prop('', mid, w, h * 0.360).style.cssText += `;background:linear-gradient(#a86c44 0 12%, #6c3c24 12%);border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    const tall = h * 0.400;
    const coat = catCoat(3);
    const beret = '<path d="M10 11 C8 0 24 -5 38 0 C47 4 43 12 35 11 C27 8 18 8 10 11 Z" fill="#34407c" stroke="#101430" stroke-width="1.800" stroke-linejoin="round"/><path d="M27 -2 v-4" stroke="#101430" stroke-width="2.600" stroke-linecap="round"/>';
    const scarf = '<path d="M13 32 C20 38 30 38 37 32 L38 37 C30 43 20 43 12 37 Z M17 38 L13 54 L20 53 L22 40 Z" fill="#e8a43c" stroke="#5c3404" stroke-width="1.600" stroke-linejoin="round"/>';
    const roll = '<path d="M-3 24 H13 L11 47 H-1 Z" fill="#fff8e0" stroke="#5c4c34" stroke-width="1.800" stroke-linejoin="round"/><path d="M1 30 h8 M1 35 h7 M1 40 h8" stroke="#a8946c" stroke-width="1.600" stroke-linecap="round"/>';
    const poet = (mood: 'calm' | 'happy' | 'scared', paw: readonly [number, number], mouth = false) => catSitSvg(3, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${scarf}${beret}${mouth ? `<ellipse cx="25" cy="28" rx="3.200" ry="3" fill="#7c1c34" stroke="${L}" stroke-width="1.200"/>` : ''}${catHold(coat, roll, [[-1, [6, 45]]])}${catHold(coat, '', [[1, paw]])}</svg>`);
    const stand = stageTop + h * 0.050;
    const act = (html: string, from: number, to: number, keys: readonly Key[]) => { const cat = p.prop(html, mid, tall * 0.780, tall, stand); cat.style.zIndex = '2'; track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); };
    act(poet('happy', [44, 46]), 0, starts, [[starts - 200, { r: 0 }]]);
    // Verse by verse the paw goes up, and down; the feeling is real.
    const verses = range(8, (one) => starts + one * ((alone - starts) / 8));
    for (const [index, at] of verses.entries()) { const end = verses[index + 1] ?? alone; act(poet('calm', index % 2 ? [53, 16] : [55, 38], index % 2 === 0), at, end, [[at + 2, { r: index % 2 ? -4 : 0 }, OUT], [at + 240, { r: index % 2 ? 6 : -6 }, SOFT], [end - 20, { r: index % 2 ? 2 : -2 }]]); }
    act(poet('scared', [44, 46]), alone, throws + 560, [[alone + 100, { r: 0 }, SOFT], [alone + 700, { r: -7 }, SOFT], [alone + 1500, { r: 7 }, SOFT], [alone + 2100, { r: 0 }]]);
    // The hall. We sit behind them, so we see who gets up.
    const rows = 2;
    const cols = phone ? 5 : 9;
    const pitch = Math.min(span * 1.020, w) / cols;
    const face = Math.min(pitch * 1.080, h * 0.170);
    const stays = Math.floor(cols / 2);
    const back = (paint: number) => { const { fur, line, mark, marks } = catCoat(paint); return `<svg viewBox="0 0 60 54" aria-hidden="true" overflow="visible"><path d="M8 28 C7 18 8 9 12 1 C17 3 21 7 24 11 C28 10 32 10 36 11 C39 7 43 3 48 1 C52 9 53 18 52 28 C54 45 44 53 30 53 C16 53 6 45 8 28 Z" fill="${fur}" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/>${patchedBack('M8 28 C7 18 8 9 12 1 C17 3 21 7 24 11 C28 10 32 10 36 11 C39 7 43 3 48 1 C52 9 53 18 52 28 C54 45 44 53 30 53 C16 53 6 45 8 28 Z', marks, `stroke="${line}" stroke-width="2.600" stroke-linejoin="round"`, [30, 29, 23, 21])}${mark ? `<path d="M30 16 V25 M23 17 L24 24 M37 17 L36 24" stroke="${mark}" stroke-width="3.400" stroke-linecap="round"/>` : ''}</svg>`; };
    for (const row of range(rows, (index) => index)) for (const col of range(cols, (index) => index)) {
      const x = mid + (col - (cols - 1) / 2 + (row ? 0 : 0.500)) * pitch;
      const foot = p.floor - h * (row ? 0.030 : 0.140);
      const chair = p.prop(`<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 40 V12 C4 -2 56 -2 56 12 V40 Z" fill="${row ? '#9c2c44' : '#7c2038'}" stroke="${L}" stroke-width="2.600"/><path d="M14 40 V16 C14 10 46 10 46 16 V40" fill="none" stroke="${L}" stroke-width="1.600" opacity="0.500"/></svg>`, x, pitch * 0.940, h * 0.120, foot + h * 0.040);
      chair.style.zIndex = row ? '6' : '4';
      if (!row && col === cols - 1) { chair.remove(); continue; }
      const mine = p.prop(back([0, 1, 5, 4, 2, 6, 0, 1][(col * 3 + row * 2) % 8]!), x, face * 1.110, face, foot - h * 0.010);
      mine.style.zIndex = row ? '5' : '3';
      if (row && col === stays) { mine.remove(); continue; }
      const side = x < mid ? -1 : 1;
      const at = empties + (((col * 5 + row * 3) % (cols * 2)) / (cols * 2)) * (alone - empties - 900);
      const gone = side * ((side < 0 ? x : w - x) + face);
      track(mine, [[starts + 300, { y: 0 }, SOFT], [starts + 500 + col * 40, { y: face * 0.080, r: side * 6 }, SOFT], [at, { r: 0, y: 0 }, OUT], [at + 160, { y: -face * 0.280 }, SOFT], ...range(7, (step): Key => [at + 160 + (step + 1) * 130, { x: gone * ((step + 1) / 7), y: -face * (step % 2 ? 0.180 : 0.320), r: step % 2 ? 6 : -6 }, SOFT])]);
      if ((col + row) % 2) p.say('tok', at + 200);
    }
    // One is left, in the middle of the front, and turns to us with wet cheeks. It has never been so understood.
    const fx = mid + (stays - (cols - 1) / 2) * pitch;
    const fan = p.prop(back(6), fx, face * 1.110, face, p.floor - h * 0.040);
    const wept = p.prop(headSvg(6, 'happy').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, '<g class="tears" fill="#8cd4f4" stroke="#1c6c9c" stroke-width="0.700"><path d="M8 15 C10 18 10 20 8 20 C6 20 6 18 8 15 Z"/><path d="M22 15 C24 18 24 20 22 20 C20 20 20 18 22 15 Z"/></g></svg>'), fx, face * 1.150, face, p.floor - h * 0.040);
    fan.style.zIndex = wept.style.zIndex = '5';
    track(fan, [[alone, { r: 0 }], ...range(6, (one): Key => [alone + 200 + one * 130, { y: one % 2 ? 0 : -face * 0.080 }, SOFT]), [alone + 1100, { y: 0, sx: 1, o: 1 }, IN], [alone + 1250, { sx: 0.050 }], [alone + 1251, { o: 0 }]]);
    track(wept, [[alone + 1250, { o: 0, sx: 0.050 }], [alone + 1251, { o: 1 }, OUT], [alone + 1400, { sx: 1 }], ...range(6, (one): Key => [alone + 1500 + one * 110, { y: one % 2 ? 0 : -face * 0.070 }, SOFT]), [throws - 200, { y: 0, sx: 1 }, IN], [throws - 100, { sx: 0.100, o: 1 }], [throws - 99, { o: 0 }]]);
    const cheer = p.prop(back(6), fx, face * 1.110, face, p.floor - h * 0.040);
    cheer.style.zIndex = '5';
    track(cheer, [[throws - 100, { o: 0, sx: 0.100 }], [throws - 99, { o: 1 }, OUT], [throws, { sx: 1, y: -face * 0.250 }, SOFT], ...range(10, (one): Key => [throws + 200 + one * 200, { y: one % 2 ? 0 : -face * 0.300, r: one % 4 < 2 ? 6 : -6 }, SOFT])]);
    wept.querySelector('.tears')!.animate([{ transform: 'translateY(0)', opacity: 0 }, { transform: 'translateY(1px)', opacity: 1, offset: 0.200 }, { transform: 'translateY(7px)', opacity: 0 }], { duration: 520, iterations: Infinity });
    // A fish is the highest thing it owns.
    const fish = p.prop(svg('0 0 70 34', `<path d="M50 17 L66 4 V30 Z M4 17 C12 2 38 0 54 17 C38 34 12 32 4 17 Z" fill="#7cc4e8" stroke="${L}" stroke-width="2.800" stroke-linejoin="round"/><circle cx="17" cy="14" r="3" fill="${L}"/><path d="M28 9 q6 8 0 16 M37 10 q5 7 0 14" fill="none" stroke="#3c7ca4" stroke-width="2.400" stroke-linecap="round"/><path d="M46 8 L40 1 L47 2 L51 -3 L52 4 Z" fill="#ff6c8c" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`).replace('<svg ', '<svg overflow="visible" '), fx, h * 0.170, h * 0.083, p.floor - h * 0.200);
    fish.style.zIndex = '7';
    const target = { x: mid + tall * 0.270 - fx, y: stand - tall * 0.560 - (p.floor - h * 0.200) };
    track(fish, [[throws, { o: 0, y: h * 0.100 }], [throws + 1, { o: 1 }, OUT], [throws + 330, { x: target.x * 0.600, y: target.y - h * 0.090, r: 380 }, IN], [throws + 560, { x: target.x, y: target.y, r: 720 }], ...range(6, (one): Key => [throws + 760 + one * 300, { y: target.y + (one % 2 ? 0 : -h * 0.012), r: 720 + (one % 2 ? 4 : -4) }, SOFT])]);
    act(poet('happy', [51, 24]), throws + 560, 99999, [[throws + 562, { sy: 0.940 }, OUT], [throws + 700, { sy: 1 }, SOFT], ...range(6, (one): Key => [throws + 760 + one * 300, { r: one % 2 ? 2 : -2 }, SOFT])]);
    for (const one of range(8, (index) => index)) { const note = p.prop(svg('0 0 60 26', `<path d="M4 16 ${range(4, (step) => `q3 -${10 + ((step + one) % 3) * 4} 6 0 t6 0`).join(' ')}" fill="none" stroke="#ffd4a4" stroke-width="4" stroke-linecap="round"/>`), mid + (one % 2 ? 1 : -1) * tall * 0.550, h * 0.150, h * 0.065, stand - tall * 0.700); note.style.zIndex = '2'; const at = verses[one]!; track(note, [[at, { s: 0.300, o: 0 }], [at + 150, { o: 1, s: 1 }, OUT], [at + 1000, { x: (one % 2 ? 1 : -1) * h * 0.080, y: -h * 0.090, r: one % 2 ? 9 : -9 }], [at + 1200, { o: 0 }]]); }
    for (const [index, at] of verses.entries()) p.voice((['meow4', 'meow3', 'meow5', 'meow2'] as const)[index % 4]!, at + 50, 0.750 + (index % 3) * 0.060, 0.550);
    p.voice('snicker', alone + 1500, 0.700, 0.500);
    p.say('whoosh', throws);
    p.say('splash', throws + 540);
    p.voice('trill1', throws + 800);
  }],
  show: { shapes: ['fish', 'heart', 'paper'], colors: ['#c8303c', '#7cc4e8', '#fff8e0', '#e8a43c'] },
};
export default day;
