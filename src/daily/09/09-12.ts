/** Video Games Day: blocks fall into the gaps, and full rows flash and are cleared; a pixel cat runs and jumps over a gap, an anvil and the edge of the screen, and gets a high score. */
import { IN, OUT, cover, range, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#1c1834';
/** A picture of squares, one letter each; a dot is nothing. */
const pixels = (rows: readonly string[], ink: Readonly<Record<string, string>>) => `<svg viewBox="0 0 ${Math.max(...rows.map((row) => row.length))} ${rows.length}" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true" style="display:block;width:100%;height:100%">${rows.flatMap((row, y) => [...row].map((letter, x) => (ink[letter] ? `<rect x="${x}" y="${y}" width="1.040" height="1.040" fill="${ink[letter]}"/>` : ''))).join('')}</svg>`;
const INK = { k: L, o: '#f09c4c', d: '#c8682c', w: '#ffffff', p: '#ff8ca4', g: '#5cdc7c', G: '#2c9c54', b: '#a46c3c', B: '#7c4c28', y: '#ffe05c', Y: '#e8a42c', s: '#8c94b4', S: '#5c6488', r: '#ff5c6c' };
const CAT = [
  ['.............k..k.', '............kokkok', 'kk..........koooook', 'kok.........kowokwk', 'kok.kkkkkkkkkooookk', '.kokodoodoodoooopk.', '..kooooooooooowwk..', '...kooooooooookk...', '...kokokkkkokok....', '..kok.kk..kok.kk...', '..kk.......kk......'],
  ['.............k..k.', 'kk..........kokkok', 'kok.........koooook', '.kok........kowokwk', '..kokkkkkkkkkooookk', '...kodoodoodoooopk.', '...koooooooooowwk..', '...kooooooooookk...', '....kokkkkkkok.....', '....kkok..kokk.....', '.....kk...kk.......'],
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [starts, ends] = [500, 5200];
    const high = Math.max(2, Math.round(b.rows / 5));
    const groups = Math.ceil(b.rows / high);
    const each = (ends - starts) / groups;
    const tones = ['#ff6c7c', '#ffd84c', '#6cd48c', '#5cb4f4', '#c48cf0', '#ff9c5c'];
    const bevel = (tone: string) => `inset:0;background:${tone};border:${Math.max(2, b.size * 0.110).toFixed(1)}px outset ${tone};box-sizing:border-box`;
    // The lowest rows want one more; it always takes its time and then it is always the long one.
    const group = (row: number) => Math.floor((b.rows - 1 - row) / high);
    const gaps = range(groups, (one) => Math.floor((((one * 0.618 + 0.300) % 1) * 0.999) * b.cols));
    for (const tile of b.tiles) {
      const mine = group(tile.row);
      const at = starts + mine * each;
      const gap = tile.col === gaps[mine];
      const piece = cover(tile, bevel(tones[(Math.floor(tile.row / 2) * 3 + Math.floor(tile.col / 2) * 5 + (tile.row % 2) * (tile.col % 3 === 0 ? 1 : 0)) % 6]!));
      const seen = 60 + (tile.row / b.rows) * 260;
      track(piece, [[seen, { o: 0 }], [seen + 1, { o: 1 }]]);
      const flash = cover(tile, 'inset:0;background:#fff;z-index:6');
      const full = at + each * 0.520;
      track(flash, [[full, { o: 0 }], [full + 1, { o: 1 }], [full + 60, { o: 1 }], [full + 61, { o: 0 }], [full + 110, { o: 0 }], [full + 111, { o: 1 }]]);
      const falls = range(mine, (one): Key[] => { const time = starts + one * each + each * 0.860; return [[time, { y: one * high * b.size }, IN], [time + each * 0.130, { y: (one + 1) * high * b.size }]]; }).flat();
      track(tile.el, [[0, { y: 0, o: gap ? 1 : 1 }], ...(gap ? [[330, { o: 1 }] as Key, [331, { o: 0 }] as Key] : []), ...falls.filter(([time]) => !gap || time > 331), ...(gap ? [] : [[full + 170, { o: 1 }] as Key, [full + 171 + Math.abs(tile.dx / width) * each * 0.300, { o: 0 }] as Key])]);
    }
    for (const one of range(groups, (index) => index)) {
      const at = starts + one * each;
      const rowsIn = one === groups - 1 ? b.rows - high * (groups - 1) : high;
      const tone = tones[(one * 2 + 3) % 6]!;
      const foot = bottom - rowsIn * b.size * 0.500;
      const long = b.prop(range(rowsIn, (row) => `<div style="position:absolute;left:0;width:100%;top:${(row / rowsIn) * 100}%;height:${100 / rowsIn}%"><div style="position:absolute;${bevel(tone)}"></div></div>`).join(''), left + (gaps[one]! + 0.500) * b.size, foot, b.size, rowsIn * b.size);
      long.style.zIndex = '7';
      // Down by steps, with a hesitation, and then all the way.
      const drop = height + b.size * 2;
      const shift = (gaps[one]! > b.cols / 2 ? -1 : 1) * b.size;
      track(long, [[at, { y: -drop, x: shift * 2, o: 1 }], [at + each * 0.130, { y: -drop * 0.800, x: shift * 2 }], [at + each * 0.131, { x: shift }], [at + each * 0.230, { y: -drop * 0.640, x: shift }], [at + each * 0.231, { x: 0 }], [at + each * 0.330, { y: -drop * 0.500 }, IN], [at + each * 0.480, { y: 0 }], [at + each * 0.520 + 130, { o: 1 }], [at + each * 0.520 + 131, { o: 0 }]]);
      b.say('tok', at + each * 0.130, at + each * 0.230);
      b.say('stamp', at + each * 0.480);
      b.say('zap', at + each * 0.560);
    }
    b.say('jingle', 5150);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#3c2c5c, #1c1834)');
    // The machine, and in it the world.
    const sw = Math.min(w * 0.900, h * 1.450);
    const sh = h * (phone ? 0.600 : 0.680);
    const foot = p.floor - h * 0.140;
    const px = sh / 72;
    p.prop('', mid, sw + px * 9, sh + px * 9, foot + px * 4.500).style.cssText += `;background:#5c4c8c;border:4px solid ${L};border-radius:${px * 5}px;box-sizing:border-box;z-index:1`;
    const screen = p.prop('', mid, sw, sh, foot);
    screen.style.cssText += ';background:#5cc4f4;overflow:hidden;z-index:2';
    const world = document.createElement('div');
    world.style.cssText = 'position:absolute;inset:0';
    screen.append(world);
    const ground = 14 * px;
    const add = (html: string, x: number, wide: number, tall: number, up: number) => { const one = document.createElement('div'); one.style.cssText = `position:absolute;left:${x.toFixed(1)}px;bottom:${up.toFixed(1)}px;width:${wide.toFixed(1)}px;height:${tall.toFixed(1)}px`; one.innerHTML = html; world.append(one); return one; };
    const run = px * 34;
    // Where things are, counted in seconds of running.
    const starts = 500;
    const catX = sw * 0.300;
    const at = (time: number) => catX + ((time - starts) / 1000) * run;
    const [gap, anvil, bug, edge] = [2100, 3600, 5000, 6500];
    const wide = px * 20;
    const stretch = at(edge) + sw;
    const soil = (from: number, to: number) => { const one = add('', from, to - from, ground, 0); one.style.cssText += `;background:linear-gradient(#5cdc7c 0 ${3 * px}px, #2c9c54 ${3 * px}px ${4 * px}px, #a46c3c ${4 * px}px);`; };
    soil(-sw, at(gap) - px * 3);
    soil(at(gap) + px * 17, stretch);
    for (const one of range(Math.ceil(stretch / (px * 34)), (index) => index)) add(pixels(['..wwww....', '.wwwwwwww.', 'wwwwwwwwww'], INK), one * px * 34 + px * 8, px * 20, px * 6, sh * (0.660 + (one % 3) * 0.090));
    for (const one of range(Math.ceil(stretch / (px * 50)), (index) => index)) { const x = one * px * 50 + px * 24; if (Math.abs(x - at(gap)) < px * 24) continue; add(pixels(['....gg....', '..gggggg..', '.gggGgggg.', 'gggggggGgg', 'gGgggggggg', '....BB....', '....BB....'], INK), x, px * 20, px * 14, ground); }
    add(pixels(['kkkkkkkkkkkk', 'ksssssssssSk', 'kkksssssSkk.', '...kssSk....', '..ksssSSk...', '.kkkkkkkkk..'], INK), at(anvil) + px * 8, px * 18, px * 9, ground);
    // Small, purple, and only out for a walk.
    const beetle = add(pixels(['..kkkk..', '.krrrrk.', 'krrwkrwk', 'krrrrrrk', 'k.k..k.k'], INK), at(bug) + px * 10, px * 12, px * 8, ground);
    beetle.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-px * 4}px)` }], { duration: 500, iterations: 20, direction: 'alternate', easing: 'steps(4)' });
    const coins = [1100, 1300, 1500, gap + 200, gap + 380, 2950, 3150, anvil + 300, 4400, 4600, bug + 280, 5700, 5900, 6100];
    const jumps: readonly (readonly [number, number, number])[] = [[gap - 60, 640, 21], [anvil + 60, 640, 21], [bug + 80, 560, 18]];
    const height = (time: number) => { for (const [from, ms, up] of jumps) if (time > from && time < from + ms) { const part = (time - from) / ms; return 4 * part * (1 - part) * up * px; } return 0; };
    for (const time of coins) { const coin = add(pixels(['.kkk.', 'kyyYk', 'kywYk', 'kyyYk', '.kkk.'], INK), at(time) + px * 8, px * 6, px * 6, ground + px * 4 + height(time)); coin.animate([{ opacity: 1 }, { opacity: 0 }], { delay: time, duration: 1, fill: 'both' }); p.say('coin', time); }
    world.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-((edge - starts) / 1000) * run}px)` }], { delay: starts, duration: edge - starts, easing: 'linear', fill: 'both' });
    // The hero: eleven squares high, and knows no fear, for it has three lives.
    const tall = wide * (11 / 19);
    const hero = p.prop(CAT.map((frame, one) => `<div class="step" style="position:absolute;inset:0${one ? ';opacity:0' : ''}">${pixels(frame, INK)}</div>`).join(''), mid - sw / 2 + catX, wide, tall, foot - ground);
    hero.style.zIndex = '5';
    hero.querySelectorAll('.step').forEach((step, one) => step.animate([{ opacity: one ? 0 : 1 }, { opacity: one ? 1 : 0 }], { delay: starts, duration: 240, iterations: Math.round((edge + 600 - starts) / 240), easing: 'steps(2, jump-none)' }));
    const track0: Key[] = [[0, { y: 0, x: 0 }], ...range(Math.floor((edge - starts) / 40), (one): Key => { const time = starts + (one + 1) * 40; return [time, { y: -height(time) }]; })];
    // The last jump is not in the program.
    const outX = sw * 0.500 - catX + sw * 0.500 - wide * 0.900;
    track(hero, [...track0, [edge + 10, { y: 0, x: 0 }, OUT], [edge + 450, { x: outX * 0.600, y: -h * 0.300 }, IN], [edge + 850, { x: outX * 0.800, y: ground + px * 4.500, s: 1.500 }, OUT], [edge + 1050, { y: ground + px * 4.500 - h * 0.060, x: outX * 0.600 }, IN], [edge + 1250, { x: outX * 0.450, y: ground + px * 5 }], ...range(8, (one): Key => [edge + 1450 + one * 200, { y: ground + px * 5 - (one % 2 ? 0 : h * 0.050) }, one % 2 ? OUT : IN])]);
    const type = (text: string, x: number, y: number, size: number, color: string) => { const one = document.createElement('div'); one.style.cssText = `position:absolute;left:${x}%;top:${y}%;font-family:ui-monospace,Consolas,monospace;font-weight:800;font-size:${size.toFixed(1)}px;line-height:1;color:${color};text-shadow:${(px * 0.700).toFixed(1)}px ${(px * 0.700).toFixed(1)}px 0 ${L};white-space:nowrap`; one.textContent = text; screen.append(one); return one; };
    const counts = [0, ...coins];
    for (const [index, time] of counts.entries()) { const from = index ? time : 0; const to = counts[index + 1]; const digits = type(String(index * 700).padStart(6, '0'), 4, 4, px * 7, '#fff'); digits.animate([{ opacity: 0 }, { opacity: 1 }], { delay: from, duration: 1, fill: 'both' }); if (to) digits.firstChild && digits.animate([{ color: '#ffffff' }, { color: '#ffffff00', textShadow: 'none' }], { delay: to, duration: 1, fill: 'forwards' }); }
    const best = type('HIGH SCORE!', 0, 40, Math.min(px * 13, sw / 8), '#ffe05c');
    best.style.width = '100%';
    best.style.textAlign = 'center';
    best.animate([{ opacity: 0 }, { opacity: 1 }], { delay: edge + 900, duration: 1, fill: 'both' });
    best.animate([{ color: '#ffe05c' }, { color: '#ff8ca4' }, { color: '#8cf0ac' }, { color: '#ffe05c' }], { delay: edge + 900, duration: 600, iterations: 5, easing: 'steps(3)' });
    p.prop('<svg viewBox="0 0 200 30" aria-hidden="true"><path d="M24 4 H34 V10 H40 V20 H34 V26 H24 V20 H18 V10 H24 Z" fill="#1c1834"/><circle cx="160" cy="18" r="8" fill="#ff5c6c" stroke="#1c1834" stroke-width="3"/><circle cx="182" cy="10" r="8" fill="#ffe05c" stroke="#1c1834" stroke-width="3"/></svg>', mid, h * 0.600, h * 0.090, p.floor - h * 0.010).style.zIndex = '1';
    p.say('hop', ...jumps.map(([time]) => time), edge);
    p.say('stamp', edge + 850);
    p.say('trumpet', edge + 950);
    p.voice('meow1', edge + 1700, 1.300, 0.400);
  }],
  show: { shapes: ['star', 'coin', 'heart'], colors: ['#ffe05c', '#ff6c7c', '#5cb4f4', '#6cd48c'] },
};
export default day;
