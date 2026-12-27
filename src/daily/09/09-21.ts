/** International Day of Peace: a tangle of lines over the board is patiently undone, and there is one open thread; a bell is struck in a garden, two sides of the page meet, and the wall between them is a table. */
import { SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c4c5c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [knots, calm, ends] = [100, 1300, 4300];
    const sheet = b.prop('', b.mid.x, b.mid.y, width, height, true);
    sheet.style.cssText += ';background:#dcecf4;border-radius:8px;z-index:1';
    track(sheet, [[knots, { o: 0 }], [knots + 700, { o: 1 }], [ends + 500, { o: 1 }, SOFT], [5450, { o: 0 }]]);
    const reach = Math.hypot(width, height) / 2;
    for (const tile of b.tiles) { const at = calm + (Math.hypot(tile.dx, tile.dy) / reach) * 1900 + b.random() * 250; track(tile.el, [[at, { o: 1, s: 1 }, SOFT], [at + 700, { o: 0, s: 0.700 }]]); }
    // The same thread, many times over: first as it was found, at the end as it was meant.
    const [vw, vh] = [200, (200 * height) / width];
    const dots = 140;
    const tangle = (one: number, much: number) => { const a = (one / dots) * Math.PI * 2; const [x0, y0] = [(one / dots) * vw, vh / 2]; const x = vw / 2 + Math.sin(a * 7 + 0.600) * vw * 0.360 + Math.cos(a * 3) * vw * 0.080; const y = vh / 2 + Math.cos(a * 5 + 1.100) * vh * 0.330 + Math.sin(a * 8) * vh * 0.090; return [x0 + (x - x0) * much, y0 + (y - y0) * much + Math.sin((one / dots) * Math.PI * 2) * vh * 0.020 * (1 - much)] as const; };
    const shape = (much: number) => `path("${range(dots + 1, (one) => { const [x, y] = tangle(one, much); return `${one ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`; }).join(' ')}")`;
    const thread = b.prop(`<svg viewBox="0 0 ${vw} ${vh.toFixed(2)}" aria-hidden="true" style="overflow:visible"><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path fill="none" stroke="#3c7cb0" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`, b.mid.x, b.mid.y, width, height);
    thread.style.zIndex = '5';
    const stages = range(17, (one) => 1 - (one / 16) ** 1.300);
    for (const path of thread.querySelectorAll('path')) {
      path.style.setProperty('d', shape(1));
      path.animate(stages.map((much) => ({ d: shape(much) } as Keyframe)), { delay: calm, duration: ends - calm, easing: 'ease-in-out', fill: 'both' });
    }
    track(thread, [[knots, { o: 0 }, SOFT], [knots + 900, { o: 1 }], [ends + 700, { o: 1 }, SOFT], [5500, { o: 0 }]]);
    b.say('pluck', calm + 300, calm + 1300, calm + 2300);
    b.say('hum', ends - 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.sky('linear-gradient(#bcdcec, #f4f0dc 70%)');
    p.prop('', mid, w * 1.020, h * 0.220).style.cssText += ';background:linear-gradient(#a4c88c, #7cac74);z-index:1';
    const [rings, meets, turns, sits] = [900, 3300, 4300, 5800];
    // The bell has a roof over it, and a log on two ropes. It is struck once a year, and it carries.
    const hw = h * (phone ? 0.400 : 0.520);
    const hx = phone ? mid : mid + h * 0.860;
    const base = p.floor - h * (phone ? 0.430 : 0.190);
    if (phone) p.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 C30 20 70 4 100 4 C130 4 170 20 200 100 Z" fill="#a4c88c"/></svg>', mid, w * 1.300, h * 0.300, p.floor - h * 0.170).style.zIndex = '1';
    p.prop(svg('0 0 160 160', `<path d="M30 158 V50 M130 158 V50" stroke="${L}" stroke-width="13"/><path d="M30 158 V50 M130 158 V50" stroke="#c87858" stroke-width="8"/><path d="M4 52 C30 46 56 30 80 8 C104 30 130 46 156 52 L150 60 H10 Z" fill="#5c8ca0" ${S}/><path d="M28 72 H132" stroke="${L}" stroke-width="10"/><path d="M28 72 H132" stroke="#c87858" stroke-width="5"/>`), hx, hw, hw, base).style.zIndex = '1';
    const bell = p.prop(svg('0 0 60 70', `<path d="M24 8 C24 0 36 0 36 8" fill="none" stroke="${L}" stroke-width="4"/><path d="M8 62 C12 48 10 32 14 20 C18 8 42 8 46 20 C50 32 48 48 52 62 Z" fill="#b89c5c" ${S}/><path d="M13 30 H47 M10 52 H50" stroke="#846c34" stroke-width="3"/><path d="M4 62 H56" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`), hx, hw * 0.320, hw * 0.373, base - hw * 0.180);
    bell.style.zIndex = '1';
    bell.style.transformOrigin = '50% 3%';
    const hits = [rings, rings + 1500];
    track(bell, hits.flatMap((at): Key[] => [[at, { r: 0 }, SOFT], [at + 250, { r: 7 }, SOFT], [at + 700, { r: -5 }, SOFT], [at + 1150, { r: 2 }, SOFT], [at + 1450, { r: 0 }]]));
    const log = p.prop(svg('0 0 70 44', `<path d="M14 0 V28 M52 0 V28" stroke="${L}" stroke-width="2.400"/><path d="M4 22 H66 V38 H4 Z" fill="#a87c54" ${S}/>`), hx - hw * 0.300, hw * 0.260, hw * 0.163, base - hw * 0.260);
    log.style.zIndex = '1';
    track(log, hits.flatMap((at): Key[] => [[at - 600, { x: 0 }, SOFT], [at - 250, { x: -hw * 0.080 }, SOFT], [at, { x: hw * 0.050 }, SOFT], [at + 500, { x: 0 }]]));
    for (const at of hits) for (const one of range(3, (index) => index)) {
      const ring = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="#fff" stroke-width="2.200"/></svg>', hx, h * 0.900, h * 0.900, base - hw * 0.360 + h * 0.450);
      ring.style.zIndex = '1';
      ring.style.transformOrigin = '50% 50%';
      const from = at + one * 260;
      track(ring, [[from, { s: 0.150, o: 0 }], [from + 60, { o: 0.900 }, SOFT], [from + 1800, { s: 1.500, o: 0 }]]);
    }
    for (const one of range(phone ? 12 : 26, (index) => index)) { const x = w * ((one * 0.755) % 1); const deep = (one * 0.570) % 1; p.prop(`<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15 38 V18" stroke="#5c8c54" stroke-width="3" stroke-linecap="round"/><path d="M15 4 C19 4 20 9 18 12 C23 11 26 16 22 19 C18 21 16 18 15 16 C14 18 12 21 8 19 C4 16 7 11 12 12 C10 9 11 4 15 4 Z" fill="${['#fff', '#f8c4d0', '#f8e08c'][one % 3]!}" stroke="${L}" stroke-width="1.400"/></svg>`, x, h * 0.036, h * 0.048, p.floor - h * (0.010 + deep * 0.170)).style.zIndex = deep < 0.250 ? '7' : '1'; }
    // The wall. It took a long time to build and it does very well as a table.
    const long = Math.min(w * 0.460, h * 0.560);
    const thick = h * 0.070;
    const wallFoot = p.floor - h * 0.100;
    const wall = p.prop('', mid, thick, long, wallFoot);
    wall.style.cssText += `;border:3px solid ${L};border-radius:5px;box-sizing:border-box;z-index:4;background-color:#d4a48c;background-image:linear-gradient(${L}40 2px, #0000 2px), linear-gradient(90deg, ${L}40 2px, #0000 2px);background-size:100% ${(long / 9).toFixed(1)}px, ${(thick / 2).toFixed(1)}px 100%`;
    wall.style.transformOrigin = '50% 50%';
    const top = wallFoot - h * 0.150;
    track(wall, [[turns, { r: 0, y: 0 }, SOFT], [turns + 1300, { r: 90, y: long / 2 - h * 0.150 - thick * 0.500 }]]);
    for (const side of [-1, 1] as const) {
      const leg = p.prop('', mid + side * long * 0.340, h * 0.026, h * 0.150, wallFoot);
      leg.style.cssText += `;background:#c08c74;border:3px solid ${L};box-sizing:border-box;z-index:3`;
      track(leg, [[turns + 1000, { sy: 0, o: 0 }], [turns + 1001, { o: 1 }, SOFT], [turns + 1500, { sy: 1 }]]);
    }
    const cloth = p.prop(`<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 2 H196 L198 32 Q182 40 166 32 T134 32 T100 32 T66 32 T34 32 T2 32 Z" fill="#fff" ${S}/></svg>`, mid, long * 1.040, h * 0.085, top - thick + h * 0.080);
    cloth.style.zIndex = '5';
    cloth.style.transformOrigin = '50% 0';
    track(cloth, [[sits - 100, { sy: 0, o: 0 }], [sits - 99, { o: 1 }, SOFT], [sits + 500, { sy: 1 }]]);
    const surface = top - thick;
    const set = (html: string, x: number, wide: number, tall: number, at: number, z = '6') => { const one = p.prop(html, mid + x * long, wide, tall, surface + h * 0.014); one.style.zIndex = z; track(one, [[at, { y: -h * 0.030, o: 0 }, SOFT], [at + 500, { y: 0, o: 1 }]]); return one; };
    set(svg('0 0 90 40', `<path d="M4 28 C4 8 86 8 86 28 C86 40 4 40 4 28 Z" fill="#dca45c" ${S}/><path d="M26 17 l6 9 M44 14 l5 10 M62 16 l4 9" stroke="#a86c34" stroke-width="3" stroke-linecap="round"/>`), 0, h * 0.170, h * 0.076, sits + 700);
    for (const side of [-1, 1] as const) set(svg('0 0 40 34', `<path d="M4 4 H32 C32 24 26 31 18 31 C10 31 4 24 4 4 Z" fill="#8cb8d4" ${S}/><path d="M32 9 C41 9 40 21 29 20" fill="none" ${S}/>`), side * 0.250, h * 0.062, h * 0.053, sits + 1000 + (side + 1) * 150);
    // They came from the two edges of the page, slowly. Both had a paw free.
    const tall = h * (phone ? 0.400 : 0.460);
    const seat = Math.min(long * 0.500 + tall * 0.240, w * 0.500 - tall * 0.260);
    for (const side of [-1, 1] as const) {
      const paint = side < 0 ? 1 : 0;
      const coat = catCoat(paint);
      const inner = -side as 1 | -1;
      const from = side * (w * 0.500 + tall * 0.400) - side * seat;
      const near = side * Math.max(0, thick * 0.500 + tall * 0.300 - seat);
      const walks = (el: HTMLElement) => el;
      const quiet = walks(p.prop(catSitSvg(paint, 'calm', 'up'), mid + side * seat, tall * 0.780, tall, p.floor - h * 0.050));
      const paw = inner > 0 ? 44 : 6;
      const shares = p.prop(catSitSvg(paint, 'happy', 'up', { front: side < 0 ? 'left' : 'right' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, '', [[inner, [paw, 40]]])}</svg>`), mid + side * seat, tall * 0.780, tall, p.floor - h * 0.050);
      for (const el of [quiet, shares]) el.style.zIndex = '6';
      const steps = 10;
      track(quiet, [[400, { x: from }], ...range(steps, (one): Key => [400 + ((one + 1) / steps) * (meets - 400), { x: from + (near - from) * ((one + 1) / steps), y: one % 2 ? 0 : -h * 0.012, r: one % 2 ? 1.500 : -1.500 }, SOFT]), [turns + 200, { x: near, y: 0, r: 0 }, SOFT], [turns + 1100, { x: 0 }], [sits + 1500, { o: 1 }], [sits + 1501, { o: 0 }]]);
      track(shares, [[sits + 1500, { o: 0 }], [sits + 1501, { o: 1 }], [sits + 2000, { r: 0 }, SOFT], [sits + 2700, { r: inner * 3 }, SOFT], [sits + 3500, { r: 0 }]]);
    }
    p.say('hum', rings, rings + 1500);
    p.say('beam', rings, rings + 1500);
    p.say('thud', turns + 1300);
    p.voice('purr', sits + 1900);
  }],
  show: { calm: true, shapes: ['flower', 'leaf', 'petal'], colors: ['#fff', '#8cb8d4', '#a4c88c', '#f8c4d0'] },
};
export default day;
