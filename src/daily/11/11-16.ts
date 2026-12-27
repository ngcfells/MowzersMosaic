/** Button Day: the tiles are buttons; threads snap, and ping, they shoot off the shirt; one button rolls the length of the house, down the stairs, over the street, and onto the coat of a snow cat. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#3c3048';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const TONES = ['#e8545c', '#5c9cd4', '#fcc43c', '#5cb47c', '#a474d4', '#f0943c'] as const;
/** A button, 60 x 60. */
const BUTTON = (tone: string, holes: 2 | 4) => `<circle cx="30" cy="30" r="26" fill="${tone}" ${S}/><circle cx="30" cy="30" r="18" fill="none" stroke="#fff" stroke-opacity="0.550" stroke-width="3"/>${(holes === 4 ? [[23, 23], [37, 23], [23, 37], [37, 37]] : [[23, 30], [37, 30]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" fill="${L}"/>`).join('')}`;

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height } = b.box;
    const [sewn, strain, go] = [80, 1100, 1900];
    const shirt = b.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 0 H100 V100 H0 Z" fill="#a4c8e8"/>${range(10, (one) => `<path d="M${one * 10 + 5} 0 V100" stroke="#fff" stroke-width="1.600" opacity="0.700"/>`).join('')}<path d="M1 1 H99 V99 H1 Z" fill="none" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M3 3 H97 V97 H3 Z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, b.mid.y, width * 1.080, height * 1.060, true);
    shirt.style.zIndex = '1';
    // Somebody had a good dinner. It breathes in, and in, and that was one too many.
    track(shirt, [[0, { o: 0 }], [300, { o: 1, s: 1 }], [strain, { s: 1 }, SOFT], [strain + 300, { s: 1.040 }, SOFT], [strain + 450, { s: 1.015 }, SOFT], [go, { s: 1.090 }], [go + 1900, { s: 1.090 }, SOFT], [go + 2400, { s: 0.970 }, SOFT], [go + 2800, { s: 1, o: 1 }], [go + 3200, { o: 0 }]]);
    const pings: number[] = [];
    for (const tile of b.tiles) {
      const own = b.random();
      const tone = TONES[(tile.row + tile.col * 2) % 6]!;
      const face = cover(tile, 'inset:2%', svg('0 0 60 60', BUTTON(tone, (tile.row + tile.col) % 2 ? 2 : 4)));
      const cross = cover(tile, 'inset:2%', svg('0 0 60 60', (tile.row + tile.col) % 2 ? '<path d="M23 30 H37" stroke="#fff" stroke-width="4.600" stroke-linecap="round"/>' : '<path d="M23 23 L37 37 M37 23 L23 37" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'));
      const at = sewn + (tile.col / b.cols) * 500 + own * 150;
      track(face, [[at, { o: 0, s: 0.300 }], [at + 30, { o: 1 }, OUT], [at + 200, { s: 1 }]]);
      track(cross, [[at + 200, { o: 0 }], [at + 320, { o: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at, duration: 160, fill: 'forwards' });
      const off = go + 240 + (tile.row / b.rows) * 1500 + Math.abs(tile.col / b.cols - 0.500) * 260 + own * 180;
      if (own < 0.140) pings.push(off);
      const way = tile.x < b.mid.x ? -1 : 1;
      const wide = way * (0.300 + own) * b.view.width * 0.550;
      const grow = 0.040 + ((tile.row + 0.500) / b.rows) * 0.020;
      track(tile.el, [[strain, { x: 0, y: 0 }, SOFT], [strain + 300, { x: tile.dx * 0.040, y: tile.dy * 0.040 }, SOFT], [strain + 450, { x: tile.dx * 0.015, y: tile.dy * 0.015 }, SOFT], [go, { x: tile.dx * (grow + 0.040), y: tile.dy * (grow + 0.040) }], ...range(3, (one): Key => [off - 180 + one * 55, { r: one % 2 ? 9 : -9 }]), [off, { r: 0, s: 1 }, 'linear'], [off + 190, { x: wide * 0.450, y: tile.dy * 0.060 - b.size * (1.600 + own), r: way * 200, s: 1.350 }, 'linear'], [off + 480, { x: wide, y: b.size * 0.500, r: way * 520, s: 1.600 }, IN], [off + 950, { x: wide * 1.500, y: b.view.height - tile.y + b.size * 2, r: way * 900, s: 1.600 }]]);
      tile.el.style.zIndex = String(4 + (tile.row % 3));
      if (own < 0.300) {
        const thread = b.prop(svg('0 0 60 60', '<path d="M28 32 C18 20 20 8 10 6 M32 30 C40 20 36 12 48 4 M30 32 C30 44 40 44 40 54" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'), tile.x, tile.y, b.size, b.size, true);
        thread.style.zIndex = '2';
        track(thread, [[off, { o: 0, s: 0.300 }], [off + 1, { o: 1 }, OUT], [off + 160, { s: 1.100 }], [go + 2700, { o: 1 }], [go + 3000, { o: 0 }]]);
      }
    }
    // The shirt's owner looks over the collar, and then down it.
    const hs = Math.min(width * 0.420, 160);
    const collar = b.prop(svg('0 0 200 60', `<path d="M100 14 L60 2 L14 34 L62 56 Z M100 14 L140 2 L186 34 L138 56 Z" fill="#c4dcf4" ${S}/>`), left + width / 2, top - 4, hs * 1.250, hs * 0.375);
    collar.style.zIndex = '3';
    track(collar, [[0, { o: 0 }], [300, { o: 1 }], [strain, { y: 0 }, SOFT], [go, { y: -height * 0.040 }], [go + 1900, { y: -height * 0.040 }, SOFT], [go + 2400, { y: 0, o: 1 }], [go + 3200, { o: 0 }]]);
    b.say('stamp', sewn + 200, sewn + 450);
    b.say('servo', strain, strain + 500);
    b.say('twang', ...pings.slice(0, 6));
    b.say('pop', ...pings.slice(0, 6).map((at) => at + 60));
    b.say('coin', go + 1400, go + 2000);
    b.say('gust', go + 2000);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#6c84b4, #c4d4ec 80%)');
    // One long picture goes by, and the button stays more or less in the middle of it.
    const long = phone ? h * 3.900 : w * 2.700;
    const unit = long / 1000;
    const [starts, hall, stairs, street, park, up, sits] = [900, 1000, 2900, 4500, 6000, 7000, 7500];
    const strip = p.prop('', long / 2, long, p.floor, p.floor);
    strip.style.zIndex = '2';
    const H = p.floor / unit;
    const line = (value: number) => (value * h) / unit;
    const high = H - line(0.420);
    const low = H - line(0.110);
    const X = { step: 330, count: 6, door: 480, kerb: 560, over: 730, snow: 890 };
    const tread = (X.door - 40 - X.step) / X.count;
    const rise = (low - high) / X.count;
    const steps = range(X.count, (one) => `V${(high + rise * (one + 1)).toFixed(1)} H${(X.step + tread * (one + 1)).toFixed(1)}`).join(' ');
    const sw = (3.400 / unit).toFixed(2);
    const K = `stroke="${L}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
    const u = h / unit;
    const frame = (x: number, y: number, size: number, inner: string) => `<g transform="translate(${x} ${y.toFixed(1)}) scale(${((size * u) / 60).toFixed(3)})"><path d="M0 0 H60 V60 H0 Z" fill="#fff8ec" stroke="${L}" stroke-width="4"/>${inner}</g>`;
    strip.innerHTML = `<svg viewBox="0 0 1000 ${H.toFixed(1)}" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true">
      <path d="M0 0 H${X.door} V${H} H0 Z" fill="#f4dcb8"/>${range(16, (one) => `<path d="M${one * 30 + 15} 0 V${H}" stroke="#ecca9c" stroke-width="${(u * 0.012).toFixed(2)}"/>`).join('')}
      <path d="M0 ${high} H${X.step} ${steps} H${X.door} V${H} H0 Z" fill="#a87454" ${K}/>
      <path d="M0 ${(high + u * 0.040).toFixed(1)} H${X.step - 4}" stroke="#c4906c" stroke-width="${sw}"/>
      <path d="M${X.step - 6} ${high} V${(high - u * 0.260).toFixed(1)} L${X.door - 44} ${(low - u * 0.260).toFixed(1)} V${low}" fill="none" stroke="${L}" stroke-width="${(Number(sw) * 2.600).toFixed(2)}" stroke-linejoin="round"/><path d="M${X.step - 6} ${high} V${(high - u * 0.260).toFixed(1)} L${X.door - 44} ${(low - u * 0.260).toFixed(1)} V${low}" fill="none" stroke="#e8b474" stroke-width="${(Number(sw) * 1.200).toFixed(2)}" stroke-linejoin="round"/>
      ${frame(150, high - u * 0.340, 0.170, `<path d="M30 46 C12 34 14 18 23 18 C27 18 30 22 30 24 C30 22 33 18 37 18 C46 18 48 34 30 46 Z" fill="#e8747c" stroke="${L}" stroke-width="3"/>`)}${frame(228, high - u * 0.370, 0.140, `<path d="M8 50 L24 26 L34 40 L42 30 L52 50 Z" fill="#5cb47c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`)}
      <path d="M${X.door} 0 H1000 V${H} H${X.door} Z" fill="#a8c0e4"/>
      <path d="M${X.door} ${(low - u * 0.120).toFixed(1)} C600 ${(low - u * 0.260).toFixed(1)} 700 ${(low - u * 0.080).toFixed(1)} 800 ${(low - u * 0.200).toFixed(1)} S960 ${(low - u * 0.240).toFixed(1)} 1000 ${(low - u * 0.140).toFixed(1)} V${H} H${X.door} Z" fill="#e0ecfa"/>
      <path d="M${X.door} ${low} H1000 V${H} H${X.door} Z" fill="#fff" ${K}/>
      <path d="M${X.kerb} ${(low - Number(sw)).toFixed(1)} H${X.over} V${H} H${X.kerb} Z" fill="#5c6484"/><path d="M${X.kerb} ${(low + u * 0.050).toFixed(1)} H${X.over}" stroke="#fce494" stroke-width="${(u * 0.012).toFixed(2)}" stroke-dasharray="${(u * 0.080).toFixed(1)} ${(u * 0.060).toFixed(1)}"/>
      <path d="M${X.door - 7} 0 H${X.door + 5} V${H} H${X.door - 7} Z" fill="#c4584c" ${K}/>
      ${[508, 772, 962].map((x, one) => `<g transform="translate(${x} ${low.toFixed(1)}) scale(${((u * (0.460 + one * 0.040)) / 100).toFixed(3)})"><path d="M-7 0 V-18 H7 V0 Z" fill="#a87454" stroke="${L}" stroke-width="4"/><path d="M-32 -16 L0 -60 L32 -16 Z M-26 -44 L0 -82 L26 -44 Z M-18 -70 L0 -102 L18 -70 Z" fill="#3c8c74" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M-18 -70 L0 -102 L18 -70 C10 -64 6 -74 0 -68 C-6 -62 -10 -74 -18 -70 Z" fill="#fff"/></g>`).join('')}
    </svg>`;
    const inside = (html: string, x: number, wide: number, tall: number, foot: number, z = 3) => {
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;left:${x * unit - wide / 2}px;top:${foot * unit - tall}px;width:${wide}px;height:${tall}px;z-index:${z};transform-origin:50% 100%`;
      el.innerHTML = html.replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" ');
      strip.append(el);
      return el;
    };
    // The snow cat has two buttons, and a place where the third one was.
    const tall = h * 0.560;
    const DOT = (y: number, tone: string) => `<circle cx="60" cy="${y}" r="6" fill="${tone}" stroke="${L}" stroke-width="2.400"/><circle cx="58" cy="${y}" r="1" fill="${L}"/><circle cx="62" cy="${y}" r="1" fill="${L}"/>`;
    const SNOW = (glad: boolean) => `<svg viewBox="0 0 120 160" aria-hidden="true"><path d="M88 138 C116 140 118 116 106 106" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round"/><path d="M88 138 C116 140 118 116 106 106" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M60 68 C28 68 16 104 18 130 C20 160 100 160 102 130 C104 104 92 68 60 68 Z" fill="#fff" ${S}/><path d="M26 118 C24 132 30 144 44 150" fill="none" stroke="#c4d8f0" stroke-width="6" stroke-linecap="round"/><path d="M28 34 L30 6 L50 22 Z M92 34 L90 6 L70 22 Z" fill="#fff" ${S}/><path d="M60 18 C36 18 24 34 25 50 C26 68 40 76 60 76 C80 76 94 68 95 50 C96 34 84 18 60 18 Z" fill="#fff" ${S}/><path d="M34 25 L35 14 L43 21 Z M86 25 L85 14 L77 21 Z" fill="#f8c4cc"/>${glad ? `<path d="M38 48 q7 -9 14 0 M68 48 q7 -9 14 0" fill="none" ${S}/>` : `<circle cx="45" cy="46" r="4.600" fill="${L}"/><circle cx="75" cy="46" r="4.600" fill="${L}"/>`}<path d="M55 54 H65 L60 60 Z" fill="#f0943c" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="${glad ? 'M50 62 Q55 70 60 62 Q65 70 70 62' : 'M52 67 Q60 62 68 67'}" fill="none" ${S}/><path d="M30 70 C44 82 76 82 90 70 L93 80 C76 92 44 92 27 80 Z" fill="#e8747c" ${S}/><path d="M34 82 L48 86 L43 112 L28 108 Z" fill="#e8747c" ${S}/>${DOT(100, '#5c9cd4')}${DOT(136, '#5cb47c')}<circle cx="60" cy="118" r="6" fill="none" stroke="#a4bcdc" stroke-width="2" stroke-dasharray="3 3"/></svg>`;
    const snow = [inside(SNOW(false), X.snow, tall * 0.750, tall, low + u * 0.030), inside(SNOW(true), X.snow, tall * 0.750, tall, low + u * 0.030)] as const;
    track(snow[0], [[sits, { o: 1 }], [sits + 1, { o: 0 }]]);
    track(snow[1], [[sits, { o: 0 }], [sits + 1, { o: 1, sy: 1 }, OUT], [sits + 160, { sy: 0.950, sx: 1.030 }, SOFT], [sits + 360, { sy: 1.030, sx: 0.990 }, SOFT], [sits + 560, { sy: 1, sx: 1 }], ...range(6, (one): Key => [sits + 900 + one * 260, { r: one % 2 ? 3 : -3 }, SOFT])]);
    const size = h * 0.150;
    const spot = { x: X.snow * unit, y: low * unit + h * 0.030 - tall * (42 / 160) };
    const end = tall * 0.750 * 0.115;
    const path: [number, number, number][] = [[0, 40, high], [hall, 60, high], [stairs, X.step, high]];
    for (const one of range(X.count, (index) => index)) { const at = stirred(one); path.push([at, X.step + tread * (one + 0.500), high + rise * (one + 1)]); }
    function stirred(one: number) { return stairs + ((one + 1) * (street - stairs)) / (X.count + 1); }
    path.push([street, X.door + 4, low], [park, X.over + 14, low], [up, X.snow - 34, low]);
    const button = document.createElement('div');
    button.style.cssText = `position:absolute;left:${-size / 2}px;top:${-size / 2}px;width:${size}px;height:${size}px;z-index:6;transform-origin:50% 50%`;
    button.innerHTML = svg('0 0 60 60', BUTTON('#e8545c', 4));
    strip.append(button);
    const turn = (x: number) => ((x * unit) / (Math.PI * size)) * 360;
    const keys: Key[] = path.flatMap(([at, x, y], one): Key[] => {
      const pose: Key = [at, { x: x * unit, y: y * unit - size / 2, r: turn(x), s: 1 }, 'linear'];
      const next = path[one + 1];
      if (one < 2 || one > X.count + 1 || !next) return [pose];
      return [[at, pose[1], OUT], [at + (next[0] - at) * 0.420, { x: (x + (next[1] - x) * 0.500) * unit, y: y * unit - size * 0.850, r: turn((x + next[1]) / 2) }, IN]];
    });
    keys.push([up + 260, { x: (X.snow - 12) * unit, y: spot.y - tall * 0.420, r: turn(X.snow - 12), s: 0.900 }, IN], [sits, { x: spot.x, y: spot.y, r: Math.ceil(turn(X.snow) / 360) * 360, s: (end / size) * 1.100 }]);
    track(button, keys);
    track(strip, [[0, { x: 0 }], [starts, { x: 0 }, 'linear'], ...path.slice(2).map(([at, x]): Key => [at, { x: -Math.min(long - w, Math.max(0, x * unit - w * 0.420)) }, 'linear']), [up + 300, { x: -(long - w) }]]);
    // It is let go by nobody in particular. A mouse of the house has seen it all.
    p.say('rattle', hall + 100, hall + 900, street + 200);
    p.say('tok', ...range(X.count, (one) => stirred(one)));
    p.say('horn', street + 750);
    p.say('hop', up);
    p.say('stamp', sits);
    p.say('jingle', sits + 400, sits + 1300);
  }],
  show: { shapes: ['dot', 'flake', 'heart'], colors: ['#e8545c', '#5c9cd4', '#fcc43c', '#5cb47c'] },
};
export default day;
