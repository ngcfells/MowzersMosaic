/** Carl Sagan Day: the tiles are pressed together, glow, burst, and are scattered as new stars; a pale dot in a sunbeam comes nearer, and on it a cat looks up. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#1c2444';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const STARS = ['#fff', '#fcecac', '#fcc48c', '#a4d4fc', '#fcb4c4'];
const STAR = (tone: string) => `<svg viewBox="0 0 40 40" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M20 1 L24 16 L39 20 L24 24 L20 39 L16 24 L1 20 L16 16 Z" fill="${tone}"/><circle cx="20" cy="20" r="6" fill="#fff"/></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [darkens, falls, tight, bursts, ends] = [80, 700, 2300, 2900, 4800];
    const space = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    space.style.cssText += ';background:radial-gradient(circle, #2c2c6c, #0c0c28);z-index:1';
    track(space, [[darkens, { o: 0 }], [darkens + 700, { o: 1 }], [ends, { o: 1 }], [5450, { o: 0 }]]);
    const most = Math.hypot(width / 2, height / 2);
    const core = Math.min(width, height) * 0.170;
    // Iron, salt, the calcium of a tooth: all of it has been in the middle of one of these, once.
    for (const tile of b.tiles) {
      const own = b.random();
      const far = Math.hypot(tile.dx, tile.dy) / most;
      const spin = Math.atan2(tile.dy, tile.dx);
      const place = (turn: number, reach: number) => ({ x: Math.cos(spin + turn) * reach - tile.dx, y: Math.sin(spin + turn) * reach - tile.dy });
      const at = falls + (1 - far) * 300;
      const dist = Math.hypot(tile.dx, tile.dy);
      const heat = cover(tile, 'inset:0;background:#fcb45c;border-radius:4px');
      track(heat, [[at + 500, { o: 0 }], [tight + 200, { o: 0.950 }], [bursts, { o: 1 }], [bursts + 60, { o: 0 }]]);
      const star = cover(tile, 'inset:4%', STAR(STARS[Math.floor(own * 5)]!));
      track(star, [[bursts, { o: 0 }], [bursts + 60, { o: 1 }]]);
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: bursts, duration: 60, fill: 'both' }));
      const angle = own * Math.PI * 2 + spin;
      const reach = 0.150 + ((own * 7.310) % 1) * 0.850;
      const to = { x: Math.cos(angle) * b.view.width * 0.560 * reach - tile.dx, y: Math.sin(angle) * b.view.height * 0.540 * reach - tile.dy };
      const twinkle = bursts + 900 + own * 400;
      track(tile.el, [[at, { x: 0, y: 0, r: 0, s: 1 }, IN], [at + 550, { ...place(0.600, dist * 0.650), r: 60, s: 0.800 }, 'linear'], [at + 950, { ...place(1.500, dist * 0.330), r: 150, s: 0.600 }, 'linear'], [tight, { ...place(2.800, core * far), r: 300, s: 0.420 }], [tight + 300, { ...place(3.400, core * far * 0.800), s: 0.380 }, IN], [bursts, { ...place(3.800, core * far * 0.350), s: 0.250, r: 400 }, OUT], [bursts + 850, { x: to.x, y: to.y, s: 0.500 + own * 0.350, r: 400 + own * 180 }], [twinkle, { s: 0.350 }, SOFT], [twinkle + 300, { s: 0.500 + own * 0.400 }, SOFT], [ends, { s: 0.450 }], [ends + 500, { s: 0, o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    const sun = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff 0 20%, #fcdc84 36%, #fc9c4c80 52%, #fc7c3c00 70%)"></div>', b.mid.x, b.mid.y, Math.min(width, height) * 1.300);
    sun.style.zIndex = '5';
    track(sun, [[falls + 900, { s: 0, o: 0.900 }], [tight, { s: 0.420 }], ...range(3, (one): Key => [tight + 120 + one * 130, { s: one % 2 ? 0.400 : 0.480 }]), [bursts - 40, { s: 0.250 }, OUT], [bursts + 450, { s: 1.900, o: 0.850 }, SOFT], [bursts + 1200, { s: 2.300, o: 0 }]]);
    b.say('hum', falls, falls + 700);
    b.say('servo', tight);
    b.say('boom', bursts);
    b.say('jingle', bursts + 700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c0c24, #141838)');
    const [looks, nears, grows, lands, sees] = [300, 1700, 3200, 5200, 6900];
    for (const one of range(phone ? 34 : 70, (index) => index)) { const s = h * (0.008 + (one % 4) * 0.004); const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#fff"/></svg>', ((one * 0.755) % 1) * w, s, s, p.floor - h * (0.030 + ((one * 0.570) % 1) * 0.960)); star.style.zIndex = '2'; const [dx, dy] = [((one * 0.755) % 1) * w - mid, h * (0.500 - (0.030 + ((one * 0.570) % 1) * 0.960))]; track(star, [[nears, { x: 0, y: 0, o: 0.850 }, IN], [lands, { x: dx * 0.180, y: dy * 0.180, o: 0.850 }], [sees + (one % 9) * 130, { s: 1 }, SOFT], [sees + 300 + (one % 9) * 130, { s: 1.700 }, SOFT], [sees + 600 + (one % 9) * 130, { s: 1 }]]); }
    // From very far off, in a stripe of light that is only a scratch on the lens.
    const cx = phone ? w * 0.560 : mid + h * 0.120;
    const cy = p.floor - h * 0.480;
    for (const [one, [dx, tint, wide]] of ([[-0.300, '#c49c6c', 0.110], [0, '#dcb484', 0.130], [0.340, '#8c9c7c', 0.090]] as const).entries()) { const beam = p.prop('', cx + dx * h, h * wide, h * 1.700, p.floor + h * 0.350); beam.style.cssText += `;background:linear-gradient(90deg, ${tint}00, ${tint}90 50%, ${tint}00);z-index:1;rotate:12deg`; track(beam, [[looks, { o: 0 }], [looks + 900 + one * 200, { o: 0.900 }], [grows + 600, { o: 0.900 }], [lands, { o: 0 }]]); }
    const gs = h * 0.800;
    const globe = p.prop(svg('0 0 200 200', `<defs><clipPath id="d1109-globe"><circle cx="100" cy="100" r="95"/></clipPath></defs><circle cx="100" cy="100" r="96" fill="#5ca8ec"/><g clip-path="url(#d1109-globe)"><g fill="#7cbc6c"><path d="M20 40 C44 22 78 30 76 50 C92 56 82 74 66 76 C62 90 50 92 46 80 C30 78 8 58 20 40 Z M58 98 C76 90 94 104 88 122 C84 144 70 164 62 158 C54 142 46 112 58 98 Z M126 34 C156 20 206 26 220 44 C232 62 206 80 190 76 C182 92 168 90 164 76 C148 80 124 62 126 34 Z M130 84 C150 76 168 90 162 108 C160 130 146 146 138 138 C132 122 118 98 130 84 Z"/></g><path d="M10 72 C50 60 80 84 120 72 C150 64 180 76 200 70 M0 128 C40 140 70 120 110 134 C150 146 180 128 204 136" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.700"/></g>`), cx, gs, gs, cy + gs / 2);
    globe.style.zIndex = '3';
    globe.style.transformOrigin = '50% 50%';
    const halo = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #a4d4fc 0 52%, #a4d4fc00 70%)"></div>', cx, gs * 1.400, gs * 1.400, cy + gs * 0.700);
    halo.style.zIndex = '2';
    halo.style.transformOrigin = '50% 50%';
    for (const el of [halo, globe]) track(el, [[looks, { s: 0.012, o: 0 }], [looks + 700, { o: 1 }], ...range(3, (one): Key => [looks + 800 + one * 200, { s: one % 2 ? 0.012 : 0.020 }, SOFT]), [nears, { s: 0.014 }, IN], [grows, { s: 0.110, r: 0 }, IN], [lands - 700, { s: 0.900, r: 14 }, IN], [lands, { s: 2.600, r: 22, y: h * 0.500, o: 1 }], [lands + 250, { o: 0 }]]);
    const ring = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="none" stroke="#fff" stroke-width="2.600" stroke-dasharray="8 7"/></svg>', cx, h * 0.120, h * 0.120, cy + h * 0.060);
    ring.style.zIndex = '4';
    ring.style.transformOrigin = '50% 50%';
    track(ring, [[looks + 700, { o: 0, s: 1.800 }, OUT], [looks + 1100, { o: 0.900, s: 1, r: 40 }], [nears + 300, { r: 80, o: 0.900 }], [nears + 700, { o: 0 }]]);
    // Everyone one has ever heard of is on it. This one has not been heard of yet. It has a cushion.
    const hill = p.prop('<svg viewBox="0 0 400 140" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 140 V96 C80 26 320 26 400 96 V140 Z" fill="#34644c" stroke="#1c2444" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M0 140 V112 C90 52 310 52 400 112 V140 Z" fill="#3c7454"/></svg>', mid, Math.max(w * 1.100, h * 1.500), h * 0.340);
    hill.style.zIndex = '5';
    const topY = p.floor - h * 0.340 * 0.660;
    const tall = h * (phone ? 0.290 : 0.330);
    const tree = p.prop(svg('0 0 80 120', `<path d="M36 118 L38 70 H44 L46 118 Z" fill="#6c4c3c" ${S}/><path d="M40 6 C16 4 6 24 14 36 C2 46 8 70 26 68 C34 78 50 78 56 68 C74 70 80 48 68 38 C76 22 62 4 40 6 Z" fill="#2c5444" ${S}/>`), phone ? w * 0.140 : mid - h * 0.560, h * 0.220, h * 0.330, topY + h * 0.060);
    tree.style.zIndex = '5';
    const scope = p.prop(svg('0 0 120 120', `<path d="M58 64 L38 116 M58 64 L80 116 M58 64 V112" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M20 76 L88 22 L100 36 L32 90 Z" fill="#dcb45c" ${S}/><path d="M86 16 L104 40 L112 34 L94 10 Z" fill="#f4dc94" ${S}/><path d="M14 80 L24 94 L32 88 L22 74 Z" fill="#8c6c3c" ${S}/>`), phone ? w * 0.820 : mid + h * 0.330, h * 0.250, h * 0.250, topY + h * 0.050);
    scope.style.zIndex = '6';
    const cat = p.prop(catSitSvg(5, 'calm'), phone ? w * 0.480 : mid, tall * 0.780, tall, topY + h * 0.014);
    const smiles = p.prop(catSitSvg(5, 'happy'), phone ? w * 0.480 : mid, tall * 0.780, tall, topY + h * 0.014);
    for (const el of [cat, smiles]) el.style.zIndex = '6';
    for (const el of [hill, tree, scope]) track(el, [[lands - 100, { y: h * 0.700, o: 1 }, OUT], [lands + 800, { y: 0 }]]);
    track(cat, [[lands - 100, { y: h * 0.700, r: 0 }, OUT], [lands + 800, { y: 0 }], [lands + 1100, { r: 0 }, SOFT], [lands + 1500, { r: -8, sy: 1.040 }], [sees, { o: 1 }], [sees + 1, { o: 0 }]]);
    track(smiles, [[sees, { o: 0, r: -8, sy: 1.040 }], [sees + 1, { o: 1 }], ...range(4, (one): Key => [sees + 500 + one * 650, { r: one % 2 ? -8 : -5 }, SOFT])]);
    const dot = p.prop(STAR('#fcecac'), phone ? w * 0.300 : mid - h * 0.260, h * 0.070, h * 0.070, p.floor - h * 0.730);
    dot.style.zIndex = '4';
    dot.style.transformOrigin = '50% 50%';
    track(dot, [[sees - 300, { s: 0, o: 1 }, OUT], [sees + 100, { s: 1.300, r: 45 }, SOFT], ...range(4, (one): Key => [sees + 500 + one * 550, { s: one % 2 ? 1.300 : 0.800, r: 45 + one * 20 }, SOFT])]);
    p.say('hum', looks + 300, nears);
    p.say('beam', looks + 1000);
    p.say('whoosh', grows + 600, lands - 500);
    p.say('jingle', sees);
    p.voice('trill1', sees + 400, 0.900, 0.450);
  }],
  show: { shapes: ['star', 'spark', 'dot'], colors: ['#a4d4fc', '#fcecac', '#fff', '#fcb4c4'] },
};
export default day;
