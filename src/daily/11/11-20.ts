/** World Children's Day: a paper chain is snipped from the board, unfolds, and the figures skip off hand in hand; the drawings on the fridge door get up and build the house they drew. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#34384c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const CRAYONS = ['#e8545c', '#f0943c', '#fcc43c', '#5cb47c', '#5c9cd4', '#a474d4', '#f08cb4'] as const;
/** One of a paper chain, 60 x 100; the hands reach both edges. Some wear a skirt, some have ears. */
const PAPER = (tone: string, kind: number) => `${kind % 3 === 1 ? `<path d="M18 16 L20 2 L30 10 L40 2 L42 16 Z" fill="${tone}" ${S}/>` : ''}<path d="M${kind % 2 ? '22 38 L12 70 H22 V96 H29 V72 H31 V96 H38 V70 H48 L38 38' : '22 38 V96 H29 V70 H31 V96 H38 V38'} L58 48 V38 L38 28 H22 L2 38 V48 Z" fill="${tone}" ${S}/><circle cx="30" cy="18" r="13" fill="${tone}" ${S}/><path d="M24 16 v2 M36 16 v2 M25 23 q5 4 10 0" fill="none" ${S}/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [snips, unfolds, skips] = [300, 1900, 3200];
    const lines = Math.max(3, Math.min(5, Math.round((height / width) * 3.600)));
    const lane = height / lines;
    const many = Math.max(4, Math.round(width / (lane * 0.560)));
    const pitch = width / many;
    // The scissors go along each strip once; what they leave out falls to the floor, and what is left can stand.
    for (const line of range(lines, (index) => index)) {
      const at = snips + line * 260;
      const way = line % 2 ? -1 : 1;
      const cut = b.prop(svg('0 0 100 80', `<path d="M36 36 L94 24 C98 26 97 30 92 33 L40 46 Z M36 44 L94 56 C98 54 97 50 92 47 L40 34 Z" fill="#c4ccd8" ${S}/><circle cx="20" cy="24" r="13" fill="none" stroke="${L}" stroke-width="12"/><circle cx="20" cy="24" r="13" fill="none" stroke="#e8545c" stroke-width="6"/><circle cx="20" cy="56" r="13" fill="none" stroke="${L}" stroke-width="12"/><circle cx="20" cy="56" r="13" fill="none" stroke="#e8545c" stroke-width="6"/><path d="M30 32 L44 42 M30 48 L44 38" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`), b.mid.x, top + lane * (line + 0.500), lane * 0.900, lane * 0.720);
      cut.style.zIndex = '8';
      const far = width / 2 + lane;
      held(b, cut, 0, [0.2, 0.5], 90, [[at - 260, { x: -way * (b.view.width * 0.500 + lane), sx: way }, OUT], [at, { x: -way * far }], ...range(8, (one): Key => [at + (one + 1) * 95, { x: way * far * (((one + 1) / 8) * 2 - 1), sy: one % 2 ? 1 : 0.650 }, 'linear']), [at + 770, {}, IN], [at + 1250, { x: -way * (b.view.width * 0.500 + lane) }]]);
      for (const one of range(many, (index) => index)) {
        const x = left + pitch * (one + 0.500);
        const doll = b.prop(`<svg viewBox="0 0 60 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true">${PAPER(CRAYONS[(line * 2 + one) % 7]!, line + one)}</svg>`, x, top + lane * (line + 0.500), pitch * 1.010, lane * 0.940);
        doll.style.zIndex = '4';
        const born = at + 95 + (way > 0 ? (one + 0.500) / many : 1 - (one + 0.500) / many) * 660;
        const lag = line * 110;
        const go = way * (width + b.view.width) * 0.720;
        track(doll, [[born, { o: 0 }], [born + 60, { o: 1 }], [unfolds + lag, { x: 0, y: 0 }, IN], [unfolds + 180 + lag, { x: (b.mid.x - x) * 0.850, sx: 0.300 }, OUT], [unfolds + 520 + lag, { x: 0, sx: 1.040 }, SOFT], [unfolds + 640 + lag, { sx: 1 }], [skips + lag, { y: 0, x: 0 }], ...range(9, (hop): Key => [skips + lag + (hop + 1) * 200, { x: go * ((hop + 1) / 9) ** 1.400, y: (hop + one) % 2 ? 0 : -lane * 0.140, r: (hop + one) % 2 ? 5 : -5 }, SOFT])]);
      }
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const line = Math.min(lines - 1, Math.floor((tile.y - top) / lane));
      const way = line % 2 ? -1 : 1;
      const part = way > 0 ? (tile.x - left) / width : 1 - (tile.x - left) / width;
      const at = snips + line * 260 + 95 + part * 660;
      track(tile.el, [[at, { y: 0, x: 0, r: 0, s: 1 }, OUT], [at + 90, { s: 0.700, r: (own - 0.500) * 60, y: -b.size * 0.300 }, IN], [at + 900, { s: 0.450, x: (own - 0.500) * b.size * 3, y: b.view.height - tile.y + b.size, r: (own - 0.500) * 700 }]]);
      tile.el.style.zIndex = '6';
    }
    b.say('shutter', ...range(lines, (line) => snips + 100 + line * 260), ...range(lines, (line) => snips + 480 + line * 260));
    b.say('swish', unfolds + 200, unfolds + 450);
    b.say('hop', ...range(7, (one) => skips + 200 + one * 240));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e4ecf0, #ccd8e0)');
    const [wakes, gathers, walls, roof, life, home] = [900, 1900, 2900, 4500, 5600, 7000];
    const ground = p.floor - h * 0.090;
    // The door of the fridge has a handle, four magnets, and somebody's whole family.
    const handle = p.prop('', phone ? w * 0.955 : w * 0.930, h * 0.035, h * 0.420, p.floor - h * 0.380);
    handle.style.cssText += `;background:#a4b4c0;border:3px solid ${L};border-radius:99px;box-sizing:border-box;z-index:0`;
    const wax = (inner: string) => inner.replaceAll('W/', `fill="none" stroke-linecap="round" stroke-linejoin="round" /`);
    const KID = (tone: string, hair: string, skirt: boolean) => wax(`<path d="M30 40 V${skirt ? 48 : 66} M30 48 L10 ${skirt ? 40 : 58} M30 48 L50 38" stroke="${tone}" stroke-width="6" W/>${skirt ? `<path d="M30 44 L14 72 H46 Z" fill="${tone}" stroke="${tone}" stroke-width="5" stroke-linejoin="round"/>` : ''}<path d="M${skirt ? '24 72 V92 M36 72 V92' : '30 66 L18 92 M30 66 L42 92'}" stroke="${L}" stroke-width="5" W/><circle cx="30" cy="24" r="16" fill="#fff4dc" stroke="${L}" stroke-width="4"/><path d="${hair}" stroke="#94603c" stroke-width="5" W/><circle cx="24" cy="23" r="2.600" fill="${L}"/><circle cx="36" cy="23" r="2.600" fill="${L}"/><path d="M22 30 q8 7 16 0" stroke="#e8545c" stroke-width="3.400" W/>`);
    const CAT = wax(`<path d="M22 60 H62 M28 60 V80 M38 60 V80 M50 60 V80 M58 60 V80 M22 58 C10 54 8 40 14 32" stroke="#f0943c" stroke-width="7" W/><path d="M50 48 L52 30 L60 38 L70 38 L78 30 L80 48 C78 62 52 62 50 48 Z" fill="#fcd4a4" stroke="#f0943c" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="47" r="2.600" fill="${L}"/><circle cx="71" cy="47" r="2.600" fill="${L}"/><path d="M63 53 h5 M44 52 h8 M78 52 h10" stroke="${L}" stroke-width="2.400" W/>`);
    const hx = mid;
    const hw = h * (phone ? 0.360 : 0.560);
        const cast = [
      { inner: KID('#e8545c', 'M16 18 C18 4 42 4 44 18 M14 20 v14 M46 20 v14', true), x: hx - hw * (phone ? 0.680 : 0.780), size: phone ? 0.240 : 0.300 },
      { inner: KID('#5c9cd4', 'M18 14 l3 -7 M26 10 l1 -7 M34 10 l1 -7 M41 14 l4 -6', false), x: hx + hw * (phone ? 0.700 : 0.760), size: phone ? 0.270 : 0.340 },
      { inner: KID('#5cb47c', 'M18 13 C26 6 36 6 43 14', false), x: hx + hw * (phone ? 0.400 : 1.120), size: phone ? 0.180 : 0.250 },
    ];
    // Each sheet peels off its corner, and whoever is on it climbs down.
    const at0 = phone ? [w * 0.160, w * 0.780, w * 0.480, w * 0.780] : [mid - h * 0.950, mid + h * 0.480, mid + h * 0.960, mid - h * 0.420];
    const footY = phone ? [0.560, 0.620, 0.660, 0.300] : [0.420, 0.500, 0.380, 0.560];
    const sheetW = h * (phone ? 0.230 : 0.280);
    const all = [...cast.map((one) => ({ ...one, box: '0 0 60 96', ratio: 0.625 })), { inner: CAT, x: hx - hw * (phone ? 0.340 : 1.150), size: phone ? 0.120 : 0.170, box: '0 20 92 64', ratio: 1.438 }];
    for (const [one, { inner, x, size, box, ratio }] of all.entries()) {
      const foot = p.floor - h * footY[one]!;
      const sheet = p.prop(svg('0 0 100 120', `<path d="M4 4 H96 V116 H4 Z" fill="#fff" ${S}/><path d="M10 104 H90" stroke="#5cb47c" stroke-width="6" stroke-linecap="round"/><path d="M78 14 l10 -4 M84 22 h10 M74 10 l2 -6" stroke="#fcc43c" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="9" r="8" fill="${CRAYONS[one * 2]!}" ${S}/>`), at0[one]!, sheetW, sheetW * 1.200, foot);
      sheet.style.zIndex = '1';
      sheet.style.transformOrigin = '50% 6%';
      track(sheet, [[0, { r: one % 2 ? 5 : -4 }], [wakes + one * 180, { r: one % 2 ? 5 : -4 }, SOFT], [wakes + 200 + one * 180, { r: one % 2 ? -5 : 7 }, SOFT], [wakes + 420 + one * 180, { r: one % 2 ? 4 : -3 }], [home, { o: 1 }], [home + 600, { o: 0.350 }]]);
      const tall = h * size;
      const el = p.prop(svg(box, inner), x, tall * ratio, tall, ground + h * 0.030);
      el.style.zIndex = one === 3 ? '7' : '6';
      const start = { x: at0[one]! - x, y: foot - sheetW * 0.180 - ground - h * 0.030, s: (sheetW * (one === 3 ? 0.480 : 0.820)) / tall };
      const jump = wakes + 300 + one * 180;
      track(el, [[0, start], [jump - 150, start, SOFT], [jump, { ...start, sy: 0.800 }, OUT], [jump + 260, { x: start.x * 0.600, y: start.y - h * 0.070, s: (start.s + 1) / 2, sy: 1.060 }, IN], [jump + 640, { x: 0, y: 0, s: 1, sy: 0.880 }, OUT], [jump + 780, { sy: 1 }], ...range(Math.floor((life - jump - 900) / 170), (beat): Key => [jump + 850 + beat * 170, { r: beat % 2 ? 7 : -7, y: beat % 2 ? 0 : -h * 0.016 }, SOFT]), [life, { r: 0, y: 0 }], ...range(12, (beat): Key => [life + 300 + beat * 330 + one * 30, { y: beat % 2 ? 0 : -h * 0.045, r: beat % 2 ? 4 : -4 }, SOFT])]);
    }
    const lawn = p.prop(`<svg viewBox="0 0 400 40" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 40 V20 ${range(40, (one) => `L${one * 10 + 3} ${one % 2 ? 4 : 10} L${one * 10 + 10} 20`).join(' ')} V40 Z" fill="#8cd48c"/></svg>`, mid, w * 1.020, h * 0.120);
    lawn.style.zIndex = '4';
    lawn.style.transformOrigin = '0 100%';
    track(lawn, [[gathers - 200, { sx: 0, o: 1 }, OUT], [gathers + 600, { sx: 1 }]]);
    // Wall by wall, in wax, and nothing quite straight. It has a chimney on the slope, where they always are.
    const part = (inner: string, order: number, at: number, box2: [number, number, number, number], from: Key[1]) => { const [x, y, wide, high] = box2; const el = p.prop(`<svg viewBox="0 0 ${wide} ${high}" preserveAspectRatio="none" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${inner}</svg>`, hx + ((x + wide / 2 - 100) / 200) * hw, (wide / 200) * hw, (high / 200) * hw, ground - ((144 - y - high) / 200) * hw); el.style.zIndex = String(order); track(el, [[at, { o: 0, ...from }], [at + 1, { o: 1 }, IN], [at + 330, { x: 0, y: 0, r: 0 }], [at + 390, { sy: 0.900 }, SOFT], [at + 500, { sy: 1 }]]); return el; };
    const HATCH = (tone: string, wide: number, high: number) => range(Math.ceil(wide / 9), (one) => `<path d="M${one * 9 + 4} ${high - 4} L${Math.min(wide - 3, one * 9 + 13)} 5" stroke="${tone}" stroke-width="3.400" stroke-linecap="round" opacity="0.800"/>`).join('');
    const BLOCK = (tone: string, pale: string, wide: number, high: number) => `<path d="M2 3 L${wide - 3} 2 L${wide - 1} ${high - 3} L3 ${high - 1} Z" fill="${pale}" stroke="${tone}" stroke-width="5" stroke-linejoin="round"/>${HATCH(tone, wide, high)}`;
    for (const [one, x] of [10, 100].entries()) part(BLOCK('#f0943c', '#fff0d4', 90, 48), 3, walls + one * 240, [x, 96, 90, 48], { x: (one ? 1 : -1) * h * 0.700, y: -h * 0.100, r: 30 });
    for (const [one, x] of [10, 100].entries()) part(BLOCK('#fcb43c', '#fff8dc', 90, 48), 3, walls + 550 + one * 240, [x, 48, 90, 48], { x: (one ? 1 : -1) * h * 0.700, y: -h * 0.200, r: -30 });
    part(BLOCK('#94603c', '#e8c4a4', 34, 58) + `<circle cx="26" cy="32" r="3" fill="${L}"/>`, 5, walls + 1100, [83, 86, 34, 58], { y: -h * 0.900 });
    for (const [one, x] of [28, 140].entries()) part(`<path d="M2 2 H30 V30 H2 Z M16 2 V30 M2 16 H30" fill="#c4e4fc" stroke="#5c9cd4" stroke-width="4" stroke-linejoin="round"/>`, 5, walls + 1250 + one * 120, [x, 66, 32, 32], { y: -h * 0.900 });
    part(BLOCK('#a45c4c', '#e8b4a4', 24, 44), 2, roof - 100, [142, -14, 24, 44], { y: -h * 0.900 });
    part(`<path d="M2 58 L104 3 L206 58 Z" fill="#fcd4d4" stroke="#e8545c" stroke-width="6" stroke-linejoin="round"/>${range(18, (one) => `<path d="M${18 + one * 10} 54 L${24 + one * 10} ${Math.max(14, 54 - (one < 9 ? one * 5 + 2 : (17 - one) * 5 + 2))}" stroke="#e8545c" stroke-width="3.400" stroke-linecap="round" opacity="0.800"/>`).join('')}`, 4, roof + 150, [-4, -10, 208, 60], { y: -h * 0.900, r: -12 });
    const top = ground - hw * 0.790;
    const smoke = p.prop(svg('0 0 60 90', wax('<path d="M30 88 C10 76 48 66 30 54 C14 42 50 34 32 20 C24 12 34 6 40 4" stroke="#8c94a4" stroke-width="6" W/>')), hx + hw * 0.270, h * 0.110, h * 0.165, top + h * 0.006);
    smoke.style.zIndex = '2';
    track(smoke, [[life, { o: 0, sy: 0.200 }], [life + 100, { o: 1 }, OUT], [life + 700, { sy: 1 }], ...range(6, (one): Key => [life + 900 + one * 500, { r: one % 2 ? 6 : -6 }, SOFT])]);
    const sun = p.prop(svg('0 0 100 100', `<circle cx="50" cy="50" r="22" fill="#fff0a4" stroke="#fcb43c" stroke-width="6"/>${range(10, (one) => `<path d="M${(50 + Math.cos(one * 0.628) * 32).toFixed(1)} ${(50 + Math.sin(one * 0.628) * 32).toFixed(1)} L${(50 + Math.cos(one * 0.628) * 46).toFixed(1)} ${(50 + Math.sin(one * 0.628) * 46).toFixed(1)}" stroke="#fcb43c" stroke-width="6" stroke-linecap="round"/>`).join('')}<circle cx="43" cy="47" r="2.600" fill="${L}"/><circle cx="57" cy="47" r="2.600" fill="${L}"/><path d="M42 55 q8 7 16 0" fill="none" stroke="#e8545c" stroke-width="3.400" stroke-linecap="round"/>`), phone ? w * 0.170 : mid - h * 0.660, h * 0.200, h * 0.200, p.floor - h * (phone ? 0.700 : 0.680));
    sun.style.zIndex = '3';
    sun.style.transformOrigin = '50% 50%';
    track(sun, [[life + 200, { s: 0, r: -90, o: 1 }, OUT], [life + 700, { s: 1.150, r: 10 }, SOFT], [life + 900, { s: 1, r: 0 }], [10000, { r: 60 }]]);
    p.say('swish', wakes, wakes + 200, wakes + 400);
    p.say('hop', wakes + 940, wakes + 1120, wakes + 1300);
    p.say('stamp', walls + 330, walls + 570, walls + 880, walls + 1120, walls + 1430, roof + 480);
    p.say('fiddle', life + 200, home);
    p.voice('meow2', home + 500, 1.200, 0.400);
  }],
  show: { shapes: ['star', 'heart', 'flower'], colors: ['#e8545c', '#fcc43c', '#5cb47c', '#5c9cd4', '#a474d4'] },
};
export default day;
