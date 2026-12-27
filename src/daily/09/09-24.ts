/** Bluebird of Happiness Day: blue feathers sweep the squares clean, corner by corner, and the dust becomes sky; two kittens look for a blue bird over land and sea, and it is asleep in their own hat rack. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3450';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const FEATHER = '<path d="M35 100 C20 92 12 76 16 60 L27 66 L19 48 C22 34 30 24 40 16 L45 28 L48 11 C58 5 68 3 78 2 C84 18 84 32 78 46 L66 42 L73 57 C68 70 60 80 50 88 L46 78 L44 94 Z" fill="#4c94e4" stroke="#2c3450" stroke-width="3" stroke-linejoin="round"/><path d="M39 78 L26 72 M46 62 L30 50 M54 44 L42 32 M44 84 L52 78 M51 66 L66 58 M59 48 L73 40 M66 30 L78 22" stroke="#a4ccf8" stroke-width="3" stroke-linecap="round"/><path d="M24 119 C32 96 44 58 68 12" fill="none" stroke="#2c3450" stroke-width="6.400" stroke-linecap="round"/><path d="M24 119 C32 96 44 58 68 12" fill="none" stroke="#fff4dc" stroke-width="2.800" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [comes, ends] = [100, 4500];
    // What is under the dust. It was there all the time.
    const sky = b.prop(svg('0 0 200 300', `${[[40, 60, 1], [150, 110, 0.800], [70, 190, 1.200], [160, 250, 0.900]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-32 12 C-44 12 -42 -6 -28 -4 C-26 -20 -4 -22 2 -10 C12 -22 34 -14 30 0 C42 0 40 14 30 12 Z" fill="#fff"/></g>`).join('')}`).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" '), b.mid.x, b.mid.y, width, height, true);
    sky.style.cssText += ';background:linear-gradient(#7cbcf4, #d4ecfc);border-radius:8px;overflow:hidden;z-index:1';
    track(sky, [[comes, { o: 0 }], [comes + 300, { o: 1 }], [ends + 350, { o: 1 }, SOFT], [5500, { o: 0 }]]);
    // Corner by corner, and round, and in. That is how one dusts, says somebody's grandmother.
    const corners = [[left, top], [right, top], [right, bottom], [left, bottom]] as const;
    const each = (ends - comes - 500) / 4;
    const size = Math.min(width * 0.340, 130);
    const sweeps = 6;
    const place = (corner: number, part: number) => {
      const [cx, cy] = corners[corner]!;
      // Fans of growing size about the corner.
      const reach = part * Math.hypot(width / 2, height / 2) * 1.050;
      const wave = 0.500 + 0.500 * Math.sin(part * sweeps * Math.PI);
      const a = wave * (Math.PI / 2);
      const [sx, sy] = [cx === left ? 1 : -1, cy === top ? 1 : -1];
      return { x: cx + sx * Math.min(width / 2, Math.cos(a) * reach), y: cy + sy * Math.min(height / 2, Math.sin(a) * reach) };
    };
    for (const corner of range(4, (index) => index)) {
      const from = comes + 400 + corner * each;
      const feather = b.prop(svg('0 0 100 120', FEATHER), 0, 0, size, size * 1.200);
      feather.style.zIndex = '7';
      feather.style.transformOrigin = '50% 60%';
      const home = { x: corners[corner]![0], y: corners[corner]![1] };
      const out = { x: home.x + (home.x < b.mid.x ? -1 : 1) * b.view.width * 0.500, y: home.y + (home.y < b.mid.y ? -1 : 1) * height * 0.200 };
      track(feather, [[from - 300, { ...out, r: 0 }, OUT], [from, { ...home, r: 0 }], ...range(18, (one): Key => { const part = (one + 1) / 18; return [from + part * each * 0.950, { ...place(corner, part), r: Math.sin(part * sweeps * Math.PI) * 34 }, SOFT]; }), [from + each * 0.950 + 420, { ...out, r: 160 }]]);
      b.say('swish', from + 60, from + each * 0.350, from + each * 0.700);
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const corner = tile.dy < 0 ? (tile.dx < 0 ? 0 : 1) : tile.dx < 0 ? 3 : 2;
      const [cx, cy] = corners[corner]!;
      const far = Math.min(1, Math.hypot(tile.x - cx, tile.y - cy) / Math.hypot(width / 2, height / 2));
      const at = comes + 400 + corner * each + far * each * 0.900 + own * 60;
      const [sx, sy] = [tile.x < b.mid.x ? 1 : -1, tile.y < b.mid.y ? 1 : -1];
      track(tile.el, [[at, { x: 0, y: 0, s: 1, r: 0 }, OUT], [at + 260, { x: sx * width * 0.060 * own, y: sy * height * 0.030 - b.size, s: 0.600, r: own * 90 }, SOFT], [at + 700, { x: sx * width * 0.120, y: -b.size * (2 + own * 3), s: 0.150, r: own * 200, o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    b.voice('chitter', ends, 1.500, 0.350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // Four places. Over land, over sea; up where it is cold; and then back for the scarves.
    const times = [0, 2100, 4200, 6300];
    const place = (at: number, till: number, background: string, z: number) => {
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;inset:0;overflow:hidden;isolation:isolate;z-index:${z}`;
      el.style.background = background;
      p.scene.append(el);
      const move = w * 1.050;
      track(el, [...(at ? [[at, { x: move }, SOFT] as Key, [at + 500, { x: 0 }] as Key] : [[0, { x: 0 }] as Key]), ...(till < 10000 ? [[till, { x: 0 }, SOFT] as Key, [till + 500, { x: -move }] as Key] : [])]);
      return (html: string, x: number, wide: number, tall: number, foot: number, order = 1) => { const one = p.prop(html, x, wide, tall, foot); one.style.zIndex = String(order); el.append(one); return one; };
    };
    const tall = h * (phone ? 0.260 : 0.300);
    const pair = phone ? w * 0.170 : h * 0.200;
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const kitten = (put: ReturnType<typeof place>, paint: number, x: number, foot: number, mood: 'calm' | 'happy', arms: Arms, thing = '', size = tall) => put(catSitSvg(paint, mood, 'up', { front: arms.length ? (arms.length > 1 ? 'none' : arms[0]![0] > 0 ? 'left' : 'right') : undefined } as never).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${arms.length ? catHold(catCoat(paint), thing, arms as never) : ''}</svg>`), x, size * 0.780, size, foot, 4);
    const glass = '<g transform="translate(25 21)"><path d="M-12 -5 H-1 V5 H-12 Z M1 -5 H12 V5 H1 Z" fill="#5c5468" stroke="#2c3450" stroke-width="1.400" stroke-linejoin="round"/><path d="M-10 -2.600 H-3 V2.600 H-10 Z M3 -2.600 H10 V2.600 H3 Z" fill="#a4dcf4"/></g>';
    const looks: Arms = [[-1, [12, 25]], [1, [38, 25]]];
    const points: Arms = [[1, [48, 14]]];
    const sways = (el: HTMLElement, at: number, much: number) => track(el, range(8, (one): Key => [at + one * 300, { r: one % 2 ? much : -much }, SOFT]));
    // Land: there are birds enough. A red one, and one that is a hat.
    const land = place(times[0]!, times[1]!, 'linear-gradient(#a4d8f0, #f4f0d0)', 1);
    land('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C60 6 130 10 200 36 C270 60 340 20 400 26 V100 H0 Z" fill="#a4cc84"/><path d="M0 66 C90 40 190 50 260 66 C320 78 370 62 400 60 V100 H0 Z" fill="#7cb06c"/></svg>', mid, w * 1.020, h * 0.400, p.floor + 1);
    const treeX = mid + (phone ? w * 0.310 : h * 0.560);
    land(svg('0 0 120 150', `<path d="M54 148 V80 H68 V148 Z" fill="#8c6444" ${S}/><path d="M60 6 C92 6 112 30 106 56 C102 86 78 94 60 92 C42 94 18 86 14 56 C8 30 28 6 60 6 Z" fill="#5c9c54" ${S}/>`), treeX, h * 0.440, h * 0.550, p.floor - h * 0.140, 2);
    const bird = (tone: string, belly: string) => `<path d="M6 44 L20 34 C20 14 36 6 50 10 C64 14 68 30 62 42 C54 56 26 58 6 44 Z" fill="${tone}" stroke="#2c3450" stroke-width="3" stroke-linejoin="round"/><path d="M40 52 C54 50 62 42 62 32 C52 32 42 40 40 52 Z" fill="${belly}"/><path d="M24 36 C32 28 42 32 44 38 C38 46 28 46 24 36 Z" fill="#fff" opacity="0.350"/><path d="M65 22 L76 27 L65 31 Z" fill="#f4b43c" stroke="#2c3450" stroke-width="2.400" stroke-linejoin="round"/>`;
    const wide = `<circle cx="54" cy="22" r="3.200" fill="#2c3450"/>`;
    const asleep = `<path d="M50 23 q4 4 8 0" fill="none" stroke="#2c3450" stroke-width="2.600" stroke-linecap="round"/>`;
    const red = land(svg('0 0 80 60', bird('#e4544c', '#f8c4a4') + wide), treeX, h * 0.100, h * 0.075, p.floor - h * 0.560, 3);
    track(red, [[900, { y: 0 }, OUT], [1050, { y: -h * 0.030 }, IN], [1200, { y: 0 }], [1400, { y: -h * 0.030 }], [1550, { y: 0 }]]);
    sways(kitten(land, 0, mid - pair * 1.400, p.floor - h * 0.060, 'calm', looks, glass), 0, 3);
    kitten(land, 1, mid - pair * 1.400 + pair * 1.500, p.floor - h * 0.040, 'calm', points);
    // Sea: a small boat, a large amount of blue, none of it a bird.
    const sea = place(times[1]!, times[2]!, 'linear-gradient(#8cc4ec, #ecf4f4)', 2);
    const boat = document.createElement('div');
    boat.style.cssText = 'position:absolute;inset:0;z-index:3';
    boat.style.transformOrigin = `50% ${((p.floor - h * 0.150) / Math.max(1, p.scene.clientHeight || p.floor)) * 100}%`;
    const hull = sea('', mid, 1, 1, p.floor);
    hull.replaceWith(boat);
    const inBoat = (html: string, x: number, bw: number, bt: number, foot: number, order: number) => { const one = p.prop(html, x, bw, bt, foot); one.style.zIndex = String(order); boat.append(one); return one; };
    const bw = Math.min(w * 0.860, h * 0.760);
    kitten(((html: string, x: number, a: number, c: number, foot: number) => inBoat(html, x, a, c, foot, 2)) as never, 1, mid - pair * 0.800, p.floor - h * 0.180, 'calm', looks, glass);
    kitten(((html: string, x: number, a: number, c: number, foot: number) => inBoat(html, x, a, c, foot, 2)) as never, 0, mid + pair * 0.800, p.floor - h * 0.180, 'calm', []);
    inBoat(svg('0 0 200 70', `<path d="M4 8 H196 C188 44 164 64 140 64 H60 C36 64 12 44 4 8 Z" fill="#d87c4c" ${S}/><path d="M10 24 H190" stroke="#fff4dc" stroke-width="6"/>`), mid, bw, bw * 0.350, p.floor - h * 0.040, 3);
    track(boat, range(8, (one): Key => [times[1]! + one * 330, { r: one % 2 ? 3 : -3, y: one % 2 ? h * 0.010 : -h * 0.010 }, SOFT]));
    sea(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16 ${range(5, (one) => `Q${one * 80 + 20} 0 ${one * 80 + 40} 16 T${one * 80 + 80} 16`).join(' ')} V100 H0 Z" fill="#3c8cc4"/></svg>`, mid, w * 1.040, h * 0.170, p.floor + 1, 6);
    // Snow: it is blue here as well, but only with cold.
    const snow = place(times[2]!, times[3]!, 'linear-gradient(#94acd4, #e4ecf8)', 3);
    snow(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 200 L90 40 L170 150 L270 10 L420 200 Z" fill="#7c90b4"/><path d="M90 40 L64 82 L84 76 L98 90 L122 84 Z M270 10 L230 66 L256 58 L274 78 L296 62 L314 66 Z" fill="#fff"/></svg>`, mid, w * 1.020, h * 0.640, p.floor - h * 0.080);
    snow('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 C100 4 300 8 400 34 V100 H0 Z" fill="#f8fcff"/></svg>', mid, w * 1.020, h * 0.240, p.floor + 1, 2);
    for (const one of range(phone ? 16 : 34, (index) => index)) { const flake = snow('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.018, h * 0.018, p.floor - h * (0.200 + ((one * 0.570) % 1) * 0.650), 6); track(flake, [[times[2]!, { y: 0 }], [times[3]! + 600, { y: h * 0.300, x: -h * 0.060 }]]); }
    for (const [one, paint] of [0, 1].entries()) { const cold = kitten(snow, paint, mid + (one ? 1 : -1) * pair * 0.750, p.floor - h * 0.070, 'calm', [[-1, [19, 42]], [1, [31, 42]]]); track(cold, range(26, (beat): Key => [times[2]! + 200 + beat * 80, { x: beat % 2 ? h * 0.004 : -h * 0.004 }])); }
    // Home. Coats, hats; and the blue one breathes.
    const hall = place(times[3]!, 10000, 'linear-gradient(#f4dcb4, #e4bc8c)', 4);
    hall('', mid, w * 1.020, h * 0.160, p.floor + 1).style.cssText += `;background:#a86c4c;border-top:3px solid ${L};box-sizing:border-box`;
    const rackX = mid + (phone ? w * 0.140 : h * 0.260);
    const rw = Math.min(w * 0.660, h * 0.620);
    const shelf = p.floor - h * 0.560;
    hall(svg('0 0 200 50', `<path d="M6 6 H194 V20 H6 Z" fill="#b87c54" ${S}/><path d="M34 20 V32 C34 42 48 42 48 34 M92 20 V32 C92 42 106 42 106 34 M150 20 V32 C150 42 164 42 164 34" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`), rackX, rw, rw * 0.250, shelf + rw * 0.220, 2);
    hall(svg('0 0 60 130', `<path d="M24 4 H36 L50 26 L46 60 L52 126 H8 L14 60 L10 26 Z" fill="#c85c54" ${S}/><path d="M30 8 V124" stroke="${L}" stroke-width="2.400"/>`), rackX + rw * 0.300, rw * 0.300, rw * 0.650, shelf + rw * 0.830, 2);
    hall(svg('0 0 100 60', `<path d="M4 50 C20 44 80 44 96 50 C84 60 16 60 4 50 Z" fill="#6c5444" ${S}/><path d="M24 48 V16 C24 6 76 6 76 16 V48 C60 52 40 52 24 48 Z" fill="#6c5444" ${S}/><path d="M24 38 C40 42 60 42 76 38 V46 C60 50 40 50 24 46 Z" fill="#e4bc5c"/>`), rackX - rw * 0.300, rw * 0.330, rw * 0.198, shelf + rw * 0.030, 3);
    const nestW = rw * 0.400;
    hall(svg('0 0 100 50', `<path d="M4 10 H96 C92 36 78 47 50 47 C22 47 8 36 4 10 Z" fill="#e8b86c" ${S}/><path d="M10 22 H90 M20 34 H80" stroke="#b8843c" stroke-width="3" stroke-dasharray="7 5"/>`), rackX + rw * 0.130, nestW, nestW * 0.500, shelf + rw * 0.030, 4);
    const wakes = 8300;
    const sleeper = hall(svg('0 0 80 60', bird('#4c94e4', '#f8c89c') + `<g class="shut">${asleep}</g><g class="open" opacity="0">${wide}</g>`), rackX + rw * 0.130, nestW * 0.760, nestW * 0.570, shelf - nestW * 0.260, 3);
    sleeper.querySelector('.shut')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: wakes, duration: 1, fill: 'both' });
    sleeper.querySelector('.open')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: wakes, duration: 1, fill: 'both' });
    track(sleeper, [...range(5, (one): Key => [times[3]! + 200 + one * 360, { sy: one % 2 ? 1.060 : 1 }, SOFT]), [wakes, { sy: 1, y: 0 }, OUT], [wakes + 140, { y: -nestW * 0.200 }, IN], [wakes + 280, { y: 0 }], [wakes + 700, { r: 0 }, SOFT], [wakes + 950, { r: -8 }, SOFT], [wakes + 1250, { r: 6 }]]);
    const kx = [rackX - rw * (phone ? 0.420 : 0.620), rackX + (phone ? 0 : -rw * 0.120)];
    for (const [one, paint] of [0, 1].entries()) {
      const tired = kitten(hall, paint, kx[one]!, p.floor - h * (0.050 - one * 0.020), 'calm', []);
      const glad = kitten(hall, paint, kx[one]!, p.floor - h * (0.050 - one * 0.020), 'happy', one ? [[-1, [2, 20]], [1, [48, 20]]] : points);
      const sees = 7500 + one * 250;
      track(tired, [[sees, { o: 1 }], [sees + 1, { o: 0 }]]);
      track(glad, [[sees, { o: 0 }], [sees + 1, { o: 1 }, OUT], [sees + 150, { y: -h * 0.050 }, IN], [sees + 330, { y: 0 }], ...range(6, (beat): Key => [8500 + beat * 220, { y: beat % 2 ? 0 : -h * 0.024 }, SOFT])]);
    }
    p.voice('chitter', 1000, 1.200, 0.400);
    p.say('oar', times[1]! + 400, times[1]! + 1300);
    p.say('snow', times[2]! + 300, times[2]! + 1300);
    p.say('gust', times[2]! + 500);
    p.voice('kitten1', 7550);
    p.voice('kitten2', 7850);
    p.voice('chitter', wakes + 60, 1.600, 0.500);
    p.voice('purr', 9000, 1.200);
  }],
  show: { shapes: ['heart', 'leaf', 'star'], colors: ['#4c94e4', '#a4ccf8', '#f8c89c', '#ffe47c'] },
};
export default day;
