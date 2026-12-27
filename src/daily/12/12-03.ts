/** Make a Gift Day: paper creases over the board, a paw holds the ribbon, and the scissors curl it; a kitten makes a lopsided thing out of three corks, and it gets the best place on the shelf. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c2c3c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [folds, ribbon, bow, curls, away] = [200, 1500, 2300, 3000, 4680];
    // Side, side, foot, head. It never quite meets in the middle, and that is what the ribbon is for.
    const flaps = [
      { x: left + width * 0.265, y: b.mid.y, w: width * 0.530, h: height * 1.020, origin: '0 50%', key: 'sx' as const },
      { x: left + width * 0.735, y: b.mid.y, w: width * 0.530, h: height * 1.020, origin: '100% 50%', key: 'sx' as const },
      { x: b.mid.x, y: top + height * 0.860, w: width * 1.020, h: height * 0.300, origin: '50% 100%', key: 'sy' as const },
      { x: b.mid.x, y: top + height * 0.140, w: width * 1.020, h: height * 0.300, origin: '50% 0', key: 'sy' as const },
    ];
    const leaves: Key[] = [[away, { y: 0 }, IN], [away + 850, { y: -b.view.height * 1.100 }]];
    for (const [one, { x, y, w, h, origin, key }] of flaps.entries()) {
      const shape = one < 2 ? 'M0 0 H100 V100 H0 Z' : one === 2 ? 'M0 100 V46 L18 0 H82 L100 46 V100 Z' : 'M0 0 V54 L18 100 H82 L100 54 V0 Z';
      const flap = b.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><defs><pattern id="d1203-p${one}" width="${(100 / (w / 34)).toFixed(2)}" height="${(100 / (h / 34)).toFixed(2)}" patternUnits="userSpaceOnUse"><path d="M0 0 H100 V100 H0 Z" fill="${one % 2 ? '#5cac94' : '#54a48c'}"/><ellipse cx="${(50 / (w / 34)).toFixed(2)}" cy="${(50 / (h / 34)).toFixed(2)}" rx="${(16 / (w / 34)).toFixed(2)}" ry="${(16 / (h / 34)).toFixed(2)}" fill="#fcecc4"/></pattern></defs><path d="${shape}" fill="url(#d1203-p${one})" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, x, y, w, h);
      flap.style.zIndex = String(5 + one);
      flap.style.transformOrigin = origin;
      const at = folds + one * 280;
      track(flap, [[at, { [key]: 0, o: 1 }, IN], [at + 300, { [key]: 1.040 }, OUT], [at + 390, { [key]: 0.970 }, SOFT], [at + 480, { [key]: 1 }], ...leaves]);
    }
    const thick = Math.max(12, width * 0.075);
    const knot = { x: b.mid.x, y: top + height * 0.430 };
    for (const [one, [x, y, w, h]] of ([[b.mid.x, b.mid.y, thick, height * 1.020], [b.mid.x, knot.y, width * 1.020, thick]] as const).entries()) { const band = b.prop(`<div style="position:absolute;inset:0;background:#e8545c;border:3px solid ${L};box-sizing:border-box"></div>`, x, y, w, h); band.style.zIndex = '8'; band.style.transformOrigin = one ? '0 50%' : '50% 0'; const at = ribbon + one * 300; track(band, [[at, one ? { sx: 0, o: 1 } : { sy: 0, o: 1 }, OUT], [at + 330, one ? { sx: 1 } : { sy: 1 }], ...leaves]); }
    // The tails start straight. The blade runs down them once, and they go into ringlets as if stung.
    const bs = Math.min(width * 0.620, 230);
    for (const side of [-1, 1]) {
      const tail = b.prop(svg('0 0 60 120', '<path d="M30 4 C30 40 30 80 30 116" fill="none" stroke="#e8545c" stroke-width="11" stroke-linecap="round"/>'), knot.x + side * bs * 0.160, knot.y + bs * 0.400, bs * 0.400, bs * 0.800);
      const curl = b.prop(svg('0 0 60 120', `<path d="M30 4 C54 14 52 34 30 32 C10 30 10 12 30 22 C56 34 54 60 30 58 C10 56 10 40 30 48 C56 60 54 86 30 84 C10 82 12 66 30 74 C50 82 52 100 38 108" fill="none" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M30 4 C54 14 52 34 30 32 C10 30 10 12 30 22 C56 34 54 60 30 58 C10 56 10 40 30 48 C56 60 54 86 30 84 C10 82 12 66 30 74 C50 82 52 100 38 108" fill="none" stroke="#e8545c" stroke-width="7.500" stroke-linecap="round"/>`), knot.x + side * bs * 0.160, knot.y + bs * 0.400, bs * 0.400, bs * 0.800);
      const at = curls + (side > 0 ? 650 : 0);
      for (const el of [tail, curl]) { el.style.zIndex = '8'; el.style.transformOrigin = '50% 0'; el.style.scale = `${side} 1`; }
      track(tail, [[bow, { sy: 0, o: 1, r: side * -24 }, OUT], [bow + 300, { sy: 1 }], [at + 420, { o: 1 }], [at + 421, { o: 0 }]]);
      track(curl, [[at + 420, { o: 0, sy: 1.150, r: side * -24 }], [at + 421, { o: 1 }, OUT], [at + 560, { sy: 0.700 }, SOFT], [at + 700, { sy: 1.060 }, SOFT], [at + 840, { sy: 0.960 }, SOFT], [at + 960, { sy: 1 }], ...leaves]);
      const cut = b.prop(svg('0 0 80 120', `<path d="M36 52 L30 6 C32 2 38 2 40 7 L50 50 Z M44 52 L50 6 C48 2 42 2 40 7 L30 50 Z" fill="#c4ccd8" ${S}/><circle cx="24" cy="84" r="16" fill="none" stroke="${L}" stroke-width="12"/><circle cx="24" cy="84" r="16" fill="none" stroke="#5c9cd4" stroke-width="6"/><circle cx="56" cy="84" r="16" fill="none" stroke="${L}" stroke-width="12"/><circle cx="56" cy="84" r="16" fill="none" stroke="#5c9cd4" stroke-width="6"/><path d="M33 70 L44 46 M47 70 L36 46" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`), knot.x + side * bs * 0.260, knot.y + bs * 0.550, bs * 0.400, bs * 0.600);
      cut.style.zIndex = '8';
      track(cut, [[at - 1, { o: 0, x: side * width, y: -bs * 0.100, r: side * -30 }], [at, { o: 1 }, OUT], [at + 180, { x: 0 }, SOFT], [at + 420, { x: side * bs * 0.300, y: bs * 0.560 }, IN], [at + 700, { x: side * b.view.width, y: bs * 0.900 }], [at + 701, { o: 0 }]]);
    }
    const loops = b.prop(svg('0 0 160 90', `<path d="M78 46 C50 4 8 4 8 34 C8 66 52 70 78 46 Z M82 46 C110 4 152 4 152 34 C152 66 108 70 82 46 Z" fill="#e8545c" ${S}/><path d="M66 44 C48 26 26 24 24 36 M94 44 C112 26 134 24 136 36" fill="none" stroke="#b83c48" stroke-width="4" stroke-linecap="round"/><path d="M66 34 C72 28 88 28 94 34 V58 C88 64 72 64 66 58 Z" fill="#f0747c" ${S}/>`), knot.x, knot.y, bs, bs * 0.563);
    loops.style.zIndex = '8';
    track(loops, [[bow, { s: 0, o: 1 }, OUT], [bow + 280, { s: 1.150 }, SOFT], [bow + 420, { s: 1 }], ...leaves]);
    const coat = catCoat(0);
    const ARM = 'M150 900 C250 560 60 330 128 210 C140 160 90 120 58 66';
    const finger = b.prop(svg('0 0 120 160', `<path d="${ARM}" fill="none" stroke="${coat.line}" stroke-width="58"/><path d="${ARM}" fill="none" stroke="${coat.fur}" stroke-width="51"/><path d="${ARM}" fill="none" stroke="${coat.mark}" stroke-width="51" stroke-dasharray="9 34" stroke-dashoffset="-6"/><path d="M82 34 C70 10 48 10 44 24 C30 16 16 30 22 44 C10 50 12 70 28 74 C32 90 56 94 68 82 C88 84 98 52 82 34 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3.500" stroke-linejoin="round"/><path d="M44 25 L54 40 M22 45 L38 52 M28 73 L42 64" stroke="${coat.line}" stroke-width="3.400" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), knot.x + bs * 0.140, knot.y + bs * 0.220, bs * 0.420, bs * 0.560);
    finger.style.zIndex = '8';
    track(finger, [[ribbon + 200, { y: b.view.height, o: 1 }, OUT], [ribbon + 560, { y: 0 }, SOFT], [ribbon + 680, { y: bs * 0.020 }], [bow - 60, { y: 0 }, IN], [bow + 250, { y: b.view.height }]]);
    for (const tile of b.tiles) { const at = folds + (tile.dy > height * 0.320 ? 850 : tile.dy < -height * 0.320 ? 1130 : tile.dx < 0 ? 280 : 560); track(tile.el, [[at + 60, { s: 1, o: 1 }, SOFT], [at + 360, { s: 0.960 }], [ribbon + 200, { o: 1 }], [ribbon + 210, { o: 0 }]]); tile.el.style.zIndex = '3'; }
    b.say('swish', ...range(4, (one) => folds + 200 + one * 280));
    b.say('stamp', ribbon + 560);
    b.say('pop', bow + 100);
    b.say('shutter', curls + 180, curls + 830);
    b.say('spin', curls + 440, curls + 1090);
    b.say('whoosh', away + 250);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f0d4b4, #f8e4cc 78%, #b88460 78.200%, #a47450)');
    const [builds, last, gives, clears, places, beams] = [500, 3200, 4300, 5500, 6700, 7600];
    const shelfY = p.floor - h * 0.570;
    const sw = phone ? w * 0.940 : h * 1.300;
    const shelf = p.prop('', mid, sw, h * 0.036, shelfY + h * 0.036);
    shelf.style.cssText += `;background:linear-gradient(#c48c5c, #a47044);border:4px solid ${L};border-radius:5px;box-sizing:border-box;z-index:2`;
    const cs = h * (phone ? 0.150 : 0.190);
    const on = (inner: string, x: number, wide = cs, high = cs) => { const el = p.prop(svg(`0 0 ${(100 * wide) / cs} ${(100 * high) / cs}`, inner), x, wide, high, shelfY + 3); el.style.zIndex = '3'; return el; };
    // A cup that was won, a vase that was dear, and a clock that was somebody's. They can all move up.
    const cup = on(`<path d="M28 10 H72 C74 44 64 58 50 60 C36 58 26 44 28 10 Z" fill="#fcc43c" ${S}/><path d="M28 18 C8 14 10 44 32 42 M72 18 C92 14 90 44 68 42" fill="none" ${S}/><path d="M50 60 V80 M32 96 C32 84 68 84 68 96 Z" fill="#fcc43c" ${S}/><path d="M50 22 L53 30 L62 30 L55 36 L58 45 L50 40 L42 45 L45 36 L38 30 L47 30 Z" fill="#fff"/>`, mid);
    const vase = on(`<path d="M36 6 H64 C62 22 82 34 80 60 C78 86 66 97 50 97 C34 97 22 86 20 60 C18 34 38 22 36 6 Z" fill="#94bce4" ${S}/><path d="M24 48 q8 -10 16 0 t16 0 t18 0 M24 66 q8 -10 16 0 t16 0 t18 0" fill="none" stroke="#fff" stroke-width="4"/>`, mid - sw * 0.340);
    const clock = on(`<path d="M16 97 V42 C16 6 84 6 84 42 V97 Z" fill="#a4644c" ${S}/><circle cx="50" cy="46" r="24" fill="#fff8ec" ${S}/><path d="M50 46 V30 M50 46 L62 52" ${S}/><path d="M34 82 H66" stroke="#fcc43c" stroke-width="5" stroke-linecap="round"/>`, mid + sw * 0.340);
    track(vase, [[clears + 300, { x: 0 }, OUT], [clears + 650, { x: -sw * 0.040, r: -5 }, SOFT], [clears + 800, { r: 0 }]]);
    track(clock, [[clears + 200, { r: 0 }], [clears + 400, { r: 0 }]]);
    track(cup, [[clears + 100, { x: 0, r: 0 }, IN], [clears + 450, { x: -sw * 0.190, r: 6 }, SOFT], [clears + 620, { r: 0 }]]);
    // Three corks, four matches, two pins, one feather, and a very great deal of glue.
    const THING = (parts: number) => `${parts > 1 ? `<path d="M30 76 L24 98 M42 78 L42 99 M62 77 L66 98 M74 74 L82 95" stroke="#e8c48c" stroke-width="5" stroke-linecap="round"/>` : ''}${parts > 0 ? `<path d="M22 56 L78 48 L82 72 L26 80 Z" fill="#d8a46c" ${S}/><path d="M34 62 l3 3 M48 68 l3 -3 M62 58 l4 3 M70 66 l3 2" stroke="#a8743c" stroke-width="3" stroke-linecap="round"/>` : ''}${parts > 2 ? `<path d="M66 20 L92 28 L84 52 L60 44 Z" fill="#e0b07c" ${S}/><circle cx="74" cy="33" r="4" fill="#fff" stroke="${L}" stroke-width="2"/><circle cx="74" cy="33" r="1.600" fill="${L}"/><circle cx="84" cy="37" r="5.500" fill="#fff" stroke="${L}" stroke-width="2"/><circle cx="85" cy="38" r="1.800" fill="${L}"/><path d="M66 20 L64 8 L74 21 M80 24 L86 11 L91 27" fill="#d8a46c" ${S}/>` : ''}${parts > 3 ? `<path d="M22 60 L6 46 L12 38 L26 54 Z" fill="#d8a46c" ${S}/><path d="M10 42 C0 30 2 16 8 8 C16 18 16 32 12 42 Z" fill="#8cc4e4" ${S}/>` : ''}`;
    const small = h * (phone ? 0.330 : 0.400);
    const big = small * 1.440;
    const ground = p.floor - h * 0.035;
    const kx = phone ? w * 0.250 : mid - h * 0.420;
    const gx = phone ? w * 0.720 : mid + h * 0.300;
    const table = { x: kx + small * 0.540, y: ground - h * 0.010 };
    const ts = cs * 0.860;
    const states = range(5, (parts) => { const el = p.prop(svg('0 0 100 100', THING(parts)).replace('<svg ', '<svg overflow="visible" '), table.x, ts, ts, table.y); el.style.zIndex = '8'; return el; });
    const adds = [builds + 300, builds + 1000, builds + 1700, last - 200];
    for (const [parts, el] of states.entries()) { if (!parts) { el.remove(); continue; } const at = adds[parts - 1]!; const until = adds[parts]; const keys: Key[] = [[at, { o: 0, s: 0.800 }], [at + 1, { o: 1 }, OUT], [at + 130, { s: 1.120 }, SOFT], [at + 260, { s: 1 }]]; if (until) keys.push([until, { o: 1 }], [until + 1, { o: 0 }]); else { const to = { x: gx - big * 0.250 - table.x, y: ground - big * 0.330 - table.y }; keys.push([gives, { x: 0, y: 0 }, SOFT], [gives + 500, { x: to.x, y: to.y }], ...range(4, (one): Key => [gives + 700 + one * 200, { r: one % 2 ? 6 : -6 }, SOFT]), [places - 300, { x: to.x, y: to.y, r: 0 }, SOFT], [places + 200, { x: mid - table.x + sw * 0.020, y: shelfY - h * 0.030 - table.y }, IN], [places + 350, { y: shelfY + 3 - table.y, s: cs / ts }], [beams, { r: 0 }, SOFT], [beams + 500, { r: -5 }, SOFT], [beams + 800, { r: -4 }]); } track(el, keys); }
    const glue = p.prop(svg('0 0 50 90', `<path d="M10 34 H40 V82 C40 88 10 88 10 82 Z" fill="#fff" ${S}/><path d="M16 34 L21 12 H29 L34 34 Z" fill="#e8747c" ${S}/><path d="M12 52 H38 V70 H12 Z" fill="#5c9cd4"/>`), table.x + ts * 0.720, h * 0.075, h * 0.135, table.y + h * 0.010);
    glue.style.zIndex = '7';
    track(glue, adds.flatMap((at): Key[] => [[at - 280, { x: 0, y: 0, r: 0 }, SOFT], [at - 130, { x: -ts * 0.250, y: -ts * 0.500, r: -130 }], [at - 20, { x: -ts * 0.250, y: -ts * 0.460, r: -130 }, SOFT], [at + 130, { x: 0, y: 0, r: 0 }]]));
    const child = (mood: 'calm' | 'happy', paw?: [number, number]) => { const el = p.prop(catSitSvg(0, mood, 'up', paw ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${paw ? catHold(catCoat(0), '', [[1, paw]] as never) : ''}</svg>`), kx, small * 0.780, small, ground); el.style.zIndex = '6'; return el; };
    const [works, glad] = [child('calm', [50, 45]), child('happy')];
    track(works, [[builds, { r: 0 }], ...range(12, (one): Key => [builds + 100 + one * 240, { r: one % 2 ? 4 : -2 }, SOFT]), [gives + 500, { r: 0, o: 1 }], [gives + 501, { o: 0 }]]);
    track(glad, [[gives + 500, { o: 0 }], [gives + 501, { o: 1 }], [beams, { y: 0 }, OUT], ...range(8, (one): Key => [beams + 150 + one * 260, { y: one % 2 ? 0 : -h * 0.035 }, one % 2 ? OUT : IN])]);
    const parent = (mood: 'calm' | 'happy', paw?: [number, number]) => { const el = p.prop(catSitSvg(5, mood, 'up', paw ? { front: 'right' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${paw ? catHold(catCoat(5), '', [[-1, paw]] as never) : ''}</svg>`), gx, big * 0.780, big, ground - h * 0.010); el.style.zIndex = '5'; return el; };
    const [waits, holds, puts, proud] = [parent('calm'), parent('happy', [6, 42]), parent('happy', [6, 8]), parent('happy')];
    const during = (el: HTMLElement, from: number, to: number, moves: Key[] = []) => track(el, [...(from ? [[from, { o: 0 }], [from + 1, { o: 1 }]] as Key[] : [[0, { o: 1 }]] as Key[]), ...moves, ...(to < 10000 ? [[to, { o: 1 }], [to + 1, { o: 0 }]] as Key[] : [])]);
    during(waits, 0, gives + 450, [[gives - 400, { r: 0 }, SOFT], [gives, { r: -6 }]]);
    during(holds, gives + 450, clears, [[gives + 700, { r: -6 }, SOFT], [gives + 1000, { r: 0 }]]);
    during(puts, clears, places + 500, [[clears + 250, { y: -h * 0.020 }, SOFT], [clears + 700, { y: 0 }]]);
    during(proud, places + 500, 10000, range(6, (one): Key => [beams + 200 + one * 380, { r: one % 2 ? 3 : -3 }, SOFT]));
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff8c4 0 20%, #fff8c400 70%)"></div>', mid + sw * 0.020, cs * 2.400, cs * 2.400, shelfY + cs * 0.700);
    glow.style.zIndex = '1';
    track(glow, [[places + 300, { o: 0 }], [beams, { o: 1 }]]);
    p.say('squeak', ...adds.map((at) => at - 100));
    p.say('tok', ...adds);
    p.voice('kitten1', gives, 1, 0.500);
    p.say('servo', clears + 200);
    p.say('tok', places + 350);
    p.say('beam', beams);
    p.voice('purr', beams + 300, 0.850, 0.650);
  }],
  show: { shapes: ['heart', 'star', 'dot'], colors: ['#54a48c', '#e8545c', '#fcc43c', '#d8a46c'] },
};
export default day;
