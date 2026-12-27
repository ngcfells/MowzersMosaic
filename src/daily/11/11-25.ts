/** Parfait Day: a tall glass is held under the board, and the rows sink into it, stripe over stripe; a long spoon dives through the layers, and in each there is other weather. */
import { IN, OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#4c3040';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const LAYERS = ['#fff4dc', '#e8747c', '#fcd48c', '#a474b4', '#b4d8a4', '#f8b4c4', '#94603c'] as const;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [tints, enters, sinks, done, ends] = [80, 700, 1300, 4000, 4900];
    // The glass takes the lowest row first, so what was at the bottom of the board stays at the bottom.
    const gh = Math.min(b.view.height * 0.620, height * 0.720);
    const gw = Math.min(gh * 0.560, width * 0.780);
    const foot = Math.min(b.view.height - 4, top + height + gh * 0.120);
    const inside = { bottom: foot - gh * 0.240, high: gh * 0.660 };
    const each = inside.high / b.rows;
    const wideAt = (y: number) => gw * (0.440 + 0.420 * ((inside.bottom - y) / inside.high));
    for (const tile of b.tiles) {
      const own = b.random();
      const tone = LAYERS[(b.rows - 1 - tile.row) % 7]!;
      const dab = cover(tile, `inset:-0.500px;background:${tone}`, (tile.row * 3 + tile.col * 5) % 7 === 0 ? `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><circle cx="30" cy="30" r="12" fill="${tile.row % 2 ? '#5c4c94' : '#e8445c'}" stroke="${L}" stroke-width="3"/><circle cx="26" cy="26" r="3.400" fill="#fff"/></svg>` : '');
      const at = tints + ((b.rows - 1 - tile.row) / b.rows) * 500 + own * 80;
      track(dab, [[at, { o: 0, sx: 0.500 }], [at + 160, { o: 1, sx: 1 }]]);
      const go = sinks + ((b.rows - 1 - tile.row) / b.rows) * 2100 + own * 50;
      const y = inside.bottom - each * (b.rows - 1 - tile.row + 0.500);
      const x = b.mid.x + (tile.dx / width) * wideAt(y) * (1 - 1 / b.cols * 0.060);
      const pose = { x: x - tile.x, sx: wideAt(y) / width * 1.080, sy: Math.max(0.050, (each / b.size) * 1.060) };
      track(tile.el, [[go, { x: 0, y: 0, sx: 1, sy: 1 }, IN], [go + 300, { x: pose.x * 0.800, y: (y - tile.y) * 0.600, sx: pose.sx * 1.100, sy: 1.100 }, 'linear'], [go + 520, { ...pose, y: y - tile.y, sy: pose.sy * 0.600 }, OUT], [go + 640, { sy: pose.sy * 1.150 }, SOFT], [go + 760, { sy: pose.sy, y: y - tile.y }], [ends, { y: y - tile.y }, IN], [ends + 600, { y: y - tile.y + b.view.height }]]);
      tile.el.style.zIndex = '4';
    }
    const GLASS = (part: 'back' | 'front') => `<svg viewBox="0 0 100 180" preserveAspectRatio="none" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${part === 'back' ? '<path d="M4 10 L28 138 C32 146 68 146 72 138 L96 10 Z" fill="#e4f4fc" fill-opacity="0.800"/>' : `<path d="M4 6 L28 138 C32 148 44 148 45 152 V164 C40 168 24 168 20 176 H80 C76 168 60 168 55 164 V152 C56 148 68 148 72 138 L96 6" fill="none" stroke="${L}" stroke-width="4.500" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M46 152 V166 L26 173 H74 L54 166 V152 Z" fill="#d4ecf8"/><ellipse cx="50" cy="8" rx="46" ry="6" fill="none" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M16 24 L32 116" stroke="#fff" stroke-opacity="0.700" stroke-width="6" stroke-linecap="round"/>`}</svg>`;
    for (const part of ['back', 'front'] as const) { const glass = b.prop(GLASS(part), b.mid.x, foot - gh / 2, gw, gh); glass.style.zIndex = part === 'back' ? '3' : '6'; track(glass, [[enters, { y: b.view.height }, OUT], [enters + 450, { y: -8 }, SOFT], [enters + 580, { y: 0 }], [ends, { y: 0 }, IN], [ends + 600, { y: b.view.height }]]); }
    const cream = b.prop(svg('0 0 120 90', `<path d="M8 84 C-4 66 14 54 24 56 C20 38 44 32 52 40 C54 24 72 20 80 6 C88 24 84 36 84 42 C100 36 108 50 98 58 C116 58 120 76 110 84 C80 92 38 92 8 84 Z" fill="#fff" ${S}/><path d="M28 62 q16 10 34 0 M46 46 q14 8 30 0" fill="none" stroke="#e4d4c8" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="10" r="11" fill="#e8343c" ${S}/><path d="M70 0 q4 -12 16 -14" fill="none" ${S}/>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x, foot - gh * 0.990, gw * 0.860, gw * 0.645);
    cream.style.zIndex = '5';
    track(cream, [[done, { y: -b.view.height, sy: 1.200 }, IN], [done + 380, { y: 0, sy: 0.760 }, OUT], [done + 540, { sy: 1.100 }, SOFT], [done + 680, { sy: 1 }], [ends, { y: 0 }, IN], [ends + 600, { y: b.view.height }]]);
    b.say('clank', enters + 450);
    b.say('splash', ...range(6, (one) => sinks + 480 + one * 380));
    b.say('pop', done + 380);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // The layers go by from the top down: snow, sun, rain, wind; and at the bottom somebody has the cherry.
    const bands: { sky: string; edge: string; draw: (add: (html: string, x: number, wide: number, high: number, up: number) => HTMLElement, at: number) => void }[] = [
      { sky: 'linear-gradient(#dce8f8, #fffaf0)', edge: '#fff4dc', draw: (add, at) => { for (const one of range(phone ? 14 : 26, (index) => index)) { const flake = add('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 V37 M5 11 L35 29 M35 11 L5 29 M14 5 L20 11 L26 5 M14 35 L20 29 L26 35" fill="none" stroke="#7ca4d4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', w * ((one * 0.755) % 1), h * 0.055, h * 0.055, h * (0.950 - ((one * 0.570) % 1) * 0.300)); track(flake, [[0, { y: 0, r: 0 }, 'linear'], [at + 2600, { y: h * (0.560 + (one % 3) * 0.120), r: one % 2 ? 260 : -260 }]]); } } },
      { sky: 'linear-gradient(#ffd884, #ffecb4)', edge: '#e8747c', draw: (add, at) => { const sun = add(svg('0 0 100 100', `<g>${range(12, (one) => `<path d="M50 4 L56 20 H44 Z" fill="#f0943c" transform="rotate(${one * 30} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="28" fill="#fcb43c" ${S}/><path d="M37 46 q5 -6 9 0 M54 46 q5 -6 9 0 M40 56 q10 10 20 0" fill="none" ${S}/>`), mid + (phone ? w * 0.240 : h * 0.560), h * 0.400, h * 0.400, h * 0.300); sun.style.transformOrigin = '50% 50%'; track(sun, [[at - 500, { r: 0 }, 'linear'], [at + 2600, { r: 70 }]]); } },
      { sky: 'linear-gradient(#8c8cc4, #c4bce4)', edge: '#a474b4', draw: (add, at) => { for (const side of [-1, 1]) { const cloud = add(svg('0 0 160 80', `<path d="M24 72 C-2 70 2 42 26 44 C26 16 62 8 74 28 C90 10 122 20 120 44 C150 38 160 70 134 72 Z" fill="#6c64a4" ${S}/>`), mid + side * (phone ? w * 0.280 : h * 0.640), h * 0.400, h * 0.200, h * 0.660); track(cloud, [[at - 600, { x: side * h * 0.100 }, SOFT], [at + 1300, { x: -side * h * 0.030 }, SOFT], [at + 2600, { x: side * h * 0.060 }]]); } for (const one of range(phone ? 16 : 34, (index) => index)) { const drop = add('<svg viewBox="0 0 12 30" aria-hidden="true"><path d="M6 1 C10 12 11 18 11 22 A5 5 0 0 1 1 22 C1 18 2 12 6 1 Z" fill="#e4f0ff"/></svg>', w * ((one * 0.755) % 1), h * 0.018, h * 0.045, h * 0.600); const start = at - 700 + ((one * 0.570) % 1) * 600; track(drop, [[start, { y: 0, o: 0 }], ...range(4, (beat): Key[] => [[start + 10 + beat * 720, { y: 0, o: 1 }, IN], [start + 600 + beat * 720, { y: h * 0.520, o: 1 }], [start + 610 + beat * 720, { o: 0 }]]).flat()]); } } },
      { sky: 'linear-gradient(#a4dcc4, #dcf4d4)', edge: '#b4d8a4', draw: (add, at) => { for (const one of range(4, (index) => index)) { const gust = add('<svg viewBox="0 0 200 60" aria-hidden="true"><path d="M4 40 H140 C176 40 176 8 152 8 C136 8 134 26 148 26 M20 54 H96" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>', w * 0.500, h * 0.440, h * 0.132, h * (0.300 + one * 0.150)); track(gust, [[at - 700 + one * 300, { x: -w * 0.900 }, 'linear'], [at + 1000 + one * 300, { x: w * 0.900 }]]); } for (const one of range(phone ? 8 : 14, (index) => index)) { const leaf = add(svg('0 0 30 30', '<path d="M4 26 C2 10 14 2 27 3 C28 16 20 28 4 26 Z" fill="#5c9c6c" stroke="#4c3040" stroke-width="2.400"/>'), 0, h * 0.050, h * 0.050, h * (0.200 + ((one * 0.570) % 1) * 0.620)); const start = at - 900 + one * 170; track(leaf, [[start, { x: -h * 0.100, r: 0 }], ...range(5, (beat): Key => [start + (beat + 1) * 300, { x: ((w + h * 0.200) * (beat + 1)) / 5, y: (beat % 2 ? 1 : -1) * h * 0.040, r: (beat + 1) * 130 }, 'linear'])]); } } },
      { sky: 'linear-gradient(#fcd4dc, #fff0f0)', edge: '#f8b4c4', draw: () => {} },
    ];
    const many = bands.length;
    const [dips, step, lands] = [500, 1650, 7400];
    p.sky('linear-gradient(#fff4e4, #fce4d4)');
    const tower = p.prop('', mid, w, p.floor * many, p.floor * many);
    tower.style.zIndex = '1';
    tower.style.overflow = 'hidden';
    for (const [one, { sky, edge, draw }] of bands.entries()) {
      const band = document.createElement('div');
      band.style.cssText = `position:absolute;left:0;top:${one * p.floor - 1}px;width:100%;height:${p.floor + 2}px;background:${sky}`;
      tower.append(band);
      const add = (html: string, x: number, wide: number, high: number, up: number) => { const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${x - wide / 2}px;bottom:${up}px;width:${wide}px;height:${high}px`; el.innerHTML = html; band.append(el); return el; };
      draw(add, dips + one * step);
      if (one) { const seam = document.createElement('div'); seam.style.cssText = `position:absolute;left:0;top:${-h * 0.070}px;width:100%;height:${h * 0.140}px;z-index:2`; const waves = phone ? 5 : 11; seam.innerHTML = `<svg viewBox="0 0 ${waves * 40} 40" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 14 ${range(waves, () => 'q10 -12 20 0 t20 0').join(' ')} V30 ${range(waves, () => 'q-10 12 -20 0 t-20 0').join(' ')} Z" fill="${edge}" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`; band.append(seam); }
    }
    const fall: Key[] = [[0, { y: 0 }]];
    for (const one of range(many - 1, (index) => index)) { const at = dips + 1050 + one * step; fall.push([at, { y: -one * p.floor }, SOFT], [at + 600, { y: -(one + 1) * p.floor }]); }
    track(tower, fall);
    // The spoon stays where it is: it is the dessert that goes by. In it sits the one who was promised a taste.
    const sh = p.floor * 0.980;
    const sw = h * 0.270;
    const bowlUp = h * (phone ? 0.250 : 0.200);
    const spoon = p.prop(`<svg viewBox="0 0 100 100" overflow="visible" style="position:absolute;left:0;bottom:0;width:100%;height:${sw}px" aria-hidden="true"><path d="M8 40 C8 74 26 96 50 96 C74 96 92 74 92 40 Z" fill="#c4ccd8" ${S}/><path d="M22 52 C24 68 32 80 42 85" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`, mid, sw, sw, p.floor - bowlUp);
    spoon.style.zIndex = '7';
    const stem = p.prop(`<div style="position:absolute;inset:0;background:linear-gradient(90deg, #e4e8f0, #a4acbc);border:3px solid ${L};box-sizing:border-box;border-radius:99px"></div>`, mid + sw * 0.400, h * 0.045, sh, p.floor - bowlUp - sw * 0.540);
    stem.style.zIndex = '5';
    const hs = sw * 0.720;
    const heads = (['calm', 'happy'] as const).map((mood) => { const el = p.prop(headSvg(4, mood), mid - sw * 0.060, hs, hs * 0.867, p.floor - bowlUp - sw * 0.420); el.style.zIndex = '6'; return el; });
    const dive = [[0, { y: -p.floor, o: 1 }, OUT], [dips, { y: 0 }], ...range(many - 1, (one): Key[] => { const at = dips + 1050 + one * step; return [[at, { y: 0, r: 0 }, SOFT], [at + 200, { y: h * 0.050 }, SOFT], [at + 600, { y: -h * 0.020 }, SOFT], [at + 800, { y: 0 }]]; }).flat()] as Key[];
    for (const el of [spoon, stem]) track(el, dive);
    for (const [one, el] of heads.entries()) { track(el, dive); const face = el.querySelector('svg')!; track(face, one ? [[lands, { o: 0 }], [lands + 1, { o: 1 }], ...range(6, (beat): Key => [lands + 200 + beat * 350, { r: beat % 2 ? 6 : -6 }, SOFT])] : [[0, { o: 1 }], [lands, { o: 1 }], [lands + 1, { o: 0 }]]); }
    // An umbrella for the third, and sunglasses for the second: it has been here before.
    const shades = p.prop(svg('0 0 60 20', `<path d="M2 3 H58 L55 14 C50 19 38 18 34 9 H26 C22 18 10 19 5 14 Z" fill="${L}" ${S}/>`), mid - sw * 0.060, hs * 0.760, hs * 0.253, p.floor - bowlUp - sw * 0.420 - hs * 0.140);
    shades.style.zIndex = '8';
    track(shades, [[dips + step - 100, { y: -h * 0.300, o: 0 }], [dips + step - 99, { o: 1 }, OUT], [dips + step + 250, { y: 0 }], [dips + step + 950, { y: 0 }, IN], [dips + step + 1200, { y: -h * 0.400, r: 40, o: 0 }]]);
    const brolly = p.prop(svg('0 0 120 100', `<path d="M60 14 V98" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M6 56 C8 -8 112 -8 114 56 C104 46 92 46 84 56 C76 46 68 46 60 56 C52 46 44 46 36 56 C28 46 16 46 6 56 Z" fill="#fcc43c" ${S}/>`), mid - sw * 0.320, h * 0.380, h * 0.317, p.floor - bowlUp - sw * 0.500);
    brolly.style.zIndex = '8';
    const wet = dips + 2 * step;
    track(brolly, [[wet - 150, { o: 0, s: 0.200 }], [wet - 149, { o: 1 }, OUT], [wet + 120, { s: 1.080 }, SOFT], [wet + 250, { s: 1 }], [wet + 1000, { r: 0, x: 0, y: 0, s: 1 }], [wet + step - 150, { r: 0 }, OUT], [wet + step + 250, { r: 60, x: h * 0.200, y: -h * 0.100 }, IN], [wet + step + 900, { r: 260, x: w * 0.700, y: -h * 0.450 }], [wet + step + 901, { o: 0 }]]);
    const cherry = p.prop(svg('0 0 100 120', `<path d="M52 44 C50 24 62 10 82 6" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M50 46 C36 34 10 42 10 72 C10 100 30 114 50 112 C72 114 92 98 90 70 C88 42 64 34 50 46 Z" fill="#e8343c" ${S}/><path d="M24 68 C25 58 30 53 38 51" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`), mid - (phone ? w * 0.310 : h * 0.420), h * 0.200, h * 0.240, p.floor - h * 0.060);
    cherry.style.zIndex = '6';
    track(cherry, [[lands - 250, { o: 0, y: -h * 0.900 }], [lands - 249, { o: 1 }, IN], [lands + 250, { y: 0, sy: 0.850 }, OUT], [lands + 420, { y: -h * 0.060, sy: 1.040 }, IN], [lands + 600, { y: 0, sy: 1 }], ...range(4, (beat): Key => [lands + 800 + beat * 400, { r: beat % 2 ? 4 : -4 }, SOFT])]);
    p.say('clank', dips);
    p.say('splash', ...range(many - 1, (one) => dips + 1250 + one * step));
    p.say('jingle', dips + 300);
    p.say('rattle', wet + 100, wet + 600);
    p.say('gust', wet + step, wet + step + 600);
    p.say('pop', lands + 250);
    p.voice('meow2', lands + 100, 1.100, 0.450);
    p.voice('smack', lands + 900, 1, 0.500);
  }],
  show: { shapes: ['dot', 'heart', 'star'], colors: ['#e8343c', '#fcd48c', '#a474b4', '#b4d8a4'] },
};
export default day;
