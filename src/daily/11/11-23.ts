/** Fibonacci Day: a tile, a tile, two, three, five, eight, and they swing out along a spiral; a snail's shell, a sunflower and a storm turn into each other by the same line. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#30344c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const GOLD = 1.618034;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** The spiral that grows by the golden number each quarter turn, as points around 0 0. */
const SPIRAL = (from: number, to: number, size: number, steps: number) => range(steps + 1, (one) => { const angle = from + ((to - from) * one) / steps; const r = size * GOLD ** ((angle - to) / (Math.PI / 2)); return [Math.cos(angle) * r, Math.sin(angle) * r] as const; });
const LINE = (points: readonly (readonly [number, number])[]) => points.map(([x, y], one) => `${one ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');

const day: DayScene = {
  reload: [5600, (b) => {
    const counts: number[] = [1, 1];
    while (counts.reduce((sum, one) => sum + one, 0) < b.tiles.length) counts.push(counts.at(-1)! + counts.at(-2)!);
    const [first, last] = [300, 4100];
    const order = [...b.tiles].sort((one, two) => Math.hypot(one.dx, one.dy) - Math.hypot(two.dx, two.dy));
    const starts = counts.map((_, one) => first + ((last - first) * one) / Math.max(1, counts.length - 1));
    const far = Math.hypot(b.view.width, b.view.height) * 0.750;
    let next = 0;
    for (const [group, count] of counts.entries()) {
      const mine = order.slice(next, next + count);
      next += count;
      for (const [one, tile] of mine.entries()) {
        const at = starts[group]! + (one / Math.max(1, mine.length)) * 260;
        const [angle, r] = [Math.atan2(tile.dy, tile.dx), Math.max(b.size * 0.400, Math.hypot(tile.dx, tile.dy))];
        const swing = Math.min(2.400, Math.log(far / r) / Math.log(GOLD) / 1.500 + 0.600);
        const steps = 8;
        track(tile.el, [[at, { x: 0, y: 0, s: 1, r: 0 }, OUT], [at + 120, { s: 1.180 }], ...range(steps, (step): Key => { const part = ((step + 1) / steps) ** 1.300; const out = r * (far / r) ** part; const turn = angle + swing * part; return [at + 120 + ((step + 1) / steps) * 1080, { x: Math.cos(turn) * out - tile.dx, y: Math.sin(turn) * out - tile.dy, r: (swing * part * 180) / Math.PI, s: 1.180 + part * 0.500 }, 'linear']; })]);
        tile.el.style.zIndex = String(3 + counts.length - group);
      }
      // It is announced each time, so that everybody can check.
      const size = Math.min(b.box.width * 0.300, 96);
      const note = b.prop(`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#fcc43c;border:4px solid ${L};border-radius:50%;box-sizing:border-box;font:800 ${(size * (count > 99 ? 0.360 : 0.480)).toFixed(1)}px/1 system-ui, sans-serif;color:${L}">${count}</div>`, b.mid.x, b.mid.y, size);
      note.style.zIndex = '30';
      const at = starts[group]!;
      const until = starts[group + 1] ?? at + 700;
      track(note, [[at - 1, { o: 0, s: 0.500 }], [at, { o: 1 }, OUT], [at + 110, { s: 1.150 }, SOFT], [at + 200, { s: 1 }], [until - 40, { o: 1 }], [until, { o: 0 }]]);
      b.say('tok', at);
    }
    b.say('whoosh', first + 1900, last - 300, last + 200);
    b.say('beam', last);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const [draws, shell, crawls, blooms, storm, eye] = [200, 1500, 2300, 4100, 6500, 8200];
    p.sky('linear-gradient(#d4ecd4, #f4f4d8 75%)');
    const field = p.sky('linear-gradient(#7cc4ec, #fcf0b4 85%)');
    track(field, [[blooms - 300, { o: 0 }], [blooms + 300, { o: 1 }]]);
    const space = p.sky('radial-gradient(circle at 50% 45%, #1c4c7c, #0c1c3c 80%)');
    track(space, [[storm - 300, { o: 0 }], [storm + 300, { o: 1 }]]);
    const size = h * (phone ? 0.400 : 0.600);
    const grown = phone ? 1.250 : 1;
    const base = phone ? -h * 0.090 : 0;
    const cy = p.floor - h * (phone ? 0.420 : 0.400);
    const put = (html: string, wide: number, z: number, x = mid, y = cy, high = wide) => { const el = p.prop(html, x, wide, high, y + high / 2); el.style.zIndex = String(z); el.style.transformOrigin = '50% 50%'; return el; };
    // The one line. Everything else in here is only what it is wearing.
    const points = SPIRAL(-Math.PI * 4.500, Math.PI * 0.500, 94, 150);
    const line = put(`<svg viewBox="-100 -100 200 200" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="${LINE(points)}" pathLength="100" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="100 200"/><path d="${LINE(points)}" pathLength="100" fill="none" stroke="#d0782c" stroke-width="6" stroke-linecap="round" stroke-dasharray="100 200"/></svg>`, size, 8);
    for (const part of line.querySelectorAll('path')) part.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 99, opacity: 1, offset: 0.010 }, { strokeDashoffset: 0, opacity: 1 }], { delay: draws, duration: shell - draws, easing: 'cubic-bezier(0.5, 0, 0.3, 1)', fill: 'both' });
    const drift = h * (phone ? 0.050 : 0.300);
    track(line, [[crawls, { x: base, r: 0, s: 1, y: 0 }, SOFT], [blooms - 200, { x: base + drift }, SOFT], [blooms + 300, { x: 0, s: 0.300, r: 220 }, SOFT], [blooms + 1500, { s: 0.900 * grown, r: 420 }], [storm - 100, { r: 470, s: 0.900 * grown }, IN], [storm + 500, { s: 1.100 * grown, r: 760 }]]);
    line.querySelectorAll('path')[1]!.animate([{ stroke: '#d0782c' }, { stroke: '#d0782c', offset: 0.100 }, { stroke: '#7c4c1c' }], { delay: blooms - 200, duration: 700, fill: 'forwards' });
    track(line.querySelector('svg')!, [[storm + 300, { o: 1 }], [storm + 900, { o: 0 }]]);
    // A shell: and whose it is looks out.
    const snailFoot = cy + size * 0.560;
    const body = put(svg('0 0 300 120', `<path d="M10 112 C40 84 90 78 150 80 C200 82 224 74 232 46 C238 20 278 18 284 46 C290 76 266 112 226 112 Z" fill="#e8c890" ${S}/><path d="M248 30 L238 4 M270 30 L282 6" ${S}/><circle cx="238" cy="5" r="6" fill="${L}"/><circle cx="282" cy="7" r="6" fill="${L}"/><path d="M262 62 q8 5 14 -2" fill="none" ${S}/><circle cx="256" cy="50" r="3" fill="${L}"/><circle cx="273" cy="49" r="3" fill="${L}"/>`), size * 1.360, 6, mid + base + size * 0.180, snailFoot - size * 0.200, size * 0.544);
    const house = put(`<svg viewBox="-100 -100 200 200" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M-4 96 C-60 98 -78 54 -62 14 C-48 -24 2 -38 32 -14 C66 14 62 94 -4 96 Z" fill="#f4b46c" stroke="${L}" stroke-width="5"/></svg>`, size, 7, mid + base);
    track(body, [[shell - 200, { o: 0, sx: 0.500 }], [shell, { o: 1 }, OUT], [shell + 500, { sx: 1 }], [crawls, { x: 0, sx: 1 }, SOFT], ...range(5, (one): Key => [crawls + (one + 1) * 300, { x: (drift * (one + 1)) / 5, sx: one % 2 ? 1 : 1.060 }, SOFT]), [blooms - 300, { o: 1 }], [blooms, { o: 0 }]]);
    track(house, [[shell - 300, { o: 0, s: 0.700 }], [shell, { o: 1, s: 1 }], [crawls, { x: 0 }, SOFT], [blooms - 200, { x: drift, o: 1 }], [blooms, { o: 0 }]]);
    p.prop('', mid, w * 1.020, h * 0.120).style.cssText += ';background:#84b864;z-index:1';
    // Each seed sits one golden turn from the last. That is the whole recipe.
    const petals = 21;
    const flower = put(`<svg viewBox="-100 -100 200 200" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${[0, 0.500].map((off, ring) => range(petals, (one) => `<path d="M0 -52 C-15 -70 -12 -92 0 -${ring ? 112 : 104} C12 -92 15 -70 0 -52 Z" fill="${ring ? '#f0a42c' : '#fcc83c'}" stroke="${L}" stroke-width="2.400" transform="rotate(${(((one + off) * 360) / petals).toFixed(1)})"/>`).join('')).reverse().join('')}<circle r="58" fill="#8c5c30" stroke="${L}" stroke-width="3.400"/></svg>`, size * grown * 0.900, 5);
    track(flower, [[blooms, { o: 0, s: 0.150, r: -160 }], [blooms + 100, { o: 1 }, OUT], [blooms + 900, { s: 1.050, r: 0 }, SOFT], [blooms + 1100, { s: 1 }], [storm - 100, { s: 1, r: 12, o: 1 }, IN], [storm + 400, { s: 1.250, r: 300, o: 0 }]]);
    const stem = p.prop(svg('0 0 100 160', `<path d="M50 0 C46 60 54 110 50 160" fill="none" stroke="${L}" stroke-width="14"/><path d="M50 0 C46 60 54 110 50 160" fill="none" stroke="#5c9c4c" stroke-width="8"/><path d="M50 96 C24 66 4 78 4 90 C20 108 40 106 50 96 Z M52 124 C76 90 98 102 97 114 C82 134 62 134 52 124 Z" fill="#6cac54" ${S}/>`), mid, h * 0.260, p.floor - cy, p.floor + 2);
    stem.style.zIndex = '4';
    track(stem, [[blooms + 100, { sy: 0, o: 1 }, OUT], [blooms + 700, { sy: 1 }], [storm - 250, { o: 1 }], [storm + 100, { o: 0 }]]);
    const seeds = phone ? 89 : 144;
    for (const one of range(seeds, (index) => index)) {
      const r = Math.sqrt((one + 0.600) / seeds);
      const angle = one * GOLDEN;
      const seed = put('<svg viewBox="0 0 10 10" style="display:block;width:100%;height:100%" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#3c2818"/><circle cx="3.800" cy="3.800" r="1.200" fill="#c49458"/></svg>', size * grown * 0.900 * 0.042, 9, mid, cy);
      const reach = size * grown * 0.900 * 0.270 * r;
      const wild = size * (0.180 + r * 1.150);
      const out = angle + r * 5;
      track(seed, [[blooms + 900 + one * (900 / seeds), { o: 0, s: 0.200, x: Math.cos(angle) * reach, y: Math.sin(angle) * reach }], [blooms + 1000 + one * (900 / seeds), { o: 1, s: 1 }], [storm - 150 + (1 - r) * 300, { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach }, IN], [storm + 500 + (1 - r) * 300, { x: Math.cos(angle + 1.200) * (reach + wild) * 0.550, y: Math.sin(angle + 1.200) * (reach + wild) * 0.550, s: 1.200, o: 1 }, OUT], [storm + 1200, { x: Math.cos(out + 1.900) * wild, y: Math.sin(out + 1.900) * wild, s: 0.500, o: 0 }]]);
    }
    // And seen from far enough up, weather does it too.
    const arms = [['#a4cce8', 1.700], ['#fff', 1]].map(([tone, more]) => range(2, (arm) => `<g transform="rotate(${arm * 180})">${SPIRAL(-Math.PI * 1.700, Math.PI * 0.500, 112, 44).map(([x, y], one) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${((2.500 + 10 * Math.sin((one / 44) * Math.PI) ** 0.800 + (one % 4) * 0.900) * (more as number)).toFixed(1)}" fill="${tone}"/>`).join('')}</g>`).join('')).join('');
    const cloud = put(`<svg viewBox="-120 -120 240 240" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${arms}<circle r="27" fill="#fff"/><circle r="15" fill="#2c6ca4"/></svg>`, size * grown * 1.250, 7);
    track(cloud, [[storm + 100, { o: 0, s: 0.300, r: -200 }], [storm + 300, { o: 1 }, OUT], [storm + 1300, { s: 1, r: 60 }, 'linear'], [10000, { r: 330 }]]);
    const face = put(svg('0 0 60 60', `<circle cx="20" cy="26" r="4.600" fill="#fff"/><circle cx="40" cy="26" r="4.600" fill="#fff"/><path d="M20 38 q10 9 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`), size * grown * 0.120, 10);
    track(face, [[eye, { o: 0, s: 0.300 }], [eye + 250, { o: 1, s: 1.200 }, SOFT], [eye + 450, { s: 1 }]]);
    for (const one of range(phone ? 18 : 40, (index) => index)) { const star = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.009, h * 0.009, p.floor - h * ((one * 0.570) % 1) * 0.980); star.style.zIndex = '2'; track(star, [[storm + 200, { o: 0 }], [storm + 700 + one * 10, { o: 0.800 }]]); }
    const lid = p.prop('', mid, w * 1.020, p.floor);
    lid.style.cssText += ';background:radial-gradient(circle at 50% 45%, #1c4c7c, #0c1c3c 80%);z-index:1';
    track(lid, [[storm - 300, { o: 0 }], [storm + 300, { o: 1 }]]);
    p.say('swish', draws, draws + 600);
    p.say('squeak', shell + 200, crawls + 500);
    p.say('pop', ...range(6, (one) => blooms + 950 + one * 150));
    p.say('whoosh', storm, storm + 500);
    p.say('gust', storm + 1000, eye + 300);
  }],
  show: { shapes: ['petal', 'star', 'dot'], colors: ['#fcc83c', '#f0a42c', '#f4b46c', '#7cc4ec'] },
};
export default day;
