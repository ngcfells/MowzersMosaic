/** Black Cat Appreciation Day: the dark tiles get up, for they were cats all along, curled up, and stroll away; a cat of night walks over the roofs, and where its tail goes by the stars come on. */
import { OUT, SOFT, cover, curledCat, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [dims, curls, wakes] = [150, 700, 1700];
    // Cats are two squares wide. That is why it was so hard to tell.
    const across = Math.max(3, Math.min(5, Math.floor(b.cols / 2.400)));
    const down = Math.max(4, Math.min(8, Math.round(b.rows / 2)));
    const [wide, tall] = [width / across, height / down];
    for (const tile of b.tiles) {
      const own = b.random();
      const dark = cover(tile, 'inset:0;background:#1c1a24;border-radius:2px');
      track(dark, [[dims + own * 300, { o: 0 }], [dims + own * 300 + 250, { o: 1 }]]);
      const [col, row] = [Math.min(across - 1, Math.floor((tile.x - left) / wide)), Math.min(down - 1, Math.floor((tile.y - b.box.top) / tall))];
      const [cx, cy] = [left + (col + 0.500) * wide, b.box.top + (row + 0.600) * tall];
      const at = curls + ((col * 3 + row * 5) % 7) * 90;
      track(tile.el, [[at, { s: 1, x: 0, y: 0 }, SOFT], [at + 330, { s: 0.400, x: (cx - tile.x) * 0.800, y: (cy - tile.y) * 0.800, r: own * 90 }], [at + 340, { o: 0 }]]);
    }
    const size = Math.min(wide * 1.080, tall * 2);
    for (const row of range(down, (index) => index)) for (const col of range(across, (index) => index)) {
      const own = b.random();
      const x = left + (col + 0.500) * wide;
      const y = b.box.top + (row + 0.600) * tall;
      const from = curls + ((col * 3 + row * 5) % 7) * 90 + 180;
      const up = wakes + ((row * 2 + col * 3) % 9) * 190 + own * 120;
      const way = (row + col) % 2 ? 1 : -1;
      const nap = b.prop(curledCat(2), x, y, size, size / 2);
      const walk = b.prop(sideSvg(2), x, y - size * 0.050, size, size * 0.600);
      nap.style.zIndex = walk.style.zIndex = String(4 + (row > down / 2 ? 1 : 0));
      track(nap, [[from, { s: 0.500, o: 0 }], [from + 200, { s: 1.080, o: 1 }, SOFT], [from + 320, { s: 1 }], [Math.max(from + 330, up - 500), { sy: 1 }, SOFT], [Math.max(from + 500, up - 200), { sy: 1.100 }, SOFT], [Math.max(from + 600, up), { sy: 0.900 }], [Math.max(from + 601, up + 1), { o: 0 }]]);
      // A stretch first. There is always time for it.
      const begin = Math.max(from + 600, up);
      const steps = 9;
      const gone = Math.min(5560, begin + 700 + 1650);
      const goes = Math.min(begin + 520, gone - 900);
      track(walk, [[begin, { o: 0, sx: way * 0.800, sy: 0.600 }], [begin + 1, { o: 1 }, OUT], [begin + 260, { sx: way * 1.180, sy: 0.720 }, SOFT], [goes, { sx: way, sy: 1 }], ...range(steps, (one): Key => [goes + ((one + 1) / steps) * (gone - goes), { x: way * (b.view.width * 0.550 + width * 0.500) * ((one + 1) / steps), y: one % 2 ? 0 : -size * 0.030, r: one % 2 ? 2 : -2 }])]);
    }
    b.voice('purr', curls + 500, 0.900, 0.800);
    b.voice('trill1', wakes + 100);
    b.voice('meow2', wakes + 900, 0.900, 0.500);
    b.voice('trill2', wakes + 1700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#3c4484, #f09c84 90%)');
    const night = p.sky('linear-gradient(#0c1030, #34387c 90%)');
    night.style.isolation = 'isolate';
    const [starts, ends] = [700, 7300];
    track(night, [[starts, { o: 0 }], [ends, { o: 1 }]]);
    // It is as large as the evening, and nobody hears it.
    const wide = Math.min(h * 0.760, w * 0.900);
    const tall = wide * 0.600;
    const roofs = p.floor - h * 0.270;
    const L = '#080818';
    const cat = p.prop(`<svg viewBox="0 0 100 60" aria-hidden="true" overflow="visible"><g class="tail" style="transform-origin:18px 28px"><path d="M18 28 C2 24 -4 6 6 -4 C12 -10 18 -4 14 0" fill="none" stroke="#0c0c20" stroke-width="5" stroke-linecap="round"/></g>${[[24, 1], [60, 0]].map(([x, first]) => `<path class="leg" data-first="${first}" style="transform-origin:${x! + 4}px 32px" d="M${x} 30 V57 C${x} 60 ${x! + 8} 60 ${x! + 8} 57 V30 Z" fill="#080818"/>`).join('')}<path d="M14 30 C14 18 32 20 48 20 C62 20 72 22 73 32 C73 43 62 43 46 42 C28 44 14 43 14 30 Z" fill="#0c0c20"/>${[[32, 0], [66, 1]].map(([x, first]) => `<path class="leg" data-first="${first}" style="transform-origin:${x! + 4}px 32px" d="M${x} 30 V57 C${x} 60 ${x! + 8} 60 ${x! + 8} 57 V30 Z" fill="#0c0c20"/>`).join('')}<path d="M66 20 L67 4 L75 11 H82 L90 4 L91 20 C93 32 86 35 78 35 C71 35 64 31 66 20 Z" fill="#0c0c20" stroke="#0c0c20" stroke-width="2" stroke-linejoin="round"/><g class="eyes"><ellipse cx="75" cy="21" rx="3" ry="3.600" fill="#ffe05c"/><ellipse cx="85" cy="21" rx="3" ry="3.600" fill="#ffe05c"/><path d="M75 18 V24 M85 18 V24" stroke="#0c0c20" stroke-width="1.600"/></g><path d="M22 22 C34 19 48 19 60 21" fill="none" stroke="#5c64b4" stroke-width="1.200" stroke-linecap="round" opacity="0.700"/></svg>`, 0, wide, tall, roofs + h * 0.020);
    cat.style.zIndex = '3';
    const from = -wide * 0.700;
    const to = w + wide * 0.700;
    const steps = 24;
    const xAt = (time: number) => from + ((time - starts) / (ends - starts)) * (to - from);
    track(cat, range(steps + 1, (one): Key => { const time = starts + (one / steps) * (ends - starts); return [time, { x: xAt(time), y: one % 2 ? 0 : -h * 0.012 }, SOFT]; }));
    const pace = ((ends - starts) / steps) * 2;
    cat.querySelectorAll<SVGElement>('.leg').forEach((leg) => { const way = leg.dataset.first === '1' ? 1 : -1; leg.animate([{ transform: `rotate(${way * 17}deg)` }, { transform: `rotate(${-way * 17}deg)` }], { duration: pace, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); });
    cat.querySelector('.tail')!.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(13deg)' }], { duration: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    cat.querySelector<SVGElement>('.eyes')!.style.transformOrigin = '80px 21px';
    cat.querySelector('.eyes')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1)', offset: 0.440 }, { transform: 'scaleY(0.080)', offset: 0.480 }, { transform: 'scaleY(1)', offset: 0.520 }, { transform: 'scaleY(1)' }], { delay: starts, duration: ends - starts });
    // Every star has a moment, and it is when the tail has just gone by.
    const stars = phone ? 34 : 70;
    const tailAt = (x: number) => starts + ((x + wide * 0.460 - from) / (to - from)) * (ends - starts);
    for (const one of range(stars, (index) => index)) {
      const [px, py] = [(one * 0.755) % 1, (one * 0.570) % 1];
      const size = h * (0.014 + (one % 4) * 0.007);
      const big = one % 4 === 3;
      const star = p.prop(svg('0 0 20 20', big ? '<path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#fff4b8"/>' : '<circle cx="10" cy="10" r="6" fill="#fffbe0"/>'), px * w, size, size, p.floor - h * (0.340 + py * 0.620));
      star.style.zIndex = '2';
      star.style.transformOrigin = '50% 50%';
      const at = Math.min(ends + 300, tailAt(px * w) + py * 260);
      track(star, [[at, { s: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 180, { s: 1.900 }, SOFT], [at + 420, { s: 1 }], ...(big ? range(Math.max(0, Math.floor((9800 - at - 420) / 700)), (step): Key => [at + 420 + (step + 1) * 700, { s: step % 2 ? 1 : 0.600 }, SOFT]) : [])]);
      if (one % 9 === 0) p.say('fife', at);
    }
    // Last of all it draws itself up there, so that one knows where to look.
    const dots = [[20, 78], [22, 40], [17, 12], [34, 26], [50, 26], [66, 12], [62, 42], [84, 78], [96, 60], [92, 40]] as const;
    const sign = p.prop(`<svg viewBox="0 0 110 90" aria-hidden="true"><path class="join" pathLength="100" d="M${dots.map(([x, y]) => `${x} ${y}`).join(' L')} M84 78 L20 78" fill="none" stroke="#a8b0f0" stroke-width="1.400" stroke-dasharray="0 101"/>${dots.map(([x, y]) => `<path d="M${x} ${y - 5} L${x + 1.300} ${y - 1.300} L${x + 5} ${y} L${x + 1.300} ${y + 1.300} L${x} ${y + 5} L${x - 1.300} ${y + 1.300} L${x - 5} ${y} L${x - 1.300} ${y - 1.300} Z" fill="#fff4b8"/>`).join('')}<circle cx="32" cy="42" r="2" fill="#ffe05c"/><circle cx="50" cy="42" r="2" fill="#ffe05c"/></svg>`, mid, h * 0.440, h * 0.360, p.floor - h * 0.460);
    sign.style.zIndex = '4';
    track(sign, [[ends + 200, { s: 0.900, o: 0 }], [ends + 700, { s: 1, o: 1 }]]);
    sign.querySelector('.join')!.animate([{ strokeDasharray: '0 101' }, { strokeDasharray: '100 101' }], { delay: ends + 500, duration: 1300, fill: 'both' });
    // The town. As it gets dark somebody is at home here and there.
    const tiles = phone ? 5 : 10;
    const street = p.prop(`<svg viewBox="0 0 ${tiles * 80} 100" preserveAspectRatio="none" aria-hidden="true">${range(tiles, (one) => { const x = one * 80; const high = 22 + ((one * 3) % 4) * 6; return `<path d="M${x} 100 V${high + 18} L${x + 40} ${high - 12 + ((one * 5) % 3) * 3} L${x + 80} ${high + 18} V100 Z" fill="${one % 2 ? '#1c1c3c' : '#242448'}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="M${x + 54} ${high + 4} V${high - 14} H${x + 64} V${high + 10} Z" fill="#141430" stroke="${L}" stroke-width="2"/>${[[18, 0], [48, 1]].map(([dx, two]) => `<path class="pane" data-at="${(one * 2 + two!) % 7}" d="M${x + dx!} ${high + 36} h14 v16 h-14 Z" fill="#141430" stroke="${L}" stroke-width="2"/>`).join('')}`; }).join('')}</svg>`, mid, w * 1.020, h * 0.340, p.floor);
    street.style.zIndex = '5';
    street.querySelectorAll<SVGElement>('.pane').forEach((pane, index) => { if (index % 3 === 2) return; const at = 1500 + Number(pane.dataset.at) * 850; pane.animate([{ fill: '#141430' }, { fill: '#ffd46c' }], { delay: at, duration: 120, fill: 'both' }); });
    p.voice('purr', starts + 400, 0.600, 0.700);
    p.voice('purr', 4200, 0.600, 0.700);
    p.say('hum', ends + 500);
    p.voice('meow1', ends + 1500, 0.750, 0.600);
  }],
  show: { shapes: ['star', 'paw', 'dot'], colors: ['#ffe05c', '#fff4b8', '#5c64b4', '#a8b0f0'] },
};
export default day;
