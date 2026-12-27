/** International Mountain Day: the board folds up into peaks, snow settles, and the tiles roll down the valleys; a rope team of cats goes up through the clouds, and a goat is there already, knitting, and the rope is its wool. */
import { IN, OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#2c3450';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ROCK = ['#7c84a4', '#8c94b0', '#6c7494'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom } = b.box;
    const [folds, snows, rolls] = [200, 1700, 3200];
    // Three peaks. What is left of the board hangs from them like a cloth from three fingers.
    const peaks = [[0.200, 0.700], [0.540, 1], [0.860, 0.620]] as const;
    const high = (x: number) => Math.max(...peaks.map(([at, top]) => top - Math.abs(x - at) * 2.500), 0.080);
    const up = Math.min(height * 0.420, b.view.height * 0.240);
    const sky = b.prop('<div style="position:absolute;inset:0;border-radius:14px;background:linear-gradient(#a4c8f0, #e4f0fc)"></div>', b.mid.x, b.mid.y, width * 1.060, height * 1.050, true);
    sky.style.zIndex = '1';
    track(sky, [[folds, { o: 0 }], [folds + 500, { o: 1 }], [5000, { o: 1 }], [5500, { o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const x = (tile.x - left) / width;
      const depth = (tile.row + 0.500) / b.rows;
      // The top of each column is its place on the ridge; what is under it closes up under it.
      const ridge = b.box.top + height * 0.920 * (1 - high(x)) + b.size * 0.400;
      const goal = ridge + (bottom - ridge) * depth - tile.y;
      const slope = high(x + 0.030) - high(x - 0.030);
      const stone = cover(tile, `inset:-0.500px;background:${ROCK[(tile.row * 2 + tile.col) % 3]!}`);
      const at = folds + x * 500 + own * 60;
      track(stone, [[at, { o: 0 }], [at + 350, { o: 1 }]]);
      const down = (tile.y + goal - b.box.top) / height;
      if (depth < 0.340 && high(x) > 0.300) { const snow = cover(tile, 'inset:-0.500px;background:#fff'); const falls = snows + down * 700 + own * 300; track(snow, [[falls, { o: 0, sy: 0.200 }], [falls + 30, { o: 1 }, OUT], [falls + 300, { sy: 1 }]]); }
      // Down the nearer side, and out by the valley.
      const way = slope > 0 ? -1 : 1;
      const valley = way < 0 ? Math.max(-0.080, ...[-0.080, 0.370, 0.700].filter((one) => one < x)) : Math.min(1.080, ...[0.370, 0.700, 1.080].filter((one) => one > x));
      const go = rolls + depth * 900 + own * 350;
      const run = (valley - x) * width;
      const lean = (Math.atan2(slope * -height, 0.060 * width) * 180) / Math.PI;
      track(tile.el, [[at, { x: 0, y: 0, r: 0, sy: 1 }, SOFT], [at + 750, { y: goal - up * 0.060, r: Math.max(-24, Math.min(24, lean * 0.400)) }, SOFT], [at + 950, { y: goal }], [go, { x: 0, y: goal, s: 1 }, IN], [go + 200, { y: goal - b.size * 0.400, r: way * 40, s: 0.800 }, 'linear'], [go + 700, { x: run, y: bottom - tile.y - b.size * 0.200, r: way * 420, s: 0.700 }, 'linear'], [go + 1250, { x: run * 1.150 + way * b.size, y: b.view.height - tile.y + b.size * 1.500, r: way * 800 }]]);
      tile.el.style.zIndex = String(3 + tile.row);
    }
    for (const one of range(26, (index) => index)) { const flake = b.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#fff" stroke="#a4c0e0" stroke-width="1"/></svg>', left + width * ((one * 0.755) % 1), b.box.top, Math.max(6, width * 0.022)); flake.style.zIndex = '30'; const at = snows - 200 + ((one * 0.570) % 1) * 1100; track(flake, [[at, { o: 0, y: -height * 0.200 }], [at + 60, { o: 1 }, 'linear'], [at + 1300, { y: height * 0.500, x: (one % 2 ? 1 : -1) * width * 0.050 }], [at + 1500, { o: 0 }]]); }
    b.say('rumble', folds + 100, rolls + 300);
    b.say('stomp', folds + 700);
    b.say('snow', snows + 200, snows + 700);
    b.say('rattle', rolls + 500, rolls + 1200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#3c64b4, #94bcec 60%, #fce4cc)');
    const [climbs, breaks, tops, sees, tugs] = [300, 4200, 6200, 6900, 8100];
    // The whole mountain goes down past us. It is easier than going up with them.
    const tall = p.floor * 2.200;
    const wide = phone ? w * 1.500 : h * 2.100;
    const peak = { x: phone ? w * 0.640 : mid + h * 0.340, y: p.floor * 0.560 };
    const world = p.prop('', peak.x, wide, tall, peak.y + tall);
    world.style.zIndex = '2';
    world.innerHTML = `<svg viewBox="0 0 400 600" preserveAspectRatio="none" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><path d="M180 0 H232 L262 70 L250 90 L300 190 L288 214 L400 460 V600 H0 V470 Z" fill="#7484ac" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="M232 0 L262 70 L250 90 L300 190 L288 214 L400 460 V600 H250 L236 380 L252 250 L222 130 L232 60 Z" fill="#5c6c94"/><path d="M180 0 H232 L262 70 L250 90 L268 126 L246 116 L236 148 L216 120 L200 160 L180 126 L156 166 L132 122 Z" fill="#fff" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    const rise = p.floor * 1.240;
    track(world, [[0, { y: -rise }, 'linear'], [climbs, { y: -rise }, SOFT], [tops, { y: 0 }]]);
    // The left side of it: at so many pixels down, so far to the left. A cat's feet go exactly there.
    const side = (down: number) => ({ x: wide * 0.450 - (down / tall) * (600 / 470) * wide * 0.450, y: down });
    const put = (html: string, size: number, high: number, z: number) => { const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${-size / 2}px;top:${-high}px;width:${size}px;height:${high}px;z-index:${z};transform-origin:50% 100%`; el.innerHTML = html.replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" '); world.append(el); return el; };
    const cs = h * (phone ? 0.130 : 0.160);
    const gap = cs * 1.250;
    const starts = 1.080 * p.floor;
    const [flatX, flatY] = [wide * 0.470, 3];
    const CLIMB = (paint: number, hat: string) => svg('0 0 80 70', `<path d="M16 50 C2 48 0 34 8 26" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M16 50 C2 48 0 34 8 26" fill="none" stroke="${['#e88c3c', '#8c94a4', '#fce4bc', '#3c3c4c'][paint]!}" stroke-width="5" stroke-linecap="round"/><path d="M22 54 L16 68 M34 56 L32 68 M52 50 L60 62 M58 44 L72 48" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M22 54 L16 68 M34 56 L32 68 M52 50 L60 62 M58 44 L72 48" stroke="${['#e88c3c', '#8c94a4', '#fce4bc', '#54546c'][paint]!}" stroke-width="6" stroke-linecap="round"/><path d="M14 50 C12 34 40 24 56 32 C66 38 62 56 46 58 C30 62 16 62 14 50 Z" fill="${hat}" ${S}/>`);
    const heads = [0, 1, 4, 2];
    const hats = ['#e8544c', '#fcc43c', '#54b48c', '#b46cd4'];
    const team = [0, 1, 2, 3].map((one) => {
      const el = put(CLIMB(one, hats[one]!), cs, cs * 0.875, 5 + one);
      const face = document.createElement('div');
      face.style.cssText = 'position:absolute;left:48%;top:-14%;width:62%';
      face.innerHTML = headSvg(heads[one]!, 'happy').replace('<svg ', '<svg style="display:block;width:100%" overflow="visible" ').replace(/<\/svg>$/, `<path d="M6 8 C6 -4 24 -4 24 8 Z" fill="${hats[one]!}" stroke="${L}" stroke-width="1.800"/><circle cx="15" cy="-2" r="2.600" fill="#fff" stroke="${L}" stroke-width="1.200"/></svg>`);
      el.append(face);
      return el;
    });
    const where = (one: number, time: number) => { const part = Math.min(1, Math.max(0, (time - climbs) / (tops - climbs))); const eased = part * part * (3 - 2 * part); const down = starts * (1 - eased) + flatY + one * gap * 0.800 + (one ? cs * 0.350 : 0); const at = side(down); return !one && part === 1 ? { x: flatX, y: flatY } : { x: Math.min(at.x, flatX), y: down }; };
    const beats = 22;
    for (const [one, el] of team.entries()) track(el, [...range(beats + 1, (beat): Key => { const time = climbs + ((tops - climbs) * beat) / beats; const at = where(one, time); return [time, { x: at.x, y: at.y - ((beat + one) % 2 ? cs * 0.050 : 0), r: (one || beat < beats ? -38 : 0) + ((beat + one) % 2 ? 4 : -3) }, 'linear']; }), ...(one ? [] : [[tugs - 700, { r: -4 }, SOFT] as Key]), ...range(4, (beat): Key => [tugs + beat * 420, { r: (one ? -38 : 0) + (beat % 2 ? 5 : -5) }, SOFT])]);
    for (const one of [0, 1, 2]) { const el = put(`<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q50 26 100 4" fill="none" stroke="#fc6c5c" stroke-width="3.500" vector-effect="non-scaling-stroke"/></svg>`, gap, cs * 0.160, 4); el.style.transformOrigin = '0 0'; el.style.left = '0'; el.style.top = `${-cs * 0.420}px`; track(el, range(beats + 1, (beat): Key => { const time = climbs + ((tops - climbs) * beat) / beats; const [a, c] = [where(one + 1, time), where(one, time)]; return [time, { x: a.x, y: a.y, r: (Math.atan2(c.y - a.y, c.x - a.x) * 180) / Math.PI, sx: Math.max(0.100, Math.hypot(c.x - a.x, c.y - a.y) / gap) }, 'linear']; })); }
    // It has been up here since breakfast. The rope, it seems, is the other end of a jumper.
    const gs = h * (phone ? 0.250 : 0.300);
    const goat = put(svg('0 0 120 120', `<path d="M36 100 C22 92 24 60 48 56 C78 50 92 70 88 100 Z" fill="#fff" ${S}/><path d="M36 98 C40 88 64 88 66 100 L62 110 H30 Z M70 98 C74 90 94 92 92 102 L90 110 H66 Z" fill="#f4f0ec" ${S}/><path d="M30 104 H42 V114 H28 Z M80 104 H92 V114 H80 Z" fill="${L}"/><path d="M50 22 C38 8 34 -6 44 -14 C46 0 54 6 60 16 Z M72 18 C76 4 86 -6 96 -6 C90 4 88 14 82 24 Z" fill="#d4b48c" ${S}/><path d="M44 28 L24 26 C26 38 36 42 46 38 Z M84 28 L104 28 C102 40 92 42 84 38 Z" fill="#fff" ${S}/><path d="M44 26 C48 12 82 12 86 26 C88 46 78 66 66 66 C52 66 42 46 44 26 Z" fill="#fff" ${S}/><path d="M56 64 C58 82 66 86 68 88 C74 80 76 70 74 63 Z" fill="#ece4dc" ${S}/><path d="M49 34 h9 M73 34 h9" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M52 40 C52 32 64 32 63 41 M69 41 C68 32 80 32 80 40 M63 38 H69" fill="none" stroke="#5c70b4" stroke-width="2.600"/><path d="M61 54 q5 5 10 0" fill="none" ${S}/>`), gs, gs, 3);
    track(goat, [[0, { x: wide * 0.545, y: 4 }], ...range(18, (one): Key => [500 + one * 500, { r: one % 2 ? 1.500 : -1.500 }, SOFT])]);
    const knit = put(svg('0 0 90 70', `<path d="M22 24 H68 L72 60 C64 66 58 58 50 63 C42 68 34 60 26 64 L18 60 Z" fill="#fc6c5c" ${S}/><path d="M24 34 q6 6 11 0 t11 0 t11 0 t11 0 M22 46 q6 6 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#c4443c" stroke-width="3"/><g class="d1211-a"><path d="M14 32 L62 12" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M14 32 L62 12" stroke="#fcdc8c" stroke-width="3.500" stroke-linecap="round"/></g><path d="M76 32 L28 12" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M76 32 L28 12" stroke="#fcdc8c" stroke-width="3.500" stroke-linecap="round"/><path d="M4 22 C2 34 12 40 22 34 L26 26 C20 20 8 14 4 22 Z M86 22 C88 34 78 40 68 34 L64 26 C70 20 82 14 86 22 Z" fill="#fff" ${S}/>`), gs * 0.720, gs * 0.560, 4);
    track(knit, [[0, { x: wide * 0.550, y: -gs * 0.020 }], ...range(38, (one): Key => [300 + one * 240, { y: -gs * (one % 2 ? 0.045 : 0.020), r: one % 2 ? 2 : -2 }])]);
    const wool = put(`<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 C30 26 60 24 100 8" fill="none" stroke="#fc6c5c" stroke-width="3.500" vector-effect="non-scaling-stroke"/></svg>`, wide * 0.090, cs * 0.300, 6);
    wool.style.left = '0';
    wool.style.transformOrigin = '0 0';
    wool.style.top = `${-cs * 0.380}px`;
    track(wool, [[tops - 400, { o: 0, x: flatX, y: flatY }], [tops, { o: 1 }], [tugs, { sx: 1 }, OUT], [tugs + 160, { sx: 0.850, y: flatY - cs * 0.060 }, SOFT], [tugs + 400, { sx: 1, y: flatY }]]);
    const bubble = p.prop(svg('0 0 90 80', `<path d="M14 4 H76 C86 4 88 10 88 18 V46 C88 56 84 60 76 60 H40 L24 78 L26 60 H14 C5 60 2 56 2 46 V18 C2 10 5 4 14 4 Z" fill="#fff" ${S}/><path d="M36 18 C36 8 56 10 54 22 C52 30 45 30 45 38" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><circle cx="45" cy="49" r="4" fill="${L}"/>`), peak.x - wide * 0.500 + flatX - cs * 0.200, h * 0.130, h * 0.116, peak.y - cs * 1.250);
    bubble.style.zIndex = '9';
    track(bubble, [[sees, { s: 0, o: 1 }, OUT], [sees + 180, { s: 1.150 }, SOFT], [sees + 300, { s: 1 }], [tugs + 200, { s: 1 }, IN], [tugs + 350, { s: 0 }]]);
    // Clouds to climb out of: near ones over the cats, and then a floor of them.
    for (const one of range(7, (index) => index)) { const cw = h * (0.500 + (one % 3) * 0.160); const cloud = p.prop(`<svg viewBox="0 0 200 90" aria-hidden="true"><path d="M30 84 C-4 84 0 46 34 48 C34 14 82 6 100 32 C120 10 164 20 160 50 C198 46 204 84 170 84 Z" fill="#fff" opacity="0.940"/></svg>`, w * [0.150, 0.850, 0.450, 0.020, 0.700, 0.980, 0.350][one]!, cw, cw * 0.450, p.floor * [0.400, 0.250, 0.050, -0.200, -0.350, -0.100, -0.500][one]!); cloud.style.zIndex = one % 2 ? '6' : '1'; track(cloud, [[0, { y: 0 }, 'linear'], [climbs, { y: 0 }, SOFT], [tops, { y: p.floor * (one % 2 ? 1.500 : 1.150), x: (one % 2 ? 1 : -1) * w * 0.060 }]]); }
    for (const one of range(phone ? 4 : 7, (index) => index)) { const cw = h * 0.620; const cloud = p.prop('<svg viewBox="0 0 200 90" aria-hidden="true"><path d="M30 90 C-4 90 0 46 34 48 C34 14 82 6 100 32 C120 10 164 20 160 50 C198 46 204 90 170 90 Z" fill="#fff"/></svg>', (w * (one + 0.500)) / (phone ? 4 : 7), cw, cw * 0.450, p.floor + h * 0.060); cloud.style.zIndex = '7'; track(cloud, [[breaks - 1500, { o: 1, y: h * 0.400 }, SOFT], [tops, { y: (one % 2) * h * 0.030 }, SOFT], [10000, { x: h * 0.040 }]]); }
    p.say('snow', ...range(7, (one) => climbs + 300 + one * 800));
    p.say('gust', 1500, 4000);
    p.say('tok', ...range(5, (one) => tops - 300 + one * 480));
    p.voice('meow2', sees, 1, 0.450);
    p.voice('goat', sees + 700, 1, 0.500);
    p.say('twang', tugs);
  }],
  show: { shapes: ['flake', 'star', 'spark'], colors: ['#fc6c5c', '#fff', '#94bcec', '#fcc43c'] },
};
export default day;
