/** Boxing Day: gifts are taken back over a counter and stamped, and the tiles are given back as change; a long walk in new scarves, a dropped mitten, and the whole family goes back along its own tracks. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#34303c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const BOXES = ['#c4544c', '#4c8c94', '#d4a044', '#74649c'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const [packs, goes, ends] = [60, 900, 4300];
    // Down onto the counter beside the clerk, one stamp each, and off as money. The queue is well behaved.
    const cs = Math.min(width * 0.460, height * 0.420);
    const deskY = Math.min(b.view.height - 8, bottom - height * 0.020);
    const deskH = cs * 0.460;
    const clerk = b.prop(catSitSvg(3, 'calm', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M11 14 C18 8 32 8 39 14 L42 18 C32 13 18 13 8 18 Z" fill="#4cac7c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M19 36 L25 39 L31 36 L31 43 L25 40 L19 43 Z" fill="#c4544c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/>${catHold(catCoat(3), '', [[-1, [8, 44]], [1, [42, 44]]] as never)}</svg>`), b.mid.x, deskY - deskH - cs * 0.200, cs * 0.780, cs);
    clerk.style.zIndex = '6';
    const desk = b.prop(`<svg viewBox="0 0 300 80" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M8 14 H292 V78 H8 Z" fill="#a4744c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M0 2 H300 V16 H0 Z" fill="#c49464" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M34 28 H266 V66 H34 Z" fill="none" stroke="#7c5434" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, deskY - deskH / 2, Math.min(width * 1.200, b.view.width * 0.980), deskH);
    desk.style.zIndex = '7';
    const lamp = b.prop(svg('0 0 70 60', `<path d="M4 58 V30 C4 4 66 4 66 30 V58 Z" fill="#d4a044" ${S}/><path d="M12 30 C12 14 58 14 58 30 Z" fill="#fff8e4" ${S}/><path d="M35 29 L46 18" ${S}/><path d="M2 46 H68 V58 H2 Z" fill="#b4843c" ${S}/>`), b.mid.x + width * 0.400, deskY - deskH - cs * 0.130, cs * 0.320, cs * 0.274);
    lamp.style.zIndex = '8';
    const inOut = (away: number): Key[] => [[packs, { y: b.view.height * 0.700, o: 1 }, OUT], [packs + 500, { y: 0 }], [ends + away, { y: 0 }, IN], [ends + away + 700, { y: b.view.height * 0.700 }]];
    track(desk, inOut(200));
    track(lamp, inOut(200));
    const beat = 300;
    const stamps = Math.floor((ends - goes) / beat);
    track(clerk, [[packs, { y: b.view.height * 0.700, o: 1 }, OUT], [packs + 500, { y: 0 }], ...range(stamps, (one): Key[] => [[goes + one * beat + 150, { y: -cs * 0.030, r: one % 2 ? 2 : -2 }, IN], [goes + one * beat + 240, { y: cs * 0.020 }, OUT]]).flat(), [ends + 200, { y: 0, r: 0 }, IN], [ends + 900, { y: b.view.height * 0.700 }]]);
    const spot = { x: b.mid.x - cs * 0.660, y: deskY - deskH - cs * 0.080 };
    const stamp = b.prop(svg('0 0 60 70', `<path d="M24 4 C24 -2 36 -2 36 4 L34 34 H26 Z" fill="#8c5c3c" ${S}/><path d="M10 34 H50 V50 H10 Z" fill="#8c5c3c" ${S}/><path d="M6 50 H54 V62 H6 Z" fill="#c4444c" ${S}/>`), spot.x, spot.y - cs * 0.200, cs * 0.240, cs * 0.280);
    stamp.style.zIndex = '10';
    track(stamp, [[packs, { y: b.view.height * 0.700, o: 1 }, OUT], [packs + 500, { y: -cs * 0.180 }], ...range(stamps, (one): Key[] => [[goes + one * beat + 130, { y: -cs * 0.200 }, IN], [goes + one * beat + 240, { y: cs * 0.040 }, OUT]]).flat(), [ends + 200, { y: -cs * 0.180 }, IN], [ends + 900, { y: b.view.height * 0.700 }]]);
    const order = [...b.tiles].sort((one, two) => two.row - one.row || one.col - two.col);
    const small = Math.min(1, (cs * 0.220) / b.size);
    for (const [index, tile] of order.entries()) {
      const own = b.random();
      const hue = BOXES[(tile.row + tile.col * 3) % 4]!;
      const box = cover(tile, 'inset:2%', svg('0 0 60 60', `<path d="M4 14 H56 V56 H4 Z" fill="${hue}" ${S}/><path d="M2 6 H58 V20 H2 Z" fill="${hue}" ${S}/><path d="M30 6 V56" stroke="#fff4dc" stroke-width="8"/>`));
      const coin = cover(tile, 'inset:6%', svg('0 0 60 60', `<circle cx="30" cy="30" r="26" fill="#fcd45c" ${S}/><circle cx="30" cy="30" r="18" fill="none" stroke="#c8942c" stroke-width="3.500"/><path d="M30 38 C20 38 20 30 26 28 C28 22 32 22 34 28 C40 30 40 38 30 38 Z" fill="#c8942c"/>`));
      const at = packs + own * 450;
      track(box, [[at, { o: 0, s: 0.700 }], [at + 30, { o: 1 }, OUT], [at + 220, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 120, fill: 'forwards' });
      const mine = Math.min(stamps - 1, Math.floor((index / order.length) * stamps));
      const hit = goes + mine * beat + 240;
      track(coin, [[hit, { o: 0 }], [hit + 1, { o: 1 }]]);
      const place = { x: spot.x - tile.x + (own - 0.500) * cs * 0.340, y: spot.y - tile.y - ((own * 7) % 1) * cs * 0.060 };
      track(tile.el, [[hit - 460, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [hit - 130, { x: place.x, y: place.y, s: small }, 'linear'], [hit, { sy: 0.700 }, OUT], [hit + 160, { x: place.x - width * 0.080, y: place.y - cs * (0.240 + own * 0.200), sy: 1, r: -200 }, IN], [hit + 420, { x: place.x - width * 0.240, y: place.y + cs * 0.100, r: -520 }, 'linear'], [hit + 780, { x: place.x - width * 0.240 - b.view.width * 0.450, y: b.view.height - tile.y, r: -1100 }]]);
      tile.el.style.zIndex = '9';
    }
    b.say('stamp', ...range(stamps, (one) => goes + one * beat + 240));
    b.say('coin', ...range(5, (one) => goes + 600 + one * 700));
    b.say('jingle', ends + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#b4c4e0, #f4dcd4 62%, #f8f4fc 62.200%, #e4ecf8)');
    const [drops, stops, turns, finds, walks] = [2100, 4100, 4900, 6700, 7900];
    for (const one of range(phone ? 6 : 13, (index) => index)) { const size = h * (0.200 + ((one * 0.570) % 1) * 0.160); const tree = p.prop(svg('0 0 80 110', `<path d="M36 108 V70 M40 84 L20 58 M40 74 L60 46 M40 66 L32 34 M40 60 L48 26" fill="none" stroke="#8c7c84" stroke-width="7" stroke-linecap="round"/><path d="M24 62 L14 40 M56 52 L68 36" fill="none" stroke="#8c7c84" stroke-width="4" stroke-linecap="round"/>`), (w * (one + 0.500)) / (phone ? 6 : 13), size * 0.727, size, p.floor * 0.640 + h * 0.010); tree.style.zIndex = '1'; }
    const hill = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 26 C80 4 160 30 240 14 C310 2 360 18 400 10 V60 H0 Z" fill="#fff" stroke="#b4c4dc" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.020, p.floor * 0.420);
    hill.style.zIndex = '2';
    // Largest first, smallest last, which is how it came about that nobody saw.
    const family = [[1, 1, '#c4544c'], [5, 0.880, '#4c8c94'], [0, 0.660, '#d4a044'], [2, 0.500, '#74649c']] as const;
    const big = h * (phone ? 0.340 : 0.460);
    const line = p.floor - h * 0.110;
    const gap = big * (phone ? 0.560 : 0.860);
    const start = -big * 0.700;
    const reachX = phone ? w * 0.860 : mid + h * 0.720;
    const speed = (reachX - start) / (stops - 200);
    const behind = (one: number) => gap * [0, 0.920, 1.700, 2.300][one]!;
    const stopAt = (one: number) => reachX - behind(one);
    const mitten = { x: start - behind(3) + speed * drops, y: line + h * 0.010 };
    const lost = Math.max(w * 0.090, mitten.x);
    const COLLAR = (hue: string) => `<path d="M64 38 C70 46 82 46 88 40 L90 46 C82 53 70 53 62 45 Z" fill="${hue}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="M66 44 L52 50 L42 44 L38 52 L52 58 L68 50 Z" fill="${hue}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>`;
    for (const [one, [paint, scale, hue]] of family.entries()) {
      const size = big * scale;
      const cat = p.prop(sideSvg(paint).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${COLLAR(hue)}</svg>`), 0, size, size * 0.600, line + one * h * 0.004);
      cat.style.zIndex = String(5 + one);
      const from = start - behind(one);
      const to = stopAt(one);
      const count = Math.round((stops - 200) / (one > 1 ? 170 : 230));
      const keys: Key[] = [[0, { x: from, y: 0, sx: 1, o: 1 }, 'linear'], ...range(count, (step): Key => [((stops - 200) * (step + 1)) / count, { x: from + ((to - from) * (step + 1)) / count, y: step % 2 ? 0 : -size * 0.030, r: step % 2 ? 1 : -1 }, 'linear'])];
      const look = stops + (3 - one) * 130;
      keys.push([look, { y: 0, r: 0 }, OUT], [look + 110, { y: -size * 0.070 }, IN], [look + 220, { y: 0 }], [turns + one * 60 - 1, { sx: 1 }, SOFT], [turns + one * 60 + 160, { sx: -1 }, 'linear']);
      // Back, and in the holes they made. It is a rule, though nobody can say whose.
      const mine = lost + [2.050, 1.360, 0.780, 0.360][one]! * gap;
      const back = Math.round((finds - turns - 300) / (one > 1 ? 170 : 230));
      keys.push(...range(back, (step): Key => [turns + one * 60 + 160 + ((finds - turns - 400) * (step + 1)) / back, { x: to + ((mine - to) * (step + 1)) / back, y: step % 2 ? 0 : -size * 0.030, r: step % 2 ? 1 : -1 }, 'linear']), [finds + 20, { y: 0, r: 0 }]);
      if (one === 3) keys.push([finds + 150, { r: -14 }, SOFT], [finds + 420, { r: 0 }, OUT]);
      keys.push(...range(3, (hop): Key[] => [[finds + 600 + hop * 260 + one * 40, { y: 0 }, OUT], [finds + 740 + hop * 260 + one * 40, { y: -size * 0.140 }, IN]]).flat(), [walks + 200, { y: 0 }, SOFT], ...range(8, (step): Key => [walks + 400 + step * 230, { x: mine - (step + 1) * h * (phone ? 0.012 : 0.030), y: step % 2 ? 0 : -size * 0.030, sx: -1 }, 'linear']));
      track(cat, keys);
      const prints = Math.min(phone ? 9 : 20, Math.floor((to - Math.max(0, from)) / (size * 0.260)));
      for (const print of range(prints, (index) => index)) { const x = to - size * 0.300 - print * size * 0.260; if (x < 0) continue; const mark = p.prop('<svg viewBox="0 0 24 16" aria-hidden="true"><ellipse cx="12" cy="10" rx="7" ry="4.500" fill="#a4b8d8"/><circle cx="4" cy="5" r="2.200" fill="#a4b8d8"/><circle cx="10" cy="2.600" r="2.200" fill="#a4b8d8"/><circle cx="16" cy="2.800" r="2.200" fill="#a4b8d8"/></svg>', x, size * 0.090, size * 0.060, line + h * 0.012 + one * h * 0.018 + (print % 2) * h * 0.007); mark.style.zIndex = '3'; const at = Math.max(1, (stops - 200) * ((x + size * 0.300 - from) / (to - from))); track(mark, [[at, { o: 0 }], [at + 60, { o: 1 }]]); }
    }
    const ms = h * (phone ? 0.060 : 0.070);
    const glove = p.prop(svg('0 0 50 60', `<path d="M12 40 C8 22 12 6 24 6 C36 6 38 16 36 26 C42 20 50 26 44 34 C40 40 36 42 34 44 H12 Z" fill="#74649c" ${S}/><path d="M9 42 H37 V54 H9 Z" fill="#fff" ${S}/>`), lost, ms, ms * 1.200, mitten.y + h * 0.020);
    glove.style.zIndex = '4';
    const kitten = lost + 0.360 * gap;
    track(glove, [[drops, { o: 0, y: -big * 0.260, r: -60, x: 0 }], [drops + 1, { o: 1 }, IN], [drops + 300, { y: 0, r: -84 }, OUT], [drops + 400, { y: -h * 0.010 }, IN], [drops + 480, { y: 0 }], [finds + 150, { x: 0, y: 0, r: -84 }, OUT], [finds + 420, { x: kitten - lost - big * 0.230, y: -big * 0.140, r: -100 }], ...range(3, (hop): Key[] => [[finds + 720 + hop * 260, { y: -big * 0.140 }, OUT], [finds + 860 + hop * 260, { y: -big * 0.210 }, IN]]).flat(), [walks + 320, { y: -big * 0.140 }, SOFT], ...range(8, (step): Key => [walks + 400 + step * 230, { x: kitten - lost - big * 0.230 - (step + 1) * h * (phone ? 0.012 : 0.030), y: -big * (step % 2 ? 0.140 : 0.150) }, 'linear'])]);
    const wonder = p.prop(svg('0 0 60 70', `<path d="M8 4 H52 C58 4 58 8 58 12 V44 C58 50 54 52 48 52 H28 L16 67 L18 52 H12 C6 52 2 50 2 44 V12 C2 8 4 4 8 4 Z" fill="#fff" ${S}/><path d="M20 40 C17 26 20 14 29 14 C38 14 39 22 38 28 C43 24 48 30 43 35 C40 39 38 40 36 41 Z" fill="none" stroke="${L}" stroke-width="3" stroke-dasharray="5 4"/>`), stopAt(3) + big * 0.180, h * 0.130, h * 0.152, line - big * 0.330);
    wonder.style.zIndex = '9';
    track(wonder, [[stops, { s: 0, o: 1 }, OUT], [stops + 170, { s: 1.150 }, SOFT], [stops + 300, { s: 1 }], [turns, { s: 1 }, IN], [turns + 150, { s: 0 }]]);
    p.say('snow', ...range(9, (one) => 200 + one * 420), ...range(4, (one) => turns + 300 + one * 420));
    p.say('tok', drops + 300);
    p.voice('kitten1', stops + 50, 1, 0.500);
    p.voice('meow2', stops + 500, 0.850, 0.400);
    p.voice('kitten2', finds + 450, 1.100, 0.500);
    p.voice('purr', finds + 900, 0.950, 0.550);
    p.say('snow', walks + 400, walks + 860, walks + 1320);
  }],
  show: { shapes: ['flake', 'heart', 'paw'], colors: ['#c4544c', '#4c8c94', '#d4a044', '#74649c'] },
};
export default day;
