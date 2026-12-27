/** Bonfire Night: a long fuse runs along the lines with a spark on it, and row by row they go; a great wheel of fire spins on a post, throws off its sparks and draws a cat in the dark. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#241c34';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const TONES = ['#fcd44c', '#fc8c3c', '#f0547c', '#7cd4fc', '#b48cfc', '#8ce47c'];
const SPARK = (tone: string) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L23.500 15 L36 9 L27 19.500 L38 27 L24.500 25.500 L23 38 L18 26 L6 33 L13.500 21.500 L2 15 L15.500 15 Z" fill="${tone}"/><circle cx="20" cy="20" r="5.500" fill="#fff"/></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [lays, lights, ends] = [80, 750, 4500];
    const night = b.prop('', b.mid.x, b.mid.y, width, height, true);
    night.style.cssText += ';background:linear-gradient(#181434, #34244c);border-radius:6px;z-index:1';
    track(night, [[0, { o: 1 }], [4900, { o: 1 }], [5450, { o: 0 }]]);
    // The fuse goes along under each line and round the corner to the next. One stands well back.
    const lines = Math.min(b.rows, 9);
    const lane = height / lines;
    const each = (ends - lights) / lines;
    const at = (line: number, part: number) => lights + (line + part) * each;
    const y = (line: number) => top + lane * (line + 0.500);
    for (const line of range(lines, (index) => index)) { const fuse = b.prop('', b.mid.x, y(line), width * 1.020, 5); fuse.style.cssText += ';background:repeating-linear-gradient(120deg, #e4c894 0 6px, #a4845c 6px 10px);border-radius:9px;z-index:5'; fuse.style.transformOrigin = line % 2 ? '0 50%' : '100% 50%'; track(fuse, [[lays + line * 40, { o: 0 }], [lays + line * 40 + 200, { o: 1 }], [at(line, 0), { sx: 1 }], [at(line, 1) - 2, { sx: 0 }], [at(line, 1) - 1, { o: 0 }]]); }
    const spark = b.prop(SPARK('#fcd44c'), left, top, 34);
    spark.style.zIndex = '8';
    track(spark, [[lights - 200, { x: 0, y: y(0) - top, s: 0, o: 1 }, OUT], [lights, { s: 1.200 }], ...range(lines, (line): Key[] => range(5, (one): Key => { const part = one / 4; return [at(line, part * 0.960), { x: width * (line % 2 ? 1 - part : part), y: y(line) - top, r: (line * 5 + one) * 70, s: one % 2 ? 1.300 : 0.900 }]; })).flat(), [ends + 100, { s: 2.500, o: 1 }], [ends + 300, { s: 0, o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const line = Math.min(lines - 1, Math.floor((tile.y - top) / lane));
      const across = (tile.x - left) / width;
      const time = at(line, (line % 2 ? 1 - across : across) * 0.960) + 50;
      const turn = own * Math.PI * 2;
      track(tile.el, [[time, { s: 1, y: 0 }, OUT], [time + 130, { s: 1.150, y: -b.size * 0.300, r: (own - 0.500) * 40 }, IN], [time + 330, { s: 0.200, y: -b.size * 0.700, r: (own - 0.500) * 200 }], [time + 331, { o: 0 }]]);
      tile.el.style.zIndex = '4';
      if (own > 0.550 && b.tiles.length > 120) continue;
      const star = b.prop(SPARK(TONES[(tile.row * 2 + tile.col) % 6]!), tile.x, tile.y, b.size * 0.900);
      star.style.zIndex = '6';
      track(star, [[time + 180, { o: 0, s: 0.200, y: -b.size * 0.600 }], [time + 200, { o: 1 }, OUT], [time + 480, { s: 1.250, x: Math.cos(turn) * b.size * 1.200, y: -b.size * 0.600 + Math.sin(turn) * b.size * 1.200, r: 60 }, IN], [time + 950, { y: b.size * 1.400, s: 0.200, r: 160 }], [time + 960, { o: 0 }]]);
    }
    b.say('candle', lights - 100);
    b.say('crackle', ...range(lines, (line) => at(line, 0.200)));
    b.say('pop', ...range(lines, (line) => at(line, 0.600)));
    b.say('boom', ends + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c0c24, #241c44 75%, #4c2c4c)');
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 60 V24 C60 10 120 18 200 16 C280 14 340 8 400 22 V60 Z" fill="#1c2c2c"/></svg>', mid, w * 1.020, h * 0.170).style.zIndex = '1';
    const [lit, full, draws, drawn, winks] = [500, 1600, 3000, 7000, 8000];
    const post = { x: phone ? mid : mid - h * 0.330, y: p.floor - h * (phone ? 0.330 : 0.400) };
    const ws = h * (phone ? 0.270 : 0.330);
    const pole = p.prop(svg('0 0 30 200', `<path d="M10 198 V4 H20 V198 Z" fill="#8c6448" ${S}/>`), post.x, h * 0.060, p.floor - h * 0.030 - post.y, p.floor - h * 0.030);
    pole.style.zIndex = '2';
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fcb45ca0 0 12%, #fc8c3c00 66%)"></div>', post.x, ws * 3.600, ws * 3.600, post.y + ws * 1.800);
    glow.style.zIndex = '2';
    glow.style.transformOrigin = '50% 50%';
    track(glow, [[lit, { o: 0, s: 0.300 }], [full, { o: 1, s: 1 }], ...range(7, (one): Key => [full + 600 + one * 800, { s: one % 2 ? 1 : 1.120 }, SOFT]), [drawn + 300, { s: 1 }], [9600, { s: 0.500, o: 0.600 }]]);
    const arms = 6;
    const rays = range(arms, (one) => `<g transform="rotate(${one * 60} 100 100)"><path d="M100 100 L100 42" stroke="#e8c494" stroke-width="7" stroke-linecap="round"/><path d="M94 44 H108 V24 H94 Z" fill="${TONES[one]!}" ${S}/><path class="jet" d="M108 26 C140 22 170 40 186 76 C162 58 136 50 108 42 Z" fill="#fcd44c" opacity="0.900"/><path class="jet" d="M108 30 C130 30 148 40 160 58 C142 48 126 44 108 40 Z" fill="#fff"/></g>`).join('');
    const wheel = p.prop(svg('0 0 200 200', `${rays}<circle cx="100" cy="100" r="13" fill="#e8c494" ${S}/><circle cx="100" cy="100" r="4" fill="${L}"/>`).replace('<svg ', '<svg overflow="visible" '), post.x, ws, ws, post.y + ws / 2);
    wheel.style.zIndex = '4';
    wheel.style.transformOrigin = '50% 50%';
    track(wheel, [[lit, { r: 0 }, IN], [full, { r: -300 }, 'linear'], [drawn, { r: -300 - 360 * 6 }, OUT], [9700, { r: -300 - 360 * 7.500 }]]);
    wheel.querySelectorAll('.jet').forEach((jet) => jet.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: lit / 10000 }, { opacity: 0.900, offset: full / 10000 }, { opacity: 0.900, offset: drawn / 10000 }, { opacity: 0.100, offset: 0.950 }, { opacity: 0.100, offset: 1 }], { duration: 10000, fill: 'both' }));
    for (const one of range(phone ? 44 : 64, (index) => index)) { const s = h * (0.022 + (one % 3) * 0.008); const spark = p.prop(SPARK(TONES[one % 6]!), post.x, s, s, post.y + s / 2); spark.style.zIndex = '3'; const at = full - 300 + ((one * 0.618) % 1) * (drawn - full); const turn = one * 2.399; const far = h * (0.280 + ((one * 0.755) % 1) * 0.260); track(spark, [[at, { o: 0, x: Math.cos(turn) * ws * 0.450, y: Math.sin(turn) * ws * 0.450 }], [at + 20, { o: 1 }, OUT], [at + 380, { x: Math.cos(turn + 0.700) * far, y: Math.sin(turn + 0.700) * far, r: 120 }, IN], [at + 900, { y: Math.sin(turn + 0.700) * far + h * 0.180, x: Math.cos(turn + 0.700) * far * 1.150, s: 0.200, r: 260 }], [at + 910, { o: 0 }]]); }
    // The sparks that do not fall stay where they are put. Somebody had asked for a cat.
    const cw = phone ? w * 0.760 : h * 0.760;
    const cx = phone ? mid : mid + h * 0.460;
    const cy = p.floor - h * (phone ? 0.440 : 0.180);
    const LINES = ['M70 60 L62 14 L92 34 C102 30 118 30 128 34 L158 14 L150 60 C158 86 140 108 110 108 C80 108 62 86 70 60 Z', 'M78 100 C54 124 44 158 48 194 H172 C176 158 166 124 142 100', 'M172 190 C206 192 216 158 198 142 C188 132 200 118 210 128', 'M88 194 V162 M132 194 V162', 'M90 62 q8 -9 16 0 M114 62 q8 -9 16 0', 'M104 78 h12 l-6 7 Z M110 85 q-7 9 -14 3 M110 85 q7 9 14 3', 'M66 74 L38 66 M66 84 L38 88 M154 74 L182 66 M154 84 L182 88'];
    const cat = p.prop(`<svg viewBox="20 4 204 200" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${LINES.map((d, one) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path pathLength="100" class="fire" d="${d}" stroke="${TONES[[1, 1, 1, 0, 3, 2, 0][one]!]!}" stroke-width="9" opacity="0.450"/><path pathLength="100" class="fire" d="${d}" stroke="#fff4c4" stroke-width="3.600"/></g>`).join('')}</svg>`, cx, cw, cw * 0.980, cy);
    cat.style.zIndex = '3';
    const parts = [0.300, 0.220, 0.150, 0.080, 0.090, 0.080, 0.080];
    let from = draws;
    for (const [one, part] of parts.entries()) { const ms = (drawn - draws) * part; for (const path of [...cat.querySelectorAll('.fire')].slice(one * 2, one * 2 + 2)) path.animate([{ strokeDasharray: '100 100', strokeDashoffset: 100, opacity: 0 }, { strokeDasharray: '100 100', strokeDashoffset: 98, opacity: path.getAttribute('opacity') ?? '1', offset: 0.020 }, { strokeDasharray: '100 100', strokeDashoffset: 0, opacity: path.getAttribute('opacity') ?? '1' }], { delay: from, duration: ms, fill: 'both' }); from += ms; }
    track(cat, [[drawn, { s: 1 }, OUT], [drawn + 200, { s: 1.050 }, SOFT], [drawn + 450, { s: 1 }], [winks, { r: 0 }, SOFT], [winks + 300, { r: -4 }, SOFT], [winks + 700, { r: 3 }, SOFT], [winks + 1100, { r: 0 }]]);
    // They watch it in scarves, a long way off, with their paws over nothing at all.
    const tall = h * 0.170;
    const crowd = phone ? [0.130, 0.330, 0.700, 0.890] : [0.080, 0.160, 0.240, 0.820, 0.900];
    for (const [one, x] of crowd.entries()) { const [paint, tone] = [[0, 3, 1, 5, 4][one]!, TONES[(one * 2 + 2) % 6]!]; const SCARF = `<path d="M13 32 C20 37 30 37 37 32 L38 38 C30 43 20 43 12 38 Z M31 39 L36 40 L37 54 L31 53 Z" fill="${tone}" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`; const [sits, glad] = (['calm', 'happy'] as const).map((mood) => { const el = p.prop(catSitSvg(paint, mood).replace(/<\/svg>$/, `${SCARF}</svg>`), w * x, tall * 0.780, tall, p.floor - h * (0.015 + (one % 2) * 0.020)); el.style.zIndex = '6'; return el; }); track(sits!, [[full, { y: 0 }, OUT], [full + 120, { y: -h * 0.020 }, IN], [full + 240, { y: 0 }], [drawn, { o: 1 }], [drawn + 1, { o: 0 }]]); track(glad!, [[drawn, { o: 0 }], [drawn + 1, { o: 1 }], ...range(7, (beat): Key => [drawn + 100 + one * 50 + beat * 260, { y: beat % 2 ? 0 : -h * 0.025 }, SOFT])]); }
    p.say('candle', lit);
    p.say('whoosh', full - 200, full + 900, full + 2200, full + 3500);
    p.say('crackle', ...range(6, (one) => full + 400 + one * 850));
    p.say('boom', drawn);
    p.voice('meow2', drawn + 300, 1, 0.500);
    p.voice('person', drawn + 150, 1, 0.300);
  }],
  show: { fire: true, shapes: ['spark', 'star'], colors: TONES },
};
export default day;
