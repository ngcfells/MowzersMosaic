/** International Cheetah Day: a blur goes by, there is a pause, and then the tiles notice and spin off in its wake; a cheetah races its shadow, a storm and a train, lies down, and the train wins. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#44301c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const FUR = '#f0bc54';
const DOTS = (spots: readonly (readonly [number, number])[]) => spots.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.400" fill="${L}"/>`).join('');
const FACE = (x: number, y: number, shut = false) => `<g transform="translate(${x} ${y})"><circle cx="-9" cy="-13" r="5" fill="${FUR}" ${S}/><circle cx="6" cy="-14" r="5" fill="${FUR}" ${S}/><path d="M-15 0 C-16 -14 12 -17 15 -4 C24 -2 25 8 16 10 C8 16 -14 14 -15 0 Z" fill="${FUR}" ${S}/><path d="M12 3 C22 2 23 8 16 9 C11 10 9 6 12 3 Z" fill="#fff4dc"/><circle cx="21" cy="1" r="2.600" fill="${L}"/>${shut ? `<path d="M1 -3 q4 3 8 0" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/>` : `<circle cx="6" cy="-3" r="2.600" fill="${L}"/>`}<path d="M8 1 C9 5 11 7 13 8" fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/>${DOTS([[-8, -4], [-6, 4], [-2, -9]])}</g>`;
const LIMB = (d: string, far = false) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${far ? '#d09c40' : FUR}" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A cheetah at full stretch, and gathered; 220 x 110, facing right. */
const RUN = (gathered: boolean) => gathered
  ? `${LIMB('M50 46 C26 40 20 20 4 26')}${LIMB('M62 60 C74 78 92 86 112 90', true)}${LIMB('M134 58 C122 76 104 82 92 90', true)}<path d="M44 50 C46 22 80 14 106 22 C132 20 152 30 152 46 C152 62 132 66 104 56 C80 64 46 70 44 50 Z" fill="${FUR}" ${S}/>${LIMB('M56 60 C70 82 90 94 116 98')}${LIMB('M140 58 C130 80 108 90 88 98')}${DOTS([[62, 36], [76, 30], [90, 34], [104, 32], [118, 34], [132, 38], [68, 48], [84, 46], [120, 46], [100, 44]])}${FACE(168, 36)}`
  : `${LIMB('M50 50 C30 48 22 34 4 38')}${LIMB('M60 60 C44 72 28 74 10 88', true)}${LIMB('M142 56 C162 66 178 68 198 78', true)}<path d="M44 52 C44 34 74 34 104 36 C130 34 156 30 158 46 C158 62 128 64 104 60 C78 66 46 70 44 52 Z" fill="${FUR}" ${S}/>${LIMB('M54 60 C38 76 20 82 4 96')}${LIMB('M148 56 C168 62 186 60 208 66')}${DOTS([[60, 46], [74, 42], [88, 46], [102, 43], [116, 46], [130, 42], [144, 46], [68, 55], [96, 54], [124, 54]])}${FACE(174, 36)}`;

