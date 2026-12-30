/** Hanukkah: oil is poured from a small jug that should have been empty, and the tiles float up on it; latkes are flipped from a pan higher and higher, and one stays up as the moon. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#243058';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const LATKE = `<path d="M50 6 C62 2 72 12 80 16 C94 22 90 36 94 48 C98 62 86 70 82 80 C74 94 60 88 50 94 C38 98 30 86 20 82 C6 76 10 62 6 50 C2 38 14 30 18 20 C26 6 40 12 50 6 Z" fill="#e0a444" stroke="#7c4818" stroke-width="4" stroke-linejoin="round"/><path d="M24 40 L40 30 M34 56 L52 46 M58 28 L72 38 M62 60 L78 54 M40 74 L56 70 M22 60 L30 66 M52 18 L60 16" stroke="#b46c24" stroke-width="5" stroke-linecap="round"/><path d="M28 48 L38 44 M60 46 L70 48 M46 60 L54 62" stroke="#fce0a0" stroke-width="4" stroke-linecap="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height, bottom } = b.box;
    const [comes, tips, fills, brims, drains] = [60, 750, 1100, 4100, 4700];
    // There was enough in it for one day. It has not been told.
    const js = Math.min(width * 0.340, height * 0.260);
    const lip = { x: right - js * 0.620, y: top + height * 0.300 };
    const jug = b.prop(svg('0 0 100 110', `<path d="M70 38 C96 34 98 72 72 74" fill="none" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M70 38 C96 34 98 72 72 74" fill="none" stroke="#c4784c" stroke-width="5.500" stroke-linecap="round"/><path d="M30 24 H62 C60 36 80 48 78 74 C76 98 62 104 46 104 C30 104 16 98 14 74 C12 48 34 36 30 24 Z" fill="#c4784c" ${S}/><path d="M22 12 L66 12 V24 H30 Z" fill="#d88c5c" ${S}/><path d="M16 64 C32 72 60 72 77 64 M17 78 C32 86 60 86 76 78" fill="none" stroke="#fff0d4" stroke-width="4"/>`), lip.x, lip.y, js, js * 1.100);
    jug.style.zIndex = '7';
    jug.style.transformOrigin = '30% 16%';
    held(b, jug, 4, [0.88, 0.5], -90, [[comes, { o: 0, x: b.view.width * 0.500, r: 10 }, OUT], [comes + 500, { o: 1, x: 0, r: 0 }], [tips, { r: 0 }, SOFT], [fills - 50, { r: -62 }, SOFT], ...range(7, (one): Key => [fills + 350 + one * 400, { r: -72 - (one % 2) * 6 - one }, SOFT]), [brims, { r: -80 }, SOFT], [brims + 350, { r: 0 }, IN], [brims + 900, { x: b.view.width * 0.600, r: 12 }]]);
    const mouth = { x: lip.x - js * 0.300, y: lip.y - js * 0.420 };
    const fall = bottom - mouth.y;
    const flow = b.prop(`<svg viewBox="0 0 30 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M24 0 C8 4 6 20 7 50 V200 H22 V50 C22 24 24 12 28 4 Z" fill="#f4c03c" stroke="#c4861c" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M12 40 V196" stroke="#fff4b4" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mouth.x - js * 0.080, mouth.y + fall / 2, js * 0.170, fall);
    flow.style.zIndex = '4';
    flow.style.transformOrigin = '50% 0';
    track(flow, [[fills - 60, { o: 1, sy: 0 }, IN], [fills + 260, { sy: 1 }], ...range(6, (one): Key => [fills + 700 + one * 400, { sx: one % 2 ? 1.150 : 0.900 }, SOFT]), [brims, { sx: 1, o: 1 }, OUT], [brims + 200, { sx: 0.100, o: 0 }]]);
    // It comes up quite evenly, warm and gold, and what lies on the ground learns to swim.
    const deep = height + b.size * 3;
    const wide = Math.min(b.view.width, width * 1.120);
    const crest = b.size * 0.350;
    const oil = b.prop(`<svg viewBox="0 0 400 20" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:${(crest * 2).toFixed(1)}px" aria-hidden="true"><path d="M0 20 V10 C25 0 75 0 100 10 C125 20 175 20 200 10 C225 0 275 0 300 10 C325 20 375 20 400 10 V20 Z" fill="#f4c03c"/></svg><div style="position:absolute;left:0;right:0;top:${(crest * 2 - 1).toFixed(1)}px;bottom:0;background:linear-gradient(#f4c03c, #dc9c24)"></div>`, b.mid.x, bottom + deep / 2, wide, deep);
    oil.style.zIndex = '2';
    oil.style.opacity = '1';
    const level = (time: number) => Math.max(0, Math.min(1, (time - fills - 250) / (brims - fills - 250)));
    const surface = (part: number) => bottom + crest - (height + b.size * 1.500) * part;
    const rise = (part: number) => surface(part) - bottom;
    track(oil, [[fills + 200, { y: 0, o: 0.920 }], ...range(12, (one): Key => { const part = (one + 1) / 12; return [fills + 250 + (brims - fills - 250) * part, { y: rise(part), sx: one % 2 ? 1 : 1.020 }, 'linear']; }), [drains, { o: 0.920 }], [5450, { o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      // The lowest one is lifted first and carries those above it in its turn.
      const lie = tile.y + b.size * 0.200;
      const part = Math.max(0, Math.min(1, (bottom + crest - lie) / (height + b.size * 1.500)));
      const at = fills + 250 + (brims - fills - 250) * part;
      const till = drains - 250 + own * 200;
      const lift = (tile.row / b.rows) * b.size * 1.200;
      const keys: Key[] = [[at, { x: 0, y: 0, r: 0 }, 'linear']];
      const bobs = Math.max(1, Math.round((brims - at) / 300));
      for (const one of range(bobs, (index) => index)) { const time = at + ((brims - at) * (one + 1)) / bobs; keys.push([time, { y: surface(level(time)) - tile.y + b.size * (0.200 - own * 0.300) + own * height * 0.550 * Math.min(1, (time - at) / 900) - lift * 0.300, x: Math.sin(one * 1.300 + own * 6) * b.size * 0.300, r: Math.sin(one * 1.700 + own * 6) * 14 }, 'linear']); }
      // Over the brim, and away with the smell of it.
      keys.push([Math.max(brims + 1, till), { r: own * 20 - 10 }, IN], [Math.max(brims + 1, till) + 550, { y: top - tile.y - b.view.height * 0.500, x: (own - 0.500) * width * 0.500, r: (own - 0.500) * 160 }]);
      track(tile.el, keys);
      tile.el.style.zIndex = '3';
    }
    for (const one of range(16, (index) => index)) { const x = left + width * ((one * 0.755) % 1); const at = fills + 700 + one * 190; const bead = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff4b4;opacity:0.800"></div>', x, bottom - b.size * 0.200, b.size * (0.180 + (one % 3) * 0.080)); bead.style.zIndex = '4'; track(bead, [[at, { o: 0 }], [at + 60, { o: 0.900 }, 'linear'], [at + 700, { y: rise(level(at + 700)) * 0.900, o: 0.900 }], [at + 760, { o: 0 }]]); }
    b.say('tok', comes + 480);
    b.say('splash', fills + 250);
    b.say('bubble', ...range(8, (one) => fills + 600 + one * 380));
    b.say('candle', brims);
    b.say('pluck', brims + 250, brims + 600);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#141c44, #34488c 74%, #6c4c3c 74.300%, #5c3c30)');
    for (const one of range(phone ? 20 : 44, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.009, h * 0.009, p.floor * (0.030 + ((one * 0.570) % 1) * 0.500)); star.style.zIndex = '0'; const at = 7300 + (one % 9) * 90; track(star, [[at, { o: 0.350, s: 1 }], [at + 250, { o: 1, s: 1.600 }], [at + 600, { s: 1.200 }]]); }
    // The lamp with eight lights, and the ninth that lit them.
    const ls = h * (phone ? 0.250 : 0.440);
    const lx = phone ? w * 0.840 : mid + h * 0.620;
    const table = p.floor - h * 0.140;
    const arms = [16, 32, 48, 64];
    const lamp = p.prop(svg('0 0 160 120', `${arms.map((r) => `<path d="M${80 - r} 34 C${80 - r} ${34 + r * 1.050} ${80 + r} ${34 + r * 1.050} ${80 + r} 34" fill="none" stroke="${L}" stroke-width="8"/>`).join('')}<path d="M80 26 V108" stroke="${L}" stroke-width="10"/>${arms.map((r) => `<path d="M${80 - r} 34 C${80 - r} ${34 + r * 1.050} ${80 + r} ${34 + r * 1.050} ${80 + r} 34" fill="none" stroke="#e8c45c" stroke-width="4"/>`).join('')}<path d="M80 26 V108" stroke="#e8c45c" stroke-width="5"/><path d="M52 116 C54 104 70 102 80 102 C90 102 106 104 108 116 Z" fill="#e8c45c" ${S}/>${range(9, (one) => { const x = 16 + one * 16; const y = one === 4 ? 8 : 18; return `<path d="M${x - 3} ${y} H${x + 3} V${y + 17} H${x - 3} Z" fill="#fff" stroke="${L}" stroke-width="1.800"/>`; }).join('')}`), lx, ls, ls * 0.750, table + h * 0.010);
    lamp.style.zIndex = '4';
    for (const one of range(9, (index) => index)) { const x = lx + ((16 + one * 16) / 160 - 0.500) * ls; const y = table + h * 0.010 - ls * 0.750 + ((one === 4 ? 8 : 18) / 160) * ls; const fs = ls * 0.095; const flame = p.prop('<svg viewBox="0 0 40 60" aria-hidden="true"><circle cx="20" cy="36" r="20" fill="#ffe49c" opacity="0.400"/><path d="M20 4 C31 26 31 46 20 54 C9 46 9 26 20 4 Z" fill="#ffb43c"/><path d="M20 26 C26 38 26 47 20 51 C14 47 14 38 20 26 Z" fill="#fffbe0"/></svg>', x, fs, fs * 1.500, y + 1); flame.style.zIndex = '4'; track(flame, range(17, (beat): Key => [beat * 610, { sy: (beat + one) % 2 ? 1 : 1.140, r: ((beat + one) % 3) * 2 - 2 }, SOFT])); }
    const desk = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M-4 2 H404 V14 H-4 Z" fill="#a4744c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M-4 14 H404 V62 H-4 Z" fill="#8c5c3c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.020, h * 0.150, p.floor + 1);
    desk.style.zIndex = '6';
    // The cook. It has done this before, and has a mark on the ceiling to show for it.
    const cs = h * (phone ? 0.350 : 0.500);
    const cx = phone ? w * 0.340 : mid - h * 0.480;
    const foot = table + cs * 0.240;
    const PAN = `<path d="M38 40 L58 38" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M38 40 L58 38" stroke="#8c5c3c" stroke-width="2.600" stroke-linecap="round"/><path d="M55 34 H89 C88 43 82 45 72 45 C62 45 56 43 55 34 Z" fill="#4c5468" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M55 34 C62 31.500 82 31.500 89 34 C82 36.500 62 36.500 55 34 Z" fill="#6c7488" stroke="${L}" stroke-width="1.500"/>`;
    const CAP = `<path d="M15 10 C18 4 32 4 35 10 C28 7.500 22 7.500 15 10 Z" fill="#5c84d4" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/>`;
    const APRON = `<path d="M17 36 H33 L36 60 H14 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M25 44 L29 51 H21 Z M25 54 L21 47 H29 Z" fill="none" stroke="#5c84d4" stroke-width="1.300" stroke-linejoin="round"/>`;
    const cook = p.prop(catSitSvg(0, 'calm', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${APRON}${CAP}<g class="pan">${catHold(catCoat(0), PAN, [[1, [42, 40]]] as never)}</g></svg>`), cx, cs * 0.780, cs, foot);
    cook.style.zIndex = '5';
    // Its other arm hangs by its side and is of no help.
    const rest = p.prop(svg('0 0 50 64', catHold(catCoat(0), '', [[-1, [12, 53]]] as never)), cx, cs * 0.780, cs, foot);
    rest.style.zIndex = '5';
    const flips = [900, 2200, 3700, 5500];
    const highs = [0.170, 0.330, 0.560];
    const pan = { x: cx + ((72 - 25) / 50) * cs * 0.780, y: foot - cs * (1 - 34 / 64) };
    const ks = cs * 0.340;
    const airs = [750, 950, 1200];
    const moonAt = 7100;
    const moon = { x: (phone ? w * 0.560 : mid + h * 0.060) - pan.x, y: p.floor * 0.300 - pan.y };
    const latke = p.prop(svg('0 0 100 100', LATKE), pan.x, ks, ks, pan.y + ks * 0.500);
    latke.style.zIndex = '7';
    latke.style.transformOrigin = '50% 50%';
    const keys: Key[] = [[0, { sy: 0.200, y: -ks * 0.060 }]];
    for (const [one, at] of flips.slice(0, 3).entries()) {
      const air = airs[one]!;
      keys.push([at, { y: -ks * 0.060, r: 0, sy: 0.200 }, OUT], [at + air * 0.250, { y: -p.floor * highs[one]! * 0.750, sy: 1, r: 0 }, OUT], [at + air * 0.500, { y: -p.floor * highs[one]!, sy: -0.500 }, IN], [at + air * 0.780, { y: -p.floor * highs[one]! * 0.600, sy: -1 }, IN], [at + air, { y: -ks * 0.060, sy: -0.200 }], [at + air + 1, { sy: 0.200 }]);
    }
    keys.push([flips[3]!, { y: -ks * 0.060, x: 0, r: 0 }, OUT], [flips[3]! + 500, { x: moon.x * 0.500, y: moon.y * 0.750, sy: 1, r: 120 }, OUT], [moonAt, { x: moon.x, y: moon.y, r: 330, s: 1.350 }, SOFT], [moonAt + 500, { r: 352, s: 1.500 }, SOFT], [9900, { r: 360 }]);
    track(latke, keys);
    const pale = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 C62 2 72 12 80 16 C94 22 90 36 94 48 C98 62 86 70 82 80 C74 94 60 88 50 94 C38 98 30 86 20 82 C6 76 10 62 6 50 C2 38 14 30 18 20 C26 6 40 12 50 6 Z" fill="#fff0b4"/><circle cx="36" cy="38" r="8" fill="#f0d88c"/><circle cx="62" cy="60" r="10" fill="#f0d88c"/><circle cx="60" cy="28" r="5" fill="#f0d88c"/><circle cx="34" cy="66" r="5" fill="#f0d88c"/></svg>', pan.x + moon.x, ks * 1.500, ks * 1.500, pan.y + moon.y + ks * 0.750);
    pale.style.zIndex = '7';
    track(pale, [[moonAt + 300, { o: 0 }], [moonAt + 1100, { o: 1 }]]);
    const halo = p.prop('<div style="position:absolute;inset:0;background:radial-gradient(closest-side, #fff0b4b0 30%, transparent)"></div>', pan.x + moon.x, ks * 4, ks * 4, pan.y + moon.y + ks * 2);
    halo.style.zIndex = '1';
    track(halo, [[moonAt + 200, { o: 0, s: 0.500 }, OUT], [moonAt + 1200, { o: 1, s: 1 }]]);
    const arm = cook.querySelector<SVGGElement>('.pan')!;
    arm.style.transformOrigin = '33.6px 34.6px';
    const swing = flips.flatMap((at, one): Key[] => [[at - 220, { r: 0 }, SOFT], [at - 60, { r: 9 }, OUT], [at + 90, { r: -12 }, SOFT], [at + 350, { r: 0 }], ...(one < 3 ? [[at + airs[one]!, { r: 0 }, OUT], [at + airs[one]! + 70, { r: 6 }, SOFT], [at + airs[one]! + 200, { r: 0 }]] as Key[] : [])]);
    // In the drawing's own measure there is only the turn, so it is not given to track.
    const total = 10000;
    arm.animate(swing.map(([at, pose, ease]) => ({ offset: at / total, transform: `rotate(${pose.r ?? 0}deg)`, ...(ease ? { easing: ease } : {}) })), { duration: total, fill: 'both' });
    track(cook, [...flips.flatMap((at): Key[] => [[at - 220, { sy: 1 }, SOFT], [at - 60, { sy: 0.950 }, OUT], [at + 100, { sy: 1.030 }, SOFT], [at + 350, { sy: 1 }]]), [moonAt + 300, { r: 0 }, SOFT], [moonAt + 700, { r: -5 }], [moonAt + 1500, { r: -5 }, SOFT], [moonAt + 1900, { r: 0 }]]);
    // One who has held up a plate since the first of them.
    const gs = cs * 0.620;
    const PLATE = `<path d="M8 33 H42 C40 40 10 40 8 33 Z" fill="#fff" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`;
    const small = p.prop(catSitSvg(4, 'calm', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<g transform="translate(0 9)">${PLATE}</g>${catHold(catCoat(4), '', [[-1, [12, 46]], [1, [38, 46]]] as never)}</svg>`), phone ? w * 0.110 : mid + h * 0.080, gs * 0.780, gs, table + gs * 0.180);
    small.style.zIndex = '5';
    track(small, [...flips.slice(0, 3).flatMap((at, one): Key[] => [[at + 100, { y: 0, r: 0 }, SOFT], [at + airs[one]! * 0.500, { y: -h * 0.030, r: 3 }, SOFT], [at + airs[one]!, { y: 0, r: -2 }]]), [flips[3]! + 100, { r: 0 }, SOFT], [flips[3]! + 700, { y: -h * 0.035, r: 3 }, SOFT], [moonAt + 900, { y: -h * 0.035 }, SOFT], [moonAt + 1500, { y: 0, r: 0 }]]);
    p.say('burner', 200, 3000);
    p.say('whoosh', ...flips);
    p.say('tok', ...flips.slice(0, 3).map((at, one) => at + airs[one]!));
    p.say('candle', moonAt + 300);
    p.say('pluck', moonAt + 400, moonAt + 650, moonAt + 900);
    p.voice('kitten1', moonAt + 1000, 1, 0.450);
    p.say('fiddle', 1200);
  }],
  show: { shapes: ['star', 'spark', 'coin'], colors: ['#fff0b4', '#5c84d4', '#e8c45c', '#fff'] },
};
export default day;
