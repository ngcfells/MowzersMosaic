/** Apple Dumpling Day: a peeler goes round and round, and the board comes off as one long curl; apples jump into coats of dough, button them, and go into the warm for a sauna. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#4c2018';
const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [reds, peels, ends] = [80, 900, 4500];
    // Round and round, from the rim to the middle: every tile has its place on the one long peel.
    const rings = Math.ceil(Math.min(b.rows, b.cols) / 2);
    const path: { row: number; col: number }[] = [];
    for (const ring of range(rings, (index) => index)) {
      const [r0, r1, c0, c1] = [ring, b.rows - 1 - ring, ring, b.cols - 1 - ring];
      for (let col = c0; col <= c1; col += 1) path.push({ row: r0, col });
      for (let row = r0 + 1; row <= r1; row += 1) path.push({ row, col: c1 });
      if (r1 > r0) for (let col = c1 - 1; col >= c0; col -= 1) path.push({ row: r1, col });
      if (c1 > c0) for (let row = r1 - 1; row > r0; row -= 1) path.push({ row, col: c0 });
    }
    const place = new Map(path.map(({ row, col }, index) => [`${row},${col}`, index]));
    const time = (index: number) => peels + (index / path.length) * (ends - peels);
    const flesh = b.prop('', b.mid.x, b.mid.y, width, height, true);
    flesh.style.cssText += `;background:radial-gradient(circle, #f4e4a4, #fcf4d0 60%);border-radius:${Math.min(width, height) * 0.120}px;box-sizing:border-box;border:3px solid #e4cc84;z-index:1`;
    flesh.innerHTML = range(5, (one) => { const a = (one / 5) * Math.PI * 2 - Math.PI / 2; return `<div style="position:absolute;left:${50 + Math.cos(a) * 9}%;top:${50 + Math.sin(a) * 9 * (width / height)}%;width:${width * 0.035}px;height:${width * 0.060}px;margin:${-width * 0.030}px 0 0 ${-width * 0.017}px;background:#6c3c20;border-radius:50% 50% 50% 50% / 70% 70% 40% 40%;transform:rotate(${(a * 180) / Math.PI + 90}deg)"></div>`; }).join('');
    track(flesh, [[reds, { o: 0 }], [reds + 500, { o: 1 }], [ends + 350, { s: 1, r: 0 }, IN], [5500, { s: 0.100, r: 120, o: 1 }], [5540, { o: 0 }]]);
    for (const tile of b.tiles) {
      const index = place.get(`${tile.row},${tile.col}`) ?? path.length - 1;
      const own = b.random();
      const skin = cover(tile, `inset:-2%;background:${own < 0.200 ? '#e04c3c' : '#cc3030'}`, own < 0.250 ? '<div style="position:absolute;left:36%;top:36%;width:18%;height:18%;border-radius:50%;background:#f4b87c"></div>' : '');
      const at = reds + own * 500;
      track(skin, [[at, { o: 0 }], [at + 160, { o: 1 }]]);
      // It hangs in a curl and swings, and never once breaks. Somebody will tell of this.
      const go = time(index);
      const turn = index * 0.420;
      const wide = width * 0.200;
      const hang = { x: b.mid.x - tile.x + Math.cos(turn) * wide, y: top + height * 0.620 - tile.y + Math.sin(turn) * b.size * 0.500 };
      const fall = height * 0.750 + b.view.height * 0.200;
      track(tile.el, [[go, { x: 0, y: 0, s: 1, r: 0 }, SOFT], [go + 260, { x: hang.x * 0.500, y: hang.y * 0.350 - b.size, s: 0.900, r: 60 }, SOFT], [go + 560, { x: hang.x, y: hang.y, s: 0.700, r: 140 }], [go + 860, { x: hang.x - Math.cos(turn) * wide * 1.900, y: hang.y + fall * 0.330, r: 230 }], [go + 1160, { x: hang.x, y: hang.y + fall * 0.700, r: 320 }], [go + 1400, { y: hang.y + fall * 1.100 }]]);
      const lifted = tile.el.animate([{ zIndex: 2 }, { zIndex: 5 }], { delay: go, duration: 1, fill: 'both' });
      lifted.id = 'peel';
    }
    const size = Math.min(width * 0.260, 96);
    const peeler = b.prop(svg('0 0 100 100', `<path d="M52 50 L88 92" stroke="${L}" stroke-width="17" stroke-linecap="round"/><path d="M54 52 L88 92" stroke="#4c9c6c" stroke-width="11" stroke-linecap="round"/><path d="M50 54 C34 60 14 46 14 26 C14 12 30 8 42 18 L56 44 Z" fill="none" stroke="${L}" stroke-width="10" stroke-linejoin="round"/><path d="M50 54 C34 60 14 46 14 26 C14 12 30 8 42 18 L56 44 Z" fill="none" stroke="#c4ccd8" stroke-width="5" stroke-linejoin="round"/><path d="M12 22 L46 14" stroke="${L}" stroke-width="8" stroke-linecap="round"/><path d="M13 22 L45 14.500" stroke="#eef4fc" stroke-width="4" stroke-linecap="round"/>`), left, top, size);
    peeler.style.zIndex = '8';
    peeler.style.transformOrigin = '29% 18%';
    const stops = 60;
    const keys = range(stops + 1, (one): Key => { const index = Math.min(path.length - 1, Math.round((one / stops) * path.length)); const { row, col } = path[index]!; return [peels + (one / stops) * (ends - peels), { x: (col + 0.500) * b.size + size * 0.210, y: (row + 0.500) * b.size + size * 0.320, r: -8 + (one % 2) * 10 }]; });
    held(b, peeler, 0, [0.85, 0.88], -35, [[peels - 400, { x: -width * 0.300, y: -b.view.height * 0.400, o: 0 }], [peels - 399, { o: 1 }, OUT], ...keys, [ends + 400, { x: width + b.view.width * 0.500, y: height * 0.200, r: 60 }]]);
    b.say('swish', ...range(9, (one) => peels + one * 400));
    b.say('pop', reds + 200);
    b.say('chomp', 5300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.sky('linear-gradient(#f8e0b4, #ecc48c)');
    p.prop('', mid, w, h * 0.130).style.cssText += `;background:#b87c4c;border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    // The bath house. By the hour, and by the tray.
    const ow = Math.min(w * 0.940, h * 1.150);
    const oh = h * (phone ? 0.500 : 0.620);
    const foot = p.floor - h * 0.060;
    p.prop('', mid, ow, oh, foot).style.cssText += `;background:#4c8c94;border:4px solid ${L};border-radius:16px;box-sizing:border-box;z-index:1`;
    for (const one of range(4, (index) => index)) p.prop(svg('0 0 20 20', `<circle cx="10" cy="10" r="8" fill="#fcf4dc" stroke="${L}" stroke-width="2"/><path d="M10 10 V4" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/>`), mid + (one - 1.500) * ow * 0.130, h * 0.054, h * 0.054, foot - oh + h * 0.075).style.zIndex = '2';
    const inW = ow * 0.900;
    const inH = oh * 0.700;
    const inFoot = foot - oh * 0.090;
    const inside = p.prop('', mid, inW, inH, inFoot);
    inside.style.cssText += `;background:linear-gradient(#5c3428, #a8583c);border:4px solid ${L};border-radius:12px;box-sizing:border-box;z-index:2;overflow:hidden`;
    const warm = document.createElement('div');
    warm.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 110%, #ffc45c, #ff8c3c 45%, #ff8c3c00 85%)';
    inside.append(warm);
    p.prop('', mid, inW * 0.980, h * 0.016, inFoot - inH * 0.120).style.cssText += `;background:#c4ccd4;border:2px solid ${L};border-radius:6px;box-sizing:border-box;z-index:3`;
    const guests = phone ? 3 : 5;
    const seat = inFoot - inH * 0.120 - h * 0.008;
    const step = (inW * 0.940) / guests;
    const size = Math.min(step * 0.960, inH * 0.560);
    const closes = 6000;
    warm.animate([{ opacity: 0.150 }, { opacity: 1 }], { delay: closes, duration: 900, fill: 'both' });
    const shut = '<path d="M34 46 q5 5 10 0 M56 46 q5 5 10 0" fill="none" stroke="#4c2018" stroke-width="3.400" stroke-linecap="round"/>';
    const open = '<circle cx="39" cy="45" r="3.600" fill="#4c2018"/><circle cx="61" cy="45" r="3.600" fill="#4c2018"/>';
    const smile = '<path d="M43 54 q7 6 14 0" fill="none" stroke="#4c2018" stroke-width="3" stroke-linecap="round"/>';
    const reds = ['#e04438', '#8cc044', '#ecb83c', '#d8343c', '#7cb83c'];
    for (const one of range(guests, (index) => index)) {
      const x = mid + (one - (guests - 1) / 2) * step;
      const at = 500 + one * (phone ? 1300 : 850);
      const red = reds[one % 5]!;
      const APPLE = (eyes: string) => `<path d="M50 24 C36 12 10 18 10 48 C10 76 30 92 42 90 C48 88 52 88 58 90 C70 92 90 76 90 48 C90 18 64 12 50 24 Z" fill="${red}" ${S}/><path d="M50 24 C49 16 51 9 56 4" fill="none" ${S}/><path d="M55 14 C64 4 76 6 80 12 C72 20 62 20 55 14 Z" fill="#6cb04c" stroke="${L}" stroke-width="2.400"/>${eyes}${smile}`;
      // A coat with nothing in it, held open; then a coat with somebody in it.
      const empty = p.prop(svg('0 0 100 100', `<path d="M14 92 L4 40 L26 30 L50 66 L74 30 L96 40 L86 92 Z" fill="#fcecc4" ${S}/><path d="M26 30 L50 66 L74 30" fill="#e8cc94" ${S}/>`), x, size, size, seat);
      const bare = p.prop(svg('0 0 100 100', APPLE(open)).replace('<svg ', '<svg overflow="visible" '), x, size * 0.900, size * 0.900, seat);
      const coat = (tone: string, eyes: string, blush: boolean) => svg('0 0 100 100', `<path d="M50 24 C49 16 51 9 56 4" fill="none" ${S}/><path d="M55 14 C64 4 76 6 80 12 C72 20 62 20 55 14 Z" fill="#6cb04c" stroke="${L}" stroke-width="2.400"/><path d="M50 18 C28 14 8 28 7 58 C6 86 22 95 50 95 C78 95 94 86 93 58 C92 28 72 14 50 18 Z" fill="${tone}" ${S}/><path d="M50 27 C34 25 24 35 24 47 C24 60 36 64 50 64 C64 64 76 60 76 47 C76 35 66 25 50 27 Z" fill="${red}" stroke="${L}" stroke-width="2.600"/><path d="M50 64 V95" stroke="${L}" stroke-width="2.200"/>${eyes}${smile}${blush ? '<ellipse cx="31" cy="53" rx="5" ry="3" fill="#ff9c8c"/><ellipse cx="69" cy="53" rx="5" ry="3" fill="#ff9c8c"/>' : ''}`).replace('<svg ', '<svg overflow="visible" ');
      const dressed = p.prop(coat('#fcecc4', open, false), x, size, size, seat);
      const baked = p.prop(coat('#e0a04c', shut, true), x, size, size, seat);
      for (const el of [empty, bare, dressed, baked]) el.style.zIndex = '4';
      bare.style.zIndex = '5';
      const lands = at + 620;
      track(empty, [[at - 350, { s: 0, o: 1 }, OUT], [at - 100, { s: 1 }], [lands, { o: 1 }], [lands + 1, { o: 0 }]]);
      track(bare, [[at - 1, { x: (one % 2 ? 1 : -1) * h * 0.140, y: h * 0.300, o: 0 }], [at, { x: (one % 2 ? 1 : -1) * h * 0.140, y: -h * 0.750, r: one % 2 ? 50 : -50, o: 1 }, IN], [lands, { x: 0, y: 0, r: 0 }], [lands + 1, { o: 0 }]]);
      track(dressed, [[lands, { o: 0, sy: 0.800, sx: 1.150 }], [lands + 1, { o: 1 }, OUT], [lands + 160, { sy: 1.070, sx: 0.950 }, SOFT], [lands + 300, { sy: 1, sx: 1 }], [closes + 900, { o: 1 }, SOFT], [closes + 1700, { o: 0 }]]);
      track(baked, [[closes + 800, { o: 0 }, SOFT], [closes + 1500, { o: 1, r: 0 }], ...range(6, (beat): Key => [closes + 1750 + beat * 320 + one * 30, { r: beat % 2 ? 4 : -4 }, SOFT])]);
      for (const button of [0, 1]) {
        const dot = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#b8583c" stroke="#4c2018" stroke-width="2.400"/><circle cx="7.500" cy="10" r="1.400" fill="#4c2018"/><circle cx="12.500" cy="10" r="1.400" fill="#4c2018"/></svg>', x + size * 0.060, size * 0.110, size * 0.110, seat - size * (0.205 - button * 0.135));
        dot.style.zIndex = '6';
        const done = lands + 380 + button * 170;
        track(dot, [[done, { s: 2.400, o: 0 }], [done + 1, { o: 1 }, IN], [done + 100, { s: 1 }]]);
        p.say('tok', done + 80);
      }
      // Steam. One sits, one sighs, one does not look at the clock.
      for (const puff of range(3, (index) => index)) {
        const steam = p.prop('<svg viewBox="0 0 30 60" aria-hidden="true"><path d="M15 56 C4 44 26 34 15 22 C8 14 18 8 15 3" fill="none" stroke="#fff8e8" stroke-width="6" stroke-linecap="round"/></svg>', x + (puff - 1) * size * 0.270, size * 0.180, size * 0.360, seat - size * 0.920);
        steam.style.zIndex = '6';
        const from = closes + 1400 + puff * 380 + one * 70;
        track(steam, [[from, { y: 0, o: 0 }, SOFT], [from + 400, { o: 0.900, y: -h * 0.020 }], [from + 1200, { y: -h * 0.080, o: 0 }]]);
      }
      p.say('hop', at);
      p.say('stomp', lands);
    }
    const door = p.prop(`<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 H199 V99 H1 Z" fill="#dcf0f8" opacity="0.180"/><path d="M30 90 L70 10 M44 90 L84 10" stroke="#fff" stroke-width="5" opacity="0.350"/></svg>`, mid, inW, inH, inFoot);
    door.style.cssText += `;border:5px solid ${L};border-radius:12px;box-sizing:border-box;z-index:7`;
    door.style.transformOrigin = '50% 100%';
    track(door, [[closes - 450, { sy: 0, o: 0 }], [closes - 449, { o: 1 }, IN], [closes, { sy: 1 }]]);
    const handle = p.prop('', mid, inW * 0.560, h * 0.022, inFoot - inH + h * 0.055);
    handle.style.cssText += `;background:#f0dcb4;border:3px solid ${L};border-radius:99px;box-sizing:border-box;z-index:8`;
    track(handle, [[closes, { o: 0 }], [closes + 60, { o: 1 }]]);
    p.say('stamp', closes);
    p.say('burner', closes + 250);
    p.say('trumpet', closes + 1900);
  }],
  show: { shapes: ['leaf', 'heart', 'star'], colors: ['#e04438', '#8cc044', '#ecb83c', '#fcecc4'] },
};
export default day;
