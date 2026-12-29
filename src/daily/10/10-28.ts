/** Animation Day: a slotted drum spins, and the tiles seen through it gallop off; a cat is drawn, redrawn and redrawn, and between two sheets it makes faces at the one who draws. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#34303c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [comes, stands, runs, ends] = [80, 800, 1500, 4500];
    // Slow enough to be kind to the eye. The horse needed twelve pictures; a tile makes do with two legs.
    const slot = width / 3;
    const drum = b.prop(`<div style="position:absolute;inset:0;overflow:hidden;border:4px solid ${L};border-radius:14px;box-sizing:border-box"><div class="slots" style="position:absolute;top:0;bottom:0;left:${(-slot).toFixed(1)}px;width:${(width + slot * 3).toFixed(1)}px;background:repeating-linear-gradient(90deg, #6c5a7cd8 0 ${(slot * 0.480).toFixed(1)}px, #6c5a7c00 ${(slot * 0.520).toFixed(1)}px ${(slot * 0.960).toFixed(1)}px, #6c5a7cd8 ${slot.toFixed(1)}px)"></div></div>`, b.mid.x, b.mid.y, width * 1.060, height * 1.020);
    const band = (y: number, tall: number, up: boolean) => { const el = b.prop(`<svg viewBox="0 0 300 40" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="${up ? 'M3 20 C60 2 240 2 297 20 V36 C240 20 60 20 3 36 Z' : 'M3 4 C60 20 240 20 297 4 V22 C240 40 60 40 3 22 Z'}" fill="#e8b45c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, y, width * 1.120, tall); el.style.zIndex = '7'; return el; };
    const parts = [drum, band(top, Math.min(46, width * 0.140), true), band(bottom, Math.min(46, width * 0.140), false)];
    drum.style.zIndex = '6';
    for (const el of parts) track(el, [[comes, { y: b.view.height }, OUT], [comes + 600, { y: 0 }], [ends, { y: 0 }, IN], [ends + 700, { y: -b.view.height * 1.050 }]]);
    drum.querySelector('.slots')!.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${slot.toFixed(1)}px)` }], { delay: stands, duration: 560, iterations: Math.ceil((5600 - stands) / 560) });
    for (const tile of b.tiles) {
      const own = b.random();
      const legs = cover(tile, 'inset:auto 6% -34% 6%;height:46%;z-index:0', `<svg viewBox="0 0 60 28" style="display:block;width:100%;height:100%" overflow="visible" aria-hidden="true"><path class="fore" d="M42 0 L52 14 L48 25" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path class="hind" d="M18 0 L8 14 L12 25" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      track(legs, [[stands + own * 300, { sy: 0, o: 0 }], [stands + own * 300 + 1, { o: 1 }, OUT], [stands + own * 300 + 250, { sy: 1 }]]);
      const go = runs + (b.cols - 1 - tile.col) * 130 + (tile.row % 3) * 190 + own * 130;
      for (const [name, far] of [['.fore', 46], ['.hind', -46]] as const) { const leg = legs.querySelector<SVGElement>(name)!; leg.style.transformOrigin = name === '.fore' ? '42px 0px' : '18px 0px'; leg.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${far}deg)` }], { delay: go, duration: 110, iterations: 18, direction: 'alternate' }); }
      const dist = left + width * 1.250 + b.view.width * 0.100 - tile.x;
      const beats = Math.max(3, Math.round(dist / (b.size * 1.300)));
      track(tile.el, [[stands + own * 300, { y: 0 }], [stands + own * 300 + 250, { y: -b.size * 0.120 }], [go, { x: 0, y: -b.size * 0.120, r: 0 }], ...range(Math.min(12, beats), (one): Key => { const part = (one + 1) / Math.min(12, beats); return [go + part * (500 + dist * 2.200), { x: dist * part, y: one % 2 ? -b.size * 0.120 : -b.size * 0.450, r: one % 2 ? 7 : -9 }]; }), [go + 500 + dist * 2.200 + 100, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    b.say('stomp', comes + 600);
    b.say('rattle', stands, stands + 1200, stands + 2400);
    b.say('hop', ...range(12, (one) => runs + one * 210));
    b.voice('gallop', runs + 200, 1.200, 0.500);
    b.say('whoosh', ends);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c4c6c, #a4848c 80%)');
    p.prop('', mid, w * 1.020, h * 0.300).style.cssText += `;background:#94644c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const pw = phone ? w * 0.800 : h * 0.840;
    const ph = pw * (phone ? 0.980 : 0.880);
    const foot = p.floor - h * 0.120;
    const [first, second, third, flips, caught, again, color] = [300, 2300, 3600, 4700, 6100, 7300, 8500];
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff4d0b0 0 40%, #fff4d000 70%)"></div>', mid, pw * 1.700, ph * 1.700, foot + ph * 0.350);
    glow.style.zIndex = '1';
    // The lamp under the glass, and three pegs, so that the next sheet lies exactly where the last one lay.
    const desk = p.prop(svg('0 0 220 200', `<path d="M10 14 H210 L216 196 H4 Z" fill="#6c7c8c" ${S}/><path d="M18 24 H202 L207 186 H13 Z" fill="#fff8dc" ${S}/>`).replace('<svg ', '<svg preserveAspectRatio="none" style="display:block;width:100%;height:100%" '), mid, pw * 1.160, ph * 1.160, foot + ph * 0.080);
    desk.style.zIndex = '2';
    // Four limbs, sitting: two in front, and two haunches. Every pose has the same number of everything.
    const EARS = 'M30 26 L28 6 L42 17 M58 17 L72 6 L70 26';
    const HEAD = 'M50 15 C34 15 25 26 26 38 C27 50 38 56 50 56 C62 56 73 50 74 38 C75 26 66 15 50 15 Z';
    const BODY = 'M36 54 C26 66 20 84 22 104 H78 C80 84 74 66 64 54';
    const FRONT = 'M42 76 L41 104 M50 104 V84 M58 76 L59 104 M41 104 h9 h9';
    const FACE = { open: 'M39 33 v6 M61 33 v6', shut: 'M35 37 q5 -5 9 0 M56 37 q5 -5 9 0' };
    const MOUTH = 'M47 43 h6 l-3 3 Z M50 46 q-4 5 -8 2 M50 46 q4 5 8 2 M30 42 L16 39 M30 46 L17 48 M70 42 L84 39 M70 46 L83 48';
    const TAILS = ['M78 100 C94 102 98 88 90 78 C86 72 92 66 98 70', 'M78 100 C96 104 106 92 102 80 C100 72 90 72 88 80'];
    const pen = (d: string, wide = 2.600) => `<path class="pen" pathLength="100" d="${d}" fill="none" stroke="${L}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const fill = (tone: string, light: string) => `<g class="paint"><path d="${TAILS[0]}" fill="none" stroke="${tone}" stroke-width="6" stroke-linecap="round"/><path d="${BODY} Z" fill="${tone}"/><path d="M30 26 L28 6 L42 17 Z M58 17 L72 6 L70 26 Z" fill="${tone}"/><path d="${HEAD}" fill="${tone}"/><path d="M50 40 C42 42 38 48 42 53 C46 56 54 56 58 53 C62 48 58 42 50 40 Z M50 60 C42 66 42 78 50 82 C58 78 58 66 50 60 Z" fill="${light}"/><path d="M44 17 l2 7 M50 15 v8 M56 17 l-2 7 M25 78 l8 2 M24 88 l8 1 M75 78 l-8 2 M76 88 l-8 1" stroke="#b4602c" stroke-width="3" stroke-linecap="round"/></g>`;
    const POSE = (tail: 0 | 1, eyes: 'open' | 'shut') => [HEAD, EARS, BODY, FRONT, TAILS[tail]!, FACE[eyes], MOUTH].map((d) => pen(d)).join('');
    // The sheet nobody drew: the tongue out, and the head from one side to the other. The head hides the top of the body.
    const SILLY = (side: 1 | -1) => `${[BODY, FRONT, TAILS[side === 1 ? 0 : 1]!].map((d) => pen(d)).join('')}<g transform="rotate(${side * 11} 50 54)"><path d="${HEAD}" fill="#fffdf4"/>${pen(HEAD)}${pen(EARS)}${pen(FACE.shut)}<path d="M46 48 C45 59 55 59 54 48 Z" fill="#f08c9c" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>${pen(MOUTH)}</g>${pen(side === 1 ? 'M84 14 l6 -5 M88 23 l8 -2' : 'M16 14 l-6 -5 M12 23 l-8 -2')}`;
    const vb = '-6 -4 116 116';
    const paper = (inner: string, z: number, number: string) => { const el = p.prop(`<svg viewBox="0 0 200 196" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H198 V194 H2 Z" fill="#fffdf4" stroke="${L}" stroke-width="2.400" vector-effect="non-scaling-stroke"/></svg><svg viewBox="0 0 200 30" style="position:absolute;left:0;top:1%;width:100%;height:14%" aria-hidden="true"><circle cx="100" cy="15" r="6" fill="${L}"/><path d="M42 11 h22 v8 h-22 Z M136 11 h22 v8 h-22 Z" fill="${L}"/><text x="184" y="22" text-anchor="middle" font-family="Georgia, serif" font-size="15" fill="#8c8494">${number}</text></svg><svg viewBox="${vb}" style="position:absolute;left:0;top:13%;width:100%;height:84%" aria-hidden="true">${inner}</svg>`, mid, pw, ph, foot); el.style.zIndex = String(z); el.style.transformOrigin = '50% 0'; return el; };
    const [A, B] = [POSE(0, 'open'), POSE(1, 'open')];
    const underC = [paper(SILLY(-1), 3, '3½'), paper(SILLY(1), 3, '3½')];
    const final = paper(`${fill('#f09c4c', '#fff4dc')}${POSE(0, 'shut')}`, 4, '24');
    const sheets = [paper(A, 10, '1'), paper(B, 9, '2'), paper(A, 8, '3')];
    const loops = 8;
    const flicks = range(loops, (one) => paper(one % 2 ? A : B, 7 - (one > 3 ? 1 : 0), String(4 + one)));
    const lift = (el: HTMLElement, at: number, ms: number, before: Key[] = []) => track(el, [...before, [at, { sy: 1, y: 0, o: 1 }, IN], [at + ms, { sy: 0.060, y: -h * 0.020 }], [at + ms + 1, { o: 0 }]]);
    for (const [one, [sheet, from, till]] of ([[sheets[0]!, first, second - 250], [sheets[1]!, second, third - 200], [sheets[2]!, third, flips - 150]] as const).entries()) {
      const lines = [...sheet.querySelectorAll('.pen')];
      const each = (till - from) / lines.length;
      for (const [index, path] of lines.entries()) path.animate([{ strokeDasharray: '100 100', strokeDashoffset: 100, opacity: 0 }, { strokeDasharray: '100 100', strokeDashoffset: 97, opacity: 1, offset: 0.030 }, { strokeDasharray: '100 100', strokeDashoffset: 0, opacity: 1 }], { delay: from + index * each, duration: each, fill: 'both' });
      lift(sheet, till + 20, 200, one ? [[0, { o: 0 }], [[second, third][one - 1]! - 240, { o: 0 }], [[second, third][one - 1]! - 239, { o: 1 }]] : []);
    }
    const beat = (caught - flips - 200) / loops;
    for (const [one, sheet] of flicks.entries()) { const at = flips + one * beat; track(sheet, [[0, { o: 0 }], [at - 1, { o: 0 }], [at, { o: 1, sy: 1 }], [at + beat, { o: 1 }], [at + beat + 1, { o: 0 }]]); }
    // The last of them is lifted a little, to check; and once more, faster.
    const extra = paper(A, 8, '11');
    track(extra, [[0, { o: 0 }], [caught - 300, { o: 0 }], [caught - 299, { o: 1, sy: 1 }], [caught, { sy: 1 }, SOFT], [caught + 250, { sy: 0.160, y: -h * 0.010 }], [caught + 850, { sy: 0.160 }, IN], [caught + 950, { sy: 1, y: 0 }], [again, { sy: 1 }, OUT], [again + 100, { sy: 0.160, y: -h * 0.010 }], [again + 600, { sy: 0.160 }, IN], [again + 700, { sy: 1, y: 0 }], [color - 250, { sy: 1 }, IN], [color, { sy: 0.060 }], [color + 1, { o: 0 }]]);
    const faces: Key[][] = [[[0, { o: 0 }]], [[0, { o: 0 }]]];
    for (const [from, till] of [[caught, caught + 950], [again, again + 700]] as const) for (const one of range(Math.floor((till - from) / 170), (index) => index)) { const at = from + one * 170; faces[one % 2]!.push([at, { o: 0 }], [at + 1, { o: 1 }], [Math.min(till, at + 170), { o: 1 }], [Math.min(till, at + 170) + 1, { o: 0 }]); }
    for (const [one, el] of underC.entries()) { el.style.zIndex = '6'; track(el, faces[one]!); }
    track(final, [[color - 300, { o: 0 }], [color - 299, { o: 1 }]]);
    final.querySelector('.paint')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: color + 50, duration: 500, fill: 'both' });
    // The hand that draws has fur on it as well. It draws what it knows.
    const arm = p.prop(svg('0 0 160 260', `<path d="M66 92 C84 120 104 170 112 262 L160 262 C156 180 136 116 104 76 Z" fill="#8c8c98" ${S}/><path d="M108 150 L142 134 M114 180 L150 166 M118 212 L156 200" stroke="#5c5c6c" stroke-width="6" stroke-linecap="round"/><path d="M22 52 L84 104" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M24 54 L84 104" stroke="#fcc83c" stroke-width="7" stroke-linecap="round"/><path d="M12 43 L30 52 L23 60 Z" fill="#f4dcb4" ${S}/><path d="M58 72 C50 84 54 104 70 110 C86 114 106 104 108 88 C108 74 94 64 80 64 C70 64 62 66 58 72 Z" fill="#fff" ${S}/><path d="M60 82 q8 -2 12 4 M58 94 q8 -3 13 3" fill="none" ${S}/>`), mid + pw * 0.250, h * 0.340, h * 0.553, foot + h * 0.180);
    arm.style.zIndex = '12';
    const tip = { x: mid + pw * 0.250 - h * 0.170 + h * 0.026, y: foot + h * 0.180 - h * 0.553 + h * 0.091 };
    const spots = [[50, 20], [68, 40], [32, 14], [66, 14], [26, 80], [76, 90], [46, 96], [58, 100], [92, 80], [40, 36], [60, 36], [50, 46]].map(([x, y]) => ({ x: mid - pw / 2 + ((x! + 6) / 116) * pw, y: foot - ph + ph * 0.130 + ((y! + 4) / 116) * ph * 0.840 }));
    const draw = (from: number, till: number): Key[] => spots.map((spot, one): Key => [from + ((till - from) * (one + 0.500)) / spots.length, { x: spot.x - tip.x, y: spot.y - tip.y, r: one % 2 ? 2 : -2 }, SOFT]);
    const away = { x: h * 0.200, y: h * 0.700 };
    track(arm, [[0, away], ...draw(first, second - 250), [second - 40, { x: pw * 0.200, y: h * 0.060 }], ...draw(second, third - 200), [third - 40, { x: pw * 0.200, y: h * 0.060 }], ...draw(third, flips - 150), [flips + 350, away]]);
    p.say('swish', ...range(6, (one) => first + 100 + one * 290), ...range(4, (one) => second + 80 + one * 260), third + 100, third + 450);
    p.say('shutter', second - 220, third - 170, flips - 120, ...range(loops, (one) => flips + one * beat), color - 200);
    p.say('squeak', caught + 300, caught + 640, again + 160);
    p.say('spook', caught + 1000);
    p.say('jingle', color + 200);
    p.voice('chitter', caught + 350, 1.200, 0.350);
    p.voice('meow2', color + 400, 1.100, 0.500);
  }],
  show: { shapes: ['paper', 'star', 'paw'], colors: ['#fffdf4', '#fcc83c', '#f09c4c', '#8c6ca4'] },
};
export default day;
