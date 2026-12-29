/** Cat Ribbon Day, for the health of cats: a ribbon is drawn in loops under the tiles, and they are held in its bow; a cat is brushed, bandaged and warmed, its tail stands up, and all who waited breathe. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c3450';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const [SILK, SHADE] = ['#a47cd4', '#7c58ac'];
const BOW = `<path d="M96 60 L62 118 L74 112 L82 124 L112 68 Z M104 60 L138 118 L126 112 L118 124 L88 68 Z" fill="${SHADE}" ${S}/><path d="M100 54 C70 10 14 6 12 42 C10 78 66 82 100 60 Z M100 54 C130 10 186 6 188 42 C190 78 134 82 100 60 Z" fill="${SILK}" ${S}/><path d="M92 54 C74 38 48 30 30 38 M108 54 C126 38 152 30 170 38" fill="none" stroke="${SHADE}" stroke-width="5" stroke-linecap="round"/><path d="M84 46 C90 40 110 40 116 46 C120 54 120 62 116 70 C110 76 90 76 84 70 C80 62 80 54 84 46 Z" fill="${SILK}" ${S}/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [draws, pulls, tied, ends] = [80, 3100, 3850, 4650];
    // Over and over and under; whoever ties it has a pin in their mouth and says nothing.
    const passes = 5;
    const lane = height / passes;
    const band = Math.min(lane * 0.420, 52);
    const over = band * 0.200;
    const steps: string[] = [];
    for (const pass of range(passes, (index) => index)) {
      const y = lane * (pass + 0.500);
      const [from, to] = pass % 2 ? [width + over, -over] : [-over, width + over];
      const turn = pass % 2 ? -1 : 1;
      steps.push(`${pass ? '' : `M${from.toFixed(0)} ${y.toFixed(0)} `}C${(from + turn * width * 0.330).toFixed(0)} ${(y - lane * 0.350).toFixed(0)} ${(to - turn * width * 0.330).toFixed(0)} ${(y + lane * 0.350).toFixed(0)} ${to.toFixed(0)} ${y.toFixed(0)}`);
      if (pass < passes - 1) steps.push(`C${(to + turn * lane * 0.420).toFixed(0)} ${y.toFixed(0)} ${(to + turn * lane * 0.420).toFixed(0)} ${(y + lane).toFixed(0)} ${to.toFixed(0)} ${(y + lane).toFixed(0)}`);
    }
    const line = (tone: string, wide: number) => `<path pathLength="100" d="${steps.join(' ')}" fill="none" stroke="${tone}" stroke-width="${wide.toFixed(1)}" stroke-linejoin="round" stroke-dasharray="100 100"/>`;
    const ribbon = b.prop(`<svg viewBox="0 0 ${width.toFixed(0)} ${height.toFixed(0)}" overflow="visible" aria-hidden="true">${line(L, band + 6)}${line(SILK, band)}${line('#c4a4ec', band * 0.180)}</svg>`, b.mid.x, b.mid.y, width, height);
    ribbon.style.zIndex = '4';
    ribbon.querySelectorAll('path').forEach((path) => path.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: draws, duration: pulls - draws - 250, easing: 'cubic-bezier(0.4, 0.1, 0.6, 1)', fill: 'both' }));
    track(ribbon, [[pulls - 100, { s: 1 }, OUT], [pulls, { s: 1.040 }, IN], [tied, { s: 0.080, r: 60 }], [tied + 20, { o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const pass = Math.min(passes - 1, Math.floor((tile.y - top) / lane));
      const along = (tile.x - left) / width;
      const at = draws + ((pass + (pass % 2 ? 1 - along : along)) / passes) * (pulls - draws - 250);
      const lifts = Math.max(0, 1 - Math.abs(tile.y - (top + lane * (pass + 0.500))) / (lane * 0.500));
      track(tile.el, [[at, { y: 0, r: 0 }, OUT], [at + 160, { y: -b.size * 0.260 * lifts, r: (own - 0.500) * 12 }, SOFT], [at + 380, { y: 0, r: (own - 0.500) * 6 }], [Math.max(at + 381, pulls + own * 80), { x: 0, y: 0 }, IN], [Math.max(at + 500, tied - 60 + own * 60), { x: -tile.dx * 0.970, y: -tile.dy * 0.970, s: 0.300, r: own * 180 }], [tied + 30, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    const size = Math.min(width * 0.860, 300);
    const bow = b.prop(svg('0 0 200 130', BOW), b.mid.x, b.mid.y, size, size * 0.650);
    bow.style.zIndex = '6';
    bow.style.transformOrigin = '50% 45%';
    track(bow, [[tied - 60, { s: 0, r: -20 }, OUT], [tied + 160, { s: 1.180, r: 6 }, SOFT], [tied + 330, { s: 0.960, r: -3 }, SOFT], [tied + 480, { s: 1, r: 0 }], [ends, { s: 1, y: 0 }, SOFT], [ends + 160, { s: 0.940, y: size * 0.030 }, IN], [5500, { y: -b.view.height * 0.750, r: 14 }]]);
    b.say('swish', draws + 100, draws + 700, draws + 1300, draws + 1900, draws + 2400);
    b.say('servo', pulls);
    b.say('pop', tied);
    b.say('jingle', tied + 200);
    b.voice('purr', 1200, 1, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#dcecf0, #f4f0ec 75%)');
    p.prop('', mid, w * 1.020, h * 0.200).style.cssText += `;background:#a4c8c8;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const [brushes, binds, warms, better, breathes] = [900, 2700, 4400, 6100, 6900];
    // Behind the glass they sit, and have read the same leaflet eleven times.
    const ww = Math.min(w * 0.940, h * 1.300);
    const wh = h * (phone ? 0.270 : 0.340);
    const wFoot = p.floor - h * (phone ? 0.610 : 0.560);
    const pane = p.prop('', mid, ww, wh, wFoot);
    pane.style.cssText += `;background:linear-gradient(#fce8c4, #fcd8a4);border:5px solid ${L};border-radius:10px;box-sizing:border-box;overflow:hidden;z-index:1`;
    const waiting = [4, 2, 6, 5].slice(0, phone ? 3 : 4);
    for (const [one, paint] of waiting.entries()) {
      const tall = wh * 0.900;
      const x = ((one + 0.500) / waiting.length) * 100;
      const [afraid, glad] = (['scared', 'happy'] as const).map((mood) => { const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${x}%;bottom:-14%;width:${(tall * 0.780).toFixed(0)}px;height:${tall.toFixed(0)}px;margin-left:${(-tall * 0.390).toFixed(0)}px`; el.innerHTML = catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up').replace('<svg ', '<svg style="display:block;width:100%;height:100%" '); pane.append(el); return el; });
      const at = breathes + one * 90;
      track(afraid!, [[0, { o: 1 }], ...range(9, (beat): Key => [400 + beat * 650 + one * 120, { x: ((beat + one) % 2 ? 1 : -1) * wh * 0.020 }, SOFT]), [at - 500, { x: 0, sy: 1 }, SOFT], [at - 50, { sy: 1.070 }], [at, { o: 1 }], [at + 1, { o: 0 }]]);
      track(glad!, [[at, { o: 0, sy: 1.070 }], [at + 1, { o: 1 }, SOFT], [at + 500, { sy: 0.960 }, SOFT], [at + 800, { sy: 1 }], ...range(5, (beat): Key => [at + 1000 + beat * 330, { y: beat % 2 ? 0 : -wh * 0.040 }, SOFT])]);
    }
    const deck = p.floor - h * 0.170;
    const tw = Math.min(w * 0.820, h * 0.860);
    p.prop(svg('0 0 200 60', `<path d="M24 14 L18 58 M176 14 L182 58" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M24 14 L18 57 M176 14 L182 57" stroke="#c4d0d8" stroke-width="6" stroke-linecap="round"/><path d="M4 3 H196 V15 H4 Z" fill="#f4f8fc" ${S}/>`), mid, tw, tw * 0.300, deck + tw * 0.270).style.zIndex = '3';
    // The small one on the table. It does not know the word for it. It only knows that it hurts.
    const tall = h * 0.360;
    const cx = phone ? mid - w * 0.130 : mid - h * 0.140;
    const paint = 0;
    const coat = catCoat(paint);
    const BIND = `<path d="M33 14 L41 24 L36 28 L28 16 Z" fill="#fff" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/><path d="M33.500 18 l3.500 4.500 M37 17.500 l-1 5" stroke="#e8545c" stroke-width="1.600" stroke-linecap="round"/>`;
    const WRAP = `<path d="M8 40 C14 33 36 33 42 40 C47 48 47 58 44 63 H6 C3 58 3 48 8 40 Z" fill="${SILK}" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 42 C18 46 32 46 38 42 M6 54 C16 59 34 59 44 54" fill="none" stroke="#c4a4ec" stroke-width="2.400" stroke-linecap="round"/>`;
    const TAILUP = `<path d="M40 58 C52 56 54 42 51 30 C50 24 55 21 58 24" fill="none" stroke="${coat.line}" stroke-width="7.400" stroke-linecap="round"/><path d="M40 58 C52 56 54 42 51 30 C50 24 55 21 58 24" fill="none" stroke="${coat.fur}" stroke-width="4.200" stroke-linecap="round"/>`;
    const sit = (mood: 'calm' | 'happy' | 'scared', over: string, options: object = {}, behind = '') => { const cat = p.prop(catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up', options as never).replace('<svg ', '<svg overflow="visible" ').replace(/^(<svg[^>]*>)/, `$1${behind}`).replace(/<\/svg>$/, `${over}</svg>`), cx, tall * 0.780, tall, deck + h * 0.010); cat.style.zIndex = '4'; return cat; };
    const RUFF = '<path d="M12 7 l-5 -5 M20 4 l-2 -7 M30 4 l3 -7 M9 40 l-6 -2 M9 50 l-6 1 M41 40 l6 -2" stroke="#c8682c" stroke-width="2.400" stroke-linecap="round"/>';
    const [ill, brushed, bound, warm, well] = [sit('scared', RUFF), sit('scared', ''), sit('calm', BIND), sit('calm', WRAP + BIND), sit('happy', BIND, { tail: false }, TAILUP)];
    const show = (el: HTMLElement, from: number, to: number, moves: Key[] = []) => track(el, [...(from ? [[from, { o: 0 }] as Key, [from + 1, { o: 1 }] as Key] : [[0, { o: 1 }] as Key]), ...moves, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]);
    show(ill, 0, brushes + 1300, range(10, (one): Key => [100 + one * 90, { x: one % 2 ? 1.500 : -1.500 }]));
    show(brushed, brushes + 1300, binds + 900);
    show(bound, binds + 900, warms + 700);
    show(warm, warms + 700, better, [[warms + 900, { sy: 1 }, SOFT], [warms + 1200, { sy: 1.030 }, SOFT], [warms + 1500, { sy: 1 }]]);
    show(well, better, 10000, [[better + 120, { y: -h * 0.030 }, IN], [better + 260, { y: 0 }], ...range(8, (one): Key => [better + 600 + one * 380, { r: one % 2 ? 3 : -3 }, SOFT])]);
    // And the one in the white coat, who has cold paws and has warmed them first.
    const vx = phone ? mid + w * 0.260 : mid + h * 0.300;
    const vt = h * (phone ? 0.440 : 0.500);
    const vet = 1;
    const fur = catCoat(vet);
    const JACKET = `<path d="M10 42 C14 34 20 33 25 37 C30 33 36 34 40 42 C44 50 44 58 42 63 H8 C6 58 6 50 10 42 Z" fill="#fff" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M25 38 V63 M18 35 L25 45 L32 35" fill="none" stroke="${L}" stroke-width="1.500"/><path d="M31 50 h7 v6 h-7 Z" fill="none" stroke="${L}" stroke-width="1.300"/><path d="M19 36 C16 46 22 50 24 45" fill="none" stroke="#5c9cd8" stroke-width="2"/><circle cx="24" cy="45" r="2.300" fill="#c4d0d8" stroke="${L}" stroke-width="1.200"/>`;
    const sleeves = { ...fur, fur: '#fff', line: L };
    const BRUSH = `<path d="M-16 -3 H4 V3 H-16 Z" fill="#e8a45c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/><path d="M-15 3 v5 M-11 3 v5 M-7 3 v5 M-3 3 v5" stroke="${L}" stroke-width="1.500" stroke-linecap="round"/>`;
    const ROLL = `<circle cx="-3" cy="0" r="6" fill="#fff" stroke="${L}" stroke-width="1.500"/><circle cx="-3" cy="0" r="2" fill="none" stroke="${L}" stroke-width="1.200"/><path d="M-9 1 C-14 4 -16 0 -20 3" fill="none" stroke="${L}" stroke-width="4"/><path d="M-9 1 C-14 4 -16 0 -20 3" fill="none" stroke="#fff" stroke-width="2.200"/>`;
    const CLOTH = `<path d="M-20 -7 C-12 -12 0 -10 4 -6 V8 C-4 4 -14 6 -20 12 Z" fill="${SILK}" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>`;
    const doctor = (mood: 'calm' | 'happy', paw: readonly [number, number], thing = '') => { const cat = p.prop(catSitSvg(vet, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${JACKET}${catHold(sleeves, thing ? `<g transform="translate(${paw[0]} ${paw[1]})">${thing}</g>` : '', [[-1, paw], [1, [34, 54]]] as never)}<circle cx="${paw[0]}" cy="${paw[1]}" r="3.600" fill="${fur.fur}" stroke="${fur.line}" stroke-width="1.500"/><circle cx="34" cy="54" r="3.600" fill="${fur.fur}" stroke="${fur.line}" stroke-width="1.500"/></svg>`), vx, vt * 0.780, vt, p.floor - h * 0.050); cat.style.zIndex = '6'; return cat; };
    const looks = [doctor('calm', [10, 46]), doctor('calm', [4, 30], BRUSH), doctor('calm', [5, 24], ROLL), doctor('calm', [4, 34], CLOTH), doctor('happy', [6, 40])];
    const times = [0, brushes, binds, warms, better - 200, 10000];
    for (const [one, el] of looks.entries()) { const [from, to] = [times[one]!, times[one + 1]!]; show(el, from, to, [1, 2].includes(one) ? range(one === 1 ? 9 : 6, (beat): Key => [from + 150 + beat * 165, { r: beat % 2 ? 2 : -5, y: beat % 2 ? 0 : h * 0.012 }, SOFT]) : one === 3 ? [[from + 100, { r: 0 }, SOFT], [from + 650, { r: -9 }, SOFT], [from + 1000, { r: 0 }]] : one === 4 ? range(7, (beat): Key => [from + 500 + beat * 420, { r: beat % 2 ? 2 : -2 }, SOFT]) : []); }
    const pin = p.prop(svg('0 0 200 130', BOW), phone ? mid - w * 0.330 : mid - h * 0.560, h * 0.170, h * 0.110, p.floor - h * (phone ? 0.420 : 0.380));
    pin.style.zIndex = '4';
    track(pin, [[breathes + 300, { s: 0, o: 1 }, OUT], [breathes + 520, { s: 1.200 }, SOFT], [breathes + 700, { s: 1 }]]);
    p.say('swish', brushes + 200, brushes + 550, brushes + 900);
    p.say('tok', binds + 300, binds + 650);
    p.say('beam', better);
    p.say('gust', breathes);
    p.say('jingle', breathes + 400);
    p.voice('meow3', 250, 1.200, 0.400);
    p.voice('meow4', binds + 1000, 1.200, 0.350);
    p.voice('purr', warms + 900, 1, 0.500);
    p.voice('trill1', better + 150, 1.150, 0.500);
  }],
  show: { calm: true, shapes: ['heart', 'paw', 'petal'], colors: ['#a47cd4', '#c4a4ec', '#fce8c4', '#5c9cd8'] },
};
export default day;
