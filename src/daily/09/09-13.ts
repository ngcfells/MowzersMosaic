/** International Chocolate Day: bonbons go by on a belt faster than they can be wrapped, and end up in cheeks; a box with a map of its flavors, and a cat that bites each and puts it back. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const L = '#34180c';
const TOPS = ['<path d="M9 16 C14 10 18 22 23 15 C27 10 30 18 32 15" fill="none" stroke="#fff4dc" stroke-width="2.600" stroke-linecap="round"/>', '<path d="M20 10 L26 16 L20 22 L14 16 Z" fill="#ffd45c"/>', '<path d="M12 12 L28 22 M28 12 L12 22" stroke="#e87c9c" stroke-width="2.800" stroke-linecap="round"/>', '<ellipse cx="20" cy="15" rx="6" ry="4" fill="#e8b47c" stroke="#34180c" stroke-width="1.200"/>'];
const BONBON = (kind: number, tone: string) => `<path d="M6 28 C4 14 10 7 20 7 C30 7 36 14 34 28 C34 34 6 34 6 28 Z" fill="${tone}" stroke="${L}" stroke-width="1.800"/>${TOPS[kind]!}`;
const TONES = ['#6c3418', '#8c4c24', '#f4e4c4', '#4c2410'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { right, top, width, height } = b.box;
    const [dips, rolls, ends] = [100, 900, 4700];
    const belts = Math.max(3, Math.min(b.rows, 5));
    const per = b.rows / belts;
    const size = Math.min((height / belts) * 1.050, width * 0.380);
    const belt = b.prop(range(belts, (one) => `<div class="belt" style="position:absolute;left:0;right:0;top:${((one / belts) * 100).toFixed(2)}%;height:${(100 / belts).toFixed(2)}%;background:repeating-linear-gradient(90deg, #7c8498 0 18px, #6c7488 18px 36px);background-size:36px 100%;border-bottom:3px solid ${L};box-sizing:border-box"></div>`).join(''), b.mid.x, b.mid.y, width, height, true);
    belt.style.cssText += ';border-radius:8px;overflow:hidden;z-index:1';
    track(belt, [[dips, { o: 0 }], [dips + 400, { o: 1 }], [ends + 200, { o: 1 }], [5500, { o: 0 }]]);
    belt.querySelectorAll('.belt').forEach((one) => one.animate([{ backgroundPositionX: '0px' }, { backgroundPositionX: `${Math.round(width / 36) * 72}px` }], { delay: rolls, duration: ends - rolls, easing: 'cubic-bezier(0.700, 0, 0.900, 0.600)', fill: 'both' }));
    for (const tile of b.tiles) {
      const own = b.random();
      const at = dips + own * 500;
      const kind = Math.floor(own * 400) % 4;
      const sweet = cover(tile, 'inset:0;background:none', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:-4%;width:108%;height:108%">${BONBON(kind, TONES[(kind + tile.row) % 4]!)}</svg>`);
      track(sweet, [[at, { s: 0.300, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 220, { s: 1.100 }, SOFT], [at + 320, { s: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 150, fill: 'both' }));
      // All the same belt, all the same speed, and the speed is somebody's idea of a joke.
      const row = Math.min(belts - 1, Math.floor(tile.row / per));
      const mouth = { x: Math.min(right + width * 0.020, b.mid.x + b.view.width / 2 - size * 0.500) - tile.x - width * 0.050, y: top + ((row + 0.500) / belts) * height - tile.y };
      const trip = width * 1.040;
      const place = (part: number) => part ** 2.600 * trip;
      const need = mouth.x;
      const keys: Key[] = [];
      for (const one of range(16, (index) => (index + 1) / 16)) { const x = place(one); const time = rolls + row * 40 + one * (ends - rolls - 200); if (x < need) keys.push([time, { x, y: 0 }]); else { keys.push([time, { x: need, y: mouth.y, s: 0.600 }], [time + 70, { x: need + b.size * 0.700, s: 0.200, o: 0 }]); break; } }
      track(tile.el, [[rolls, { x: 0, y: 0 }], ...keys]);
      tile.el.style.zIndex = '3';
    }
    // One worker to a belt. They started with the best intentions, and with wrappers.
    for (const row of range(belts, (index) => index)) {
      const coat = catCoat([0, 1, 5, 4, 6][row % 5]!);
      const y = top + ((row + 0.500) / belts) * height;
      const face = (mood: 'calm' | 'scared') => b.prop(svg('0 0 80 70', `<path d="M50 30 C70 24 100 28 2000 28 V78 H44 C30 74 26 58 34 46 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600" stroke-linejoin="round"/><path d="M46 66 C36 66 30 70 30 74 C30 80 38 81 48 80 H70 V68 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600" stroke-linejoin="round"/><path d="M36 74 v5 M41 74 v5" stroke="${coat.line}" stroke-width="1.800" stroke-linecap="round"/><g class="cheeks" style="transform-origin:40px 44px"><ellipse cx="20" cy="45" rx="15" ry="13" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"/><ellipse cx="60" cy="45" rx="15" ry="13" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"/></g>${catFace(40, 38, 22, coat, mood)}<path d="M34 54 C36 50 44 50 46 54 C45 58 35 58 34 54 Z" fill="#6c3418"/>`).replace('<svg ', '<svg overflow="visible" '), Math.min(right + size * 0.120, b.mid.x + b.view.width / 2 - size * 0.480), y, size, size * 0.875);
      const [start, end] = [rolls - 200 + row * 40, 5050];
      const [calm, full] = [face('calm'), face('scared')];
      const turn = 3300 + row * 60;
      for (const one of [calm, full]) { one.style.zIndex = '6'; one.querySelector('.cheeks')!.animate([{ transform: 'scale(0.600, 0.700)' }, { transform: 'scale(0.700, 0.760)', offset: 0.400 }, { transform: 'scale(1.080, 1)', offset: 0.780 }, { transform: 'scale(1.420, 1.250)' }], { delay: start, duration: ends - start, fill: 'both' }); }
      const chews: Key[] = range(20, (one): Key => [start + 400 + one * ((ends - start - 400) / 20), { sy: one % 2 ? 1 : 0.940, r: one % 2 ? 2 : -2 }]);
      track(calm, [[start - 500, { x: size * 1.200, o: 1 }, OUT], [start - 50, { x: 0 }], ...chews.filter(([time]) => time < turn), [turn, { o: 1 }], [turn + 1, { o: 0 }]]);
      track(full, [[turn, { o: 0 }], [turn + 1, { o: 1 }], ...chews.filter(([time]) => time > turn + 1), [end, { sy: 1, r: 0, x: 0 }, IN], [5500, { x: size * 1.500 + b.view.width * 0.300 }]]);
    }
    b.say('hum', rolls, rolls + 1500);
    b.say('chomp', 1900, 2600, 3000, 3300, 3600, 3850, 4100, 4300, 4500);
    b.say('rattle', 3500);
    b.voice('meow5', 4700, 0.800, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 40%, #f4b4b4, #c86c7c)');
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.prop('', mid, w, h * 0.300).style.cssText += `;background:#8c5438;border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    const [cols, rows] = [4, 2];
    const boxW = Math.min(w * 0.900, h * 0.900);
    const boxH = h * 0.300;
    const foot = p.floor - h * 0.040;
    const cell = { w: (boxW * 0.920) / cols, h: (boxH * 0.860) / rows };
    // The map is in the lid. It says what is in them; it does not say what is good.
    const tall = h * 0.560;
    const catX = mid - (phone ? 0 : h * 0.060);
    const catFoot = foot - boxH * 0.800;
    const map = p.prop(`<svg viewBox="0 0 160 100" aria-hidden="true"><path d="M4 4 H156 V96 H4 Z" fill="#f8ecd4" ${S}/><path d="M11 11 H149 V89 H11 Z" fill="none" stroke="#c89c4c" stroke-width="2"/>${range(cols * rows, (one) => { const [x, y] = [33 + (one % cols) * 31.500, 32 + Math.floor(one / cols) * 36]; return `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${L}" stroke-width="2"/><path d="M${x - 10} ${y + 16} h20" stroke="#a87c54" stroke-width="2.600" stroke-linecap="round"/><g transform="translate(${x - 8} ${y - 8}) scale(0.400)">${TOPS[(one * 3) % 4]!.replaceAll('#fff4dc', L)}</g>`; }).join('')}</svg>`, phone ? mid : mid + h * 0.560, h * 0.460, h * 0.288, phone ? p.floor - h * 0.670 : foot - boxH * 0.300);
    map.style.zIndex = phone ? '1' : '3';
    map.style.rotate = phone ? '0deg' : '8deg';
    if (phone) map.style.opacity = '0.950';
    p.prop('', mid, boxW, boxH, foot).style.cssText += `;background:#c8344c;border:4px solid ${L};border-radius:10px;box-sizing:border-box;z-index:4`;
    const spot = range(cols * rows, (one) => ({ x: mid + ((one % cols) - (cols - 1) / 2) * cell.w, foot: foot - boxH * 0.070 - (rows - 1 - Math.floor(one / cols)) * cell.h - cell.h * 0.040 }));
    const starts = 700;
    const each = 900;
    const size = Math.min(cell.w, cell.h) * 0.980;
    const lips = { x: catX, foot: catFoot - tall * 0.500 };
    const order = [0, 5, 2, 7, 1, 6, 3, 4];
    for (const [index, { x, foot: base }] of spot.entries()) {
      p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 34 L7 18 L10 22 L14 16 L17 21 L20 15 L23 21 L26 16 L30 22 L33 18 L37 34 C30 39 10 39 3 34 Z" fill="#6c3c24" stroke="#34180c" stroke-width="1.800" stroke-linejoin="round"/></svg>', x, size * 1.080, size * 1.080, base + size * 0.050).style.zIndex = '5';
      const turn = order.indexOf(index);
      const at = starts + turn * each;
      const kind = (index * 3) % 4;
      const tone = TONES[index % 4]!;
      const fill = ['#e87c9c', '#ffc84c', '#a4d47c', '#fff4dc'][(index + 1) % 4]!;
      const make = (html: string) => { const one = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true">${html}</svg>`, x, size, size, base); return one; };
      const whole = make(BONBON(kind, tone));
      const bitten = make(`<path d="M6 28 C4 14 10 7 18 7 C16 11 20 14 24 13 C23 18 28 20 31 18 C31 22 34 24 34 28 C34 34 6 34 6 28 Z" fill="${tone}" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M18 8 C16 11 20 14 24 13 C23 18 28 20 31 18.500 L31 22 C26 24 21 22 21 18 C17 17 14 13 15 9 Z" fill="${fill}" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/>`);
      const lift = { x: lips.x - x, y: lips.foot - base };
      track(whole, [[at, { x: 0, y: 0, o: 1 }, SOFT], [at + 300, { ...lift }], [at + 420, { o: 1 }], [at + 421, { o: 0 }]]);
      track(bitten, [[at + 420, { ...lift, o: 0 }], [at + 421, { o: 1 }], [at + 560, { ...lift }, SOFT], [at + 850, { x: 0, y: 0 }]]);
      for (const one of [whole, bitten]) { one.style.zIndex = '6'; one.animate([{ zIndex: 6 }, { zIndex: 8 }], { delay: at, duration: 1, fill: 'forwards' }); one.animate([{ zIndex: 8 }, { zIndex: 6 }], { delay: at + 860, duration: 1, fill: 'forwards' }); }
      p.say('pluck', at + 60);
      p.say('chomp', at + 420);
    }
    // To hold it, look at it, think, and think again. Taste is a matter of research.
    const coat = catCoat(5);
    const pose = (mood: 'calm' | 'happy' | 'scared', up: boolean, ears: 'up' | 'flat' = 'up') => { const cat = p.prop(catSitSvg(5, mood, ears, { front: 'none', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M14 33 C20 39 30 39 36 33 L35 46 L25 51 L15 46 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>${catHold(coat, '', up ? [[-1, [19, 34]], [1, [31, 34]]] : [[-1, [9, 52]], [1, [41, 52]]])}</svg>`), catX, tall * 0.780, tall, catFoot); cat.style.zIndex = '3'; return cat; };
    const done = starts + 8 * each;
    const [down, up] = [pose('calm', false), pose('calm', true)];
    const faces = { good: pose('happy', false), bad: pose('scared', false, 'flat') };
    const windows = { up: [] as [number, number][], good: [] as [number, number][], bad: [] as [number, number][] };
    for (const turn of range(8, (index) => index)) { const at = starts + turn * each; windows.up.push([at + 220, at + 600]); windows[turn % 3 === 1 ? 'bad' : 'good'].push([at + 600, turn === 7 ? 10000 : at + 880]); }
    const shows = (el: HTMLElement, list: readonly [number, number][]) => track(el, [[0, { o: 0 }], ...list.flatMap(([from, to]): Key[] => [[from, { o: 0, sy: 1 }], [from + 1, { o: 1 }], [from + 90, { sy: 1.030 }], [Math.min(to - 60, from + 200), { sy: 1 }], ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : range(5, (one): Key => [from + 400 + one * 300, { r: one % 2 ? 5 : -5 }, SOFT]))])]);
    shows(up, windows.up); shows(faces.good, windows.good); shows(faces.bad, windows.bad);
    track(down, [[0, { o: 1 }], ...range(8, (turn): Key[] => { const at = starts + turn * each; return [[at + 220, { o: 1 }], [at + 221, { o: 0 }], ...(turn < 7 ? [[at + 880, { o: 0 }] as Key, [at + 881, { o: 1 }] as Key] : [])]; }).flat()]);
    p.voice('purr', starts + 600);
    p.voice('meow4', starts + each + 600, 1.100, 0.400);
    p.voice('trill1', starts + 3 * each + 600, 1, 0.400);
    p.voice('meow4', starts + 4 * each + 600, 0.950, 0.400);
    p.voice('purr', done + 100);
  }],
  show: { shapes: ['heart', 'dot', 'star'], colors: ['#6c3418', '#f4e4c4', '#c8344c', '#ffd45c'] },
};
export default day;
