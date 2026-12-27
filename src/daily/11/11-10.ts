/** Forget-Me-Not Day: a string is tied in a bow round each tile so as not to forget, and all are drawn in; small blue flowers fill the outline of someone who used to sit there, and the phone rings. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#34385c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const BLUE = ['#6ca4ec', '#8cbcf4', '#5c8cdc'];
const FLOWER = (tone: string) => `<svg viewBox="0 0 40 40" style="display:block;width:100%;height:100%" aria-hidden="true">${range(5, (one) => `<circle cx="${(20 + Math.cos(one * 1.2566 - 1.571) * 10).toFixed(1)}" cy="${(20 + Math.sin(one * 1.2566 - 1.571) * 10).toFixed(1)}" r="8" fill="${tone}" stroke="${L}" stroke-width="1.600"/>`).join('')}<circle cx="20" cy="20" r="6.500" fill="${tone}"/><circle cx="20" cy="20" r="4.500" fill="#fcd44c" stroke="#fff" stroke-width="1.800"/></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width } = b.box;
    const [ties, pulls] = [80, 2300];
    const grip = { x: b.mid.x, y: Math.min(b.view.height - 20, bottom + width * 0.120) };
    // One for the milk, one for the birthday, one for: what was this one?
    for (const tile of b.tiles) {
      const own = b.random();
      const at = ties + own * 1200;
      const knot = cover(tile, 'inset:-3%', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" overflow="visible" aria-hidden="true"><path pathLength="100" class="cord" d="M30 60 V0 M0 30 H60" fill="none" stroke="#c42c44" stroke-width="5"/><g class="bow" style="transform-origin:30px 30px"><path d="M30 30 L20 46 M30 30 L42 45" stroke="#c42c44" stroke-width="5" stroke-linecap="round"/><path d="M30 30 C18 12 4 14 6 26 C8 36 22 36 30 30 C42 12 56 14 54 26 C52 36 38 36 30 30 Z" fill="#fc7c8c" stroke="#c42c44" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="30" r="5" fill="#c42c44"/></g></svg>`);
      knot.querySelector('.cord')!.animate([{ strokeDasharray: '100 100', strokeDashoffset: 100, opacity: 0 }, { strokeDasharray: '100 100', strokeDashoffset: 97, opacity: 1, offset: 0.050 }, { strokeDasharray: '100 100', strokeDashoffset: 0, opacity: 1 }], { delay: at, duration: 380, fill: 'both' });
      knot.querySelector('.bow')!.animate([{ transform: 'scale(0) rotate(-50deg)' }, { transform: 'scale(1.250) rotate(10deg)', offset: 0.650 }, { transform: 'scale(1)' }], { delay: at + 350, duration: 330, fill: 'both' });
      const [x, y] = [grip.x - tile.x, grip.y - tile.y];
      const go = pulls + own * 500 + (1 - tile.row / b.rows) * 900;
      track(tile.el, [[at + 350, { s: 1 }, SOFT], [at + 470, { s: 0.900 }, SOFT], [at + 640, { s: 1 }], [Math.max(at + 641, go - 160), { x: 0, y: 0, r: 0 }], [Math.max(at + 700, go), { x: -x * 0.025, y: -y * 0.025, r: (own - 0.500) * 16 }, IN], [Math.max(at + 1200, go + 650), { x, y, s: 0.320, r: (own - 0.500) * 220 }], [Math.max(at + 1230, go + 680), { o: 0 }]]);
      tile.el.style.zIndex = '4';
      if (own < 0.700 && b.tiles.length > 60) continue;
      const long = Math.hypot(x, y);
      const cord = b.prop('', (tile.x + grip.x) / 2, (tile.y + grip.y) / 2, long, 3);
      cord.style.cssText += ';background:#c42c44;border-radius:9px;z-index:3';
      cord.style.transformOrigin = '100% 50%';
      const turn = (Math.atan2(y, x) * 180) / Math.PI;
      const late = Math.max(at + 700, go);
      track(cord, [[pulls - 500, { r: turn, o: 0, x: grip.x - (tile.x + grip.x) / 2 - long / 2, y: grip.y - (tile.y + grip.y) / 2, sx: 0 }], [pulls - 499, { o: 1 }, OUT], [Math.max(pulls - 150, at + 500), { sx: 1 }], [Math.max(late, pulls - 149), { sx: 1.020 }, IN], [Math.max(at + 1200, go + 650), { sx: 0 }]]);
    }
    const coat = catCoat(5);
    const ps = Math.min(width * 0.340, 110);
    const paw = b.prop(svg('0 0 80 120', `<path d="M24 120 L26 58 H54 L56 120 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/><path d="M14 40 C12 20 24 8 40 8 C56 8 68 20 66 40 C64 58 54 66 40 66 C26 66 16 58 14 40 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/><path d="M31 11 V26 M49 11 V26" stroke="${coat.line}" stroke-width="3" stroke-linecap="round"/><path d="M20 14 C32 4 48 4 60 14" fill="none" stroke="#c42c44" stroke-width="6" stroke-linecap="round"/>`), grip.x, grip.y + ps * 0.550, ps, ps * 1.500);
    paw.style.zIndex = '7';
    track(paw, [[pulls - 800, { y: ps * 2.500 }, OUT], [pulls - 500, { y: 0 }], ...range(6, (one): Key => [pulls + one * 270, { y: one % 2 ? 0 : ps * 0.220, r: one % 2 ? 6 : -6 }, SOFT]), [4500, { y: 0, r: 0 }, IN], [5100, { y: ps * 2.500 }]]);
    b.say('pop', ...range(8, (one) => ties + 450 + one * 160));
    b.say('swish', pulls, pulls + 500, pulls + 1000);
    b.say('jingle', 4300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e8e0f0, #f8f0ec 75%)');
    p.prop('', mid, w * 1.020, h * 0.170).style.cssText += `;background:#c4a48c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const [grows, rings, wakes, answers, glad] = [500, 4300, 4700, 6000, 7000];
    const ground = p.floor - h * 0.060;
    const cx = phone ? w * 0.360 : mid - h * 0.330;
    const chs = h * (phone ? 0.480 : 0.600);
    const chair = p.prop(svg('0 0 200 180', `<path d="M44 176 V160 M156 176 V160" stroke="${L}" stroke-width="14" stroke-linecap="round"/><path d="M36 120 V44 C36 6 164 6 164 44 V120 Z" fill="#d8a4a4" ${S}/><path d="M52 114 V48 C52 24 148 24 148 48 V114" fill="none" stroke="#b47c84" stroke-width="3" stroke-dasharray="7 6"/><path d="M36 120 H164 V148 H36 Z" fill="#e8bcb8" ${S}/><path d="M12 86 C12 70 44 70 44 90 V166 H20 C12 166 12 150 12 140 Z M188 86 C188 70 156 70 156 90 V166 H180 C188 166 188 150 188 140 Z" fill="#c48c90" ${S}/><path d="M44 148 H156 V166 H44 Z" fill="#c48c90" ${S}/>`), cx, chs * 1.111, chs, ground);
    chair.style.zIndex = '2';
    // It is still a little lower on that side of the cushion.
    const fh = chs * 0.660;
    const fw = fh * 0.780;
    const footF = ground - chs * 0.250;
    const inHead = (x: number, y: number) => ((x - 0.500) / 0.250) ** 2 + ((y - 0.300) / 0.180) ** 2 < 1;
    const inBody = (x: number, y: number) => ((x - 0.500) / 0.370) ** 2 + ((y - 0.780) / 0.300) ** 2 < 1 && y < 0.990;
    const inEar = (x: number, y: number) => (y > 0.030 && y < 0.200 && (Math.abs(x - 0.330) < (y - 0.010) * 0.420 || Math.abs(x - 0.670) < (y - 0.010) * 0.420));
    const inTail = (x: number, y: number) => x > 0.780 && x < 1.050 && y > 0.560 && y < 0.980 && Math.abs(Math.hypot(x - 0.820, (y - 0.800) * 1.100) - 0.180) < 0.050;
    const spots: { x: number; y: number }[] = [];
    const pitch = phone ? 0.118 : 0.098;
    for (const row of range(14, (index) => index)) for (const col of range(15, (index) => index)) { const [x, y] = [(col + (row % 2) * 0.500) * pitch - 0.100, row * pitch * 0.760 + 0.060]; if (inHead(x, y) || inBody(x, y) || inEar(x, y) || inTail(x, y)) spots.push({ x, y }); }
    const size = fh * pitch * 0.960;
    for (const [one, { x, y }] of spots.entries()) { const flower = p.prop(FLOWER(BLUE[(one * 2) % 3]!), cx + (x - 0.500) * fw * 1.050, size, size, footF - fh * (1 - y) + size / 2); flower.style.zIndex = '3'; flower.style.transformOrigin = '50% 50%'; const at = grows + (1 - y) * 2200 + ((one * 0.618) % 1) * 700; const sway = answers + ((one * 0.755) % 1) * 300; track(flower, [[at, { s: 0, r: -90 }, OUT], [at + 260, { s: 1.200, r: 10 }, SOFT], [at + 420, { s: 1, r: 0 }], ...range(4, (beat): Key => [Math.max(at + 430, sway + 900 + beat * 550), { r: beat % 2 ? 16 : -16, s: beat % 2 ? 1 : 1.120 }, SOFT])]); }
    const tableX = phone ? w * 0.800 : mid + h * 0.400;
    const table = p.prop(svg('0 0 120 120', `<path d="M60 20 V104 M34 116 C38 104 52 102 60 100 C68 102 82 104 86 116" fill="none" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M60 20 V102 M36 115 C40 106 52 104 60 102 C68 104 80 106 84 115" fill="none" stroke="#a4745c" stroke-width="7" stroke-linecap="round"/><ellipse cx="60" cy="16" rx="56" ry="11" fill="#c49474" ${S}/>`), tableX, h * 0.310, h * 0.310, ground);
    table.style.zIndex = '4';
    const phoneFoot = ground - h * 0.262;
    const RECEIVER = `<path d="M6 26 C4 6 96 6 94 26 C94 34 76 34 74 26 C70 18 30 18 26 26 C24 34 6 34 6 26 Z" fill="#4c9c94" ${S}/>`;
    const set = p.prop(svg('0 0 100 80', `<path d="M26 34 H74 L90 74 H10 Z" fill="#5cb4a8" ${S}/><path d="M34 34 V26 M66 34 V26" ${S}/><circle cx="50" cy="55" r="15" fill="#fff8ec" ${S}/>${range(8, (one) => `<circle cx="${(50 + Math.cos(one * 0.700 - 2.500) * 9.500).toFixed(1)}" cy="${(55 + Math.sin(one * 0.700 - 2.500) * 9.500).toFixed(1)}" r="2" fill="${L}"/>`).join('')}`), tableX, h * 0.200, h * 0.160, phoneFoot);
    const cup = p.prop(svg('0 0 100 40', RECEIVER), tableX, h * 0.200, h * 0.080, phoneFoot - h * 0.090);
    for (const el of [set, cup]) el.style.zIndex = '5';
    const shiver = (from: number, count: number): Key[] => range(count, (one): Key => [from + one * 45, { x: one % 2 ? h * 0.005 : -h * 0.005, r: one % 2 ? 2 : -2 }]);
    track(set, [...shiver(rings, 14), [rings + 640, { x: 0, r: 0 }], ...shiver(rings + 1000, 12), [rings + 1560, { x: 0, r: 0 }]]);
    track(cup, [...shiver(rings, 14).map(([at, pose]): Key => [at, { ...pose, y: -h * 0.010 }]), [rings + 640, { x: 0, r: 0, y: 0 }], ...shiver(rings + 1000, 12).map(([at, pose]): Key => [at, { ...pose, y: -h * 0.010 }]), [rings + 1560, { x: 0, r: 0, y: 0 }], [answers, { o: 1 }], [answers + 1, { o: 0 }]]);
    for (const one of range(4, (index) => index)) { const arc = p.prop(svg('0 0 40 40', '<path d="M8 32 C8 16 18 8 32 8" fill="none" stroke="#e8747c" stroke-width="5" stroke-linecap="round"/>'), tableX + (one % 2 ? 1 : -1) * h * 0.140, h * 0.060, h * 0.060, phoneFoot - h * 0.130); arc.style.zIndex = '5'; const at = rings + (one > 1 ? 1000 : 0); const flip = one % 2 ? -1 : 1; track(arc, [[at, { o: 0, sx: flip }], [at + 60, { o: 1, s: 0.800 }, OUT], [at + 350, { s: 1.200, x: -flip * h * 0.020, y: -h * 0.020 }], [at + 560, { o: 0 }]]); }
    // It lay there every afternoon, by the chair. It is not a dog. It just happened to lie there.
    const tall = h * (phone ? 0.280 : 0.340);
    const kx = phone ? w * 0.600 : mid + h * 0.140;
    const paint = 6;
    const CORD = `<path d="M44 26 C54 30 50 40 58 42 C62 48 54 54 60 60" fill="none" stroke="${L}" stroke-width="1.600"/>`;
    const make = (mood: 'calm' | 'happy' | 'scared', holds: boolean) => { const cat = p.prop(catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up', holds ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${holds ? `${CORD}${catHold(catCoat(paint), `<g transform="translate(37.500 23) rotate(84) scale(0.240) translate(-50 -20)">${RECEIVER}</g>`, [[1, [41, 25], [45, 40]]] as never)}` : ''}</svg>`), kx, tall * 0.780, tall, ground + h * 0.035); cat.style.zIndex = '6'; return cat; };
    const [sits, hears, listens, laughs] = [make('calm', false), make('scared', false), make('calm', true), make('happy', true)];
    track(sits, [[0, { o: 1, r: -4 }, SOFT], [1500, { r: -6 }, SOFT], [3000, { r: -4 }], [wakes, { o: 1 }], [wakes + 1, { o: 0 }]]);
    track(hears, [[wakes, { o: 0 }], [wakes + 1, { o: 1 }, OUT], [wakes + 130, { y: -h * 0.040 }, IN], [wakes + 260, { y: 0 }], [answers, { o: 1 }], [answers + 1, { o: 0 }]]);
    track(listens, [[answers, { o: 0 }], [answers + 1, { o: 1 }], [answers + 500, { r: 5 }, SOFT], [glad, { o: 1 }], [glad + 1, { o: 0 }]]);
    track(laughs, [[glad, { o: 0, r: 5 }], [glad + 1, { o: 1 }], ...range(7, (one): Key => [glad + 200 + one * 330, { r: one % 2 ? 5 : -2, y: one % 2 ? 0 : -h * 0.008 }, SOFT])]);
    const talk = p.prop(svg('0 0 110 76', `<path d="M10 32 C10 10 32 4 56 4 C82 4 100 12 100 32 C100 52 80 58 60 58 L46 72 L46 58 C24 56 10 48 10 32 Z" fill="#fff" ${S}/><g transform="translate(26 13) scale(0.900)">${FLOWER(BLUE[0]!).replace('style="display:block;width:100%;height:100%"', 'width="36" height="36"')}</g><path d="M74 40 C64 33 64 24 69 23 C72 22 74 24 74.500 26 C75 24 77 22 80 23 C85 24 85 33 74 40 Z" fill="#e8747c"/>`), kx - (phone ? w * 0.060 : 0), h * 0.230, h * 0.159, ground - tall * 1.020);
    talk.style.zIndex = '7';
    track(talk, [[glad + 200, { s: 0 }, OUT], [glad + 420, { s: 1.120 }, SOFT], [glad + 560, { s: 1 }]]);
    p.say('pop', ...range(9, (one) => grows + 200 + one * 310));
    p.say('jingle', rings, rings + 1000);
    p.say('rattle', rings, rings + 1000);
    p.say('tok', answers);
    p.voice('meow1', answers + 350, 1, 0.450);
    p.voice('trill1', glad + 300, 0.850, 0.350);
    p.voice('purr', glad + 1000, 1, 0.500);
  }],
  show: { shapes: ['flower', 'petal', 'heart'], colors: ['#6ca4ec', '#8cbcf4', '#fcd44c', '#e8747c'] },
};
export default day;
