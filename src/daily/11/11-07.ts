/** Hug a Bear Day: stuffing comes out at a seam, the tiles are poked back in, and it is sewn up; a bear with one ear waits on a shelf, a paw reaches up, and the moth holes are stars. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c3024';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** The bear's head, 100 x 90, with the ear that is left; `eyes` open or shut. */
const HEAD = (open: boolean) => `<path d="M20 34 C6 30 4 10 18 7 C30 4 38 12 38 22" fill="#c48c54" ${S}/><path d="M22 26 C14 24 14 14 22 13 C28 12 31 17 31 22" fill="#e8bc8c"/><path d="M70 17 l5 -4 M75 21 l6 -3 M80 26 l5 -1" ${S}/><path d="M50 14 C22 14 8 34 10 54 C12 78 32 86 50 86 C68 86 88 78 90 54 C92 34 78 14 50 14 Z" fill="#c48c54" ${S}/><ellipse cx="50" cy="65" rx="21" ry="16" fill="#e8bc8c" ${S}/><path d="M42 57 H58 L50 66 Z" fill="${L}" ${S}/><path d="M50 66 V71 M42 72 q8 6 16 0" fill="none" ${S}/>${open ? `<circle cx="32" cy="46" r="6" fill="${L}"/><circle cx="30" cy="44" r="2" fill="#fff"/><circle cx="68" cy="46" r="7.500" fill="#5c9cc8" ${S}/><path d="M65 43 L71 49 M71 43 L65 49" stroke="${L}" stroke-width="1.800"/>` : `<path d="M25 47 q7 6 14 0" fill="none" ${S}/><circle cx="68" cy="46" r="7.500" fill="#5c9cc8" ${S}/><path d="M65 43 L71 49 M71 43 L65 49" stroke="${L}" stroke-width="1.800"/>`}`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [puffs, pokes, sews, ends] = [80, 1200, 3500, 4650];
    // What a bear is made of. It is lighter than one thinks, and there is always more of it than there was.
    const hole = { w: width * 0.760, h: Math.min(height * 0.300, width * 0.420) };
    const bear = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M3 3 H197 V197 H3 Z" fill="#c48c54" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/>${range(40, (one) => `<path d="M${8 + ((one * 73) % 184)} ${10 + ((one * 41) % 180)} l3 5" stroke="#a87040" stroke-width="1.800" stroke-linecap="round"/>`).join('')}</svg>`, b.mid.x, b.mid.y, width, height, true);
    bear.style.zIndex = '1';
    const slit = b.prop(`<svg viewBox="0 0 200 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M3 50 L34 20 L58 28 L88 6 L112 22 L146 8 L168 26 L197 50 L170 78 L140 72 L116 94 L84 78 L56 90 L32 74 Z" fill="#4c6484" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, b.mid.y, hole.w, hole.h, true);
    slit.style.zIndex = '2';
    b.layer.prepend(bear);
    const stitches = 7;
    const most = Math.hypot(width / 2, height / 2);
    for (const tile of b.tiles) {
      const own = b.random();
      const tuft = cover(tile, 'inset:-8%', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M12 44 C0 40 2 22 14 22 C14 8 32 4 38 14 C52 8 62 24 52 34 C58 46 44 56 34 50 C26 58 12 54 12 44 Z" fill="${['#fffaf0', '#f8ecdc', '#fcf4e4'][(tile.row + tile.col) % 3]!}" stroke="#c4a888" stroke-width="2.200" stroke-linejoin="round"/><path d="M20 34 C24 26 32 28 30 36 M38 24 C44 24 46 30 42 34" fill="none" stroke="#dcc4a8" stroke-width="2.400" stroke-linecap="round"/></svg>`);
      const at = puffs + (Math.hypot(tile.dx, tile.dy) / most) * 600 + own * 150;
      track(tuft, [[at, { s: 0.300, o: 0 }], [at + 40, { o: 1 }, OUT], [at + 260, { s: 1.200, r: (own - 0.500) * 40 }, SOFT], [at + 400, { s: 1 }]]);
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 60, duration: 160, fill: 'both' }));
      const lane = Math.max(-1, Math.min(1, tile.dx / (width / 2)));
      const [x, y] = [-tile.dx + lane * hole.w * 0.280, -tile.dy];
      const go = pokes + (Math.hypot(tile.dx, tile.dy) / most) * 1500 + own * 250;
      track(tile.el, [[go, { x: 0, y: 0, s: 1 }, SOFT], [go + 250, { x: x * 0.550, y: y * 0.550, s: 0.950, r: (own - 0.500) * 90 }, IN], [go + 420, { x, y, s: 0.600 }], [go + 520, { s: 0.200, o: 1 }], [go + 521, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    const coat = catCoat(0);
    const ps = Math.min(width * 0.340, 110);
    // An arm from the lower corner, with a broad paw that knows what it is doing: it does this to blankets.
    const reach = 'M130 640 C210 330 160 140 74 72';
    const paw = b.prop(svg('0 0 180 220', `<path d="${reach}" fill="none" stroke="${coat.line}" stroke-width="58" stroke-linecap="round"/><path d="${reach}" fill="none" stroke="${coat.fur}" stroke-width="51" stroke-linecap="round"/><path d="M196 300 l-34 -4 M192 236 l-34 2 M182 182 l-32 12 M162 138 l-28 20" stroke="${coat.mark}" stroke-width="9" stroke-linecap="round"/><path d="M96 34 C82 12 58 14 52 26 C36 18 20 32 26 48 C12 54 12 76 28 80 C28 96 48 104 62 94 C84 104 108 84 108 62 C108 50 104 42 96 34 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3.500" stroke-linejoin="round"/><path d="M52 27 L64 42 M27 49 L46 56 M29 80 L45 70" stroke="${coat.line}" stroke-width="3.500" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x + ps * 0.420, b.mid.y + ps * 0.620, ps * 1.350, ps * 1.650);
    paw.style.zIndex = '6';
    track(paw, [[pokes - 200, { y: b.view.height * 0.900, r: 14 }, OUT], ...range(7, (one): Key[] => [[pokes + 60 + one * 310, { y: ps * 0.550, x: ((one % 3) - 1) * ps * 0.500, r: ((one % 3) - 1) * 12 }, IN], [pokes + 190 + one * 310, { y: ps * 0.050, x: ((one % 3) - 1) * ps * 0.150 }, OUT]]).flat(), [sews - 60, { y: b.view.height * 0.900, r: 0 }]]);
    track(slit, [[pokes - 500, { sy: 0.040 }, OUT], [pokes - 150, { sy: 1 }], ...range(7, (one): Key[] => [[pokes + 190 + one * 310, { sy: 1.080 }, SOFT], [pokes + 330 + one * 310, { sy: 1 }]]).flat(), [sews, { sy: 1 }, SOFT], [sews + 800, { sy: 0.030 }]]);
    const gap = hole.w / stitches;
    for (const one of range(stitches, (index) => index)) { const at = sews + 120 + one * 100; const x = b.prop(svg('0 0 40 60', `<path d="M8 8 L32 52 M32 8 L8 52" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M8 8 L32 52 M32 8 L8 52" stroke="#e8545c" stroke-width="5" stroke-linecap="round"/>`), b.mid.x - hole.w / 2 + gap * (one + 0.500), b.mid.y, width * 0.113, width * 0.170); x.style.zIndex = '5'; track(x, [[at, { sy: 0, o: 1 }, OUT], [at + 130, { sy: 1.700 }], [sews + 950, { sy: 1 }], [ends, { y: 0 }, IN], [ends + 700, { y: b.view.height }]]); }
    const needle = b.prop(svg('0 0 100 30', `<path d="M4 15 L72 8 C98 8 98 22 72 22 Z" fill="#dce4ec" ${S}/><ellipse cx="80" cy="15" rx="7" ry="2.500" fill="${L}"/><path d="M80 15 C100 2 112 30 130 14" fill="none" stroke="#e8545c" stroke-width="4" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x - hole.w / 2, b.mid.y, width * 0.340, width * 0.102);
    needle.style.zIndex = '7';
    held(b, needle, 5, [0.6, 0.5], -60, [[sews - 301, { o: 0 }], [sews - 300, { o: 1, x: b.view.width, r: 0 }, OUT], ...range(stitches, (one): Key => [sews + 80 + one * 100, { y: (one % 2 ? 1 : -1) * width * 0.090, x: gap * (one + 0.500), r: one % 2 ? 32 : -32 }, SOFT]), [ends + 100, { x: b.view.width, y: 0 }]]);
    track(bear, [[ends, { y: 0 }, IN], [ends + 700, { y: b.view.height }]]);
    slit.animate([{ opacity: 1 }, { opacity: 0 }], { delay: ends - 40, duration: 40, fill: 'both' });
    b.say('pop', puffs + 200, puffs + 500);
    b.say('squeak', ...range(7, (one) => pokes + 190 + one * 310));
    b.say('swish', ...range(4, (one) => sews + 120 + one * 200));
    b.voice('purr', ends - 300, 0.800, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4dcb4, #f8ecd4)');
    const dusk = p.sky('linear-gradient(#e8946c, #f4c49c)');
    track(dusk, [[600, { o: 0 }], [2000, { o: 1 }]]);
    const night = p.sky('linear-gradient(#1c2450, #3c3c70)');
    track(night, [[2000, { o: 0 }], [3400, { o: 1 }]]);
    const [waits, reaches, falls, hugs, holes] = [300, 3700, 5000, 5900, 6900];
    const shelfY = p.floor - h * (phone ? 0.470 : 0.440);
    const shelf = p.prop(svg('0 0 300 40', `<path d="M4 4 H296 V18 H4 Z" fill="#b47c54" ${S}/><path d="M50 18 V36 L66 18 M250 18 V36 L234 18" fill="#8c5c3c" ${S}/>`), mid, phone ? w * 0.940 : h * 1.200, phone ? w * 0.125 : h * 0.160, shelfY + (phone ? w * 0.125 : h * 0.160) * 0.900);
    shelf.style.zIndex = '3';
    const span = phone ? w * 0.400 : h * 0.500;
    for (const [x, inner, big] of ([[-1, '<path d="M8 98 V14 H30 V98 Z" fill="#5c9cc8" S/><path d="M30 98 V24 H50 V98 Z" fill="#e8747c" S/><path d="M50 98 L60 20 L80 24 L70 98 Z" fill="#7cb46c" S/><path d="M12 28 H26 M34 40 H46" stroke="#fff" stroke-width="4"/>', 0.220], [0.920, '<path d="M40 60 V34" fill="none" S/><path d="M40 56 C40 46 50 42 60 42 C60 52 50 58 40 56 Z" fill="#7cb46c" S/><path d="M40 38 C24 38 22 20 26 8 L34 16 L40 5 L46 16 L54 8 C58 20 56 38 40 38 Z" fill="#e8747c" S/><path d="M18 60 H62 L56 98 H24 Z" fill="#fcc43c" S/><path d="M14 54 H66 V66 H14 Z" fill="#fcc43c" S/>', 0.170]] as const)) { const el = p.prop(svg('0 0 84 100', inner.replaceAll('S/>', `${S}/>`)), mid + x * span * 0.860, h * big * 0.840, h * big, shelfY + h * 0.006); el.style.zIndex = '2'; }
    const BODY = `<path d="M26 150 C16 124 22 98 50 96 C78 98 84 124 74 150 Z" fill="#c48c54" ${S}/><ellipse cx="50" cy="128" rx="17" ry="19" fill="#e8bc8c"/><path d="M50 110 V146 M46 116 h8 M46 124 h8 M46 132 h8 M46 140 h8" stroke="#a87040" stroke-width="2.400" stroke-linecap="round"/><path d="M28 104 C12 108 6 122 10 132 C18 138 28 126 32 116 Z M72 104 C88 108 94 122 90 132 C82 138 72 126 68 116 Z" fill="#c48c54" ${S}/><path d="M30 150 C16 152 8 144 14 136 C22 130 38 138 40 148 Z M70 150 C84 152 92 144 86 136 C78 130 62 138 60 148 Z" fill="#c48c54" ${S}/><circle cx="20" cy="142" r="5" fill="#e8bc8c"/><circle cx="80" cy="142" r="5" fill="#e8bc8c"/>`;
    const HOLES = [[24, 60], [76, 30], [82, 68], [36, 26], [30, 116], [70, 114], [84, 124], [18, 124], [44, 104]] as const;
    const bh = h * (phone ? 0.330 : 0.370);
    const make = (open: boolean) => p.prop(svg('0 0 100 154', `${BODY}<g transform="translate(0 10)">${HEAD(open)}</g>${HOLES.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#7c4c30"/>`).join('')}`), mid, bh * 0.650, bh, shelfY + h * 0.004);
    const [bear, asleep] = [make(true), make(false)];
    // All day it has looked at the door. It has practised its face for it.
    const ground = p.floor - h * 0.040;
    const drop = ground - shelfY - h * 0.006;
    const hugX = 0;
    track(bear, [[waits, { r: 0 }, SOFT], [waits + 900, { r: 3 }, SOFT], [waits + 2000, { r: -3 }, SOFT], [reaches, { r: 0 }], [reaches + 600, { r: 0, y: 0 }, SOFT], ...range(4, (one): Key => [reaches + 750 + one * 120, { r: one % 2 ? 4 : -4 }, SOFT]), [falls, { r: 8, y: 0 }, IN], [falls + 450, { r: 24, y: drop - h * 0.110, x: h * 0.020 }], [falls + 600, { r: 0, y: drop, x: hugX }], [falls + 680, { sy: 0.900 }, SOFT], [falls + 850, { sy: 1 }], [hugs + 1200, { o: 1 }], [hugs + 1201, { o: 0 }]]);
    track(asleep, [[hugs + 1200, { o: 0, y: drop }], [hugs + 1201, { o: 1 }], ...range(4, (one): Key => [hugs + 1500 + one * 700, { r: one % 2 ? 1.500 : -1.500 }, SOFT])]);
    for (const el of [bear, asleep]) el.style.zIndex = '5';
    const coat = catCoat(0);
    const tall = h * (phone ? 0.330 : 0.370);
    const kittenX = mid - bh * 0.470;
    const [comes, sleeps] = range(2, () => { const cat = p.prop(catSitSvg(0, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" '), kittenX, tall * 0.780, tall, ground + h * 0.006); cat.style.zIndex = '4'; return cat; });
    const jumps = p.prop(catSitSvg(0, 'calm', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, '', [[1, [46, 8]]] as never)}</svg>`), kittenX, tall * 0.780, tall, ground + h * 0.006);
    jumps.style.zIndex = '4';
    const need = shelfY - bh * 0.120 - (ground - tall * 0.870);
    track(jumps, [[reaches - 900, { x: -w * 0.700, o: 1 }, OUT], ...range(4, (one): Key => [reaches - 760 + one * 140, { x: -w * 0.700 * (1 - (one + 1) / 4), y: one % 2 ? 0 : -h * 0.030 }, SOFT]), [reaches - 60, { sy: 0.880 }, OUT], [reaches + 170, { sy: 1.050, y: need * 0.620 }, IN], [reaches + 380, { sy: 1, y: 0 }], [reaches + 480, { sy: 0.840 }, OUT], [reaches + 750, { sy: 1.060, y: need }, IN], [reaches + 1010, { sy: 0.900, y: 0 }, SOFT], [reaches + 1130, { sy: 1 }], [falls - 1, { x: 0, o: 1 }], [falls, { o: 0 }]]);
    track(comes!, [[falls - 1, { x: 0, o: 0 }], [falls, { o: 1 }, OUT], [falls + 300, { x: -h * 0.050 }], [hugs, { x: -h * 0.050, y: 0 }, SOFT], [hugs + 350, { x: 0, r: 7 }], [hugs + 1200, { o: 1, r: 7 }], [hugs + 1201, { o: 0 }]]);
    track(sleeps!, [[hugs + 1200, { o: 0, r: 7 }], [hugs + 1201, { o: 1 }], ...range(4, (one): Key => [hugs + 1500 + one * 700, { r: one % 2 ? 8 : 6 }, SOFT])]);
    const round = p.prop(svg('0 0 100 60', `<path d="M4 10 C30 2 66 14 82 30" fill="none" stroke="${coat.line}" stroke-width="22" stroke-linecap="round"/><path d="M4 10 C30 2 66 14 82 30" fill="none" stroke="${coat.fur}" stroke-width="17" stroke-linecap="round"/><path d="M74 20 l7 5 M70 30 l7 6" stroke="${coat.line}" stroke-width="2.400" stroke-linecap="round"/><path d="M30 2 l-3 14 M46 6 l-4 14" stroke="${coat.mark}" stroke-width="5" stroke-linecap="round"/>`), kittenX + tall * 0.330, tall * 0.420, tall * 0.252, ground - tall * 0.190);
    round.style.zIndex = '6';
    round.style.transformOrigin = '4% 16%';
    track(round, [[hugs + 250, { o: 0, r: 70 }], [hugs + 251, { o: 1 }, OUT], [hugs + 550, { r: 0 }], ...range(4, (one): Key => [hugs + 1500 + one * 700, { r: one % 2 ? 2 : -2 }, SOFT])]);
    // Moths had been at it. One can see right through to whatever is behind; and look what is behind.
    for (const [one, [x, y]] of HOLES.entries()) { const s = h * 0.052; const star = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 L24 16 L39 20 L24 24 L20 39 L16 24 L1 20 L16 16 Z" fill="#fff4b4"/></svg>', mid + ((x - 50) / 100) * bh * 0.650, s, s, ground - bh * (1 - y / 154) + s / 2); star.style.zIndex = '7'; const at = holes + one * 110; const spread = phone ? w : h * 1.500; const to = { x: (((one * 0.618 + 0.080) % 1) - 0.500) * spread * 0.900 - ((x - 50) / 100) * bh * 0.650, y: -(h * (0.900 - ((one * 0.755) % 1) * 0.280) - (p.floor - ground) - bh * (1 - y / 154)) }; track(star, [[at, { s: 0, o: 1, r: 0 }, OUT], [at + 300, { s: 1, r: 45 }, SOFT], [at + 700, { s: 0.700, r: 90 }, SOFT], [at + 1700, { x: to.x, y: to.y, s: 1.200, r: 180 }, SOFT], [Math.min(9950, at + 2250), { s: 0.800, r: 225 }]]); }
    for (const one of range(phone ? 16 : 34, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.500" fill="#fff"/></svg>', ((one * 0.755) % 1) * w, h * 0.010, h * 0.010, p.floor - h * (0.560 + ((one * 0.570) % 1) * 0.420)); star.style.zIndex = '1'; track(star, [[holes + 900 + one * 25, { o: 0 }], [holes + 1500 + one * 25, { o: 0.800 }]]); }
    p.say('tok', waits + 900, waits + 2000);
    p.say('scuttle', reaches + 700);
    p.say('squeak', falls + 600, hugs + 350);
    p.say('beam', holes + 900);
    p.voice('kitten1', reaches + 200, 1, 0.400);
    p.voice('purr', hugs + 500, 1.100, 0.600);
  }],
  show: { shapes: ['star', 'heart', 'paw'], colors: ['#fff4b4', '#c48c54', '#e8747c', '#5c9cc8'] },
};
export default day;
