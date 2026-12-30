/** Turtle Adoption Day: turtles under the tiles stand up, and the floor walks away at its own pace; a turtle is a day late to its own party, and everyone is still there. */
import { IN, OUT, SOFT, cover, curledCat, dogSide, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#34402c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A turtle from the side, 160 x 100, facing right; its feet are apart so that they can walk. */
const TURTLE = (face: 'open' | 'glad' | 'none') => `<svg viewBox="0 0 160 100" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M14 74 L2 82 L18 84 Z" fill="#8cb464" ${S}/><path class="foot-a" d="M34 72 C28 84 26 96 32 97 H50 C54 90 52 80 54 72 Z" fill="#8cb464" ${S}/><path class="foot-b" d="M88 72 C86 84 84 96 90 97 H108 C112 90 108 80 110 72 Z" fill="#8cb464" ${S}/>${face === 'none' ? '' : `<path d="M104 72 C116 70 118 56 120 46 C122 32 152 30 154 48 C156 62 144 66 138 66 C136 78 124 86 108 84 Z" fill="#8cb464" ${S}/>${face === 'open' ? `<circle cx="142" cy="46" r="3.600" fill="${L}"/>` : `<path d="M136 47 q5 -6 10 0" fill="none" ${S}/>`}<path d="M142 57 q6 2 10 -3" fill="none" ${S}/>`}<path d="M10 76 C8 34 34 14 66 14 C98 14 122 36 122 76 Z" fill="#a4744c" ${S}/><path d="M10 74 H122 C124 84 8 84 10 74 Z" fill="#e4c48c" ${S}/><path d="M50 30 L66 24 L84 30 L88 50 L66 60 L46 50 Z M46 50 L24 60 M88 50 L110 60 M50 30 L38 22 M84 30 L96 23 M66 60 V73" fill="#c49464" ${S}/></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width } = b.box;
    const [knocks, stands, walks] = [200, 1000, 1900];
    // Under four squares or so there has been a turtle the whole time. Nobody asked what kept the floor up.
    const cols = Math.max(2, Math.min(5, Math.round(b.cols / 3)));
    const lines = Math.max(2, Math.min(6, Math.round(b.rows / 3)));
    const wide = width / cols;
    const high = b.box.height / lines;
    const group = (tile: { x: number; y: number }) => [Math.min(lines - 1, Math.floor((tile.y - b.box.top) / high)), Math.min(cols - 1, Math.floor((tile.x - b.box.left) / wide))] as const;
    const stroll = (line: number, col: number) => {
      const way = line % 2 ? -1 : 1;
      const order = way > 0 ? cols - 1 - col : col;
      const at = walks + order * 130 + line * 60;
      return { way, up: stands + (line * 3 + col) * 22, at, far: way * (width + b.view.width) * 0.720 };
    };
    const lift = Math.min(high, wide) * 0.200;
    const pace = (line: number, col: number, tilt: number): Key[] => {
      const { up, at, far } = stroll(line, col);
      return [[up, { x: 0, y: 0, r: 0 }, SOFT], [up + 380, { y: -lift * 1.150 }, SOFT], [up + 520, { y: -lift }], [at, { x: 0, y: -lift, r: 0 }], ...range(12, (one): Key => { const part = (one + 1) / 12; return [at + part * 2900, { x: far * part ** 1.250, y: -lift + (one % 2 ? 0 : lift * 0.160), r: (one % 2 ? 1 : -1) * tilt }, SOFT]; })];
    };
    for (const line of range(lines, (index) => index)) for (const col of range(cols, (index) => index)) {
      const { way, up, at } = stroll(line, col);
      const tw = Math.min(wide * 1.050, high * 1.500);
      const x = b.box.left + wide * (col + 0.500);
      const turtle = b.prop(TURTLE('open'), x, b.box.top + high * (line + 1) - tw * 0.290, tw, tw * 0.625, true);
      turtle.style.zIndex = String(2 + line * 2);
      turtle.style.scale = `${way} 1`;
      const keys = pace(line, col, 0).map(([time, pose, ease]): Key => [time, { ...pose, ...(pose.y === undefined ? {} : { y: pose.y * 0.350 }) }, ...(ease ? [ease] : [])] as unknown as Key);
      track(turtle, [[0, { o: 0 }], [up - 1, { o: 0 }], ...keys.map(([time, pose, ease], one): Key => [time, one ? pose : { ...pose, o: 1 }, ease as never])]);
      for (const [one, name] of ['.foot-a', '.foot-b'].entries()) { const foot = turtle.querySelector<SVGElement>(name)!; foot.style.transformOrigin = one ? '99px 72px' : '43px 72px'; foot.animate([{ transform: 'rotate(18deg)' }, { transform: 'rotate(-18deg)' }], { delay: at + one * 120, duration: 240, iterations: 12, direction: 'alternate', easing: 'ease-in-out', fill: 'backwards' }); }
    }
    for (const tile of b.tiles) {
      const [line, col] = group(tile);
      const own = b.random();
      const { up } = stroll(line, col);
      tile.el.style.zIndex = String(3 + line * 2);
      const keys = pace(line, col, 2 + own * 3);
      track(tile.el, [[knocks, { y: 0 }], ...range(4, (one): Key => [knocks + 100 + one * 110 + line * 20, { y: one % 2 ? 0 : -b.size * 0.070 * ((line + col) % 2 ? 1 : 0.300) }, SOFT]), [Math.max(up - 20, knocks + 560), { y: 0 }], ...keys.map(([time, pose, ease]): Key => [Math.max(time, knocks + 570), pose, ease as never])]);
      if ((tile.row + tile.col) % 2 === 0) { const moss = cover(tile, 'inset:0', '<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 0 H22 C24 8 14 14 0 18 Z M60 60 H40 C42 50 50 44 60 44 Z" fill="#8cb464" opacity="0.900"/></svg>'); track(moss, [[up - 200, { o: 0 }], [up + 100, { o: 1 }]]); }
    }
    b.say('tok', knocks + 100, knocks + 320);
    b.say('rumble', stands);
    b.say('scuttle', walks + 200, walks + 1300);
    b.say('hum', walks + 600);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fce4b4, #fcf4dc 76%)');
    const night = p.sky('linear-gradient(#2c3460, #4c4c84 76%)');
    const again = p.sky('linear-gradient(#f8c4a4, #fce8c8 76%)');
    const [dusk, dawn, arrives, joy] = [1500, 3700, 6300, 7000];
    track(night, [[dusk, { o: 0 }], [dusk + 900, { o: 1 }]]);
    track(again, [[dawn, { o: 0 }], [dawn + 1000, { o: 1 }]]);
    const lawn = h * 0.300;
    p.prop('', mid, w * 1.020, lawn).style.cssText += `;background:linear-gradient(#94c46c, #7cac58);border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const orb = (html: string, from: number, to: number) => { const el = p.prop(html, mid, h * 0.150, h * 0.150, p.floor - lawn - h * 0.100); el.style.zIndex = '0'; track(el, [[from - 1, { o: 0 }], [from, { o: 1, x: -w * 0.400, y: h * 0.150 }, 'linear'], [(from + to) / 2, { x: 0, y: -h * 0.330 }, 'linear'], [to, { x: w * 0.400, y: h * 0.150 }], [to + 1, { o: 0 }]]); };
    orb('<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M40 6 C22 4 8 18 10 34 C12 50 30 58 46 50 C28 46 24 20 40 6 Z" fill="#fff4c4"/></svg>', dusk + 200, dawn + 500);
    // Bunting, a table, a cake. The candles have been lit, and lit, and lit.
    const lines = phone ? 7 : 15;
    const flags = p.prop(`<svg viewBox="0 0 ${lines * 40} 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 6 Q${lines * 20} 44 ${lines * 40} 6" fill="none" stroke="${L}" stroke-width="3"/>${range(lines, (one) => { const t = (one + 0.500) / lines; const y = 6 + 38 * t * (1 - t) * 2; return `<path d="M${one * 40 + 6} ${y.toFixed(1)} H${one * 40 + 34} L${one * 40 + 20} ${(y + 24).toFixed(1)} Z" fill="${['#e8747c', '#fcc43c', '#5cb4c4', '#a474d4'][one % 4]!}" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/>`; }).join('')}</svg>`, mid, w * 1.020, h * 0.130, p.floor - h * 0.720);
    flags.style.zIndex = '1';
    const tx = phone ? w * 0.660 : mid + h * 0.330;
    const tw = h * (phone ? 0.330 : 0.480);
    const ground = p.floor - h * 0.070;
    const table = p.prop(svg('0 0 200 110', `<path d="M36 28 V106 M164 28 V106" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M36 28 V106 M164 28 V106" stroke="#b4845c" stroke-width="7" stroke-linecap="round"/><path d="M4 8 H196 L188 52 L172 40 L156 54 L140 40 L124 54 L108 40 L92 54 L76 40 L60 54 L44 40 L28 54 L12 42 Z" fill="#fff" ${S}/><path d="M20 20 H180" stroke="#e8747c" stroke-width="5" stroke-dasharray="12 10"/>`), tx, tw, tw * 0.550, ground - h * 0.040);
    table.style.zIndex = '3';
    const cs = tw * 0.420;
    const top = ground - h * 0.040 - tw * 0.500;
    const cake = p.prop(svg('0 0 100 90', `<path d="M8 46 C8 36 92 36 92 46 V80 C92 90 8 90 8 80 Z" fill="#fcd4b4" ${S}/><path d="M8 46 C8 36 92 36 92 46 V58 C84 68 78 56 68 60 C58 64 58 72 48 70 C38 68 40 58 30 60 C20 62 16 64 8 58 Z" fill="#8cc48c" ${S}/>${[30, 50, 70].map((x) => `<path d="M${x} 38 V20" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M${x} 38 V20" stroke="#fff" stroke-width="4.600" stroke-linecap="round"/>`).join('')}`), tx, cs, cs * 0.900, top);
    cake.style.zIndex = '4';
    for (const [one, x] of [-0.200, 0, 0.200].entries()) { const flame = p.prop(svg('0 0 20 30', '<path d="M10 2 C18 12 18 18 16 23 C13 29 7 29 4 23 C2 18 4 12 10 2 Z" fill="#fcb43c" stroke="#e8743c" stroke-width="2"/>'), tx + x * cs, cs * 0.100, cs * 0.150, top - cs * 0.690); flame.style.zIndex = '5'; track(flame, [...range(28, (beat): Key => [beat * 330 + one * 40, { sy: beat % 2 ? 1 : 1.250, r: beat % 2 ? 4 : -4 }, SOFT])]); }
    const sign = p.prop(`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#fff;border:4px solid ${L};border-radius:10px;box-sizing:border-box;font:800 ${(h * (phone ? 0.044 : 0.054)).toFixed(1)}px/1 system-ui, sans-serif;color:#5c9c4c;white-space:nowrap">Welcome home!${[18, 82].map((at) => `<i style="position:absolute;left:${at}%;bottom:100%;width:3px;height:${(h * 0.1).toFixed(1)}px;background:${L}"></i>`).join('')}</div>`, mid, h * (phone ? 0.410 : 0.500), h * 0.095, p.floor - h * 0.600);
    sign.style.zIndex = '2';
    // The guests stay. They sleep where they sat, and nobody mentions the time.
    const gs = h * (phone ? 0.230 : 0.290);
    const spots = phone ? [w * 0.410, w * 0.900] : [mid - h * 0.060, mid + h * 0.720];
    const wakes = arrives - 500;
    for (const [one, x] of spots.entries()) {
      const paint = one ? 1 : 5;
      const make = (html: string, wide: number, high: number) => { const el = p.prop(html, x, wide, high, ground + (one ? 0 : h * 0.020)); el.style.zIndex = '6'; return el; };
      const [waits, sleeps, glad] = [make(catSitSvg(paint, 'calm', 'up'), gs * 0.780, gs), make(curledCat(paint), gs * 0.900, gs * 0.450), make(catSitSvg(paint, 'happy', 'up'), gs * 0.780, gs)];
      const naps = dusk + 700 + one * 260;
      track(waits, [[0, { r: 0 }], [600, { r: -6 }, SOFT], [1300, { r: 5 }, SOFT], [naps - 200, { sy: 1, r: 0 }, SOFT], [naps, { sy: 0.700, o: 1 }], [naps + 1, { o: 0 }]]);
      track(sleeps, [[naps, { o: 0 }], [naps + 1, { o: 1 }], ...range(6, (beat): Key => [naps + 200 + beat * 480, { sy: beat % 2 ? 1 : 1.060 }, SOFT]), [wakes + one * 150, { o: 1, sy: 1 }], [wakes + one * 150 + 1, { o: 0 }]]);
      track(glad, [[wakes + one * 150, { o: 0, sy: 0.700 }], [wakes + one * 150 + 1, { o: 1 }, OUT], [wakes + 200 + one * 150, { sy: 1.060 }, SOFT], [wakes + 350 + one * 150, { sy: 1 }], ...range(10, (beat): Key => [joy + beat * 260 + one * 70, { y: beat % 2 ? 0 : -h * 0.045 }, beat % 2 ? OUT : IN])]);
    }
    const dw = h * (phone ? 0.290 : 0.380);
    const dog = p.prop(dogSide(2), phone ? w * 0.640 : mid + h * 0.330, dw, dw * 0.600, p.floor - h * 0.012);
    dog.style.zIndex = '7';
    dog.style.scale = '-1 1';
    track(dog, [[0, { r: 0 }], [dusk + 900, { sy: 1 }, SOFT], [dusk + 1300, { sy: 0.720 }], [wakes, { sy: 0.720 }, OUT], [wakes + 200, { sy: 1 }], ...range(12, (beat): Key => [joy + beat * 200, { r: beat % 2 ? 2.500 : -2.500, y: beat % 2 ? 0 : -h * 0.012 }, SOFT])]);
    // It set out in good time. It always does.
    const tl = h * (phone ? 0.300 : 0.380);
    const goal = phone ? w * 0.190 : mid - h * 0.470;
    const from = -tl * 0.350;
    const feet = p.floor - h * 0.030;
    const [walks, glad] = (['open', 'glad'] as const).map((face) => { const el = p.prop(TURTLE(face), goal, tl, tl * 0.625, feet); el.style.zIndex = '8'; return el; });
    const paces = 24;
    track(walks!, [...range(paces + 1, (one): Key => [(one * arrives) / paces, { x: (from - goal) * (1 - one / paces), y: one % 2 ? 0 : -h * 0.006, r: one % 2 ? 1.200 : -1.200 }, SOFT]), [arrives + 200, { o: 1, r: 0, y: 0, x: 0 }], [arrives + 201, { o: 0 }]]);
    for (const [one, name] of ['.foot-a', '.foot-b'].entries()) { const foot = walks!.querySelector<SVGElement>(name)!; foot.style.transformOrigin = one ? '99px 72px' : '43px 72px'; foot.animate([{ transform: 'rotate(16deg)' }, { transform: 'rotate(-16deg)' }], { delay: one * 130, duration: arrives / paces, iterations: paces, direction: 'alternate', easing: 'ease-in-out' }); }
    track(glad!, [[arrives + 200, { o: 0 }], [arrives + 201, { o: 1 }], [joy, { r: 0 }, SOFT], ...range(7, (beat): Key => [joy + 200 + beat * 350, { r: beat % 2 ? 2 : -3 }, SOFT])]);
    const hat = p.prop(svg('0 0 40 50', `<path d="M4 44 L20 6 L36 44 C28 49 12 49 4 44 Z" fill="#fcc43c" ${S}/><path d="M12 28 L27 26 M8 38 L32 36" stroke="#e8747c" stroke-width="4"/><circle cx="20" cy="6" r="5" fill="#e8747c" ${S}/>`), goal + tl * 0.355, tl * 0.140, tl * 0.175, feet - tl * 0.420);
    hat.style.zIndex = '9';
    track(hat, [[joy - 100, { o: 0, y: -h * 0.500 }], [joy - 99, { o: 1 }, IN], [joy + 250, { y: 0 }, OUT], [joy + 350, { y: -h * 0.020 }, IN], [joy + 450, { y: 0 }], [joy + 550, { r: 0 }, SOFT], ...range(5, (beat): Key => [joy + 800 + beat * 350, { r: beat % 2 ? 4 : -6 }, SOFT])]);
    p.say('tok', ...range(8, (one) => 300 + one * 740));
    p.say('candle', 200, dawn + 300);
    p.voice('purr', dusk + 1200, 0.800, 0.400);
    p.say('cheep', dawn + 600, dawn + 1000);
    p.say('trumpet', joy);
    p.voice('meow1', joy + 100, 1.100, 0.450);
    p.say('jingle', joy + 600);
  }],
  show: { shapes: ['leaf', 'heart', 'star'], colors: ['#8cb464', '#fcc43c', '#e8747c', '#5cb4c4'] },
};
export default day;
