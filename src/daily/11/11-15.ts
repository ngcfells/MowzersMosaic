/** Clean Out Your Refrigerator Day: shelves slide out one at a time, a nose is held, and they are tipped in a bag; a lost jar at the back is opened, and in it is last summer, with a wasp and a beach. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3848';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const LEFTOVERS = [
  `<path d="M12 22 H48 L44 54 H16 Z" fill="#8cc4e4" ${S}/><path d="M9 14 H51 V23 H9 Z" fill="#fff" ${S}/><path d="M16 14 C18 4 26 8 28 4 C32 8 42 4 44 14 Z" fill="#8cbc64" ${S}/>`,
  `<path d="M8 50 L50 50 L50 22 Z" fill="#fcc43c" ${S}/><circle cx="38" cy="42" r="4" fill="#dc9c1c"/><path d="M24 36 q4 -9 9 -4 q5 -9 10 -3 q5 -4 7 2" fill="#a4d47c" ${S}/>`,
  `<path d="M22 54 C14 40 16 28 24 22 V8 H36 V22 C44 28 46 40 38 54 Z" fill="#e8747c" ${S}/><path d="M20 34 H40 V44 H20 Z" fill="#fff"/>`,
  `<path d="M10 34 C10 22 50 22 50 34 C50 56 10 56 10 34 Z" fill="#a47cc4" ${S}/><path d="M30 24 C28 14 34 10 40 10 C40 18 36 22 30 24 Z" fill="#8cbc64" ${S}/><path d="M20 38 l5 4 M25 38 l-5 4 M35 38 l5 4 M40 38 l-5 4" ${S}/>`,
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [fills, first] = [80, 1000];
    const shelves = 5;
    const lane = height / shelves;
    const gap = 700;
    const chest = b.prop('', b.mid.x, b.mid.y, width * 1.050, height * 1.030, true);
    chest.style.cssText += `;background:linear-gradient(#e4f4fc, #b4d8ec);border:5px solid ${L};border-radius:12px;box-sizing:border-box;z-index:1`;
    const bs = Math.min(width * 0.620, 210);
    const bagY = Math.min(b.view.height - bs * 0.400, bottom + bs * 0.050);
    const mouth = { x: b.mid.x + width * 0.140, y: bagY - bs * 0.400 };
    // Bottom shelf first: what falls on it later would only have to be cleaned up again.
    for (const line of range(shelves, (index) => index)) {
      const at = first + (shelves - 1 - line) * gap;
      const way = line % 2 ? -1 : 1;
      const mine = b.tiles.filter((tile) => Math.min(shelves - 1, Math.floor((tile.y - top) / lane)) === line);
      const floor = top + lane * (line + 1);
      const rack = b.prop('', b.mid.x, floor - 3, width * 1.010, 9);
      rack.style.cssText += `;background:#fff;border:2.500px solid ${L};border-radius:5px;box-sizing:border-box;z-index:4`;
      track(rack, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 260, { x: way * width * 0.080, y: lane * 0.100 }, SOFT], [at + 420, { r: way * 11 }], [at + 900, { r: way * 11, x: way * width * 0.080 }, IN], [at + 1250, { x: way * (width * 0.700 + b.view.width * 0.500) }]]);
      for (const tile of mine) {
        const own = b.random();
        const [dx, dy] = [tile.x - b.mid.x, tile.y - floor];
        const lean = { x: way * width * 0.080 - Math.sin((way * 11 * Math.PI) / 180) * dy - dx * 0.018, y: lane * 0.100 + Math.sin((way * 11 * Math.PI) / 180) * dx };
        const slip = at + 430 + (way > 0 ? 1 - (tile.x - left) / width : (tile.x - left) / width) * 260 + own * 60;
        track(tile.el, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 260, { x: way * width * 0.080, y: lane * 0.100 }, SOFT], [at + 420, { x: lean.x, y: lean.y, r: way * 11 }], [slip, { x: lean.x, y: lean.y }, IN], [slip + 230, { x: lean.x * 0.500 + (mouth.x - tile.x) * 0.500, y: lean.y + (mouth.y - tile.y) * 0.350, r: way * 70, s: 0.750 }, 'linear'], [slip + 460, { x: mouth.x - tile.x + (own - 0.500) * bs * 0.240, y: mouth.y - tile.y, r: way * 150, s: 0.480 }], [slip + 540, { y: mouth.y - tile.y + bs * 0.220, o: 1 }], [slip + 541, { o: 0 }]]);
        tile.el.style.zIndex = '5';
        if (own < 0.500) continue;
        const thing = cover(tile, 'inset:-4%', svg('0 0 60 60', LEFTOVERS[(tile.row + tile.col * 3) % 4]!));
        track(thing, [[fills + own * 600, { s: 0, o: 1 }, OUT], [fills + own * 600 + 220, { s: 1.150 }, SOFT], [fills + own * 600 + 340, { s: 1 }]]);
      }
    }
    const back = b.prop(svg('0 0 100 100', `<ellipse cx="50" cy="16" rx="34" ry="9" fill="#1c2430" ${S}/>`), mouth.x, bagY, bs);
    const bag = b.prop(svg('0 0 100 100', `<path d="M16 16 C24 28 76 28 84 16 L90 74 C96 98 4 98 10 74 Z" fill="#4c5c74" ${S}/><path d="M28 34 C26 54 30 70 26 84 M52 36 C50 56 54 70 50 88 M74 34 C76 52 70 70 76 84" fill="none" stroke="#6c7c94" stroke-width="3.400" stroke-linecap="round"/>`), mouth.x, bagY, bs);
    back.style.zIndex = '3';
    bag.style.zIndex = '7';
    for (const el of [back, bag]) track(el, [[first - 600, { y: b.view.height * 0.600 }, OUT], [first - 200, { y: 0 }], ...range(shelves, (one): Key[] => [[first + one * gap + 850, { sy: 1 }, OUT], [first + one * gap + 940, { sy: 1.050, sx: 0.980 }, SOFT], [first + one * gap + 1080, { sy: 1, sx: 1 }]]).flat(), [5000, { y: 0 }, IN], [5500, { y: b.view.height * 0.700 }]]);
    track(chest, [[4850, { o: 1 }], [5400, { o: 0 }]]);
    // One paw for the shelf and one for the nose.
    const cs = Math.min(width * 0.440, 150);
    const paint = 1;
    const cat = b.prop(catSitSvg(paint, 'scared', 'flat', { front: 'right' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(paint), '', [[1, [26, 23.500], [42, 34]]] as never)}</svg>`), left + cs * 0.300, bagY - cs * 0.180, cs * 0.780, cs);
    cat.style.zIndex = '8';
    track(cat, [[first - 500, { x: -(left + cs * 1.200) }, OUT], [first - 100, { x: 0 }], ...range(shelves, (one): Key[] => [[first + one * gap + 300, { r: 0 }, SOFT], [first + one * gap + 500, { r: -7 }, SOFT], [first + one * gap + 690, { r: 0 }]]).flat(), [4850, { x: 0 }, IN], [5350, { x: -(left + cs * 1.400) }]]);
    b.say('pop', fills + 200, fills + 450);
    b.say('servo', ...range(shelves, (one) => first + one * gap));
    b.say('clank', ...range(shelves, (one) => first + one * gap + 850));
    b.voice('meow4', first + 300, 0.900, 0.350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#9cc0d4, #c4dce8 80%)');
    const [finds, twists, opens, summer, wasp, swims] = [400, 1700, 2700, 2900, 4600, 6600];
    // The back of a cold white box in November. Everything else has gone in the bag.
    for (const y of [0.300, 0.620]) p.prop('', mid, w * 1.020, h * 0.018, p.floor - h * y).style.cssText += `;background:#fff;border:2.500px solid ${L};box-sizing:border-box;z-index:1`;
    p.prop('', mid, w * 1.020, h * 0.070).style.cssText += `;background:#f4fafc;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const jx = phone ? w * 0.640 : mid + h * 0.180;
    const js = h * (phone ? 0.360 : 0.440);
    const ground = p.floor - h * 0.055;
    const far = Math.hypot(w, h);
    const [ox, oy] = [jx, ground - js * 0.560];
    // Out it comes: salt, warm, and far too big for the jar.
    const beach = p.prop(`<svg viewBox="0 0 ${w.toFixed(0)} ${p.floor.toFixed(0)}" style="display:block;width:100%;height:100%" aria-hidden="true"><defs><linearGradient id="d1115-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4cb4f0"/><stop offset="1" stop-color="#d4f4fc"/></linearGradient></defs><path d="M0 0 H${w} V${p.floor} H0 Z" fill="url(#d1115-sky)"/><circle cx="${w * 0.200}" cy="${p.floor - h * 0.720}" r="${h * 0.085}" fill="#fff0a4"/><path d="M0 ${p.floor - h * 0.420} H${w} V${p.floor} H0 Z" fill="#2c94c8"/><path d="M0 ${p.floor - h * 0.340} q${w * 0.060} -8 ${w * 0.120} 0 M${w * 0.300} ${p.floor - h * 0.380} q${w * 0.050} -7 ${w * 0.100} 0 M${w * 0.620} ${p.floor - h * 0.350} q${w * 0.060} -8 ${w * 0.120} 0" fill="none" stroke="#a4e4f8" stroke-width="4" stroke-linecap="round"/><path d="M0 ${p.floor - h * 0.250} C${w * 0.250} ${p.floor - h * 0.300} ${w * 0.500} ${p.floor - h * 0.210} ${w} ${p.floor - h * 0.280} V${p.floor} H0 Z" fill="#fff"/><path d="M0 ${p.floor - h * 0.230} C${w * 0.250} ${p.floor - h * 0.280} ${w * 0.500} ${p.floor - h * 0.190} ${w} ${p.floor - h * 0.260} V${p.floor} H0 Z" fill="#fce0a4"/></svg>`, mid, w, p.floor);
    beach.style.zIndex = '2';
    const hold = (r: number) => `circle(${r.toFixed(0)}px at ${ox.toFixed(0)}px ${oy.toFixed(0)}px)`;
    beach.animate([{ clipPath: hold(js * 0.200), opacity: 0, offset: 0 }, { clipPath: hold(js * 0.200), opacity: 0, offset: opens / 10000 }, { clipPath: hold(js * 0.300), opacity: 1, offset: summer / 10000, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' }, { clipPath: hold(far * 1.150), opacity: 1, offset: (summer + 1500) / 10000 }, { clipPath: hold(far * 1.150), opacity: 1, offset: 1 }], { duration: 10000, fill: 'both' });
    const pale = p.prop(`<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff4b4 0 25%, #fff4b400 70%)"></div>`, jx, js * 1.800, js * 1.800, oy + js * 0.900);
    pale.style.zIndex = '3';
    pale.style.transformOrigin = '50% 50%';
    track(pale, [[opens, { o: 0, s: 0.300 }], [opens + 300, { o: 1, s: 1 }], [summer + 1500, { o: 0, s: 1.800 }]]);
    const jar = p.prop(svg('0 0 100 130', `<path d="M26 26 H74 C88 34 92 44 92 58 V112 C92 122 86 127 76 127 H24 C14 127 8 122 8 112 V58 C8 44 12 34 26 26 Z" fill="#d4f0f8" fill-opacity="0.550" ${S}/><path d="M12 74 C30 64 48 82 66 72 C76 68 84 70 88 72 V110 C88 120 82 123 74 123 H26 C18 123 12 120 12 110 Z" fill="#2c94c8" opacity="0.850"/><path d="M12 98 C34 88 60 100 88 92 V110 C88 120 82 123 74 123 H26 C18 123 12 120 12 110 Z" fill="#fce0a4"/><circle cx="66" cy="52" r="9" fill="#fff0a4"/><path d="M18 56 C18 46 22 42 27 38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M24 80 H60 V104 H24 Z" fill="#fffaf0" ${S}/><path d="M42 85 V99 M35 88 L49 96 M49 88 L35 96" stroke="#f0943c" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="92" r="4" fill="#fcc43c"/>`), jx, js * 0.769, js, ground);
    jar.style.zIndex = '5';
    track(jar, [[0, { o: 1, s: 0.700, x: phone ? 0 : h * 0.150, y: -h * 0.040 }], [finds, { s: 0.700 }, SOFT], [finds + 700, { s: 1, x: 0, y: 0 }], ...range(8, (one): Key => [twists + one * 110, { r: one % 2 ? 2 : -2 }]), [opens, { r: 0 }, OUT], [opens + 100, { sy: 0.940 }, SOFT], [opens + 260, { sy: 1 }], [swims, { r: 0, y: 0 }]]);
    const lid = p.prop(svg('0 0 70 26', `<path d="M4 4 H66 V22 H4 Z" fill="#e8747c" ${S}/><path d="M14 4 V22 M24 4 V22 M34 4 V22 M44 4 V22 M54 4 V22" stroke="#b44c5c" stroke-width="2.400"/>`), jx, js * 0.460, js * 0.171, ground - js * 0.790);
    lid.style.zIndex = '6';
    track(lid, [[0, { o: 1, s: 0.700, x: phone ? 0 : h * 0.150, y: -h * 0.040 + js * 0.790 * 0.300 }], [finds, { s: 0.700 }, SOFT], [finds + 700, { s: 1, x: 0, y: 0 }], ...range(8, (one): Key => [twists + one * 110, { r: one % 2 ? 3 : -3, y: -one * h * 0.002, sx: one % 2 ? 0.960 : 1 }]), [opens, { sx: 1, r: 0 }, OUT], [opens + 450, { y: -h * 0.420, x: h * 0.160, r: 300 }, IN], [opens + 1000, { y: js * 0.770, x: h * 0.340, r: 540 }]]);
    const tall = h * (phone ? 0.420 : 0.500);
    const cx = phone ? w * 0.290 : mid - h * 0.260;
    const paint = 1;
    const coat = catCoat(paint);
    const SCARF = `<path d="M13 32 C20 37 30 37 37 32 L38 38 C30 43 20 43 12 38 Z M13 39 L19 41 L17 55 L11 53 Z" fill="#e8545c" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`;
    const HAT = `<path d="M6 9 C14 14 36 14 44 9 C40 5 36 6 34 6 C33 -4 17 -4 16 6 C14 6 10 5 6 9 Z" fill="#fce494" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M16 6 C22 9 28 9 34 6" fill="none" stroke="#e8747c" stroke-width="2.400"/>`;
    const SHADES = `<path d="M13 16 H37 L35.500 23 C33 26 28 25 26.500 20 H23.500 C22 25 17 26 14.500 23 Z" fill="${L}" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M17 18 l3 4 M31 18 l3 4" stroke="#8cc4e4" stroke-width="1.500" stroke-linecap="round"/>${HAT}`;
    const ICE = `<path d="M-5 -2 H5 L0 14 Z" fill="#e8b46c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M-7 -2 C-8 -12 8 -12 7 -2 Z" fill="#f8a4b4" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>`;
    const make = (mood: 'calm' | 'happy' | 'scared', extra: string, front: 'left' | null) => { const el = p.prop(catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up', front ? { front } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}</svg>`), cx, tall * 0.780, tall, ground + h * 0.012); el.style.zIndex = '7'; return el; };
    const [cold, turning, ducks, basks] = [make('calm', SCARF, null), make('calm', SCARF + catHold(coat, '', [[1, [51, 25]]] as never), 'left'), make('scared', HAT, null), make('happy', SHADES + catHold(coat, `<g transform="translate(45 34)">${ICE}</g>`, [[1, [45, 38]]] as never), 'left')];
    const show = (el: HTMLElement, spans: readonly (readonly [number, number])[], moves: Key[] = []) => { const keys: Key[] = spans[0]![0] > 0 ? [[0, { o: 0 }]] : []; for (const [from, to] of spans) { if (from) keys.push([from, { o: 0 }]); keys.push([from + 1, { o: 1 }], ...moves.filter(([at]) => at > from + 1 && at < to)); if (to < 10000) keys.push([to, { o: 1 }], [to + 1, { o: 0 }]); } track(el, keys); };
    show(cold!, [[0, twists - 100]], [[finds, { r: 0 }, SOFT], [finds + 700, { r: 5 }]]);
    show(turning!, [[twists - 100, summer + 400]], range(8, (one): Key => [twists + one * 110, { r: one % 2 ? 4 : -2 }, SOFT]));
    const [dives, calms] = [wasp + 900, wasp + 1700];
    show(basks!, [[summer + 400, dives], [calms, 10000]], [[summer + 650, { y: -h * 0.030 }, IN], [summer + 800, { y: 0 }], ...range(5, (one): Key => [calms + 300 + one * 500, { r: one % 2 ? 3 : -3 }, SOFT])]);
    show(ducks!, [[dives, calms]], [[dives + 150, { sy: 0.860 }], ...range(6, (one): Key => [dives + 200 + one * 80, { x: one % 2 ? 3 : -3 }]), [calms - 60, { x: 0, sy: 1 }]]);
    const buzz = p.prop(svg('0 0 60 44', `<path d="M26 18 C14 2 26 -4 32 14 M34 16 C34 -2 48 0 40 18" fill="#fff" fill-opacity="0.850" ${S}/><path d="M12 26 C14 12 44 10 48 24 C50 36 20 42 12 26 Z" fill="#fcc43c" ${S}/><path d="M22 16 C20 24 22 32 25 37 M32 14 C31 24 32 32 34 36" fill="none" stroke="${L}" stroke-width="5"/><path d="M12 26 L4 28" ${S}/><circle cx="43" cy="22" r="2.600" fill="${L}"/><path d="M46 14 q4 -6 8 -4" fill="none" ${S}/>`), jx, h * 0.090, h * 0.066, ground - js * 0.800);
    buzz.style.zIndex = '8';
    const home = { x: cx - jx, y: -(tall * 0.720 - js * 0.800) };
    track(buzz, [[wasp - 600, { o: 0, y: js * 0.200, x: 0 }], [wasp - 599, { o: 1, s: 0.500 }, SOFT], [wasp - 200, { y: -h * 0.120, s: 1 }], ...range(11, (one): Key => { const turn = one * 1.150; const part = Math.min(1, one / 5); return [wasp + one * 170, { x: home.x * part + Math.cos(turn) * h * 0.150, y: home.y * part + Math.sin(turn) * h * 0.080, r: one % 2 ? 12 : -12, ry: Math.sin(turn) > 0 ? 180 : 0 }]; }), [wasp + 2300, { x: w * 0.700, y: -h * 0.500, ry: 0 }], [wasp + 2301, { o: 0 }]]);
    const brolly = p.prop(svg('0 0 140 180', `<path d="M70 20 V176" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M70 20 V175" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M4 70 C8 -10 132 -10 136 70 C124 60 114 60 103 70 C92 60 82 60 70 70 C58 60 48 60 37 70 C26 60 16 60 4 70 Z" fill="#fff" ${S}/><path d="M37 70 C38 34 54 14 70 10 C86 14 102 34 103 70 C92 60 82 60 70 70 C58 60 48 60 37 70 Z" fill="#e8747c" ${S}/>`), phone ? w * 0.240 : mid - h * 0.480, h * 0.480, h * 0.617, ground + h * 0.006);
    brolly.style.zIndex = '4';
    track(brolly, [[summer + 700, { s: 0, r: -20, o: 1 }, OUT], [summer + 1050, { s: 1.080, r: 4 }, SOFT], [summer + 1250, { s: 1, r: -7 }]]);
    for (const [one, [x, inner]] of ([[phone ? 0.880 : 0.860, `<path d="M8 30 H52 L46 60 H14 Z" fill="#4c9cd4" ${S}/><path d="M8 30 C12 2 48 2 52 30" fill="none" ${S}/>`], [phone ? 0.500 : 0.700, `<path d="M30 6 L37 22 L55 23 L41 35 L46 53 L30 43 L14 53 L19 35 L5 23 L23 22 Z" fill="#fc9c5c" ${S}/>`]] as const).entries()) { const el = p.prop(svg('0 0 60 64', inner), w * x, h * 0.090, h * 0.096, p.floor - h * (one ? 0.012 : 0.030)); el.style.zIndex = '8'; track(el, [[summer + 1000 + one * 200, { s: 0, o: 1 }, OUT], [summer + 1200 + one * 200, { s: 1.200 }, SOFT], [summer + 1350 + one * 200, { s: 1 }]]); }
    p.say('hum', 100);
    p.say('squeak', twists + 100, twists + 450, twists + 750);
    p.say('pop', opens);
    p.say('splash', summer + 500, summer + 2200, swims, swims + 1600);
    p.say('burner', wasp - 200, wasp + 500);
    p.say('coin', opens + 1000);
    p.voice('meow4', dives + 50, 1.200, 0.450);
    p.voice('purr', swims + 400, 1, 0.500);
  }],
  show: { shapes: ['star', 'dot', 'heart'], colors: ['#fcc43c', '#4cb4f0', '#e8747c', '#fff0a4'] },
};
export default day;
