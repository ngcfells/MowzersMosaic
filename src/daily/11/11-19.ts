/** International Men's Day: a knot of ties is loosened, and the tiles drop like cuff links into a dish; a gruff old cat is asked how he is, says fine, and the kitten just sits down with him. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3448';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [ties, loosens, slips, falls, ends] = [80, 1300, 2100, 2500, 4900];
    const cuffs = ['#c4ccd8', '#e8c05c', '#5c84b4', '#a44c5c'];
    const dishW = Math.min(width * 0.900, 330);
    const dishY = Math.min(b.view.height - dishW * 0.130, top + height + dishW * 0.040);
    for (const tile of b.tiles) {
      const own = b.random();
      const tone = cuffs[(tile.row + tile.col * 3) % 4]!;
      const cuff = cover(tile, 'inset:6%', svg('0 0 60 60', `<path d="M14 4 H46 L56 14 V46 L46 56 H14 L4 46 V14 Z" fill="${tone}" ${S}/><path d="M20 14 H40 L46 20 V40 L40 46 H20 L14 40 V20 Z" fill="none" stroke="#fff" stroke-opacity="0.600" stroke-width="3"/><path d="M20 26 L30 18" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`));
      track(cuff, [[loosens + own * 500, { o: 0, s: 0.700 }], [loosens + 160 + own * 500, { o: 1, s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: loosens + own * 500, duration: 160, fill: 'forwards' });
      const at = falls + (1 - tile.row / b.rows) * 1200 + own * 350;
      const lands = { x: b.mid.x - tile.x + (own - 0.500) * dishW * 0.620, y: dishY - tile.y - dishW * 0.040 };
      track(tile.el, [[at, { x: 0, y: 0, r: 0, s: 1 }, IN], [at + 480, { x: lands.x, y: lands.y, r: (own - 0.500) * 420, s: 0.640 }, OUT], [at + 580, { y: lands.y - b.size * (0.500 + own) }, IN], [at + 700, { y: lands.y + dishW * 0.020 }], [at + 701, { o: 1 }], [at + 702, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    // Every tie he was ever given, in one knot. Pull the right end, and it was never a knot at all.
    const looks: [string, string][] = [['#a43c4c', '#f0c4a4'], ['#3c6494', '#c4dcf4'], ['#4c8c6c', '#e8f0b4'], ['#8c5ca4', '#f0d4f4'], ['#d08c34', '#fff0c4']];
    for (const [one, [tone, spot]] of looks.entries()) {
      const angle = -72 + one * 36;
      const long = Math.hypot(width, height) * 0.560;
      const wide = Math.min(width * 0.170, 60);
      const strip = b.prop(`<svg viewBox="0 0 60 400" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M22 0 H38 L56 350 L30 398 L4 350 Z" fill="${tone}" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/>${range(8, (dot) => `<path d="M${22 - dot * 1.800} ${50 + dot * 40} L${38 + dot * 1.800} ${28 + dot * 40}" stroke="${spot}" stroke-width="7"/>`).join('')}</svg>`, b.mid.x, b.mid.y + long / 2, wide, long);
      strip.style.zIndex = '6';
      strip.style.transformOrigin = '50% 0';
      const off = slips + one * 130;
      track(strip, [[ties + one * 90, { r: angle, sy: 0, o: 1 }, OUT], [ties + 420 + one * 90, { r: angle, sy: 1 }], [loosens, { r: angle }, SOFT], [loosens + 260, { r: angle + 7, sy: 0.950 }, SOFT], [loosens + 520, { r: angle - 5, sy: 1.040 }, SOFT], [off, { r: angle, sy: 1, x: 0, y: 0 }, IN], [off + 600, { r: angle * 1.300, x: -Math.sin((angle * Math.PI) / 180) * b.view.width, y: b.view.height }]]);
    }
    const ks = Math.min(width * 0.380, 130);
    const knot = b.prop(svg('0 0 100 90', `<path d="M14 16 C40 2 62 2 88 18 L74 72 C60 88 40 88 26 72 Z" fill="#a43c4c" ${S}/><path d="M12 34 C34 20 70 44 90 30 L84 52 C62 64 38 44 18 56 Z" fill="#3c6494" ${S}/><path d="M34 8 C50 26 44 56 34 78 L52 84 C64 60 66 28 54 5 Z" fill="#d08c34" ${S}/><path d="M22 58 C40 48 64 66 78 58 L73 74 C60 80 40 70 28 74 Z" fill="#4c8c6c" ${S}/>`), b.mid.x, b.mid.y, ks, ks * 0.900);
    knot.style.zIndex = '7';
    track(knot, [[ties + 300, { s: 0, o: 1 }, OUT], [ties + 650, { s: 1.100 }, SOFT], [ties + 780, { s: 1 }], [loosens, { r: 0 }, SOFT], [loosens + 260, { r: 12, s: 1.080 }, SOFT], [loosens + 520, { r: -12, s: 1.160 }, SOFT], [slips, { r: 0, s: 1.250 }, IN], [slips + 260, { s: 1.700, o: 0 }]]);
    const DISH = (part: 'back' | 'front') => svg('0 0 200 60', part === 'back' ? `<ellipse cx="100" cy="22" rx="94" ry="16" fill="#8c5c44" ${S}/>` : `<path d="M6 22 C10 38 190 38 194 22 C192 48 150 57 100 57 C50 57 8 48 6 22 Z" fill="#b47c58" ${S}/><path d="M30 42 C60 50 120 51 150 46" fill="none" stroke="#d4a47c" stroke-width="4" stroke-linecap="round"/>`);
    for (const part of ['back', 'front'] as const) { const dish = b.prop(DISH(part), b.mid.x, dishY, dishW, dishW * 0.300); dish.style.zIndex = part === 'back' ? '3' : '8'; track(dish, [[slips - 200, { y: b.view.height * 0.400 }, OUT], [slips + 150, { y: 0 }], ...range(8, (one): Key => [falls + 500 + one * 230, { y: one % 2 ? 0 : 3 }]), [ends, { y: 0 }, IN], [ends + 550, { y: b.view.height * 0.500 }]]); }
    b.say('swish', ...range(5, (one) => ties + 100 + one * 90), slips);
    b.say('servo', loosens + 100);
    b.say('whoosh', slips + 300);
    b.say('coin', ...range(8, (one) => falls + 480 + one * 210));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e8a47c, #f8d8b0 75%)');
    const [comes, asks, fine, thinks, sits, leans] = [900, 2300, 3500, 4900, 5700, 7300];
    // A step at the back of a house, about six o'clock.
    const step = p.floor - h * 0.130;
    p.prop('', phone ? w * 0.500 : mid, phone ? w * 1.020 : h * 1.750, h * 0.900, step).style.cssText += `;background:repeating-linear-gradient(#c4a084 0 ${(h * 0.085).toFixed(1)}px, #b08c70 ${(h * 0.085).toFixed(1)}px ${(h * 0.092).toFixed(1)}px);z-index:1;border:${phone ? 0 : 4}px solid ${L};border-bottom:0;box-sizing:border-box`;
    const door = p.prop(svg('0 0 100 170', `<path d="M4 168 V4 H96 V168 Z" fill="#5c7c8c" ${S}/><path d="M18 18 H82 V78 H18 Z" fill="#fce4a4" ${S}/><path d="M50 18 V78 M18 48 H82" ${S}/><path d="M18 94 H82 V152 H18 Z" fill="#4c6c7c" ${S}/><circle cx="86" cy="92" r="4" fill="#fcc43c" stroke="${L}" stroke-width="2"/>`), phone ? w * 0.780 : mid + h * 0.480, h * 0.330, h * 0.560, step);
    door.style.zIndex = '2';
    const slab = p.prop('', phone ? mid : mid, phone ? w * 1.020 : h * 1.900, h * 0.140);
    slab.style.cssText += `;background:linear-gradient(#b4b0ac, #94908c);border-top:4px solid ${L};box-sizing:border-box;z-index:3`;
    if (!phone) for (const side of [-1, 1]) { const grass = p.prop('', mid + side * (h * 0.950 + (w / 2 - h * 0.950) / 2), w / 2 - h * 0.950, h * 0.090); grass.style.cssText += `;background:#8ca464;border-top:4px solid ${L};box-sizing:border-box;z-index:3`; }
    const sun = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff0b4"></div>', phone ? w * 0.140 : mid - h * 1.080, h * 0.160, h * 0.160, p.floor - h * 0.560);
    sun.style.zIndex = '0';
    track(sun, [[0, { y: 0 }], [10000, { y: h * 0.160 }]]);
    const foot = p.floor - h * 0.055;
    const tall = h * (phone ? 0.500 : 0.560);
    const ox = phone ? w * 0.340 : mid - h * 0.180;
    const old = catCoat(1);
    // He has eyebrows, and most of one ear, and a cup that has gone cold.
    const FACE = (brows: 'down' | 'up') => `${brows === 'down' ? '<path d="M15 15 L23 18 M35 15 L27 18"' : '<path d="M15 16 L22 14 M35 16 L28 14"'} fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20 25 C14 25 10 28 9 32 C14 32 21 31 25 27 C29 31 36 32 41 32 C40 28 36 25 30 25 C27 24 23 24 20 25 Z" fill="#fff" stroke="${old.line}" stroke-width="1.300" stroke-linejoin="round"/><path d="M9 14 C10 4 40 4 41 14 L47 15 C40 19 12 18 9 14 Z" fill="#5c6c84" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`;
    const CUP = `<g transform="translate(8 38)"><path d="M-6 -6 H6 L5 7 H-5 Z" fill="#fff4dc" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/><path d="M-6 -3 C-12 -3 -11 5 -5 4" fill="none" stroke="${L}" stroke-width="1.700"/></g>`;
    const make = (mood: 'calm' | 'happy', brows: 'down' | 'up') => { const el = p.prop(catSitSvg(1, mood, 'up', { front: 'right' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${FACE(brows)}${catHold(old, CUP, [[-1, [8, 43]]] as never)}</svg>`), ox, tall * 0.780, tall, foot); el.style.zIndex = '6'; return el; };
    const [gruff, soft] = [make('calm', 'down'), make('happy', 'up')];
    track(gruff, [[0, { r: 0 }], [asks + 500, { r: 0 }, SOFT], [asks + 800, { r: 4 }, SOFT], [fine, { r: 4 }, SOFT], [fine + 200, { r: -3 }, SOFT], [fine + 500, { r: 0 }], [leans + 300, { r: 0, o: 1 }], [leans + 301, { o: 0 }]]);
    track(soft, [[leans + 300, { o: 0 }], [leans + 301, { o: 1 }], [leans + 500, { r: 0 }, SOFT], [leans + 1300, { r: 5 }]]);
    const small = tall * 0.560;
    const kx = ox + tall * 0.520;
    const enter = w - kx + small;
    const kitten = (mood: 'calm' | 'happy') => { const el = p.prop(catSitSvg(0, mood, 'up').replace('<svg ', '<svg overflow="visible" '), kx, small * 0.780, small, foot + h * 0.012); el.style.zIndex = '7'; return el; };
    const [small1, small2] = [kitten('calm'), kitten('happy')];
    const apart = h * (phone ? 0.100 : 0.160);
    track(small1, [[comes, { x: enter, y: 0, o: 1 }], ...range(6, (one): Key => [comes + (one + 1) * 190, { x: enter + (apart - enter) * ((one + 1) / 6), y: one % 2 ? 0 : -h * 0.016 }, SOFT]), [asks, { r: 0 }, SOFT], [asks + 250, { r: -8 }, SOFT], [thinks, { r: -8 }, SOFT], [thinks + 350, { r: 6 }, SOFT], [sits, { r: 0, x: apart }, SOFT], [sits + 260, { x: apart / 2, y: -h * 0.014 }, SOFT], [sits + 520, { x: 0, y: 0 }], [leans, { r: 0, o: 1 }], [leans + 1, { o: 0 }]]);
    track(small2, [[leans, { o: 0, r: 0 }], [leans + 1, { o: 1 }, SOFT], [leans + 500, { r: -11 }], [leans + 1700, { r: -9 }, SOFT], [leans + 2500, { r: -11 }]]);
    const bubble = (inner: string, x: number, foot2: number, wide: number, side: 1 | -1, from: number, to: number) => { const el = p.prop(svg('0 0 120 90', `<path d="M14 6 H106 C113 6 116 10 116 16 V54 C116 61 112 64 106 64 H${side > 0 ? '50 L34 86 L32 64 H14' : '88 L86 86 L70 64 H14'} C8 64 4 61 4 54 V16 C4 10 8 6 14 6 Z" fill="#fff" ${S}/>${inner}`), x, wide, wide * 0.750, foot2); el.style.zIndex = '8'; el.style.transformOrigin = side > 0 ? '28% 96%' : '72% 96%'; track(el, [[from, { s: 0, o: 1 }, OUT], [from + 200, { s: 1.100 }, SOFT], [from + 320, { s: 1 }], [to, { s: 1 }, IN], [to + 180, { s: 0 }]]); };
    const bw = h * (phone ? 0.220 : 0.240);
    // How are you? Fine. It is a short word with a great deal of room in it.
    bubble(`<path d="M50 26 C50 14 72 14 72 27 C72 36 61 35 61 45" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><circle cx="61" cy="54" r="3.600" fill="${L}"/>`, kx + apart + bw * 0.080, foot - small * 1.020, bw, 1, asks, fine - 200);
    bubble(`<path d="M34 36 L52 50 L86 20" fill="none" stroke="#5c9c6c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, ox + tall * 0.180, foot - tall * 1.010, bw, 1, fine, thinks);
    const pair = p.prop(svg('0 0 60 56', '<path d="M30 52 C8 36 4 20 16 12 C24 8 29 14 30 18 C31 14 36 8 44 12 C56 20 52 36 30 52 Z" fill="#e8747c" stroke="#2c3448" stroke-width="3" stroke-linejoin="round"/>'), (ox + kx) / 2, h * 0.090, h * 0.084, foot - tall * 1.020);
    pair.style.zIndex = '8';
    track(pair, [[leans + 900, { o: 0, s: 0.300, y: h * 0.060 }], [leans + 1300, { o: 1, s: 1, y: 0 }, SOFT], [leans + 2500, { y: -h * 0.020 }]]);
    p.say('cheep', 300, 1500);
    p.voice('kitten1', asks, 1, 0.500);
    p.voice('meow3', fine, 0.700, 0.500);
    p.say('tok', sits, sits + 260);
    p.voice('purr', leans + 300, 0.800, 0.700);
  }],
  show: { calm: true, shapes: ['heart', 'dot'], colors: ['#3c6494', '#a43c4c', '#d08c34', '#4c8c6c'] },
};
export default day;
