/** Race Your Mouse Around the Icons Day: a cursor drags a box round the tiles and drops them in the bin, which burps; an arrow and a real mouse race round a desktop, and the hourglass waves the flag. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#1c2434';
const ARROW = svg('0 0 40 56', `<path d="M4 3 L36 34 L22 36 L30 52 L22 55 L15 39 L5 48 Z" fill="#fff" stroke="${L}" stroke-width="3.400" stroke-linejoin="round"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, right, bottom, width, height } = b.box;
    const [enters, drags, dragged, carries, drops, burps] = [150, 700, 1900, 2250, 3150, 4250];
    const small = Math.max(30, Math.min(width * 0.110, 48));
    const bin = { x: right - width * 0.170, y: bottom - width * 0.200, w: width * 0.270 };
    // One long pull from corner to corner, and all of it is chosen.
    const box = b.prop('', b.mid.x, b.mid.y, width, height);
    box.style.cssText += ';background:#4c94f03c;border:2px solid #2c6cd8;box-sizing:border-box;z-index:6;transform-origin:0 0';
    const grow = range(8, (one): Key => { const part = (one + 1) / 8; const slow = part * part * (3 - 2 * part); return [drags + part * (dragged - drags), { sx: slow, sy: slow }]; });
    track(box, [[drags, { sx: 0.010, sy: 0.010, o: 0 }], [drags + 1, { o: 1 }], ...grow, [carries, { o: 1 }], [carries + 1, { o: 0 }]]);
    const cursor = b.prop(ARROW, left + small * 0.500, top + small * 0.700, small, small * 1.400);
    cursor.style.zIndex = '9';
    const hold = { x: width * 0.600, y: height * 0.450 };
    track(cursor, [[enters, { x: b.view.width * 0.600, y: height * 0.500 }, SOFT], [drags - 60, { x: 0, y: 0 }], ...range(8, (one): Key => { const part = (one + 1) / 8; const slow = part * part * (3 - 2 * part); return [drags + part * (dragged - drags), { x: slow * width, y: slow * height }]; }), [dragged + 100, {}, SOFT], [carries, { x: hold.x, y: hold.y, s: 1 }], [carries + 60, { s: 0.880 }], [carries + 150, {}, SOFT], [carries + 600, { x: width * 0.200, y: height * 0.250 }, SOFT], [drops, { x: bin.x - left, y: bin.y - top - bin.w * 0.700 }], [drops + 60, { s: 1.050 }], [drops + 200, { s: 1 }, SOFT], [drops + 700, { x: bin.x - left - width * 0.400, y: bin.y - top - bin.w * 0.300 }], [5000, {}, IN], [5500, { x: -b.view.width * 0.600, y: height * 0.300 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const part = Math.max((tile.x - left) / width, (tile.y - top) / height);
      // The same slow start and slow end as the hand that pulls.
      let time = 0;
      while (time < 1 && time * time * (3 - 2 * time) < part) time += 0.020;
      const chosen = cover(tile, 'inset:0;background:#4c94f0a0;box-shadow:inset 0 0 0 2px #2c6cd8');
      const seen = drags + time * (dragged - drags);
      track(chosen, [[seen, { o: 0 }], [seen + 60, { o: 1 }]]);
      const heap = { x: left + hold.x - tile.x + (((tile.col * 0.755) % 1) - 0.500) * width * 0.260, y: top + hold.y - tile.y + (((tile.row * 0.570 + tile.col * 0.310) % 1) - 0.500) * width * 0.260 };
      const fall = drops + 80 + own * 700;
      track(tile.el, [[carries, { x: 0, y: 0, s: 1 }, SOFT], [carries + 150, { x: heap.x * 0.600, y: heap.y * 0.600, s: 0.800 }, SOFT], [carries + 600, { x: heap.x - width * 0.400, y: heap.y - height * 0.200, s: 0.620, r: own * 24 - 12 }, SOFT], [drops, { x: heap.x + bin.x - left - hold.x, y: heap.y + bin.y - top - hold.y - bin.w * 0.700 }], [fall, {}, IN], [fall + 260, { x: bin.x - tile.x + (own - 0.500) * bin.w * 0.300, y: bin.y - tile.y - bin.w * 0.100, s: 0.300, r: own * 200 }], [fall + 261, { o: 0 }]]);
    }
    // A bin with manners, up to a point.
    const can = b.prop(svg('0 0 100 120', `<path d="M12 28 H88 L80 116 H20 Z" fill="#8c9cb4" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M32 40 L36 60 M68 40 L64 60 M34 100 L35 108 M66 100 L65 108" stroke="#5c6c84" stroke-width="5" stroke-linecap="round"/><path class="shut" d="M28 72 q6 6 12 0 M60 72 q6 6 12 0" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><ellipse class="mouth" cx="50" cy="90" rx="13" ry="9" fill="#7c2434" stroke="${L}" stroke-width="3.600" style="transform-origin:50px 90px"/><g class="lid" style="transform-origin:12px 26px"><path d="M6 28 C6 16 94 16 94 28 Z M42 17 C42 8 58 8 58 17" fill="#a4b4cc" stroke="${L}" stroke-width="4" stroke-linejoin="round"/></g>`).replace('<svg ', '<svg overflow="visible" '), bin.x, bin.y, bin.w, bin.w * 1.200);
    can.style.zIndex = '7';
    track(can, [[enters, { s: 0, o: 0 }], [enters + 1, { o: 1 }, OUT], [enters + 300, { s: 1 }], [drops, { sx: 1, sy: 1 }], ...range(5, (one): Key => [drops + 200 + one * 160, { sy: one % 2 ? 0.940 : 1.050, sx: one % 2 ? 1.070 : 0.970 }, SOFT]), [drops + 1000, { sx: 1.180, sy: 1 }, SOFT], [burps - 60, { sx: 1.240, sy: 0.960 }, OUT], [burps + 120, { sx: 0.940, sy: 1.100 }, SOFT], [burps + 350, { sx: 1, sy: 1 }], [5150, { s: 1 }, IN], [5450, { s: 0 }]]);
    can.querySelector('.lid')!.animate([{ transform: 'rotate(0)', offset: 0 }, { transform: 'rotate(0)', offset: (drops - 250) / 5600, easing: 'ease-out' }, { transform: 'rotate(-78deg)', offset: (drops - 50) / 5600 }, { transform: 'rotate(-78deg)', offset: (drops + 900) / 5600, easing: 'ease-in' }, { transform: 'rotate(0)', offset: (drops + 1000) / 5600 }, { transform: 'rotate(0)', offset: burps / 5600, easing: 'ease-out' }, { transform: 'rotate(-24deg)', offset: (burps + 120) / 5600 }, { transform: 'rotate(0)', offset: (burps + 450) / 5600 }, { transform: 'rotate(0)', offset: 1 }], { duration: 5600, fill: 'both' });
    can.querySelector('.mouth')!.animate([{ transform: 'scale(0.300, 0.200)', offset: 0 }, { transform: 'scale(0.300, 0.200)', offset: burps / 5600, easing: 'ease-out' }, { transform: 'scale(1.200)', offset: (burps + 120) / 5600 }, { transform: 'scale(0.300, 0.200)', offset: (burps + 500) / 5600 }, { transform: 'scale(0.300, 0.200)', offset: 1 }], { duration: 5600, fill: 'both' });
    for (const one of range(3, (index) => index)) { const puff = b.prop(svg('0 0 30 30', '<circle cx="15" cy="15" r="12" fill="#e4f0c8" stroke="#8ca45c" stroke-width="2"/>'), bin.x, bin.y - bin.w * 0.350, bin.w * 0.220); puff.style.zIndex = '8'; const at = burps + 40 + one * 90; track(puff, [[at, { s: 0.300, o: 0 }], [at + 30, { o: 1 }, OUT], [at + 700, { x: (one - 1) * bin.w * 0.250, y: -bin.w * (0.500 + one * 0.200), s: 1.300, o: 0 }]]); }
    b.say('tok', drags, dragged, drops);
    b.say('swish', drags + 200, carries + 100);
    b.say('squeak', drops - 200);
    b.say('rattle', drops + 150, drops + 600);
    b.say('honk', burps);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A desktop as they were: hills, and nothing else to do.
    p.sky('linear-gradient(#5ca4ec, #c4e4fc 62%, #7cbc4c 62.500%, #4c943c)');
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const bar = h * 0.090;
    p.prop('', mid, w, bar).style.cssText += `;background:linear-gradient(#5c8cd8, #2c54a4);border-top:2px solid ${L};box-sizing:border-box;z-index:1`;
    p.prop(svg('0 0 90 30', `<path d="M2 2 H78 C90 8 90 22 78 28 H2 Z" fill="#5cb84c" stroke="${L}" stroke-width="2"/><g fill="#fff"><ellipse cx="26" cy="19" rx="7" ry="5.600"/><circle cx="17" cy="12" r="3"/><circle cx="23" cy="8" r="3"/><circle cx="30" cy="8" r="3"/><circle cx="36" cy="12" r="3"/></g><path d="M48 11 H68 M48 19 H62" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`), bar * 1.500, bar * 3, bar).style.zIndex = '1';
    // The course: once around everything, twice.
    const pictures = [
      '<path d="M8 20 H26 L32 28 H72 V66 H8 Z" fill="#ffd45c"/><path d="M8 34 H72 V66 H8 Z" fill="#ffe48c"/>',
      '<path d="M16 8 H52 L66 22 V72 H16 Z" fill="#fff"/><path d="M52 8 V22 H66 M25 34 H56 M25 45 H56 M25 56 H46" fill="none"/>',
      '<path d="M40 8 C60 8 72 22 72 40 C72 58 58 72 40 72 C22 72 8 58 8 40 C8 22 22 8 40 8 Z" fill="#5cacec"/><path d="M8 40 H72 M40 8 C24 24 24 56 40 72 C56 56 56 24 40 8" fill="none"/>',
      '<path d="M8 22 H72 V62 H8 Z" fill="#fff"/><path d="M8 22 L40 46 L72 22" fill="none"/>',
      '<path d="M10 12 H70 V68 H10 Z" fill="#a4dcf4"/><path d="M10 60 L28 38 L42 54 L54 42 L70 60 V68 H10 Z" fill="#6cb44c"/><circle cx="54" cy="26" r="6" fill="#ffd45c"/>',
      '<path d="M30 60 V18 L64 10 V52" fill="none" stroke-width="6"/><ellipse cx="22" cy="60" rx="10" ry="8" fill="#e85c8c"/><ellipse cx="56" cy="52" rx="10" ry="8" fill="#e85c8c"/>',
    ];
    const size = h * (phone ? 0.150 : 0.170);
    const middle = p.floor - h * (phone ? 0.410 : 0.470);
    const [cols, rows] = phone ? [2, 3] : [3, 2];
    const gap = { x: phone ? w * 0.270 : Math.min(w * 0.180, h * 0.420), y: h * (phone ? 0.160 : 0.250) };
    const icons = pictures.map((picture, index) => { const [x, y] = [mid + ((index % cols) - (cols - 1) / 2) * gap.x, middle + (Math.floor(index / cols) - (rows - 1) / 2) * gap.y]; const icon = p.prop(svg('0 0 80 98', `<g ${S}>${picture}</g><path d="M14 86 H66" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M22 86 H58" stroke="#2c54a4" stroke-width="3.600" stroke-linecap="round"/>`), x, size, size * 1.225, y + size * 0.600); icon.style.zIndex = '2'; return { icon, x, y }; });
    const ring = { x: ((cols - 1) / 2) * gap.x + size * (phone ? 0.780 : 1.150), y: ((rows - 1) / 2) * gap.y + size * 0.950 };
    ring.x = Math.min(ring.x, w * 0.500 - h * 0.060);
    const tour = p.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><rect x="3" y="3" width="194" height="194" rx="46" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7" vector-effect="non-scaling-stroke" opacity="0.750"/></svg>`, mid, ring.x * 2, ring.y * 2, middle + ring.y);
    tour.style.zIndex = '1';
    // Around a square with round corners: where one is after so much of a lap, and which way one looks.
    const spot = (lap: number, wider: number) => { const a = lap * Math.PI * 2 - Math.PI / 2; const [c, s] = [Math.cos(a), Math.sin(a)]; const k = (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** -0.250; return { x: c * k * (ring.x + wider), y: s * k * (ring.y + wider) }; };
    const [starts, ends] = [1900, 7300];
    const laps = 2;
    const steps = 48;
    const mouse = svg('0 0 80 50', `<path d="M14 34 C2 36 -6 28 -12 34 C-18 40 -26 36 -28 30" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M14 34 C2 36 -6 28 -12 34 C-18 40 -26 36 -28 30" fill="none" stroke="#f0a4b0" stroke-width="3" stroke-linecap="round"/><g class="legs"><path d="M24 42 L18 49 M54 42 L62 49" stroke="${L}" stroke-width="5" stroke-linecap="round"/></g><path d="M10 38 C8 16 30 10 46 14 C62 16 74 28 78 35 C74 42 58 44 40 44 C22 44 12 44 10 38 Z" fill="#c4bcb4" stroke="${L}" stroke-width="3"/><circle cx="48" cy="13" r="9.500" fill="#c4bcb4" stroke="${L}" stroke-width="3"/><circle cx="48" cy="13" r="5" fill="#f0a4b0"/><circle cx="62" cy="26" r="3" fill="${L}"/><circle cx="78" cy="35" r="3.400" fill="#e85c7c"/><path d="M66 34 L58 40 M67 36 L62 43" stroke="${L}" stroke-width="1.400"/><path d="M30 12 C34 22 34 34 30 44" fill="none" stroke="#e8504c" stroke-width="7"/>`).replace('<svg ', '<svg overflow="visible" ');
    const racers = [
      { html: ARROW, wide: h * 0.065, tall: h * 0.091, wider: -h * 0.010, lead: (part: number) => part - 0.060 * Math.sin(part * Math.PI * 2.500) * (1 - part), end: 0.985, turn: false },
      { html: mouse, wide: h * 0.130, tall: h * 0.081, wider: h * 0.020, lead: (part: number) => part + 0.040 * Math.sin(part * Math.PI * 2.500) * (1 - part), end: 1, turn: true },
    ];
    for (const { html, wide, tall, wider, lead, end, turn } of racers) {
      const one = p.prop(html, mid, wide, tall, middle + tall / 2);
      one.style.zIndex = '4';
      one.style.transformOrigin = '50% 50%';
      const home = spot(0, wider);
      const lane = turn ? -h * 0.012 : h * 0.014;
      let last = 0;
      track(one, [[200, { x: home.x - w * 0.600, y: home.y + lane, o: 1 }, OUT], [900, { x: home.x - h * (turn ? 0.080 : 0.060), y: home.y + lane }], [starts, { r: 0 }], ...range(steps, (step): Key => { const part = lead((step + 1) / steps) * end; const here = spot(part * laps, wider); const next = spot(part * laps + 0.004, wider); let r = (Math.atan2(next.y - here.y, next.x - here.x) * 180) / Math.PI; while (r - last > 180) r -= 360; while (r - last < -180) r += 360; last = r; return [starts + ((step + 1) / steps) * (ends - starts), { x: here.x, y: here.y, r: turn ? r : Math.sin(step) * 7 }]; }), ...(turn ? range(6, (step): Key => [ends + 250 + step * 230, { r: 720, x: spot(0, wider).x + h * 0.030, y: spot(0, wider).y - (step % 2 ? 0 : h * 0.045) }, step % 2 ? OUT : IN]) : [[ends + 300, { x: spot(0, wider).x - h * 0.060, y: spot(0, wider).y + h * 0.010, r: 0 }, SOFT] as Key, [ends + 700, { r: 90 }] as Key])]);
      if (turn) one.querySelector('.legs')!.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }], { delay: starts, duration: 90, iterations: Math.round((ends - starts) / 90), direction: 'alternate' });
    }
    // Each icon ducks as they go by.
    for (const [index, { icon, x, y }] of icons.entries()) { const a = (Math.atan2((y - middle) / ring.y, (x - mid) / ring.x) + Math.PI / 2) / (Math.PI * 2); const near = ((a % 1) + 1) % 1; track(icon, [[0, { r: 0 }], ...range(laps, (lap): Key[] => { const at = starts + ((lap + near) / laps) * (ends - starts); return [[at - 60, { r: 0 }, OUT], [at + 80, { r: index % 2 ? 9 : -9, s: 0.940 }, SOFT], [at + 260, { r: index % 2 ? -5 : 5, s: 1.040 }, SOFT], [at + 420, { r: 0, s: 1 }]]; }).flat()]); }
    // The hourglass has waited its whole life for something to be fast.
    const glassTall = h * (phone ? 0.140 : 0.190);
    const top = spot(0, 0);
    const judgeX = mid + h * (phone ? 0.150 : 0.170);
    const judge = p.prop(svg('0 0 70 100', `<g class="flag" style="transform-origin:58px 52px"><path d="M58 58 V-6" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M58 -6 H100 V22 H58 Z" fill="#fff" ${S}/><path d="M58 -6 H68.500 V3.300 H58 Z M79 -6 H89.500 V3.300 H79 Z M68.500 3.300 H79 V12.600 H68.500 Z M89.500 3.300 H100 V12.600 H89.500 Z M58 12.600 H68.500 V22 H58 Z M79 12.600 H89.500 V22 H79 Z" fill="${L}"/></g><path d="M12 14 H48 C48 40 34 44 34 50 C34 56 48 60 48 86 H12 C12 60 26 56 26 50 C26 44 12 40 12 14 Z" fill="#e4f4fc" ${S}/><path d="M17 28 H43 C40 38 33 42 31 47 H29 C27 42 20 38 17 28 Z M15 83 C18 70 42 70 45 83 Z" fill="#ffd45c"/><path d="M6 6 H54 V15 H6 Z M6 85 H54 V94 H6 Z" fill="#a86c40" ${S}/><circle cx="24" cy="27" r="2.800" fill="${L}"/><circle cx="36" cy="27" r="2.800" fill="${L}"/><path d="M26 34 q4 4 8 0" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/><path d="M42 58 L58 52" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), judgeX, glassTall * 0.700, glassTall, middle + top.y - h * 0.045);
    judge.style.zIndex = '3';
    const wave = (at: number, times: number) => judge.querySelector('.flag')!.animate([{ transform: 'rotate(-34deg)' }, { transform: 'rotate(30deg)' }], { delay: at, duration: 220, iterations: times, direction: 'alternate', easing: 'ease-in-out' });
    track(judge, [[600, { s: 0, o: 0 }], [601, { o: 1 }, OUT], [850, { s: 1.100 }, SOFT], [1000, { s: 1 }], [starts - 150, { y: 0 }, OUT], [starts, { y: -h * 0.020 }, IN], [starts + 120, { y: 0 }], ...range(6, (step): Key => [ends + 100 + step * 260, { y: step % 2 ? 0 : -h * 0.025 }, SOFT])]);
    wave(starts - 200, 2);
    wave(ends - 250, 10);
    const cup = p.prop(svg('0 0 60 60', `<path d="M14 12 C-2 10 2 32 18 32 M46 12 C62 10 58 32 42 32" fill="none" stroke="${L}" stroke-width="7"/><path d="M14 12 C-2 10 2 32 18 32 M46 12 C62 10 58 32 42 32" fill="none" stroke="#ffd45c" stroke-width="3"/><path d="M12 6 H48 C48 30 40 40 33 42 V50 H42 V56 H18 V50 H27 V42 C20 40 12 30 12 6 Z" fill="#ffd45c" ${S}/><path d="M30 13 L33 20 H40 L34.500 24 L37 31 L30 27 L23 31 L25.500 24 L20 20 H27 Z" fill="#fff"/>`), mid, h * 0.190, h * 0.190, middle + h * 0.095);
    cup.style.zIndex = '6';
    track(cup, [[ends + 500, { s: 0, o: 0 }], [ends + 501, { o: 1 }, OUT], [ends + 800, { s: 1.250, r: -8 }, SOFT], [ends + 1000, { s: 1, r: 0 }], ...range(4, (step): Key => [ends + 1250 + step * 300, { r: step % 2 ? 6 : -6 }, SOFT])]);
    p.say('tok', 700, 1200, 1550);
    p.say('zap', starts);
    p.say('scuttle', ...range(8, (one) => starts + 200 + one * 620));
    p.say('trumpet', ends + 500);
    p.say('squeak', ends + 100, ends + 560, ends + 1020);
  }],
  show: { shapes: ['star', 'paper', 'paw'], colors: ['#ffd45c', '#5ca4ec', '#e85c8c', '#fff'] },
};
export default day;
