/** International Jaguar Day: two gold eyes on the river, a splash, and what floated there is pulled up the bank; a stone jaguar on a temple stair feels the rain, blinks, and goes down for a drink. */
import { IN, OUT, SOFT, range, svg, track, wildFace, wildSide, type DayScene, type Key } from '../season-kit-daily';

const L = '#3c2818';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const GOLD = { fur: '#e8a83c', line: L, mark: '#4c3018', pale: '#fcecc4' };
const STONE = { fur: '#a4a898', line: '#444840', mark: '#7c8074', pale: '#c4c8b8' };
/** Rosettes: a ring that is not quite closed, with a dot in it. That dot is how one tells a jaguar from a leopard. */
const ROSES = (tone: string) => ([[29, 33, 4.500], [42, 31, 5], [57, 33, 5.500], [72, 33, 5.500], [35, 42, 3.600], [49, 42, 4], [65, 43, 3.600]] as const).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${tone}" stroke-width="2.600" stroke-dasharray="${(r * 1.300).toFixed(1)} ${(r * 0.500).toFixed(1)}"/><circle cx="${x}" cy="${y}" r="1.400" fill="${tone}"/>`).join('');
const MARKS = (tone: string) => [[22, 13], [30, 10], [38, 13], [17, 20], [43, 20], [13, 34], [47, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${tone}"/>`).join('');

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [floods, eyes, strike, pulls] = [80, 900, 2500, 3300];
    const water = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(#5c9c84, #2c5c5c)"></div>${range(9, (one) => `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="position:absolute;left:${(one * 37) % 70}%;top:${8 + one * 10}%;width:30%;height:3%" aria-hidden="true"><path d="M2 10 Q26 0 50 10 T98 10" fill="none" stroke="#a4d4c4" stroke-width="5" stroke-linecap="round"/></svg>`).join('')}`, b.mid.x, b.mid.y, width * 1.040, height * 1.030, true);
    water.style.zIndex = '1';
    track(water, [[0, { o: 0 }], [500, { o: 1 }], [5000, { o: 1 }], [5450, { o: 0 }]]);
    const bankH = height * 0.170;
    const bankY = top + height + bankH * 0.200;
    const bank = b.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 100 V34 C60 14 120 40 180 24 C250 8 320 36 400 18 V100 Z" fill="#7ca44c" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M0 54 C80 40 160 60 240 44 C310 32 360 52 400 40" fill="none" stroke="#5c8438" stroke-width="5" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, bankY, b.view.width * 1.040, bankH * 1.500);
    bank.style.zIndex = '8';
    track(bank, [[floods, { y: b.view.height * 0.500 }, OUT], [floods + 600, { y: 0 }], [4950, { y: 0 }, IN], [5450, { y: b.view.height * 0.500 }]]);
    // The river is very quiet. It was not this quiet a moment ago.
    const js = Math.min(width * 0.460, 180);
    const lurk = { x: b.mid.x, y: top + height * 0.440 };
    const head = b.prop(`<div style="position:absolute;inset:0;overflow:hidden"><div class="up" style="position:absolute;left:0;top:0;width:100%;height:${(js * 0.900).toFixed(1)}px">${svg('0 0 60 54', wildFace(GOLD, MARKS(GOLD.mark), true))}</div></div>`, lurk.x, lurk.y, js, js * 0.560);
    head.style.zIndex = '6';
    track(head.querySelector('.up')!, [[eyes, { y: js * 0.600 }, SOFT], [eyes + 600, { y: js * 0.090 }], [strike - 180, { y: js * 0.090 }, IN], [strike, { y: js * 0.600 }]]);
    track(head, [[eyes, { x: -width * 0.240, o: 1 }, SOFT], [eyes + 700, { x: -width * 0.200 }, SOFT], [strike - 200, { x: 0 }], [strike, { o: 1 }], [strike + 1, { o: 0 }]]);
    for (const one of range(3, (index) => index)) { const ring = b.prop('<svg viewBox="0 0 200 50" aria-hidden="true"><ellipse cx="100" cy="25" rx="94" ry="20" fill="none" stroke="#c4e8dc" stroke-width="4"/></svg>', lurk.x, lurk.y + js * 0.270, js * 1.500, js * 0.375); ring.style.zIndex = '5'; track(ring, [[eyes + 200 + one * 480, { o: 0, s: 0.550, x: -width * 0.240 * (1 - one / 3) }], [eyes + 300 + one * 480, { o: 0.900 }, OUT], [eyes + 1100 + one * 480, { s: 1.250, o: 0 }]]); }
    for (const one of range(16, (index) => index)) { const drop = b.prop('<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M10 2 C17 13 18 18 17 22 C14 30 6 30 3 22 C2 18 3 13 10 2 Z" fill="#c4ecdc" stroke="#2c5c5c" stroke-width="2"/></svg>', lurk.x, lurk.y, js * 0.110, js * 0.165); drop.style.zIndex = '7'; const angle = -Math.PI * (0.080 + (one / 15) * 0.840); const reach = js * (0.700 + ((one * 0.618) % 1) * 0.900); track(drop, [[strike, { o: 0 }], [strike + 1, { o: 1, s: 0.600 }, OUT], [strike + 330, { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, s: 1 }, IN], [strike + 800, { x: Math.cos(angle) * reach * 1.300, y: js * 0.300, s: 0.700 }], [strike + 801, { o: 0 }]]); }
    // What it caught is the whole raft, by one corner. It is a strong animal, and stubborn.
    const jl = Math.min(width * 0.860, 320);
    const shore = bankY - bankH * 0.340;
    const side = b.prop(svg('0 0 130 70', wildSide(GOLD, ROSES(GOLD.mark), MARKS(GOLD.mark))), b.mid.x, shore - jl * 0.260, jl, jl * 0.538);
    side.style.zIndex = '9';
    side.style.scale = '-1 1';
    const out = b.view.width / 2 + jl;
    track(side, [[strike + 250, { o: 0, y: jl * 0.300, x: -width * 0.200 }], [strike + 251, { o: 1 }, OUT], [strike + 600, { y: 0 }], [pulls, { x: -width * 0.200, y: 0 }], ...range(8, (one): Key[] => [[pulls + one * 230, { r: 0 }, SOFT], [pulls + one * 230 + 160, { x: -width * 0.200 + (out + width * 0.200) * ((one + 1) / 8) ** 1.300, r: one % 2 ? 2 : -2, y: one % 2 ? 0 : -jl * 0.015 }, SOFT]]).flat()]);
    for (const tile of b.tiles) {
      const own = b.random();
      const far = Math.hypot(tile.x - lurk.x, tile.y - lurk.y);
      const push = Math.max(0, 1 - far / (width * 0.600));
      const angle = Math.atan2(tile.y - lurk.y, tile.x - lurk.x);
      const hit = strike + far * 0.900;
      const wait = pulls + 160 + ((bankY - tile.y) / height) * 420;
      const near = { x: (b.mid.x - tile.x) * 0.350, y: 0 };
      track(tile.el, [[floods, { x: 0, y: 0, r: 0 }], ...range(5, (one): Key => [floods + 420 + one * 340, { y: (one % 2 ? 1 : -1) * b.size * 0.090, r: (one % 2 ? 1 : -1) * (own * 7), x: (own - 0.500) * b.size * 0.250 }, SOFT]), [Math.min(hit, 3100), { y: 0 }, OUT], [Math.min(hit, 3100) + 220, { x: Math.cos(angle) * push * b.size * 2.400, y: Math.sin(angle) * push * b.size * 2.400, r: (own - 0.500) * 80 * push }, SOFT], [Math.max(wait, 3340), { x: near.x * 0.300 }, IN], [Math.max(wait, 3340) + 900, { x: near.x + width * 0.300, y: bankY - tile.y - bankH * 0.300 - own * b.size, r: (own - 0.500) * 120 }, 'linear'], [Math.max(wait, 3340) + 1500, { x: b.view.width / 2 + width + b.size * 2, y: bankY - tile.y - bankH * 0.300 - own * b.size, r: (own - 0.500) * 260 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('bubble', floods + 300, eyes + 300);
    b.say('splash', strike, pulls + 500);
    b.say('hum', eyes);
    b.voice('purr', pulls + 200, 0.550, 0.700);
    b.say('scuttle', pulls + 300, pulls + 900);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c7c74, #a4bc9c 80%)');
    const clear = p.sky('linear-gradient(#f0c474, #fce8b4 80%)');
    const [rains, blink, wakes, walks, drinks] = [900, 2300, 3300, 4400, 7300];
    track(clear, [[walks + 800, { o: 0 }], [drinks, { o: 1 }]]);
    for (const [one, x] of (phone ? [0.060, 0.960] : [0.050, 0.180, 0.860, 0.970]).entries()) { const tree = p.prop(svg('0 0 120 200', `<path d="M54 200 C58 140 52 100 60 60 H70 C66 100 72 140 72 200 Z" fill="#54402c" ${S}/>${[-70, -30, 12, 52, 92].map((r) => `<path d="M64 62 C50 40 50 14 64 -10 C78 14 78 40 64 62 Z" fill="${one % 2 ? '#3c7c4c' : '#4c8c4c'}" ${S} transform="rotate(${r} 64 62)"/>`).join('')}`).replace('<svg ', '<svg overflow="visible" '), w * x, h * 0.460, h * 0.767, p.floor - h * 0.080); tree.style.zIndex = '1'; track(tree, [...range(14, (beat): Key => [beat * 700, { r: beat % 2 ? 1.500 : -1.500 }, SOFT])]); }
    // Five steps, a block at the top, and a pool at the bottom, where the rain has always gone.
    const count = 5;
    const tread = phone ? w * 0.105 : h * 0.170;
    const rise = h * 0.066;
    const base = p.floor - h * 0.060;
    const sx = phone ? w * 0.440 : mid - h * 0.060;
    const wide = sx + 6;
    const highest = rise * (count + 1);
    const stair = p.prop(`<svg viewBox="0 0 ${(wide + tread * count).toFixed(1)} ${(highest + 20).toFixed(1)}" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M-4 ${highest + 24} V8 H${wide.toFixed(1)} ${range(count, (one) => `V${(8 + rise * (one + 1)).toFixed(1)} h${tread.toFixed(1)}`).join(' ')} V${highest + 24} Z" fill="#8c9080" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>${range(count + 1, (one) => `<path d="M8 ${(18 + rise * one).toFixed(1)} H${(wide + tread * one - 12).toFixed(1)}" stroke="#b4b8a4" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M${wide * 0.150} ${rise * 2.400} h${h * 0.050} v${h * 0.050} h${-h * 0.030} v${-h * 0.025} M${wide * 0.500} ${rise * 3.300} h${h * 0.060} v${h * 0.045} h${-h * 0.040}" fill="none" stroke="#6c7060" stroke-width="5" stroke-linejoin="round"/><path d="M${wide * 0.780} 8 q8 24 -4 40 M${wide * 0.300} 8 q-8 16 4 30" fill="none" stroke="#5c8c4c" stroke-width="7" stroke-linecap="round"/></svg>`, (wide + tread * count) / 2, wide + tread * count, highest + 20, base);
    stair.style.zIndex = '3';
    p.prop('', mid, w * 1.020, h * 0.120).style.cssText += `;background:#6c9448;border-top:4px solid ${L};box-sizing:border-box;z-index:2`;
    const poolX = phone ? w * 0.800 : mid + h * 1.110;
    const pool = p.prop(svg('0 0 300 70', `<path d="M10 34 C20 8 280 8 290 34 C294 62 240 66 150 66 C60 66 6 62 10 34 Z" fill="#7c8070" ${S}/><path d="M28 36 C40 20 260 20 272 36 C274 54 230 56 150 56 C70 56 26 54 28 36 Z" fill="#5cb4c4" ${S}/><path d="M70 38 q14 -6 28 0 M170 46 q14 -6 28 0 M210 34 q10 -5 20 0" fill="none" stroke="#d4f4f4" stroke-width="4" stroke-linecap="round"/>`), poolX, phone ? w * 0.480 : h * 0.800, phone ? w * 0.112 : h * 0.187, p.floor - h * 0.010);
    pool.style.zIndex = '4';
    const topY = base - highest - 12;
    const long = h * (phone ? 0.400 : 0.520);
    const jx = phone ? w * 0.250 : sx - h * 0.340;
    const plinth = p.prop('', jx, long * 0.900, h * 0.050, topY + 2);
    plinth.style.cssText += `;background:#b4b8a4;border:4px solid ${L};border-radius:4px;box-sizing:border-box;z-index:4`;
    const seat = topY - h * 0.044;
    const BODY = (coat: typeof GOLD) => svg('0 0 130 70', wildSide(coat, ROSES(coat.mark), MARKS(coat.mark))).replace('<svg ', '<svg overflow="visible" ');
    const [stone, alive] = [p.prop(`${BODY(STONE)}<svg viewBox="0 0 130 70" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M40 14 q8 -6 18 -3 M58 56 q5 -5 12 -3" fill="none" stroke="#5c8c4c" stroke-width="5" stroke-linecap="round"/><path class="crack" d="M66 12 L60 22 L70 30 L62 42 L72 50 M96 20 L104 28 L98 36" pathLength="100" fill="none" stroke="#fcd46c" stroke-width="3" stroke-linejoin="round" stroke-dasharray="100 200"/></svg>`, jx, long, long * 0.538, seat), p.prop(BODY(GOLD), jx, long, long * 0.538, seat)];
    stone.style.zIndex = '6';
    alive.style.zIndex = '6';
    stone.querySelector('.crack')!.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 97, opacity: 1, offset: 0.030 }, { strokeDashoffset: 0, opacity: 1 }], { delay: blink, duration: wakes - blink, fill: 'both' });
    track(stone, [[0, { x: 0 }], ...range(8, (one): Key => [blink + 200 + one * 90, { x: one % 2 ? 2 : -2 }]), [wakes - 40, { x: 0 }], [wakes, { o: 1 }], [wakes + 300, { o: 0 }]]);
    const stands: Key[] = [[wakes - 1, { o: 0 }], [wakes, { o: 1, sy: 1 }, OUT], [wakes + 260, { sy: 1.060 }, SOFT], ...range(6, (one): Key => [wakes + 420 + one * 70, { r: one % 2 ? 2 : -2, sy: 1 }]), [walks - 100, { r: 0, sy: 1 }]];
    // Down one step at a time, as it has watched others do for eleven hundred years.
    const goal = poolX - (phone ? w * 0.100 : h * 0.480) - jx;
    const hops = count + 1;
    for (const one of range(hops, (index) => index)) { const at = walks + (one * (drinks - 300 - walks)) / hops; const next = walks + ((one + 1) * (drinks - 300 - walks)) / hops; const x = one === hops - 1 ? goal : Math.min(goal, sx + tread * (one + 0.500) - jx - long * 0.200); const y = one === hops - 1 ? p.floor - h * 0.050 - seat : topY - seat + rise * (one + 1); stands.push([at, { r: 0 }, OUT], [(at + next) / 2, { x, y: y - rise * 1.150, r: 6 }, IN], [next - 40, { x, y, r: 0 }]); }
    stands.push([drinks, { r: 0 }, SOFT], [drinks + 300, { r: 7 }], ...range(7, (one): Key => [drinks + 420 + one * 260, { r: one % 2 ? 7 : 5 }, SOFT]));
    track(alive, stands);
    for (const one of range(4, (index) => index)) { const ring = p.prop('<svg viewBox="0 0 100 24" aria-hidden="true"><ellipse cx="50" cy="12" rx="46" ry="9" fill="none" stroke="#fff" stroke-width="3"/></svg>', poolX - (phone ? 0 : h * 0.180), h * 0.180, h * 0.043, p.floor - h * (phone ? 0.055 : 0.030)); ring.style.zIndex = '5'; const at = drinks + 350 + one * 520; track(ring, [[at, { o: 0, s: 0.300 }], [at + 60, { o: 1 }, OUT], [at + 800, { s: 1.200, o: 0 }]]); }
    for (const one of range(phone ? 26 : 56, (index) => index)) {
      const rain = p.prop('<svg viewBox="0 0 10 40" preserveAspectRatio="none" aria-hidden="true"><path d="M6 2 L4 38" stroke="#dcf0f0" stroke-width="4" stroke-linecap="round"/></svg>', w * ((one * 0.755) % 1), h * 0.010, h * 0.060, 0);
      rain.style.zIndex = '7';
      const at = rains + ((one * 0.570) % 1) * 1300;
      track(rain, [[at, { o: 0, y: 0 }], ...range(7, (beat): Key[] => [[at + 10 + beat * 580, { y: 0, o: 0.850 }, 'linear'], [at + 570 + beat * 580, { y: p.floor + h * 0.050, o: 0.850 }], [at + 571 + beat * 580, { o: 0 }]]).flat()]);
    }
    p.say('rumble', rains - 400);
    p.say('rattle', rains + 200, rains + 1300, rains + 2500);
    p.say('crackle', blink + 100, wakes - 200);
    p.say('stomp', ...range(hops, (one) => walks + ((one + 1) * (drinks - 300 - walks)) / hops - 40));
    p.voice('purr', wakes + 200, 0.550, 0.700);
    p.voice('smack', drinks + 500, 0.800, 0.500);
    p.voice('smack', drinks + 1300, 0.800, 0.500);
  }],
  show: { shapes: ['paw', 'leaf', 'dot'], colors: ['#e8a83c', '#5cb4c4', '#7ca44c', '#fcecc4'] },
};
export default day;
