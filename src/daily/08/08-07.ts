/** Lighthouse Day: a beam sweeps round, and where it has passed there is only dark water; a keeper cat climbs the winding stair with a lamp, and the storm sits down like a dog. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [lights, turns, ends, goes] = [500, 1100, 4300, 4800];
    const sea = b.prop(`<svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H200 V300 H0 Z" fill="#14305c"/>${range(40, (one) => `<path d="M${(((one * 0.755) % 1) * 180).toFixed(0)} ${(((one * 0.570) % 1) * 290 + 6).toFixed(0)} q5 -5 10 0 t10 0" fill="none" stroke="#2c5490" stroke-width="2.400" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`, b.mid.x, b.mid.y, width, height, true);
    sea.style.zIndex = '1';
    track(sea, [[lights, { o: 0 }], [lights + 300, { o: 1 }], [goes, { y: 0 }, IN], [5560, { y: b.view.height }]]);
    const first = -20;
    const angleAt = (time: number) => first + Math.max(0, (time - turns) / (ends - turns)) * 372;
    for (const tile of b.tiles) {
      const own = b.random();
      const angle = (((Math.atan2(tile.dx, -tile.dy) * 180) / Math.PI - first) % 360 + 360) % 360;
      const near = Math.hypot(tile.dx, tile.dy) < b.size * 1.300;
      const at = near ? goes - 60 : turns + (angle / 372) * (ends - turns);
      // Lit; and then it is as if there had never been anything there.
      tile.el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(0.450)' }], { delay: lights - 300, duration: 400, fill: 'both' });
      tile.el.animate([{ filter: 'brightness(0.450)' }, { filter: 'brightness(1.900) sepia(0.500)', offset: 0.300 }, { filter: 'brightness(0.450)' }], { delay: Math.max(lights + 120, at - 220), duration: 420, fill: 'forwards' });
      track(tile.el, [[at, { y: 0, o: 1 }, SOFT], [at + 200, { y: -b.size * 0.120, r: own * 16 - 8 }, IN], [at + 560, { y: b.size * 0.700, s: 0.600, r: own * 50 - 25, o: 0 }]]);
    }
    const long = Math.hypot(width, height) * 0.620;
    const beam = b.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="d0807-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffbd0"/><stop offset="1" stop-color="#ffe88c" stop-opacity="0.150"/></linearGradient></defs><path d="M46 100 H54 L100 0 H0 Z" fill="url(#d0807-beam)"/></svg>', b.mid.x, b.mid.y - long / 2, long * 0.420, long);
    beam.style.zIndex = '5';
    beam.style.transformOrigin = '50% 100%';
    track(beam, [[lights, { o: 0, r: first }], [lights + 90, { o: 0.800 }], [lights + 180, { o: 0.200 }], [lights + 300, { o: 0.900 }], [turns, { r: first }], [ends, { r: angleAt(ends) }], [ends + 160, { o: 0.900 }], [ends + 300, { o: 0 }]]);
    const tower = b.prop(svg('0 0 60 60', `<circle cx="30" cy="30" r="28" fill="#fff" stroke="#24344c" stroke-width="3"/><circle cx="30" cy="30" r="21" fill="#e8504c" stroke="#24344c" stroke-width="2.600"/><circle cx="30" cy="30" r="13" fill="#fff8c4" stroke="#24344c" stroke-width="2.600"/><circle cx="30" cy="30" r="6" fill="#ffd84c"/>`), b.mid.x, b.mid.y, b.size * 2.200);
    tower.style.zIndex = '6';
    track(tower, [[lights - 380, { s: 0 }, OUT], [lights - 80, { s: 1.120 }, SOFT], [lights, { s: 1 }], [goes, { y: 0 }, IN], [5560, { y: b.view.height }]]);
    b.say('hum', lights, 2000, 3500);
    b.say('splash', 1700, 2700, 3700);
    b.say('horn', turns + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#1c2440, #3c4c74)');
    const [climbs, lit, sits] = [500, 5200, 6300];
    const calm = p.sky('linear-gradient(#34508c, #f4b48c)');
    calm.style.isolation = 'isolate';
    track(calm, [[lit, { o: 0 }, SOFT], [sits + 1200, { o: 1 }]]);
    const L = '#141c30';
    const span = Math.min(w, h * 1.500);
    const x = mid - span * (phone ? 0.250 : 0.260);
    // The tower, cut open as a cake is: nobody would believe the stair otherwise.
    const wide = h * 0.270;
    const wallTop = p.floor - h * 0.680;
    const wallFoot = p.floor - h * 0.080;
    const high = wallFoot - wallTop;
    const flights = 5;
    const stairs = range(flights, (one) => { const [y0, y1] = [100 - (one * 100) / flights, 100 - ((one + 1) * 100) / flights]; const way = one % 2 ? -1 : 1; const [x0, x1] = [50 - way * 28, 50 + way * 28]; return `<path d="M${x0} ${y0} ${range(6, (step) => `H${(x0 + ((x1 - x0) * (step + 1)) / 6).toFixed(1)} V${(y0 + ((y1 - y0) * (step + 1)) / 6).toFixed(1)}`).join(' ')}" fill="none" stroke="#a8b4cc" stroke-width="3.400" vector-effect="non-scaling-stroke"/>`; }).join('');
    const tower = p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12 0 H88 L98 100 H2 Z" fill="#f4f0e8" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M8.500 34 L10.500 17 H89.500 L91.500 34 Z M5 68 L7 51 H93 L95 68 Z" fill="#e8504c"/><path d="M19 2 H81 L88 100 H12 Z" fill="#4c587c" stroke="${L}" stroke-width="2" vector-effect="non-scaling-stroke"/>${stairs}</svg>`, x, wide, high, wallFoot);
    tower.style.zIndex = '3';
    p.prop(svg('0 0 200 60', `<path d="M4 58 C10 30 40 14 70 16 C100 4 150 10 172 30 C190 36 198 48 196 58 Z" fill="#54607c" stroke="${L}" stroke-width="3"/><path d="M50 34 l14 -6 M110 26 l16 4 M150 44 l14 2" stroke="#34405c" stroke-width="4" stroke-linecap="round"/>`), x, h * 0.560, h * 0.168, p.floor - h * 0.010).style.zIndex = '2';
    const room = p.prop(svg('0 0 100 90', `<path d="M10 78 H90 V88 H10 Z" fill="#24344c" stroke="${L}" stroke-width="2.600"/><path d="M20 34 H80 V78 H20 Z" fill="#2c3c64" stroke="${L}" stroke-width="3"/><path class="glow" d="M20 34 H80 V78 H20 Z" fill="#fff4a4" stroke="${L}" stroke-width="3" opacity="0"/><path d="M40 34 V78 M60 34 V78" stroke="${L}" stroke-width="2.400"/><path d="M12 36 C20 10 40 8 50 4 C60 8 80 10 88 36 Z" fill="#e8504c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="4" r="3.600" fill="#ffd84c" stroke="${L}" stroke-width="2"/>`), x, wide * 0.900, wide * 0.810, wallTop + 3);
    room.style.zIndex = '4';
    room.querySelector('.glow')!.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.300 }, { opacity: 1 }], { delay: lit, duration: 420, fill: 'both' });
    // Round and round, that is: to and fro.
    const tall = high * 0.250;
    const coat = catCoat(MOWZER);
    const hat = '<path d="M14 11 C14 2 20 -1 25 -1 C30 -1 36 2 36 11 Z" fill="#ffc83c" stroke="#6c4c04" stroke-width="1.700"/><path d="M9 12 C18 7 32 7 41 12 C34 15 16 15 9 12 Z" fill="#ffc83c" stroke="#6c4c04" stroke-width="1.700" stroke-linejoin="round"/>';
    const lamp = '<path d="M40 26 C40 20 50 20 50 26" fill="none" stroke="#24304c" stroke-width="1.600"/><circle cx="45" cy="34" r="13" fill="#ffe88c" opacity="0.450"/><path d="M40 26 H50 L52 41 H38 Z" fill="#fff4a4" stroke="#24304c" stroke-width="1.700" stroke-linejoin="round"/><path d="M45 31 C48 35 47 38 45 38 C43 38 42 35 45 31 Z" fill="#ff9c2c"/>';
    const keeper = p.prop(catSitSvg(MOWZER, 'calm', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${hat}${catHold(coat, lamp, [[1, [45, 25]]])}</svg>`), x, tall * 0.780, tall, wallFoot);
    keeper.style.zIndex = '5';
    const each = (lit - 300 - climbs) / flights;
    const reach = wide * 0.200;
    track(keeper, [[climbs, { x: -reach, y: 0 }], ...range(flights, (one): Key[] => { const way = one % 2 ? -1 : 1; return range(6, (step): Key => [climbs + one * each + ((step + 1) / 6) * each * 0.940, { x: way * (-reach + (2 * reach * (step + 1)) / 6), y: -((one + (step + 1) / 6) / flights) * high * 0.920, r: step % 2 ? 3 : -3 }, SOFT]); }).flat(), [lit - 260, { r: 0 }], [lit - 200, { o: 1 }], [lit - 120, { y: -high * 0.980, o: 0 }]]);
    const spin = p.prop(`<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="d0807-ray" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8c4"/><stop offset="1" stop-color="#fff8c4" stop-opacity="0"/></linearGradient></defs><path d="M0 26 V34 L200 60 V0 Z" fill="url(#d0807-ray)"/></svg>`, x + h * 0.650, h * 1.300, h * 0.260, wallTop - wide * 0.270 + h * 0.130);
    spin.style.zIndex = '3';
    spin.style.transformOrigin = '0 50%';
    track(spin, [[lit + 200, { o: 0, sx: 0.300 }], [lit + 400, { o: 0.900, sx: 1, r: 0 }, SOFT], [sits - 200, { r: 9 }, SOFT], [sits + 1200, { r: 13 }, SOFT], [9900, { r: 9 }]]);
    // The storm: all bark. It has been wanting somebody to look at it.
    const cloudX = mid + span * (phone ? 0.210 : 0.200);
    const stormY = p.floor - h * 0.340;
    const wild = p.prop(svg('0 0 200 130', `<path d="M30 96 C4 96 0 62 26 58 C22 28 58 16 74 34 C88 6 138 10 138 40 C166 28 196 52 178 76 C188 92 170 102 156 98 Z" fill="#4c5470" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M66 56 L84 64 M128 56 L110 64" stroke="${L}" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="72" r="5" fill="#ffe05c"/><circle cx="114" cy="72" r="5" fill="#ffe05c"/><path d="M76 88 l8 -6 l8 6 l8 -6 l8 6 l8 -6" fill="none" stroke="${L}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`), cloudX, h * 0.620, h * 0.400, stormY);
    wild.style.zIndex = '4';
    track(wild, [...range(12, (one): Key => [one * 480, { x: (one % 2 ? 1 : -1) * h * 0.030, y: one % 3 ? 0 : -h * 0.030, r: one % 2 ? 2 : -2 }, SOFT]), [lit + 500, { x: 0, y: 0, r: 0 }, SOFT], [sits, { sx: 1.080, sy: 0.880 }], [sits + 200, { sx: 0.700, sy: 1.050, o: 1 }], [sits + 201, { o: 0 }]]);
    for (const one of range(phone ? 18 : 34, (index) => index)) { const drop = p.prop('<svg viewBox="0 0 10 30" aria-hidden="true"><path d="M8 1 L2 29" stroke="#a8c4e8" stroke-width="2.600" stroke-linecap="round"/></svg>', w * ((one * 0.755) % 1), h * 0.016, h * 0.050, p.floor - h * 0.900); drop.style.zIndex = '1'; const from = -(one % 9) * 100; drop.firstElementChild!.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${-h * 0.170}px, ${h * 0.950}px)` }], { duration: 900, delay: from, iterations: Infinity }); track(drop, [[0, { o: 1 }], [sits - 500, { o: 1 }], [sits, { o: 0 }]]); }
    for (const at of [1300, 3300]) { const bolt = p.prop(svg('0 0 40 80', '<path d="M24 2 L6 42 H18 L12 78 L36 32 H22 L32 2 Z" fill="#ffe05c" stroke="#8c6c04" stroke-width="2.600" stroke-linejoin="round"/>'), cloudX + (at > 2000 ? h * 0.120 : -h * 0.060), h * 0.120, h * 0.240, stormY + h * 0.200); bolt.style.zIndex = '3'; track(bolt, [[at - 1, { o: 0 }], [at, { o: 1 }], [at + 90, { o: 0.100 }], [at + 160, { o: 1 }], [at + 420, { o: 0 }]]); p.say('boom', at + 60); }
    // Sit. And it did.
    const good = p.prop(svg('0 0 160 190', `<g class="wag" style="transform-origin:128px 160px"><path d="M122 164 C146 170 160 150 152 132 C148 122 136 126 138 136" fill="#c4d0e8" stroke="${L}" stroke-width="4" stroke-linejoin="round"/></g><path d="M44 184 C22 184 20 160 34 150 C28 128 44 106 62 104 H98 C118 106 132 130 126 150 C140 162 136 184 116 184 Z" fill="#c4d0e8" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M62 184 V150 M98 184 V150" stroke="${L}" stroke-width="3.600" stroke-linecap="round"/><path d="M36 48 C30 26 58 12 72 24 C84 8 118 16 116 40 C138 46 138 78 120 84 C118 108 92 114 80 106 C66 116 40 106 40 86 C20 80 18 54 36 48 Z" fill="#dce4f4" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M36 44 C14 36 6 62 14 84 C22 92 34 84 38 66 Z M118 42 C140 34 150 62 142 84 C134 92 122 84 118 64 Z" fill="#8c9cc0" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><circle cx="62" cy="58" r="5" fill="${L}"/><circle cx="94" cy="58" r="5" fill="${L}"/><path d="M70 72 H86 L78 80 Z" fill="${L}"/><path d="M78 80 V86 M78 86 q-7 7 -13 1 M78 86 q7 7 13 1" fill="none" stroke="${L}" stroke-width="3.600" stroke-linecap="round"/><path d="M73 90 h11 v9 c0 7 -11 7 -11 0 Z" fill="#ff9cb0" stroke="${L}" stroke-width="2.600"/>`), cloudX, h * 0.400, h * 0.475, p.floor - h * 0.110);
    good.style.zIndex = '4';
    good.querySelector('.wag')!.animate([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(18deg)' }], { duration: 230, iterations: Infinity, direction: 'alternate' });
    track(good, [[sits + 200, { o: 0, sx: 1.300, sy: 0.700, y: -h * 0.120 }], [sits + 201, { o: 1 }, IN], [sits + 480, { y: 0, sx: 0.950, sy: 1.050 }, OUT], [sits + 580, { sx: 1.100, sy: 0.900 }, SOFT], [sits + 760, { sx: 1, sy: 1 }], [8200, { r: 0 }, SOFT], [8500, { r: 6 }, SOFT], [9300, { r: 6 }, SOFT], [9600, { r: 0 }]]);
    for (const row of [0, 1]) { const sea = p.prop(`<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 ${range(10, () => 'q10 -14 20 0 t20 0').join(' ')} V40 H0 Z" fill="${row ? '#1c3868' : '#2c5088'}" stroke="#5c84c0" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.300, h * (row ? 0.110 : 0.150)); sea.style.zIndex = row ? '6' : '2'; track(sea, [...range(20, (one): Key => { const rough = one * 500 < sits ? 1 : 0.300; return [one * 500, { x: (one % 2 ? 1 : -1) * h * 0.060 * rough, y: (one % 2 ? 0 : 1) * h * 0.030 * rough }, SOFT]; })]); }
    p.say('tok', ...range(14, (one) => climbs + 100 + one * 330));
    p.say('gust', 200, 2300, 4200);
    p.say('hum', lit);
    p.say('thud', sits + 480);
    p.say('squeak', sits + 1100, sits + 1500);
    p.voice('meow2', lit + 600, 0.900);
    p.voice('purr', 8700);
  }],
  show: { shapes: ['star', 'drop', 'dot'], colors: ['#fff4a4', '#e8504c', '#8cb0e8', '#fff'] },
};
export default day;
