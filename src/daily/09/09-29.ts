/** Lucky Cat Day in Japan: a beckoning paw goes up and down, and at each beckon a row of tiles comes to it; paw up for guests, the other for money, both up, and the shop fills to the rafters. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catHeadSvg, catSitSvg } from '../../ui/pets';

const L = '#3c1c1c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const COIN = `<ellipse cx="0" cy="0" rx="15" ry="22" fill="#fcd048" ${S}/><path d="M-6 -11 H6 M-7 -2 H7 M0 -11 V12 M-6 6 H6" stroke="#a8741c" stroke-width="3" stroke-linecap="round" fill="none"/>`;
/** The figure, 160 x 200, of white china. An arm that is up is drawn apart from it, so that it can call. */
const FIGURE = (left: boolean, right: boolean) => `<path d="M34 196 C14 168 18 118 44 100 H116 C142 118 146 168 126 196 Z" fill="#fffaf0" ${S}/><path d="M36 186 C24 186 20 196 26 198 H70 C74 188 60 182 50 184 Z M124 186 C136 186 140 196 134 198 H90 C86 188 100 182 110 184 Z" fill="#fffaf0" ${S}/>${left ? '' : `<path d="M40 112 C26 130 34 152 52 156 C62 158 66 146 58 140 C52 134 52 126 56 118" fill="#fffaf0" ${S}/>`}${right ? '' : `<path d="M120 112 C134 130 126 152 108 156 C98 158 94 146 102 140 C108 134 108 126 104 118" fill="#fffaf0" ${S}/>`}<g transform="translate(80 158)">${COIN}</g><path d="M36 48 L30 6 L64 26 M124 48 L130 6 L96 26" fill="#fffaf0" ${S}/><path d="M40 36 L37 17 L53 27 Z M120 36 L123 17 L107 27 Z" fill="#e8504c"/><path d="M80 18 C112 18 134 38 134 64 C134 92 110 106 80 106 C50 106 26 92 26 64 C26 38 48 18 80 18 Z" fill="#fffaf0" ${S}/><path d="M48 60 q9 -10 18 0 M94 60 q9 -10 18 0" fill="none" stroke="${L}" stroke-width="4.600" stroke-linecap="round"/><path d="M73 72 H87 L80 80 Z" fill="#e8504c" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="M80 80 C78 90 66 90 63 83 M80 80 C82 90 94 90 97 83" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/><path d="M42 72 L20 68 M42 80 L22 82 M118 72 L140 68 M118 80 L138 82" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/><circle cx="46" cy="76" r="6" fill="#f8b4ac"/><circle cx="114" cy="76" r="6" fill="#f8b4ac"/><path d="M38 98 C60 114 100 114 122 98 L124 108 C100 124 60 124 36 108 Z" fill="#d8343c" ${S}/><circle cx="80" cy="117" r="8" fill="#fcd048" ${S}/><path d="M80 118 v5" stroke="${L}" stroke-width="2.600"/>`;
/** The arm that calls: 60 x 100, it turns at the elbow; `side` is 1 on our right. */
const ARM = (side: 1 | -1) => `<g transform="${side < 0 ? 'translate(60 0) scale(-1 1)' : ''}"><path d="M8 96 C30 92 40 78 40 60 V52 H18 V60 C18 70 12 74 4 76 Z" fill="#fffaf0" ${S}/><g class="paw" style="transform-origin:29px 56px"><path d="M17 58 V26 C15 6 44 4 45 24 C46 32 42 34 40 36 V58 Z" fill="#fffaf0" ${S}/><path d="M17 58 H40" stroke="#fffaf0" stroke-width="5"/><path d="M26 14 v8 M34 13 v9" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path d="M17 44 H40 V51 H17 Z" fill="#d8343c" stroke="${L}" stroke-width="2.200"/></g></g>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [comes, calls, ends] = [80, 900, 4500];
    const tones = ['#fcd048', '#f4bc34', '#fce08c'];
    for (const tile of b.tiles) {
      const own = b.random();
      const at = comes + own * 450;
      const gold = cover(tile, 'inset:0;background:none', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><ellipse cx="20" cy="20" rx="13.500" ry="18" fill="${tones[Math.floor(own * 300) % 3]!}" stroke="#a8741c" stroke-width="2"/><path d="M15 11 H25 M14 18 H26 M20 11 V29 M15 25 H25" stroke="#a8741c" stroke-width="2.400" stroke-linecap="round"/></svg>`);
      track(gold, [[at, { sx: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 240, { sx: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at, duration: 180, fill: 'both' }));
    }
    // It sits on the bottom edge and calls the rows. The nearest comes last: that one was coming anyway.
    const size = Math.min(width * 0.560, height * 0.420);
    const cx = b.mid.x;
    const fy = bottom + height * 0.040;
    const figure = b.prop(svg('0 0 160 200', FIGURE(true, false)), cx, fy - size * 0.625, size, size * 1.250);
    figure.style.zIndex = '6';
    const arm = b.prop(svg('0 0 60 100', ARM(-1)).replace('<svg ', '<svg overflow="visible" '), cx - size * 0.350, fy - size * 0.780, size * 0.375, size * 0.625);
    arm.style.zIndex = '7';
    const rise: Key[] = [[comes, { y: height * 0.500 + size, o: 1 }, OUT], [comes + 650, { y: 0 }]];
    const leave: Key[] = [[ends + 400, { y: 0 }, IN], [5550, { y: b.view.height * 0.600 + size }]];
    const beats = Math.min(b.rows, 8);
    const each = (ends - calls) / beats;
    track(figure, [...rise, ...range(beats, (one): Key[] => [[calls + one * each + each * 0.300, { sy: 0.985 }, SOFT], [calls + one * each + each * 0.700, { sy: 1 }]]).flat(), ...leave]);
    track(arm, [...rise, ...leave]);
    const paw = arm.querySelector('.paw')!;
    for (const one of range(beats, (index) => index)) { paw.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(62deg) scaleY(0.820)', offset: 0.400 }, { transform: 'rotate(0deg)' }], { delay: calls + one * each, duration: each * 0.920, easing: 'ease-in-out' }); b.say('jingle', calls + one * each + each * 0.300); }
    for (const tile of b.tiles) {
      const beat = Math.min(beats - 1, Math.floor((tile.row / b.rows) * beats));
      const at = calls + beat * each + each * 0.250 + (Math.abs(tile.dx) / width) * 140;
      const to = { x: cx - tile.x, y: fy - size * 0.260 - tile.y };
      track(tile.el, [[at, { x: 0, y: 0, s: 1, r: 0 }, OUT], [at + 130, { y: -b.size * 0.500 }, IN], [at + 560, { x: to.x + (tile.dx / width) * size * 0.500, y: to.y, s: 0.700, r: tile.dx > 0 ? -200 : 200 }], [at + 590, { o: 0 }]]);
      tile.el.style.zIndex = tile.y > fy - size * 1.250 ? '5' : '8';
    }
    b.say('coin', ...range(beats, (one) => calls + one * each + each * 0.250 + 560));
    b.voice('meow4', comes + 500, 1.100, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a8443c, #d88c54)');
    // A shop, six in the evening, and not a soul in it. The till has a spider.
    p.prop('', mid, w * 1.020, h * 0.300).style.cssText += `;background:repeating-linear-gradient(90deg, #a86c44 0 46px, #94583c 46px 92px);border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    const shelves = phone ? [-1, 1] : [-2, -1, 1, 2];
    for (const at of shelves) {
      const x = mid + at * (phone ? w * 0.320 : Math.min(w * 0.210, h * 0.480));
      const sw = phone ? w * 0.260 : h * 0.360;
      p.prop(svg('0 0 100 90', `<path d="M4 4 H96 V86 H4 Z" fill="#7c3c30" ${S}/><path d="M4 32 H96 M4 60 H96" ${S}/>${range(9, (one) => { const [cx, cy] = [20 + (one % 3) * 30, 24 + Math.floor(one / 3) * 28]; const tone = ['#5c9cc4', '#e8c45c', '#6cac7c', '#d87c9c'][(one * 3 + at + 4) % 4]!; return one % 2 ? `<path d="M${cx - 9} ${cy + 6} V${cy - 8} H${cx + 9} V${cy + 6} Z" fill="${tone}" stroke="${L}" stroke-width="2"/>` : `<path d="M${cx - 7} ${cy + 6} C${cx - 13} ${cy - 6} ${cx - 5} ${cy - 8} ${cx - 4} ${cy - 13} H${cx + 4} C${cx + 5} ${cy - 8} ${cx + 13} ${cy - 6} ${cx + 7} ${cy + 6} Z" fill="${tone}" stroke="${L}" stroke-width="2"/>`; }).join('')}`), x, sw, sw * 0.900, p.floor - h * 0.340).style.zIndex = '1';
    }
    const curtain = p.prop(svg('0 0 200 40', `<path d="M0 2 H200 V8 H0 Z" fill="${L}"/>${range(5, (one) => `<path d="M${2 + one * 40} 8 H${38 + one * 40} V36 C${28 + one * 40} 39 ${12 + one * 40} 39 ${2 + one * 40} 36 Z" fill="#2c4c84" ${S}/><circle cx="${20 + one * 40}" cy="23" r="7" fill="#fff4e0"/>`).join('')}`), mid, Math.min(w * 0.980, h * 1.300), Math.min(w * 0.980, h * 1.300) * 0.200, p.floor - h * (phone ? 0.780 : 0.670));
    curtain.style.zIndex = '1';
    if (!phone) curtain.style.opacity = '0.980';
    const counterTop = p.floor - h * 0.220;
    const counter = p.prop('', mid, Math.min(w * 0.620, h * 0.640), h * 0.230, p.floor + 2);
    counter.style.cssText += `;background:linear-gradient(#e4a868 0 14%, #c47c44 14%);border:3px solid ${L};border-radius:8px 8px 0 0;box-sizing:border-box;z-index:4`;
    // The one on the counter. One paw for people, one for coins; nobody has ever dared both.
    const size = h * (phone ? 0.330 : 0.360);
    const [one, two, three] = [700, 3300, 6000];
    const foot = counterTop + h * 0.012;
    const figures = [FIGURE(true, false), FIGURE(false, true), FIGURE(true, true)].map((html) => { const el = p.prop(svg('0 0 160 200', html), mid, size, size * 1.250, foot); el.style.zIndex = '5'; return el; });
    const windows = [[0, two], [two, three], [three, 10000]] as const;
    for (const [index, el] of figures.entries()) { const [from, till] = windows[index]!; track(el, [...(from ? [[from, { o: 0, sy: 0.940, sx: 1.040 }] as Key, [from + 1, { o: 1 }, OUT] as Key, [from + 160, { sy: 1.040, sx: 0.980 }, SOFT] as Key, [from + 300, { sy: 1, sx: 1 }] as Key] : [[0, { o: 1 }] as Key]), ...(till < 10000 ? [[till, { o: 1 }] as Key, [till + 1, { o: 0 }] as Key] : range(11, (beat): Key => [three + 500 + beat * 300, { r: beat % 2 ? 1.500 : -1.500 }, SOFT]))]); }
    for (const side of [-1, 1] as const) {
      const arm = p.prop(svg('0 0 60 100', ARM(side)).replace('<svg ', '<svg overflow="visible" '), mid + side * size * 0.350, size * 0.375, size * 0.625, foot - size * 0.470);
      arm.style.zIndex = '6';
      track(arm, side < 0 ? [[0, { o: 1 }], [two, { o: 1 }], [two + 1, { o: 0 }], [three, { o: 0 }], [three + 1, { o: 1 }]] : [[0, { o: 0 }], [two, { o: 0 }], [two + 1, { o: 1 }]]);
      const paw = arm.querySelector('.paw')!;
      const calls = side < 0 ? [...range(4, (beat) => one + beat * 620), ...range(7, (beat) => three + 250 + beat * 500)] : [...range(4, (beat) => two + 250 + beat * 600), ...range(7, (beat) => three + 250 + beat * 500)];
      for (const at of calls) { paw.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(58deg) scaleY(0.820)`, offset: 0.400 }, { transform: 'rotate(0deg)' }], { delay: at, duration: 470, easing: 'ease-in-out' }); if (side < 0 || at < three) p.say('jingle', at + 150); }
    }
    // Guests: at the first paw a few; at both, everybody and the aunt.
    const heads = phone ? 13 : 30;
    const first = phone ? 4 : 8;
    for (const index of range(heads, (n) => n)) {
      const early = index < first;
      const paint = [0, 1, 4, 3, 5, 6, 2][(index * 3) % 7]!;
      // The first look over the edge of the page; the next sit about the counter, and the last on the shelves.
      const hs = h * 0.130;
      const place = (index - first) % 3;
      const line = early ? (index + 0.500) / first : (index - first + 0.500) / (heads - first);
      let x = w * (0.040 + 0.920 * line);
      if (Math.abs(x - mid) < size * 0.700) x = mid + Math.sign(x - mid || 1) * size * (0.750 + (index % 3) * 0.080);
      const shelf = shelves[index % shelves.length]!;
      const sw = phone ? w * 0.260 : h * 0.360;
      const high = !early && place === 2;
      if (high) x = mid + shelf * (phone ? w * 0.320 : Math.min(w * 0.210, h * 0.480)) + ((Math.floor(index / shelves.length) % 2) - 0.500) * sw * 0.420;
      const y = early ? p.floor + hs * 0.140 : high ? p.floor - h * 0.335 - sw * 0.860 : p.floor - h * (place ? 0.130 : 0.210);
      const tall = h * (high ? 0.170 : 0.230);
      const guest = early ? p.prop(catHeadSvg(paint, 'happy'), x, hs, hs * 0.867, y) : p.prop(catSitSvg(paint, 'happy'), x, tall * 0.780, tall, y);
      guest.style.zIndex = early ? '7' : place === 1 ? '3' : '2';
      const at = early ? one + 350 + index * (2000 / first) : three + 300 + ((index * 0.618) % 1) * 1700;
      const side = x < mid ? -1 : 1;
      track(guest, [[at, { x: side * w * 0.500, y: h * 0.100, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 420, { x: 0, y: -h * 0.040 }, IN], [at + 560, { y: 0 }], ...range(Math.floor((9850 - at - 700) / 280), (beat): Key => [at + 700 + beat * 280, { y: beat % 2 ? 0 : -h * 0.012, r: beat % 2 ? 4 : -4 }, SOFT])]);
      if (early || index % 5 === 0) p.say('hop', at + 420);
    }
    // Money comes from above. It is best not to ask.
    const coins = phone ? 34 : 60;
    for (const index of range(coins, (n) => n)) {
      const early = index < coins * 0.300;
      const at = early ? two + 350 + index * (2000 / (coins * 0.300)) : three + 350 + ((index * 0.755) % 1) * 2600;
      const x = mid + (((index * 0.618) % 1) - 0.500) * Math.min(w * 0.960, h * 1.900);
      const near = Math.abs(x - mid) < Math.min(w * 0.310, h * 0.320);
      const lies = near ? counterTop + h * 0.026 : p.floor - h * (0.004 + ((index * 0.570) % 1) * 0.050);
      const coin = p.prop(svg('-18 -25 36 50', COIN), x, h * 0.043, h * 0.060, lies);
      coin.style.zIndex = near ? '4' : '8';
      track(coin, [[at, { y: -h, r: index * 50, o: 0 }], [at + 1, { o: 1 }, IN], [at + 460, { y: 0, r: index * 50 + 200 }, OUT], [at + 570, { y: -h * 0.030 }, IN], [at + 680, { y: 0, r: (index % 2 ? 90 : 84) + (index % 5) * 6 }]]);
      if (index % 3 === 0) p.say('coin', at + 460);
    }
    p.voice('meow1', one + 1700, 1.050, 0.400);
    p.voice('trill1', three + 800);
    p.voice('meow4', three + 1500, 1, 0.400);
    p.voice('kitten1', three + 2100, 1, 0.400);
    p.say('drum-low', three, three + 250);
    p.say('trumpet', three + 1200);
  }],
  show: { shapes: ['coin', 'paw', 'star'], colors: ['#fcd048', '#d8343c', '#fffaf0', '#2c4c84'] },
};
export default day;
