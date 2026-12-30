/** St. Lucia's Day: the windows of a dark village are the squares, and one flame goes from one to the next; a child's song goes over the snow, and where it is heard the frost flowers on the panes light up. */
import { beatOf } from '../../audio/tunes';
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#242c4c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const FLAME = '<path d="M20 2 C28 14 32 20 30 28 C28 38 12 38 10 28 C8 20 14 14 20 2 Z" fill="#fcb43c"/><path d="M20 14 C25 22 26 26 25 30 C23 35 17 35 15 30 C14 26 16 22 20 14 Z" fill="#fff8dc"/>';
/** Ice on a window, which grows as if it had seen a garden once. */
const FROST = (hue: string) => `<g fill="none" stroke="${hue}" stroke-width="2.400" stroke-linecap="round">${range(6, (one) => `<path d="M30 30 V8 M30 16 L23 9 M30 16 L37 9 M30 23 L25 18 M30 23 L35 18" transform="rotate(${one * 60} 30 30)"/>`).join('')}</g>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [night, first, goes] = [80, 700, 4700];
    // By rows, and back along the next, as anybody would who goes to every door.
    const order = [...b.tiles].sort((one, two) => one.row - two.row || (one.row % 2 ? two.col - one.col : one.col - two.col));
    const time = (index: number) => first + (3500 * index) / order.length;
    const back = b.prop('<div style="position:absolute;inset:0;border-radius:12px;background:#1c2444"></div>', b.mid.x, b.mid.y, width * 1.060, height * 1.050, true);
    back.style.zIndex = '1';
    track(back, [[night, { o: 0 }], [night + 450, { o: 1 }], [goes, { o: 1 }], [5500, { o: 0 }]]);
    const spark = b.prop(svg('0 0 40 40', FLAME), b.mid.x, b.mid.y, Math.max(16, b.size * 0.800));
    spark.style.zIndex = '8';
    spark.style.filter = 'drop-shadow(0 0 8px #fcc45c)';
    const spot = (index: number) => ({ x: order[index]!.dx, y: order[index]!.dy + b.size * 0.050 });
    const hops = order.length > 90 ? Math.ceil(order.length / 90) : 1;
    track(spark, [[first - 450, { ...spot(0), o: 0, y: spot(0).y - b.size * 2 }], [first - 250, { o: 1 }, SOFT], ...order.flatMap((_tile, index): Key[] => index % hops && index !== order.length - 1 ? [] : [[time(index), spot(index), 'linear']]), [time(order.length) + 100, { ...spot(order.length - 1), s: 1, o: 1 }, SOFT], [time(order.length) + 450, { s: 1.600, o: 0 }]]);
    for (const [index, tile] of order.entries()) {
      const own = b.random();
      const dark = cover(tile, 'inset:0', svg('0 0 60 60', `<path d="M4 4 H56 V56 H4 Z" fill="#2c3868" stroke="#54648c" stroke-width="4"/><path d="M30 4 V56 M4 30 H56" stroke="#54648c" stroke-width="3"/>`));
      const lit = cover(tile, 'inset:0', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M4 4 H56 V56 H4 Z" fill="#fcd47c" stroke="#a4744c" stroke-width="4"/><path d="M30 4 V56 M4 30 H56" stroke="#a4744c" stroke-width="3"/><path d="M27 38 H33 V54 H27 Z" fill="#fff" stroke="#a4744c" stroke-width="2"/><g transform="translate(19 16) scale(0.550)">${FLAME}</g></svg>`);
      const at = night + own * 400;
      track(dark, [[at, { o: 0 }], [at + 250, { o: 1 }]]);
      const on = time(index);
      track(lit, [[on, { o: 0 }], [on + 40, { o: 1 }], ...range(Math.floor((goes - on) / 380), (beat): Key => [on + 200 + beat * 380, { o: beat % 2 ? 1 : 0.860 }, SOFT])]);
      const off = goes + ((tile.row * 0.570 + tile.col * 0.755) % 1) * 350;
      track(tile.el, [[off, { o: 1, y: 0, s: 1 }, IN], [off + 450, { o: 0, y: -b.size * 0.500, s: 0.700 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('candle', first - 200, first + 700, first + 1600, first + 2500, first + 3300);
    b.say('jingle', goes);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#101838, #2c3c70 78%)');
    for (const one of range(phone ? 20 : 44, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.009, h * 0.009, p.floor * (0.030 + ((one * 0.570) % 1) * 0.420)); star.style.zIndex = '0'; track(star, range(6, (beat): Key => [one * 50 + beat * 1400, { o: beat % 2 ? 1 : 0.350 }, SOFT])); }
    const ground = p.floor - h * 0.200;
    const snow = p.prop(`<svg viewBox="0 0 600 120" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 24 C90 4 180 30 300 16 C420 2 500 30 600 12 V120 H0 Z" fill="#dce8fc" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M0 60 C120 40 260 74 380 54 C480 40 560 60 600 50 V120 H0 Z" fill="#f4f8ff"/></svg>`, mid, w * 1.020, h * 0.260);
    snow.style.zIndex = '3';
    const houses = phone ? 3 : 5;
    const cross = 7800;
    const starts = 500;
    const from = -h * 0.200;
    const to = phone ? w * 0.780 : w * 0.860;
    const arrive = (x: number) => starts + ((x - from) / (to - from)) * cross;
    for (const one of range(houses, (index) => index)) {
      const hw = Math.min((w / houses) * 0.920, h * 0.520);
      const x = (w * (one + 0.500)) / houses;
      const hh = hw * (phone ? 1.500 : 1.250);
      const house = p.prop(svg(`0 0 100 ${phone ? 150 : 125}`, `<path d="M10 ${phone ? 60 : 50} H90 V${phone ? 150 : 125} H10 Z" fill="${['#8c4c4c', '#5c6480', '#a4744c', '#5c7c74', '#8c5c74'][one]!}" ${S}/><path d="M2 ${phone ? 64 : 54} L50 ${phone ? 12 : 10} L98 ${phone ? 64 : 54} L92 ${phone ? 70 : 60} C80 ${phone ? 60 : 50} 74 ${phone ? 74 : 64} 62 ${phone ? 64 : 54} C50 ${phone ? 56 : 46} 40 ${phone ? 74 : 64} 28 ${phone ? 64 : 54} C18 ${phone ? 58 : 48} 14 ${phone ? 72 : 62} 8 ${phone ? 70 : 60} Z" fill="#f4f8ff" ${S}/>`), x, hw, hh, ground + h * 0.030);
      house.style.zIndex = '2';
      const at = arrive(x);
      const panes = [[0.310, 0], [0.690, 0]] as const;
      for (const [index, [px]] of panes.entries()) {
        const ps = hw * 0.300;
        const pane = p.prop(`<div style="position:absolute;inset:0;background:#28345c"></div><div class="d1213-warm" style="position:absolute;inset:0;background:radial-gradient(circle, #fff0b4, #f4b45c)"></div><svg viewBox="0 0 60 60" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true">${FROST('#6c84b8')}</svg><div class="d1213-ice" style="position:absolute;inset:0"><svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true">${FROST('#fff')}</svg></div><svg viewBox="0 0 60 60" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H58 V58 H2 Z" fill="none" ${S} stroke-width="5"/></svg>`, x - hw / 2 + hw * px, ps, ps, ground - hw * 0.200);
        pane.style.zIndex = '2';
        const when = at - 500 + index * 260;
        track(pane.querySelector('.d1213-warm')!, [[when, { o: 0 }], [when + 700, { o: 1 }]]);
        const ice = pane.querySelector('.d1213-ice')!;
        track(ice, [[when, { o: 0, s: 0.300, r: -30 }], [when + 200, { o: 1 }, OUT], [when + 1000, { s: 1, r: 0 }]]);
        const shine = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #ffe8a4aa 0, #ffe8a400 68%)"></div>', x - hw / 2 + hw * px, ps * 2.600, ps * 2.600, ground - hw * 0.200 + ps * 0.800);
        shine.style.zIndex = '2';
        track(shine, [[when, { o: 0 }], [when + 900, { o: 1 }]]);
      }
    }
    // White to the feet, a red sash, and seven lights on its head that it is walking very carefully under.
    const cs = h * (phone ? 0.300 : 0.360);
    const CROWN = `<path d="M10 14 C14 5 36 5 40 14 C36 19 14 19 10 14 Z" fill="#5c9c5c" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>${[12.500, 18.500, 25, 31.500, 37.500].map((x, one) => { const y = [10, 7, 6, 7, 10][one]!; return `<path d="M${x - 1.500} ${y} V${y - 8} H${x + 1.500} V${y} Z" fill="#fff" stroke="${L}" stroke-width="1"/><g transform="translate(${x - 3.600} ${y - 15.500}) scale(0.180)">${FLAME}</g>`; }).join('')}`;
    const GOWN = `<path d="M15 34 C20 38 30 38 35 34 C42 42 44 54 45 62 H5 C6 54 8 42 15 34 Z" fill="#fff" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M8.500 47 C18 51 32 51 41.500 47 L42.500 51 C32 55 18 55 7.500 51 Z" fill="#d4444c" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/>`;
    const child = p.prop(catSitSvg(5, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${GOWN}${CROWN}${catHold(catCoat(5), `<path d="M22 27 H28 V41 H22 Z" fill="#fff" stroke="${L}" stroke-width="1.300"/><g transform="translate(19.600 17) scale(0.270)">${FLAME}</g>`, [[-1, [22, 40]], [1, [28, 40]]] as never)}<ellipse cx="25" cy="27.500" rx="1.900" ry="2.300" fill="${L}"/></svg>`), 0, cs * 0.780, cs, p.floor - h * 0.060);
    child.style.zIndex = '6';
    const halo = document.createElement('div');
    halo.style.cssText = 'position:absolute;left:-70%;top:-60%;width:240%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle, #ffe49caa 0, #ffe49c00 66%);z-index:-1';
    child.append(halo);
    const beat = beatOf('lucia');
    const steps = Math.round((cross * 2) / beat);
    track(child, [[0, { x: from }], ...range(steps + 1, (one): Key => [starts + (cross * one) / steps, { x: from + ((to - from) * one) / steps, y: one % 2 ? -h * 0.008 : 0, r: one % 2 ? 1.500 : -1.500 }, 'linear']), [starts + cross + 400, { r: 0, y: 0 }]]);
    for (const one of range(11, (index) => index)) { const at = starts + (one + 1) * beat; const x = from + ((to - from) * (at - starts)) / cross; const note = p.prop(svg('0 0 50 60', one % 2 ? '<path d="M18 46 V10 L42 5 V40" fill="none" stroke="#fff4c4" stroke-width="5" stroke-linejoin="round"/><ellipse cx="12" cy="47" rx="8" ry="6" fill="#fff4c4"/><ellipse cx="36" cy="41" rx="8" ry="6" fill="#fff4c4"/>' : '<path d="M24 46 V8 C30 16 40 16 38 28" fill="none" stroke="#fff4c4" stroke-width="5" stroke-linecap="round"/><ellipse cx="17" cy="47" rx="9" ry="7" fill="#fff4c4"/>'), x + cs * 0.300, h * 0.055, h * 0.066, p.floor - h * 0.060 - cs * 0.550); note.style.zIndex = '5'; track(note, [[at, { o: 0, s: 0.400 }], [at + 200, { o: 1, s: 1, x: h * 0.040, y: -h * 0.040 }, SOFT], [at + 1500, { x: (one % 3) * h * 0.090, y: -h * (0.300 + (one % 3) * 0.060), r: one % 2 ? 14 : -14, o: 0 }]]); }
    p.say('candle', 300);
    p.tune('lucia', starts);
    p.say('jingle', ...range(houses, (one) => arrive((w * (one + 0.500)) / houses) - 200));
    p.say('snow', starts + 400, starts + 2000, starts + 4400, starts + 6800);
  }],
  show: { calm: true, shapes: ['flake', 'star', 'spark'], colors: ['#fcd47c', '#fff', '#8ca4dc', '#d4444c'] },
};
export default day;
