/** Bathtub Party Day: the tub fills, someone else gets in, and with each guest more goes over the side; a bathtub sails out of the window with cats rowing with brushes, and it is a quiet sea. */
import { IN, OUT, SOFT, cover, range, sitAt, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catGrip, catHold, catSitSvg, dogCoat, dogFace, sitShoulder, type Spot } from '../../ui/pets';

const L = '#2c3450';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** The tub from the side, 300 x 150: a rolled rim, four feet that have seen a thing or two. */
const TUB = `<path d="M52 128 C40 130 36 146 50 147 H68 C74 138 72 128 66 124 Z M248 128 C260 130 264 146 250 147 H232 C226 138 228 128 234 124 Z" fill="#fcc43c" ${S}/><path d="M14 20 C16 90 40 134 92 134 H208 C260 134 284 90 286 20 Z" fill="#fff" ${S}/><path d="M34 40 C40 84 58 112 92 116" fill="none" stroke="#c4dcf0" stroke-width="9" stroke-linecap="round"/><path d="M8 8 H292 C300 8 300 26 292 26 H8 C0 26 0 8 8 8 Z" fill="#e4eef8" ${S}/>`;
const DUCK = `<path d="M8 40 C4 26 14 22 24 28 C24 10 50 4 54 22 C64 22 68 28 64 32 C60 34 56 34 54 34 C58 48 46 58 30 58 C16 58 10 50 8 40 Z" fill="#fcd43c" ${S}/><path d="M54 22 C64 20 70 27 64 32 C60 34 55 32 53 29 Z" fill="#f0943c" ${S}/><circle cx="44" cy="20" r="3" fill="${L}"/><path d="M18 40 C24 48 34 46 38 38" fill="none" ${S}/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [arrives, foams, guests, gap, ends] = [80, 700, 1700, 720, 4750];
    const tw = Math.min(width * 1.120, b.view.width * 0.960);
    const th = tw * 0.500;
    const foot = Math.min(b.view.height - 4, top + height + th * 0.120);
    const rim = foot - th * 0.890;
    const deep = Math.min(height * 0.520, rim - top * 0.500);
    const leaves: Key[] = [[ends, { y: 0 }, IN], [ends + 650, { y: b.view.height }]];
    const tub = b.prop(svg('0 0 300 150', TUB), b.mid.x, foot - th / 2, tw, th);
    tub.style.zIndex = '20';
    track(tub, [[arrives, { y: b.view.height }, OUT], [arrives + 500, { y: -8 }, SOFT], [arrives + 620, { y: 0 }], ...range(4, (one): Key[] => [[guests + one * gap + 330, { sy: 1 }, OUT], [guests + one * gap + 410, { sy: 0.960, sx: 1.020 }, SOFT], [guests + one * gap + 560, { sy: 1, sx: 1 }]]).flat(), ...leaves]);
    // Every tile is foam. The rule of baths is that what gets in is what gets out, only it is not the same thing.
    for (const [index, tile] of b.tiles.entries()) {
      const own = b.random();
      const suds = cover(tile, 'inset:-8%', svg('0 0 60 60', `<circle cx="30" cy="30" r="27" fill="#fff" fill-opacity="0.900" stroke="#8cb8dc" stroke-width="3"/><path d="M14 26 C15 18 21 13 28 12" fill="none" stroke="#c4e0f4" stroke-width="5" stroke-linecap="round"/><circle cx="42" cy="42" r="5" fill="#dceaf8"/>`));
      const at = foams + own * 350;
      track(suds, [[at, { o: 0, s: 0.300 }], [at + 30, { o: 1 }, OUT], [at + 240, { s: 1.150 }, SOFT], [at + 350, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 40, duration: 160, fill: 'forwards' });
      const part = (tile.y - top) / height;
      const heap = Math.cos((tile.dx / width) * Math.PI) ** 0.700;
      const goal = { x: -tile.dx * 0.060, y: rim + th * 0.100 - deep * (1 - part) * (0.250 + 0.750 * (Number.isFinite(heap) ? heap : 0)) - tile.y };
      const wave = index % 4;
      const out = guests + wave * gap + 330 + own * 130;
      const side = tile.dx + (own - 0.500) * width * 0.300 < 0 ? -1 : 1;
      track(tile.el, [[foams + 250, { x: 0, y: 0 }, SOFT], [foams + 900, { ...goal }], [out, { ...goal }, OUT], [out + 240, { x: goal.x + side * (tw * 0.500 - side * tile.dx) * 0.700, y: goal.y - deep * (0.300 + own * 0.400) }, IN], [out + 760, { x: goal.x + side * (tw * 0.560 - side * tile.dx + own * b.size * 3), y: foot - tile.y }, OUT], [out + 860, { sy: 0.300, sx: 1.500 }], [out + 960, { o: 0 }]]);
      tile.el.style.zIndex = String(12 + (tile.row % 4));
    }
    const hs = tw * 0.270;
    const dog = dogCoat(2);
    const wet = `stroke="${dog.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
    const DOG = svg('0 0 60 104', `<path d="M46 92 C58 92 60 80 54 72" fill="none" stroke="${dog.line}" stroke-width="7" stroke-linecap="round"/><path d="M46 92 C58 92 60 80 54 72" fill="none" stroke="${dog.fur}" stroke-width="4" stroke-linecap="round"/><path d="M18 40 C10 56 6 76 8 92 C9 101 51 101 52 92 C54 76 50 56 42 40 Z" fill="${dog.fur}" ${wet}/><path d="M20 66 V96 C20 102 30 102 30 96 V72 M40 66 V96 C40 102 30 102 30 96 V72" fill="${dog.fur}" ${wet}/>${dogFace(30, 28, 22, dog)}`);
    const seats = [-0.240, 0.320, 0.090, 0.120];
    for (const one of range(4, (index) => index)) {
      const at = guests + one * gap;
      const size = hs * [1, 0.800, 1, 1.350][one]!;
      const x = one === 3 ? b.mid.x + tw * 0.160 : b.mid.x + tw * seats[one]! - (one === 2 ? tw * 0.090 : 0);
      // Whole, all of them: what is not seen of them is in the tub.
      const y = rim - size * 0.240;
      const el = one === 1 ? b.prop(svg('0 0 72 62', DUCK), x, y, size, size * 0.900) : one === 3 ? b.prop(DOG, x, y + size * 0.400, size, size * 1.733) : sitAt(b, one, 'happy', x, y, size);
      el.style.zIndex = one === 3 ? '17' : '18';
      const side = one % 2 ? 1 : -1;
      track(el, [[at - 61, { o: 0 }], [at - 60, { x: side * b.view.width * 0.450, y: -b.view.height * 0.250, r: side * -40, o: 1 }, 'linear'], [at + 140, { x: side * tw * 0.160, y: -b.view.height * 0.420, r: 0 }, IN], [at + 340, { x: 0, y: size * 0.500 }, OUT], [at + 520, { y: -size * 0.100 }, SOFT], [at + 680, { y: 0 }], ...range(Math.max(0, Math.floor((ends - at - 900) / 240)), (beat): Key => [at + 800 + beat * 240, { r: (beat + one) % 2 ? 5 : -5, y: beat % 2 ? 0 : -size * 0.040 }, SOFT]), ...leaves.map(([time, pose, ease]): Key => [time, { ...pose, r: 0 }, ease as never])]);
      for (const drop of range(7, (index) => index)) { const bit = b.prop('<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M10 2 C17 13 18 18 17 22 C14 30 6 30 3 22 C2 18 3 13 10 2 Z" fill="#8cc8f0" stroke="#2c3450" stroke-width="2"/></svg>', x, rim, tw * 0.036, tw * 0.054); bit.style.zIndex = '19'; const angle = -Math.PI * (0.120 + drop * 0.127); track(bit, [[at + 330, { o: 0 }], [at + 331, { o: 1 }, OUT], [at + 600, { x: Math.cos(angle) * tw * 0.330, y: Math.sin(angle) * tw * 0.360 }, IN], [at + 950, { x: Math.cos(angle) * tw * 0.480, y: th * 0.400 }], [at + 951, { o: 0 }]]); }
    }
    b.say('bubble', foams, foams + 500);
    b.say('splash', ...range(4, (one) => guests + one * gap + 340));
    b.voice('meow1', guests + 500, 1.100, 0.400);
    b.say('squeak', guests + gap + 520);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#2c3c74, #7c84bc 58%, #e8b4b4 74%)');
    const [shakes, bursts, lands, rows] = [400, 1400, 2500, 3300];
    const sea = p.floor - h * 0.270;
    const moon = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff4d4"></div>', phone ? w * 0.700 : mid + h * 0.500, h * 0.190, h * 0.190, sea - h * 0.200);
    moon.style.zIndex = '0';
    for (const one of range(phone ? 14 : 30, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.010, h * 0.010, p.floor * (0.040 + ((one * 0.570) % 1) * 0.400)); star.style.zIndex = '0'; track(star, range(6, (beat): Key => [one * 60 + beat * 1500, { o: beat % 2 ? 1 : 0.350 }, SOFT])); }
    // Three waves, one behind another, and hardly that.
    for (const [one, [tone, up]] of ([['#5c6cac', 0.270], ['#4c5c9c', 0.170], ['#3c4c8c', 0.080]] as const).entries()) { const many = phone ? 5 : 12; const wave = p.prop(`<svg viewBox="0 0 ${many * 40} 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 8 ${range(many, () => 'q10 -9 20 0 t20 0').join(' ')} V60 H0 Z" fill="${tone}" stroke="${L}" stroke-width="2.500" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.300, h * up + 6, p.floor + 4); wave.style.zIndex = String(one ? 6 + one : 2); track(wave, range(7, (beat): Key => [beat * 1600, { x: (beat % 2 ? 1 : -1) * w * 0.050, y: beat % 2 ? 0 : h * 0.008 }, SOFT])); }
    const path = p.prop(svg('0 0 60 100', range(6, (one) => `<path d="M${30 - 6 - one * 3} ${8 + one * 16} H${30 + 6 + one * 3}" stroke="#fff4d4" stroke-width="5" stroke-linecap="round" opacity="0.700"/>`).join('')), phone ? w * 0.700 : mid + h * 0.500, h * 0.120, h * 0.200, sea + h * 0.210);
    path.style.zIndex = '3';
    // The house by the water, with one lit window, and it is the bathroom.
    const hw = phone ? w * 0.480 : h * 0.620;
    const house = p.prop(svg('0 0 200 300', `<path d="M-20 60 L90 -10 L196 66 L182 74 V300 H-20 Z" fill="#c47c6c" ${S}/><path d="M-20 60 L90 -10 L200 68 L190 82 L90 14 L-20 84 Z" fill="#5c4c6c" ${S}/><path d="M46 118 H160 V206 H46 Z" fill="#fce49c" ${S}/><path d="M34 206 H172 V220 H34 Z" fill="#e8b49c" ${S}/>${[[14, 100], [14, 250], [120, 256], [150, 96], [60, 270]].map(([x, y]) => `<path d="M${x} ${y} h18 v9 h-18 Z" fill="#a4604c"/>`).join('')}`).replace('<svg ', '<svg overflow="visible" '), hw * 0.480, hw, hw * 1.500, sea + h * 0.120);
    house.style.zIndex = '1';
    const wx = hw * 0.480 + ((103 - 100) / 200) * hw;
    const wy = sea + h * 0.120 - hw * 1.500 + (206 / 300) * hw * 1.500;
    for (const side of [-1, 1]) { const sash = p.prop(svg('0 0 60 90', `<path d="M3 3 H57 V87 H3 Z" fill="#94c4e8" ${S}/><path d="M30 3 V87 M3 45 H57" ${S}/>`), wx + side * hw * 0.143, hw * 0.285, hw * 0.440, wy); sash.style.zIndex = '4'; sash.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%'; track(sash, [[shakes, { x: 0, sx: 1 }], ...range(9, (one): Key => [shakes + 60 + one * 100, { x: one % 2 ? 2 : -2 }]), [bursts - 40, { x: 0, sx: 1 }, OUT], [bursts + 120, { sx: -0.750 }, SOFT], [bursts + 320, { sx: -0.550 }]]); }
    const tw = phone ? w * 0.720 : h * 0.840;
    const th = tw * 0.500;
    const goal = { x: phone ? w * 0.560 : mid + h * 0.060, y: p.floor - h * 0.075 };
    const boat = p.prop('', goal.x, tw, th, goal.y);
    boat.style.zIndex = '5';
    boat.style.transformOrigin = '50% 60%';
    const crew = document.createElement('div');
    crew.style.cssText = 'position:absolute;inset:0;transform-origin:50% 70%';
    boat.append(crew);
    const add = (html: string, x: number, wide: number, high: number, foot: number, z: number) => { const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${x * tw - wide / 2}px;top:${foot * th - high}px;width:${wide}px;height:${high}px;z-index:${z};transform-origin:50% 100%`; el.innerHTML = html.replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" '); crew.append(el); return el; };
    add(`<svg viewBox="0 0 300 150" aria-hidden="true">${TUB}</svg>`, 0.500, tw, th, 1, 4);
    const cs = tw * 0.480;
    const CAP = `<path d="M10 15 C8 2 42 2 40 15 C32 19 18 19 10 15 Z" fill="#f48cac" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><circle cx="18" cy="9" r="1.700" fill="#fff"/><circle cx="26" cy="7" r="1.700" fill="#fff"/><circle cx="33" cy="11" r="1.700" fill="#fff"/>`;
    const stroke = 1150;
    for (const [one, [paint, x]] of ([[1, 0.260], [0, 0.640]] as const).entries()) {
      const rower = add(catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${one ? '' : CAP}${catHold(catCoat(paint), '', [[-1, [22, 40]]])}</svg>`), x, cs * 0.780, cs, 0.520, 2);
      // The arm comes over the rim, and all that is outside rocks with who sits inside.
      const outside = add('', x, cs * 0.780, cs, 0.520, 6);
      const paw: Spot = [40, 46];
      const layer = (html: string) => { const el = document.createElement('div'); el.style.cssText = 'position:absolute;inset:0'; el.innerHTML = html.replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" '); outside.append(el); return el; };
      layer(svg('0 0 50 64', catArm(catCoat(paint), sitShoulder(1), paw)));
      const long = cs * 1.040;
      const brush = layer(`<svg viewBox="0 0 60 200" aria-hidden="true"><path d="M30 6 V150" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M30 6 V150" stroke="#e8b474" stroke-width="6" stroke-linecap="round"/><path d="M14 146 C14 138 46 138 46 146 V178 H14 Z" fill="#d49458" ${S}/><path d="M12 178 H48 L52 198 H8 Z" fill="#fff" ${S}/><path d="M20 180 V196 M30 180 V196 M40 180 V196" stroke="#8c94a4" stroke-width="2.400"/></svg>`);
      brush.style.cssText = `position:absolute;left:${(paw[0] / 64) * cs - long * 0.150}px;top:${(paw[1] / 64) * cs - long * 0.160}px;width:${long * 0.300}px;height:${long}px;transform-origin:50% 16%`;
      layer(svg('0 0 50 64', catGrip(catCoat(paint), sitShoulder(1), paw)));
      for (const el of [rower, outside]) track(el, [[lands, { r: 0 }], ...range(12, (beat): Key => [rows + beat * (stroke / 2), { r: beat % 2 ? 9 : -9 }, SOFT])]);
      track(brush, [[lands, { r: 0 }], ...range(12, (beat): Key => [rows + beat * (stroke / 2), { r: beat % 2 ? 25 : -21 }, SOFT])]);
    }
    for (const [x, size] of [[0.440, 0.110], [0.500, 0.160], [0.800, 0.130], [0.860, 0.090], [0.130, 0.110]] as const) add(`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="#fff" stroke="#8cb8dc" stroke-width="3"/><path d="M14 26 C15 18 21 13 28 12" fill="none" stroke="#c4e0f4" stroke-width="5" stroke-linecap="round"/></svg>`, x, tw * size, tw * size, 0.120, 3);
    const from = { x: wx - goal.x, y: wy - goal.y };
    track(boat, [[bursts - 1, { o: 0, x: from.x, y: from.y, s: 0.340 }], [bursts, { o: 1 }, OUT], [bursts + 420, { x: from.x * 0.550, y: from.y - h * 0.080, s: 0.620, r: -8 }, IN], [lands, { x: from.x * 0.120, y: h * 0.030, s: 1, r: 6 }, OUT], [lands + 280, { y: -h * 0.030, r: -3 }, SOFT], [lands + 560, { y: h * 0.010, r: 0 }, SOFT], ...range(10, (beat): Key => [rows + beat * 700, { x: from.x * 0.120 * (1 - beat / 9) + (beat / 9) * (phone ? w * 0.040 : h * 0.260), y: beat % 2 ? h * 0.008 : -h * 0.008, r: beat % 2 ? 1.500 : -1.500 }, SOFT])]);
    for (const side of [-1, 1]) { const wash = p.prop(svg('0 0 80 60', `<path d="M4 58 C14 40 6 22 16 6 C24 18 28 30 36 34 C40 24 52 18 64 20 C58 34 64 48 76 58 Z" fill="#c4dcf8" ${S}/>`), goal.x + from.x * 0.120 + side * tw * 0.420, h * 0.160, h * 0.120, sea + h * 0.140); wash.style.zIndex = '6'; if (side > 0) wash.style.scale = '-1 1'; track(wash, [[lands - 20, { o: 0, sy: 0.200 }], [lands, { o: 1 }, OUT], [lands + 260, { sy: 1.300 }, IN], [lands + 620, { sy: 0, o: 1 }]]); }
    const ds = h * 0.090;
    const duck = p.prop(svg('0 0 72 62', DUCK), goal.x - tw * (phone ? 0.420 : 0.720), ds, ds * 0.861, p.floor - h * 0.110);
    duck.style.zIndex = '7';
    track(duck, [[lands + 300, { o: 0, x: from.x * 0.400, y: from.y * 0.900 }], [lands + 301, { o: 1 }, IN], [lands + 900, { x: 0, y: h * 0.020 }, OUT], [lands + 1100, { y: -h * 0.010 }, SOFT], ...range(9, (beat): Key => [lands + 1400 + beat * 660, { x: (beat / 8) * (phone ? w * 0.040 : h * 0.260), y: beat % 2 ? h * 0.006 : -h * 0.006, r: beat % 2 ? 6 : -6 }, SOFT])]);
    p.say('rattle', shakes, shakes + 450);
    p.say('shutter', bursts);
    p.say('whoosh', bursts + 200);
    p.say('splash', lands, lands + 900);
    p.say('oar', ...range(6, (one) => rows + 300 + one * stroke));
    p.say('squeak', lands + 1000);
    p.voice('purr', rows + 1500, 1, 0.500);
  }],
  show: { shapes: ['bubble', 'star', 'drop'], colors: ['#8cc8f0', '#fcd43c', '#f48cac', '#fff'] },
};
export default day;