const day: DayScene = {
  reload: [5000, (b) => {
    const { top, width, height } = b.box;
    const [blur, notice, spins] = [350, 1500, 1950];
    const cw = Math.max(width * 1.100, 260);
    const lane = top + height * 0.560;
    const cat = b.prop(svg('0 0 220 110', RUN(false)), b.mid.x, lane, cw, cw * 0.500);
    cat.style.zIndex = '9';
    cat.style.filter = 'blur(2px)';
    const far = b.view.width * 0.550 + cw * 1.600;
    track(cat, [[blur, { x: -far, sx: 1.900, sy: 0.820, o: 1 }, 'linear'], [blur + 230, { x: far }]]);
    for (const one of range(16, (index) => index)) { const y = lane + (((one * 0.570) % 1) - 0.500) * cw * 0.460; const line = b.prop(`<div style="position:absolute;inset:0;border-radius:99px;background:linear-gradient(90deg, #f0bc5400, ${one % 3 ? '#f0bc54' : L})"></div>`, b.mid.x, y, b.view.width * 0.700, 4 + (one % 4) * 3); line.style.zIndex = '8'; track(line, [[blur + 20, { x: -b.view.width, o: 1 }, 'linear'], [blur + 260, { x: b.view.width * 0.100 }], [blur + 330, { o: 1 }], [blur + 620, { x: b.view.width * 0.200, o: 0 }]]); }
    // Nothing. For about a second, nothing at all. Then it gets through to them.
    for (const tile of b.tiles) {
      const own = b.random();
      const close = Math.abs(tile.y - lane) / height;
      const part = (tile.dx + width / 2) / width;
      const at = spins + close * 900 + part * 320 + own * 120;
      const curl = tile.y < lane ? -1 : 1;
      track(tile.el, [[notice, { x: 0, y: 0, r: 0 }], ...range(4, (one): Key => [notice + 60 + one * 70 + close * 160, { r: (one % 2 ? 1 : -1) * 4 * (1 - close) }]), [at - 40, { r: 0 }, IN], [at + 260, { x: b.size * 0.900, y: curl * b.size * 0.300, r: curl * 160 }, 'linear'], [at + 520, { x: width * 0.350, y: (lane - tile.y) * 0.350 - curl * b.size * 0.300, r: curl * 520, s: 0.900 }, 'linear'], [at + 1100, { x: b.view.width * 0.600 + width, y: (lane - tile.y) * 0.700 + curl * b.size * (0.500 + own * 2), r: curl * 1300, s: 0.700 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('whoosh', blur, spins + 100, spins + 700);
    b.say('tok', notice + 60, notice + 200);
    b.say('gust', spins + 400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fcb464, #fce4a4 62%, #dcb45c 62.200%, #c89c48)');
    const [shade, storm, train, tires, tape] = [900, 2500, 4500, 6500, 8200];
    const gy = p.floor * 0.620;
    const sun = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff4c4"></div>', mid + (phone ? w * 0.200 : h * 0.500), h * 0.220, h * 0.220, gy - h * 0.020);
    sun.style.zIndex = '0';
    // The land goes by, and stops when there is nobody left in it who is in a hurry.
    const roll = (el: HTMLElement, far: number) => track(el, [[0, { x: 0 }, IN], [700, { x: -far * 0.050 }, 'linear'], [tires - 500, { x: -far * 0.940 }, OUT], [tires + 400, { x: -far }]]);
    for (const one of range(phone ? 6 : 8, (index) => index)) { const size = h * (0.300 + (one % 3) * 0.070); const tree = p.prop(svg('0 0 160 120', `<path d="M76 118 C80 84 66 66 48 50 M78 90 C84 70 96 62 114 48" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M76 118 C80 84 66 66 48 50 M78 90 C84 70 96 62 114 48" fill="none" stroke="#94643c" stroke-width="5" stroke-linecap="round"/><path d="M8 52 C10 30 36 34 48 24 C70 6 104 14 116 28 C138 26 154 38 152 52 C120 60 40 60 8 52 Z" fill="#7c9c44" ${S}/>`), w * 0.700 + one * w * (phone ? 1.100 : 0.700), size * 1.333, size, gy + h * 0.030); tree.style.zIndex = '1'; roll(tree, w * (phone ? 6 : 5)); }
    for (const one of range(phone ? 14 : 20, (index) => index)) { const tuft = p.prop(svg('0 0 60 40', `<path d="M8 38 C10 24 6 14 2 8 M20 38 C20 20 18 10 16 2 M32 38 C34 20 38 10 42 4 M44 38 C48 26 54 18 58 14" fill="none" stroke="#8c6c2c" stroke-width="5" stroke-linecap="round"/>`), one * w * (phone ? 0.700 : 0.550), h * 0.090, h * 0.060, gy + h * (0.130 + ((one * 0.570) % 1) * 0.220)); tuft.style.zIndex = '3'; roll(tuft, w * (phone ? 9 : 9.500)); }
    const cw = phone ? w * 0.560 : h * 0.780;
    const cx = phone ? w * 0.460 : mid + h * 0.060;
    const foot = p.floor - h * 0.110;
    const strides = Math.floor((tires - 300) / 130);
    const poses = [false, true].map((gathered) => { const el = p.prop(svg('0 0 220 110', RUN(gathered)), cx, cw, cw * 0.500, foot); el.style.zIndex = '6'; return el; });
    const shadow = p.prop(`<svg viewBox="0 0 220 110" style="display:block;width:100%;height:100%;filter:brightness(0)" aria-hidden="true">${RUN(false)}</svg>`, cx, cw, cw * 0.500, foot + h * 0.012);
    shadow.style.zIndex = '4';
    shadow.style.transformOrigin = '50% 98%';
    const ahead: Key[] = [[0, { x: -cx - cw }, OUT], [700, { x: 0 }], [storm, { x: -cw * 0.060 }, SOFT], [storm + 700, { x: cw * 0.100 }, SOFT], [train + 600, { x: 0 }, SOFT], [train + 1300, { x: cw * 0.090 }, SOFT], [tires - 500, { x: 0 }]];
    for (const [one, el] of poses.entries()) {
      track(el, ahead);
      const frame = el.querySelector('svg')!;
      const keys: Key[] = [];
      for (const beat of range(strides, (index) => index)) { const at = beat * 130; const on = beat % 2 === one; if (at) keys.push([at - 1, { o: on ? 0 : 1 }]); keys.push([at, { o: on ? 1 : 0, y: beat % 2 ? -h * 0.012 : 0 }]); }
      keys.push([tires - 301, { o: strides % 2 === one ? 0 : 1 }], [tires - 300, { o: 0 }]);
      track(frame, keys);
    }
    // Its shadow does its best, but it had only the one start.
    track(shadow, [[0, { x: -cx - cw, sy: -0.350, o: 0.350 }, OUT], [700, { x: 0 }], [shade, { x: 0 }, IN], [shade + 900, { x: -cw * 0.500 }, 'linear'], [shade + 1700, { x: -cx - cw * 1.200 }]]);
    const cs = h * (phone ? 0.420 : 0.540);
    const cloud = p.prop(svg('0 0 200 130', `<path d="M96 78 L80 104 H94 L84 128 L118 96 H102 L112 78 Z" fill="#fcdc4c" ${S}/><path d="M34 84 C2 84 2 48 34 48 C34 14 82 6 98 30 C118 8 162 18 160 48 C196 46 198 84 166 84 Z" fill="#6c6c8c" ${S}/><path d="M70 46 L84 52 M118 52 L132 46" stroke="${L}" stroke-width="4.500" stroke-linecap="round"/><circle cx="80" cy="58" r="4" fill="${L}"/><circle cx="122" cy="58" r="4" fill="${L}"/><path d="M92 70 q9 -7 18 0" fill="none" ${S}/>`), cx - cw * 0.550, cs, cs * 0.650, foot - cw * 0.470);
    cloud.style.zIndex = '5';
    track(cloud, [[storm - 300, { x: -cx - cs }, OUT], [storm + 500, { x: 0 }], ...range(5, (one): Key => [storm + 650 + one * 130, { x: one % 2 ? cs * 0.060 : -cs * 0.020, y: one % 2 ? h * 0.010 : 0 }, SOFT]), [storm + 1300, { x: 0, y: 0 }, IN], [storm + 2000, { x: -cx - cs }]]);
    // And this one has a timetable.
    const th = h * (phone ? 0.270 : 0.330);
    const cars = phone ? 2 : 3;
    const tl = th * (1.500 + cars * 1.300);
    const rail = p.prop('', mid, w * 1.020, h * 0.016, gy + h * 0.110);
    rail.style.cssText += `;background:#8c94a4;border:2px solid ${L};box-sizing:border-box;z-index:2`;
    const engine = p.prop(svg(`0 0 ${150 + cars * 130} 100`, `${range(cars, (one) => `<path d="M${one * 130 + 4} 26 H${one * 130 + 120} V82 H${one * 130 + 4} Z" fill="${['#5c9cb4', '#e8b44c', '#7cac6c'][one]!}" ${S}/><path d="M${one * 130 + 120} 74 h12" ${S}/>${[16, 52, 88].map((x) => `<path d="M${one * 130 + x} 38 h22 v20 h-22 Z" fill="#fff4dc" ${S}/>`).join('')}<circle cx="${one * 130 + 28}" cy="86" r="11" fill="#54546c" ${S}/><circle cx="${one * 130 + 96}" cy="86" r="11" fill="#54546c" ${S}/>`).join('')}<g transform="translate(${cars * 130} 0)"><path d="M4 14 H50 V80 H4 Z" fill="#c4443c" ${S}/><path d="M12 24 H40 V44 H12 Z" fill="#fff4dc" ${S}/><path d="M50 38 H122 C132 38 134 80 122 80 H50 Z" fill="#c4443c" ${S}/><path d="M96 38 V18 H90 L88 8 H118 L116 18 H110 V38 Z" fill="#54546c" ${S}/><path d="M64 38 C64 26 80 26 80 38 Z" fill="#fcc43c" ${S}/><path d="M124 66 L146 84 H116 Z" fill="#54546c" ${S}/><circle cx="26" cy="82" r="15" fill="#54546c" ${S}/><circle cx="66" cy="86" r="11" fill="#54546c" ${S}/><circle cx="98" cy="86" r="11" fill="#54546c" ${S}/><circle cx="126" cy="50" r="5" fill="#fff4c4" ${S}/></g>`), mid, tl, th * 100 / 100 * (tl / (th * (1.500 + cars * 1.300))), gy + h * 0.110);
    engine.style.zIndex = '3';
    track(engine, [[train - 200, { x: -mid - tl }, OUT], [train + 700, { x: -mid + tl * (phone ? 0.280 : 0.330) }, 'linear'], [tires, { x: -mid + tl * (phone ? 0.330 : 0.420) }, 'linear'], [tape + 900, { x: mid + tl * (phone ? 0.300 : 0.100) }, 'linear'], [10000, { x: mid + tl * 0.900 }]]);
    track(engine.querySelector('svg')!, range(48, (one): Key => [train - 200 + one * 110, { y: one % 2 ? 0 : -h * 0.004 }]));
    for (const one of range(12, (index) => index)) { const at = train + 100 + one * 400; const frac = Math.min(1, Math.max(0, (at - train + 200) / 6000)); const x = tl * 0.700 + frac * w * 0.900; if (x > w) continue; const puff = p.prop('<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M14 44 C-2 40 4 20 18 22 C20 4 46 6 44 22 C60 22 58 44 44 44 Z" fill="#fff" opacity="0.900"/></svg>', x, h * 0.090, h * 0.075, gy - th * 0.700); puff.style.zIndex = '2'; track(puff, [[at, { o: 0, s: 0.300 }], [at + 60, { o: 0.900 }, OUT], [at + 900, { s: 1.500, x: -h * 0.120, y: -h * 0.080, o: 0 }]]); }
    const lie = p.prop(svg('0 0 200 90', `${LIMB('M34 62 C14 66 4 56 6 42')}<path d="M24 72 C20 44 54 34 86 40 C114 38 136 44 138 62 C140 84 120 82 90 82 C58 84 28 86 24 72 Z" fill="${FUR}" ${S}/>${LIMB('M52 76 C62 84 78 82 92 82')}${LIMB('M122 74 C138 82 156 80 172 80')}${DOTS([[42, 58], [56, 50], [70, 56], [84, 48], [98, 54], [112, 50], [126, 60], [64, 66], [88, 66], [108, 66]])}${FACE(152, 46, true)}`), cx, cw * 0.900, cw * 0.405, foot + h * 0.010);
    lie.style.zIndex = '6';
    track(lie, [[tires - 301, { o: 0, sy: 1.300 }], [tires - 300, { o: 1 }, OUT], [tires, { sy: 0.920 }, SOFT], [tires + 250, { sy: 1 }], ...range(7, (one): Key => [tires + 500 + one * 420, { sy: one % 2 ? 1 : 1.040 }, SOFT])]);
    // Finish. Somebody has to break the tape, and it was never going to be the one asleep.
    const tx = phone ? w * 0.880 : mid + h * 0.900;
    const post = (dy: number, z: string) => { const el = p.prop(`<div style="position:absolute;inset:0;background:repeating-linear-gradient(#e8545c 0 14px, #fff 14px 28px);border:3px solid ${L};border-radius:5px;box-sizing:border-box"></div>`, tx + dy * 0.400, h * 0.026, h * 0.420, gy + h * 0.090 + dy); el.style.zIndex = z; return el; };
    const posts = [post(0, '2'), post(h * 0.080, '4')];
    for (const el of posts) track(el, [[tires - 100, { x: w * 0.500 }, OUT], [tires + 500, { x: 0 }]]);
    const flag = p.prop(svg('0 0 100 60', `<path d="M4 4 H96 V56 H4 Z" fill="#fff" ${S}/>${range(15, (one) => one).filter((one) => one % 2 === 0).map((one) => `<path d="M${4 + (one % 5) * 18.400} ${4 + Math.floor(one / 5) * 17.300} h18.400 v17.300 h-18.400 Z" fill="${L}"/>`).join('')}`), tx + h * 0.016, h * 0.170, h * 0.102, gy - h * 0.300);
    flag.style.zIndex = '4';
    track(flag, [[tires - 100, { x: w * 0.500 }, OUT], [tires + 500, { x: 0 }], ...range(12, (one): Key => [tires + 700 + one * 210, { sx: one % 2 ? 0.900 : 1.050, r: one % 2 ? 4 : -4 }, SOFT])]);
    p.voice('gallop', 200, 1.300, 0.500);
    p.voice('gallop', storm - 300, 1.400, 0.500);
    p.say('rumble', storm + 200);
    p.say('zap', storm + 900);
    p.say('trumpet', train);
    p.say('rattle', train + 400, train + 1300, tires, tires + 900);
    p.voice('purr', tires + 300, 0.700, 0.700);
    p.say('horn', tape);
  }],
  show: { shapes: ['paw', 'star', 'dot'], colors: ['#f0bc54', '#44301c', '#c4443c', '#7c9c44'] },
};
export default day;
