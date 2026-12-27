/** Thanksgiving: a wishbone is pulled over the board, it snaps, and the longer half gets the tiles; a list of thanks is said aloud, and each thing said takes shape at the table. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const L = '#3c2820';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** An arm from the edge of the page, its paw at (34, 34) of 120 x 70. */
const PULL = (paint: number) => { const coat = catCoat(paint); const limb = 'M900 60 C600 34 260 74 46 34'; return `<path d="${limb}" fill="none" stroke="${coat.line}" stroke-width="38"/><path d="${limb}" fill="none" stroke="${coat.fur}" stroke-width="32"/>${coat.mark ? `<path d="${limb}" fill="none" stroke="${coat.mark}" stroke-width="32" stroke-dasharray="9 28"/>` : ''}<path d="M54 10 C42 0 29 5 28 14 C16 10 7 19 14 27 C4 31 6 44 18 45 C20 56 39 60 50 52 C64 50 68 22 54 10 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/><path d="M29 15 L38 22 M15 28 L28 31 M19 45 L30 40" stroke="${coat.line}" stroke-width="2.800" stroke-linecap="round"/>`; };

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [comes, pulls, snaps, takes, goes] = [60, 1000, 2500, 2900, 3900];
    // Whoever gets the longer half gets the wish. Everybody wishes for the same thing, namely the longer half.
    const bw = Math.min(width * 0.800, height * 0.620);
    const bh = bw * 1.060;
    const y = b.mid.y + height * 0.020;
    const LEFT = 'M88 26 C80 40 74 60 56 88 C42 110 22 132 10 152 C6 160 16 168 24 160 C40 142 62 122 78 96 C90 76 94 56 98 46';
    const RIGHT = 'M98 46 C104 62 112 84 124 100 C138 124 160 144 176 160 C184 168 194 160 190 152 C178 132 160 112 146 90 C128 62 122 42 114 26 C122 8 80 8 88 26';
    const bone = (d: string) => `<svg viewBox="0 0 200 180" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="${d} Z" fill="#fff4dc" stroke="${L}" stroke-width="4" stroke-linejoin="round"/></svg>`;
    const halves = [[-1, LEFT], [1, RIGHT]] as const;
    const off = b.view.width * 0.750;
    const strain = (side: number): Key[] => range(9, (one): Key => [pulls + 200 + one * ((snaps - pulls - 200) / 9), { r: side * -(2 + one * 0.600 + (one % 2) * 1.600), x: side * (one % 2) * 2 }, SOFT]);
    for (const [side, d] of halves) {
      const half = b.prop(bone(d), b.mid.x, y, bw, bh * 0.850);
      half.style.zIndex = '7';
      half.style.transformOrigin = '49% 14%';
      const long = side > 0;
      track(half, [[comes, { o: 0, y: -height * 0.350 }, OUT], [comes + 600, { o: 1, y: 0 }], [pulls, { r: 0, x: 0 }, SOFT], ...strain(side), [snaps, { r: side * -8, x: 0 }, OUT], [snaps + 220, { x: side * width * 0.200, r: side * (long ? -26 : -52), y: long ? -height * 0.040 : height * 0.060 }, SOFT], [takes, { x: side * width * 0.170 }], [goes, { x: side * width * 0.170 }, IN], [goes + 900, { x: side * off * 1.300 }]]);
      const as = bw * 0.520;
      const hand = { x: b.mid.x + side * bw * 0.440, y: y + bh * 0.330 };
      const arm = b.prop(`<svg viewBox="0 0 120 70" overflow="visible" style="display:block;width:100%;height:100%${side < 0 ? ';transform:scaleX(-1)' : ''}" aria-hidden="true">${PULL(long ? 0 : 1)}</svg>`, hand.x + side * as * 0.200, hand.y, as, as * 0.583);
      arm.style.zIndex = '7';
      track(arm, [[comes + 300, { o: 1, x: side * off }, OUT], [pulls - 100, { x: 0 }], [pulls, { y: 0 }, SOFT], ...range(9, (one): Key => [pulls + 200 + one * ((snaps - pulls - 200) / 9), { x: side * bw * (0.010 + one * 0.007 + (one % 2) * 0.018), y: -bw * (one % 2) * 0.010 }, SOFT]), [snaps, { x: side * bw * 0.080 }, OUT], [snaps + 220, { x: side * (width * 0.200 + bw * (long ? 0.120 : 0.020)), y: long ? -height * 0.160 : height * -0.100 }, SOFT], [takes, { x: side * (width * 0.170 + bw * (long ? 0.120 : 0.020)) }], [goes, { x: side * (width * 0.170 + bw * (long ? 0.120 : 0.020)) }, IN], [goes + 900, { x: side * off * 1.300 }]]);
    }
    const crack = b.prop(`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2 L58 32 L84 14 L68 40 L98 48 L68 58 L86 86 L58 68 L50 98 L42 68 L14 86 L32 58 L2 48 L32 40 L16 14 L42 32 Z" fill="#ffe08c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/></svg>`, b.mid.x, y - bh * 0.300, bw * 0.420);
    crack.style.zIndex = '8';
    track(crack, [[snaps - 1, { o: 0, s: 0.300 }], [snaps, { o: 1 }, OUT], [snaps + 160, { s: 1.200 }], [snaps + 380, { s: 1.300, o: 0 }]]);
    // The tiles lean to the one and to the other, as far as they can without leaving; and then it is decided.
    for (const tile of b.tiles) {
      const own = b.random();
      const lean = (tile.dx < 0 ? -1 : 1) * b.size * 0.140;
      const keys: Key[] = [[pulls, { x: 0, y: 0, r: 0 }, SOFT], ...range(6, (one): Key => [pulls + 200 + one * 230, { x: one % 2 ? lean : -lean * 0.400, r: one % 2 ? 3 : -3 }, SOFT]), [snaps, { x: 0, r: 0 }, OUT], [snaps + 140, { y: -b.size * (0.300 + own * 0.400), r: (own - 0.500) * 24 }, IN], [snaps + 320, { y: 0, r: 0 }]];
      const wait = takes + (1 - (tile.dx / width + 0.500)) * 700 + own * 250;
      const grip = { x: b.mid.x + width * 0.300, y: y + height * 0.040 };
      const turn = own * Math.PI * 2;
      const ring = bw * (0.080 + ((tile.row * 0.618 + tile.col * 0.381) % 1) * 0.200);
      const there = { x: grip.x + Math.cos(turn) * ring - tile.x, y: grip.y + Math.sin(turn) * ring - tile.y };
      const small = Math.min(1, (bw * 0.110) / b.size);
      const till = Math.max(wait + 420, goes);
      track(tile.el, [...keys, [wait, { x: 0, y: 0 }, IN], [wait + 420, { ...there, s: small, r: own * 300 }], [till, { ...there }, IN], [Math.max(till + 300, goes + 900), { x: there.x + off * 1.300, y: there.y }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('squeak', pulls + 300, pulls + 800);
    b.say('crackle', snaps - 150);
    b.say('stamp', snaps);
    b.say('whoosh', takes + 200);
    b.voice('trill1', snaps + 350, 1, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e8b47c 0 72%, #94603c 72.300%, #7c4c30)');
    const across = phone ? w : h * 2.100;
    const x = (part: number) => mid + part * across;
    const table = p.floor - h * 0.170;
    // Nothing on it yet but the cloth. Somebody stands up, and has something to say.
    const cloth = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M12 4 H388 L398 86 C380 98 366 80 348 90 C330 98 318 82 300 90 C282 98 268 82 250 90 C232 98 218 82 200 90 C182 98 168 82 150 90 C132 98 118 82 100 90 C82 98 68 82 50 90 C34 98 20 82 2 88 Z" fill="#fff8ec" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M10 22 H390" stroke="#d4744c" stroke-width="5"/></svg>`, mid, across * 0.980, h * 0.200, p.floor - h * 0.005);
    cloth.style.zIndex = '5';
    const window0 = p.prop(svg('0 0 100 100', `<path d="M6 6 H94 V94 H6 Z" fill="#8cb4d4" stroke="#fff4e0" stroke-width="8"/><path d="M10 74 C30 62 50 70 90 58 V90 H10 Z" fill="#c48c3c"/><path d="M50 8 V92 M8 50 H92" stroke="#fff4e0" stroke-width="6"/>`), x(phone ? 0.260 : 0.330), h * 0.240, h * 0.240, p.floor * 0.450);
    window0.style.zIndex = '1';
    const says = [900, 2300, 3700, 5100, 6500];
    const cs = h * (phone ? 0.320 : 0.400);
    const sx = x(phone ? -0.350 : -0.370);
    const speaker = (mood: 'calm' | 'happy') => { const el = p.prop(catSitSvg(1, mood).replace(/<\/svg>$/, `<path d="M18 35 L25 39 L32 35 L32 43 L25 39.500 L18 43 Z" fill="#d4744c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/></svg>`), sx, cs * 0.780, cs, table + cs * 0.260); el.style.zIndex = '3'; return el; };
    const [before, after] = [speaker('calm'), speaker('happy')];
    track(before, [[0, { r: 0 }], ...says.flatMap((at): Key[] => [[at, { r: 0 }, SOFT], [at + 180, { r: 4, y: -h * 0.010 }, SOFT], [at + 420, { r: 0, y: 0 }]]), [8000, { o: 1 }], [8001, { o: 0 }]]);
    track(after, [[8000, { o: 0 }], [8001, { o: 1 }, SOFT], [8400, { r: -4 }, SOFT], [8900, { r: 4 }, SOFT], [9500, { r: 0 }]]);
    // For the roof. For what is warm. For those who came. For the one who is new. And for pie.
    const HOUSE = `<path d="M10 30 L30 10 L50 30 V52 H10 Z" fill="#d4744c" ${S}/><path d="M25 52 V38 H35 V52" fill="#fff4dc" ${S}/>`;
    const FIRE = `<path d="M30 6 C46 22 46 44 30 52 C14 44 14 22 30 6 Z" fill="#f4a43c" ${S}/><path d="M30 28 C38 36 37 46 30 49 C23 46 22 36 30 28 Z" fill="#fff0b4"/>`;
    const PALS = `<path d="M8 28 L10 12 L18 18 H24 L32 12 L34 28 C34 42 8 42 8 28 Z" fill="#fff" ${S}/><path d="M28 42 L30 28 L37 33 H43 L50 28 L52 42 C52 54 28 54 28 42 Z" fill="#8c8c94" ${S}/>`;
    const SMALL = `<path d="M30 50 C10 36 10 18 20 14 C26 12 30 18 30 22 C30 18 34 12 40 14 C50 18 50 36 30 50 Z" fill="#e8747c" ${S}/>`;
    const PIE = `<path d="M8 34 H52 L46 48 H14 Z" fill="#c4ccd4" ${S}/><path d="M6 34 C8 14 52 14 54 34 Z" fill="#e0a45c" ${S}/><path d="M22 28 L26 22 M30 27 V20 M38 28 L34 22" ${S}/>`;
    for (const [one, thing] of [HOUSE, FIRE, PALS, SMALL, PIE].entries()) {
      const at = says[one]!;
      const size = h * (phone ? 0.170 : 0.200);
      const bubble = p.prop(svg('0 0 90 80', `<path d="M14 4 H76 C86 4 87 12 87 20 V44 C87 56 82 60 72 60 H34 L16 76 L20 60 H14 C4 60 3 52 3 44 V18 C3 8 6 4 14 4 Z" fill="#fff" ${S}/><g transform="translate(17 3) scale(0.930)">${thing}</g>`), sx + cs * 0.500, size, size * 0.889, table + cs * 0.260 - cs * 0.960);
      bubble.style.zIndex = '7';
      bubble.style.transformOrigin = '10% 100%';
      track(bubble, [[at, { o: 0, s: 0.300 }, OUT], [at + 200, { o: 1, s: 1.080 }, SOFT], [at + 320, { s: 1 }], [at + 950, { s: 1, o: 1 }], [at + 1150, { o: 0, s: 0.800 }]]);
      p.voice((['meow1', 'meow2', 'meow3', 'meow2', 'meow1'] as const)[one]!, at, 1, 0.350);
      p.say('pop', at + 620);
    }
    const appear = (el: HTMLElement, at: number, z: number) => { el.style.zIndex = String(z); track(el, [[at, { o: 0, s: 0.300, y: -h * 0.040 }, OUT], [at + 220, { o: 1, s: 1.120, y: 0 }, SOFT], [at + 380, { s: 0.970 }, SOFT], [at + 500, { s: 1 }]]); };
    const shown = (one: number) => says[one]! + 600;
    // The roof first: beams over their heads, and the wind stays outside.
    const beam = p.prop(`<svg viewBox="0 0 400 90" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M-4 60 L200 6 L404 60 V84 L200 30 L-4 84 Z" fill="#94603c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, across * 1.040, h * 0.200, p.floor * 0.300);
    beam.style.zIndex = '1';
    track(beam, [[shown(0), { o: 0, y: -h * 0.300 }, OUT], [shown(0) + 350, { o: 1, y: h * 0.015 }, SOFT], [shown(0) + 500, { y: 0 }]]);
    const glow = p.prop('<div style="position:absolute;inset:0;background:radial-gradient(closest-side, #ffe49cb0, transparent)"></div>', mid, across * 1.050, h * 1.050, p.floor);
    glow.style.zIndex = '2';
    track(glow, [[shown(1), { o: 0 }], [shown(1) + 500, { o: 1 }], ...range(6, (one): Key => [shown(1) + 1000 + one * 700, { o: one % 2 ? 1 : 0.780 }, SOFT])]);
    for (const part of phone ? [-0.150, 0.330] : [-0.200, 0.290]) appear(p.prop(svg('0 0 40 100', `<path d="M14 34 H26 V78 H14 Z" fill="#fff4dc" ${S}/><path d="M6 78 H34 L30 96 H10 Z" fill="#d4a444" ${S}/><path d="M20 4 C30 16 29 28 20 32 C11 28 10 16 20 4 Z" fill="#ffb43c" stroke="#e8842c" stroke-width="2"/>`), x(part), h * 0.070, h * 0.175, table + h * 0.040), shown(1), 6);
    const guests = phone ? [[0, 0.030, 1], [2, 0.390, 0.920]] as const : [[0, -0.060, 1], [2, 0.330, 0.940], [3, 0.200, 0.980]] as const;
    for (const [one, [paint, part, tall]] of guests.entries()) appear(p.prop(catSitSvg(paint, 'happy'), x(part), cs * tall * 0.780, cs * tall, table + cs * 0.260), shown(2) + one * 170, 3);
    const chair = p.prop(`<div style="position:absolute;left:10%;right:10%;top:0;height:74%">${catSitSvg(4, 'happy')}</div>${svg('0 0 60 90', `<path d="M8 56 H52 V66 H8 Z" fill="#8cb4d4" ${S}/><path d="M14 66 L8 88 M46 66 L52 88" ${S} stroke-width="5"/>`).replace('<svg ', '<svg style="position:absolute;inset:0;width:100%;height:100%" ')}`, x(phone ? 0.200 : 0.080), cs * 0.500, cs * 0.750, table + cs * 0.200);
    appear(chair, shown(3), 4);
    const ps = h * (phone ? 0.260 : 0.300);
    const pie = p.prop(svg('0 0 120 60', `<path d="M10 34 H110 L98 56 H22 Z" fill="#c4ccd4" ${S}/><path d="M4 34 C10 6 110 6 116 34 C112 40 106 32 100 38 C94 42 88 34 82 39 C76 43 70 35 64 40 C58 43 52 35 46 40 C40 43 34 35 28 39 C22 42 14 34 4 34 Z" fill="#e0a45c" ${S}/><path d="M44 24 L50 16 M60 23 V14 M76 24 L70 16" ${S}/>`), x(0.090), ps, ps * 0.500, table + h * 0.075);
    appear(pie, shown(4), 7);
    for (const one of range(3, (index) => index)) { const steam = p.prop('<svg viewBox="0 0 30 60" aria-hidden="true"><path d="M15 56 C4 44 26 34 15 22 C8 14 18 8 15 4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>', x(0.090) + (one - 1) * ps * 0.200, h * 0.040, h * 0.080, table - ps * 0.330); steam.style.zIndex = '7'; const at = shown(4) + 400 + one * 250; track(steam, [[at, { o: 0, y: h * 0.030 }], [at + 300, { o: 0.850 }, 'linear'], [at + 1400, { o: 0, y: -h * 0.070 }]]); }
    p.say('stomp', shown(0) + 330);
    p.say('candle', shown(1));
    p.voice('trill2', shown(2) + 200, 1, 0.450);
    p.voice('kitten1', shown(3) + 100, 1, 0.500);
    p.say('fiddle', 8000);
    p.voice('purr', 8300, 1, 0.450);
  }],
  show: { shapes: ['leaf', 'heart', 'star'], colors: ['#d4744c', '#f4a43c', '#94603c', '#fff4dc'] },
};
export default day;
