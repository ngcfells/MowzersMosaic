/** Diwali: footprints of light walk in at the door and over the squares, and the dark ones go out; a dark river of a road, and lamps on both banks lead someone home. */
import { patchedBack } from '../../ui/coat-marks';
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const L = '#3c1c34';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const DIYA = `<path d="M6 20 C20 28 60 28 74 20 C74 42 58 50 40 50 C22 50 6 42 6 20 Z" fill="#d4703c" ${S}/><path d="M6 20 C20 12 60 12 74 20 C60 28 20 28 6 20 Z" fill="#8c3c24" ${S}/><path d="M20 38 h.1 M33 41 h.1 M47 41 h.1 M60 38 h.1" stroke="#ffe4a4" stroke-width="5" stroke-linecap="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const [dusk, walks, ends] = [60, 700, 4300];
    const night = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    night.style.background = 'radial-gradient(circle at 50% 100%, #6c3448, #1c1430 70%)';
    night.style.zIndex = '0';
    track(night, [[dusk, { o: 0 }], [dusk + 500, { o: 0.950 }], [4600, { o: 0.950 }], [5450, { o: 0 }]]);
    // Small bare feet, one before the other, in at the bottom and out at the top. Whose they are, one is glad not to ask.
    const steps = Math.max(8, Math.round((height / width) * 8));
    const each = (ends - 500 - walks) / steps;
    const fs = Math.min(width * 0.200, (height / steps) * 1.500);
    const feet = range(steps, (one) => {
      const part = (one + 0.500) / steps;
      const bend = Math.sin(part * Math.PI * 2);
      const side = one % 2 ? 1 : -1;
      return { x: b.mid.x + bend * width * 0.250 + side * fs * 0.340, y: bottom - part * height, r: Math.cos(part * Math.PI * 2) * 30, side, at: walks + one * each };
    });
    for (const { x, y, r, side, at } of feet) {
      const foot = b.prop(svg('0 0 60 90', `<g fill="#fff0b0" stroke="#ffb03c" stroke-width="3" stroke-linejoin="round"><path d="M16 40 C14 26 44 24 46 40 C48 54 40 60 42 72 C42 88 20 88 20 74 C20 60 18 54 16 40 Z"/><ellipse cx="17" cy="20" rx="7" ry="9"/><circle cx="29" cy="14" r="5"/><circle cx="38.500" cy="16" r="4.500"/><circle cx="46" cy="21" r="4"/><circle cx="51" cy="28" r="3.500"/></g><circle cx="31" cy="42" r="4" fill="#ff9c4c"/>`), x, y, fs * 0.720, fs * 1.080);
      foot.style.zIndex = '6';
      if (side < 0) foot.style.scale = '-1 1';
      // The left one is the right one in the mirror, so it is turned the other way.
      track(foot, [[at, { o: 0, s: 1.250, r: side * r }, OUT], [at + 160, { o: 1, s: 1 }], [ends, { o: 1 }], [ends + 700, { o: 0 }]]);
      const glow = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side, #ffd87ca0, transparent)"></div>', x, y, fs * 3.200);
      glow.style.zIndex = '2';
      track(glow, [[at, { o: 0, s: 0.300 }, OUT], [at + 450, { o: 1, s: 1 }], [ends, { o: 1 }], [ends + 700, { o: 0 }]]);
      b.say('pluck', at);
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const near = feet.map((foot) => ({ foot, far: Math.hypot(foot.x - tile.x, foot.y - tile.y) })).sort((one, two) => one.far - two.far)[0]!;
      const at = near.foot.at + 80 + (near.far / b.size) * 70;
      const lit = cover(tile, 'inset:0;border-radius:8%;background:radial-gradient(#fff4c4, #ffb84c)');
      track(lit, [[at, { o: 0 }, OUT], [at + 180, { o: 1 }]]);
      // What was dark is light, and what is light does not stay on the ground.
      track(tile.el, [[at + 180, { s: 1, y: 0, o: 1 }, SOFT], [at + 420, { s: 0.420, r: 45 }, SOFT], [at + 1250 + own * 200, { y: -b.size * (1.500 + own * 2), x: (own - 0.500) * b.size, s: 0.120, o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    b.say('candle', walks, ends - 300);
    b.say('jingle', walks + 600, walks + 1900, ends - 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#140c2c, #3c1c4c 48%, #241430 48.300%, #181024)');
    for (const one of range(phone ? 20 : 44, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.008, h * 0.008, p.floor * (0.030 + ((one * 0.570) % 1) * 0.380)); star.style.zIndex = '0'; }
    const far = p.floor * 0.520;
    const near = p.floor;
    // The road comes down from the house in two bends, and is wider the nearer it is.
    const wide = (part: number) => (phone ? w * 0.330 : h * 0.480) * (0.120 + 0.880 * part ** 1.300);
    const midAt = (part: number) => mid + Math.sin(part * Math.PI * 1.650) * (phone ? w * 0.210 : h * 0.450) * part ** 0.800;
    const yAt = (part: number) => far + (near - far) * part ** 1.350;
    const bank = (side: -1 | 1) => range(25, (one) => { const part = one / 24; return `${(midAt(part) + side * wide(part)).toFixed(1)} ${yAt(part).toFixed(1)}`; });
    const road = p.prop(`<svg viewBox="0 0 ${w.toFixed(1)} ${p.floor.toFixed(1)}" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M${bank(-1).join(' L')} L${bank(1).reverse().join(' L')} Z" fill="#3c2c54"/></svg>`, mid, w, p.floor);
    road.style.zIndex = '1';
    const lit = p.prop(`<svg viewBox="0 0 ${w.toFixed(1)} ${p.floor.toFixed(1)}" style="display:block;width:100%;height:100%" aria-hidden="true"><defs><linearGradient id="dwl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f4a44c" stop-opacity="0.550"/><stop offset="0.500" stop-color="#ffd48c" stop-opacity="0.750"/></linearGradient></defs><path d="M${bank(-1).join(' L')} L${bank(1).reverse().join(' L')} Z" fill="url(#dwl)"/></svg>`, mid, w, p.floor);
    lit.style.zIndex = '1';
    const [lights, sets, opens] = [500, 1500, 7400];
    track(lit, [[lights, { o: 0 }], [lights + 3300, { o: 1 }]]);
    // The house on the rise. It has been ready since the morning.
    const hs = h * (phone ? 0.300 : 0.340);
    const house = p.prop(svg('0 0 140 110', `<path d="M14 46 H126 V106 H14 Z" fill="#c4785c" ${S}/><path d="M4 46 H136 V36 H4 Z" fill="#f4d4a4" ${S}/><path d="M8 38 V22 H132 V38 Z" fill="#a45c4c" ${S}/><path d="M22 23 V37 M36 23 V37 M50 23 V37 M64 23 V37 M78 23 V37 M92 23 V37 M106 23 V37 M120 23 V37" stroke="#f4d4a4" stroke-width="4"/><path d="M4 18 H136 V25 H4 Z" fill="#f4d4a4" ${S}/><path d="M24 62 C24 50 44 50 44 62 V80 H24 Z M96 62 C96 50 116 50 116 62 V80 H96 Z" fill="#ffd878" ${S}/><path d="M56 106 V70 C56 54 84 54 84 70 V106 Z" fill="#6c3028" ${S}/><path d="M14 50 C28 60 42 60 56 50 C64 58 76 58 84 50 C98 60 112 60 126 50" fill="none" stroke="#f4a43c" stroke-width="4" stroke-dasharray="1 6" stroke-linecap="round"/>`), mid, hs * 1.273, hs, far + h * 0.020);
    house.style.zIndex = '2';
    const door = p.prop(svg('0 0 28 52', `<path d="M1 51 V16 C1 -4 27 -4 27 16 V51 Z" fill="#ffe89c" ${S} stroke-width="2.500"/>`), mid, hs * 0.262, hs * 0.480, far + h * 0.020 - hs * 0.030);
    door.style.zIndex = '2';
    door.style.transformOrigin = '0 50%';
    track(door, [[opens, { o: 0 }], [opens + 400, { o: 1 }]]);
    const beam = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side, #fff0b4, #ffd07c80 40%, transparent)"></div>', mid, hs * 1.800, hs * 1.400, far + hs * 0.450);
    beam.style.zIndex = '2';
    track(beam, [[opens, { o: 0, s: 0.300 }, OUT], [opens + 700, { o: 1, s: 1 }, SOFT], [opens + 1500, { o: 0.750 }, SOFT], [9900, { o: 1 }]]);
    // The lamps. The nearest is lit first, and each has seen how the last one did it.
    const rows = phone ? 8 : 9;
    for (const one of range(rows, (index) => index)) for (const side of [-1, 1] as const) {
      const part = 0.960 - (one / (rows - 1)) * 0.900;
      const size = h * (0.030 + 0.085 * part);
      const x = midAt(part) + side * (wide(part) + size * 0.450);
      const foot = Math.min(p.floor - 2, yAt(part) + size * 0.200);
      const dish = p.prop(svg('0 0 80 54', DIYA), x, size, size * 0.675, foot);
      const z = part > 0.550 ? '7' : '3';
      dish.style.zIndex = z;
      const flame = p.prop('<svg viewBox="0 0 60 70" aria-hidden="true"><circle cx="30" cy="42" r="28" fill="#ffd87c" opacity="0.350"/><path d="M30 6 C44 30 44 50 30 58 C16 50 16 30 30 6 Z" fill="#ffac34"/><path d="M30 28 C37 40 37 50 30 54 C23 50 23 40 30 28 Z" fill="#fffbe0"/></svg>', x, size * 0.900, size * 1.050, foot - size * 0.360);
      flame.style.zIndex = z;
      const at = lights + one * 390 + (side > 0 ? 130 : 0);
      track(flame, [[at, { o: 0, s: 0.200 }, OUT], [at + 200, { o: 1, s: 1.250 }, SOFT], [at + 380, { s: 1 }], ...range(Math.floor((9800 - at - 380) / 360), (beat): Key => [at + 560 + beat * 360, { sy: beat % 2 ? 1 : 1.130, r: ((beat + one) % 3) - 1 }, SOFT])]);
      if (side < 0) p.say('candle', at);
    }
    // And the one it is all for, with a bundle and sore feet.
    const coat = catCoat(5);
    const cs = h * (phone ? 0.330 : 0.380);
    const BACK = svg('0 0 60 90', `<path d="M20 74 V84 M40 74 V84" stroke="${coat.line}" stroke-width="11" stroke-linecap="round"/><path d="M20 74 V84 M40 74 V84" stroke="${coat.fur}" stroke-width="7" stroke-linecap="round"/><path d="M30 28 C44 30 50 52 47 78 H13 C10 52 16 30 30 28 Z" fill="#5c7cb4" stroke="${L}" stroke-width="2.400"/><path d="M12 68 H48 L47 78 H13 Z" fill="#f4c464" stroke="${L}" stroke-width="2"/><path d="M30 74 C30 88 46 80 50 88" fill="none" stroke="${coat.line}" stroke-width="7" stroke-linecap="round"/><path d="M30 74 C30 88 46 80 50 88" fill="none" stroke="${coat.marks?.tail ?? coat.fur}" stroke-width="4" stroke-linecap="round"/><path d="M8 30 L46 62" stroke="#8c5c3c" stroke-width="4" stroke-linecap="round"/><path d="M2 32 C-4 18 14 10 22 20 C28 32 14 44 2 32 Z" fill="#d8546c" stroke="${L}" stroke-width="2.400"/><path d="M17 20 L15 3 L26 10 H34 L45 3 L43 20 C45 31 38 36 30 36 C22 36 15 31 17 20 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.200" stroke-linejoin="round"/>${patchedBack('M17 20 L15 3 L26 10 H34 L45 3 L43 20 C45 31 38 36 30 36 C22 36 15 31 17 20 Z', coat.marks, `stroke="${coat.line}" stroke-width="2.200" stroke-linejoin="round"`, [30, 22, 15, 15])}`);
    const steps = 22;
    const home = p.prop(BACK, mid, cs * 0.667, cs, p.floor);
    home.style.zIndex = '5';
    home.style.transformOrigin = '50% 100%';
    const place = (part: number) => ({ x: midAt(part) - mid, y: yAt(part) - p.floor, s: 0.200 + 0.800 * part ** 1.100 });
    track(home, [[lights, { o: 1, x: midAt(0.950) - mid, y: h * 0.600, s: 0.960 }, OUT], [sets, { ...place(0.950) }, 'linear'], ...range(steps, (one): Key => { const part = 0.950 - ((one + 1) / steps) * 0.880; const at = place(part); return [sets + ((opens - 100 - sets) * (one + 1)) / steps, { ...at, y: at.y - (one % 2 ? 0 : h * 0.012 * at.s), r: one % 2 ? 2.500 : -2.500 }, 'linear']; }), [opens + 200, { r: 0 }, SOFT], [opens + 900, { ...place(0.010), s: 0.200, o: 1 }], [opens + 1100, { o: 0 }]]);
    // The door is full of them.
    for (const [one, paint] of [1, 4, 0].entries()) { const size = hs * [0.330, 0.250, 0.300][one]!; const kin = p.prop(catSitSvg(paint, 'happy'), mid + (one - 1) * hs * 0.230, size * 0.780, size, far + h * 0.045); kin.style.zIndex = '3'; const at = opens + 350 + one * 130; track(kin, [[at, { o: 0, y: -hs * 0.060, s: 0.700 }], [at + 150, { o: 1 }, OUT], [at + 350, { y: 0, s: 1 }], ...range(5, (hop): Key => [at + 550 + hop * 190, { y: hop % 2 ? 0 : -hs * 0.060 }, SOFT])]); }
    p.say('snow', ...range(8, (one) => sets + 200 + one * 700));
    p.say('jingle', opens, opens + 600);
    p.voice('meow2', opens + 450, 1.100, 0.450);
    p.voice('kitten1', opens + 900, 1, 0.450);
  }],
  show: { fire: true, shapes: ['spark', 'star', 'flower'], colors: ['#ffac34', '#fff0b4', '#e86ca0', '#8c6cf4'] },
};
export default day;
