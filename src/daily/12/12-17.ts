/** Wright Brothers Day: wooden ribs and cloth are fixed to the board, which runs along a rail and lifts by a hand's breadth; then twelve seconds over the dunes, drawn out so long that the gulls land on the wing and watch. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catFace } from '../../ui/pets';

const L = '#443424';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const PROP = `<path d="M50 50 C40 34 40 12 48 4 C58 10 58 34 50 50 Z M50 50 C60 66 60 88 52 96 C42 90 42 66 50 50 Z" fill="#c49460" ${S}/><circle cx="50" cy="50" r="5" fill="${L}"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height, bottom } = b.box;
    const [rail, ribs, cloth, turns, runs, lifts] = [80, 350, 900, 1700, 2600, 3500];
    const line = b.prop(`<div style="position:absolute;inset:0;background:#a4744c;border:3px solid ${L};box-sizing:border-box"></div>`, b.mid.x, Math.min(b.view.height - 6, bottom + height * 0.045), b.view.width * 1.100, Math.max(9, height * 0.022));
    line.style.zIndex = '2';
    track(line, [[rail, { sx: 0, o: 1 }, OUT], [rail + 450, { sx: 1 }], [5000, { o: 1 }], [5400, { o: 0 }]]);
    const mates: { el: HTMLElement; dx: number; dy: number; at: number; from: Key[] }[] = [];
    const add = (html: string, x: number, y: number, w: number, h: number, z: number, at: number, from: Partial<Record<'sx' | 'sy' | 'y' | 'x', number>>) => { const el = b.prop(html, x, y, w, h); el.style.zIndex = String(z); mates.push({ el, dx: x - b.mid.x, dy: y - b.mid.y, at, from: [[at, { ...from, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 330, { sx: 1, sy: 1, x: 0, y: 0 }]] }); return el; };
    // It is a board with ideas. Two wings, some sticks to keep them from talking to each other, and wire.
    const span = Math.min(width * 1.240, b.view.width * 0.960);
    const deep = Math.max(16, height * 0.075);
    for (const [one, y] of [top - deep * 0.200, bottom + deep * 0.100 - height * 0.020].entries()) add(`<svg viewBox="0 0 300 30" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M6 24 C4 10 30 4 150 4 C270 4 296 10 294 24 C260 18 40 18 6 24 Z" fill="#fcf4dc" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="${range(11, (rib) => `M${30 + rib * 24} 6 V19`).join(' ')}" stroke="#c49460" stroke-width="2.500" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, y, span, deep, 6, cloth + one * 250, { sx: 0 });
    for (const [one, part] of [-0.470, -0.250, 0.250, 0.470].entries()) add(`<div style="position:absolute;inset:0;background:#c49460;border:2px solid ${L};border-radius:4px;box-sizing:border-box"></div>`, b.mid.x + part * span, b.mid.y, Math.max(6, width * 0.022), height, 5, ribs + one * 110, { sy: 0 });
    for (const [one, flip] of [1, -1].entries()) { add(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 0 L100 100 M0 100 L100 0" stroke="${L}" stroke-width="1.500" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x + flip * span * 0.360, b.mid.y, span * 0.220, height * 0.960, 5, cloth + 450 + one * 100, { sy: 0 }); }
    const ps = Math.min(width * 0.460, height * 0.420);
    const blades = [-1, 1].map((side) => { const el = add('<div class="d1217-p" style="position:absolute;inset:0"></div>', b.mid.x + side * width * 0.250, b.mid.y, ps, ps, 8, turns - 350, { sy: 0 }); const inner = el.firstElementChild as HTMLElement; inner.innerHTML = svg('0 0 100 100', PROP).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '); return { inner, side }; });
    for (const { inner, side } of blades) track(inner, [[turns, { r: 0 }, IN], [turns + 900, { r: side * 720 }, 'linear'], [5500, { r: side * 6200 }]]);
    const hand = height * 0.070;
    const shake = range(10, (one): Key => [turns + 100 + one * 80, { x: one % 2 ? 2 : -2 }]);
    // Along the rail, and then the rail is under it and not touching it. Nobody says anything.
    const go = width * 0.120;
    const ride = (dx: number, dy: number): Key[] => { const turn = (deg: number, x: number, y: number): Key[1] => { const a = (deg * Math.PI) / 180; return { x: x + dx * Math.cos(a) - dy * Math.sin(a) - dx, y: y + dx * Math.sin(a) + dy * Math.cos(a) - dy, r: deg }; }; return [...shake, [runs, turn(0, 0, 0), IN], [runs + 60, turn(0, -go, 0), SOFT], [lifts, turn(0, 0, 0), OUT], [lifts + 300, turn(-4, go * 0.300, -hand), SOFT], [lifts + 600, turn(1, go * 0.500, -hand * 0.800), SOFT], [lifts + 850, turn(-2, go * 0.800, -hand * 1.200), IN], [5550, turn(-7, b.view.width * 0.600 + span, -height * 0.300)]]; };
    for (const { el, dx, dy, from } of mates) track(el, [...from, ...ride(dx, dy).filter(([at]) => at > from.at(-1)![0])]);
    for (const tile of b.tiles) { track(tile.el, ride(tile.dx, tile.dy)); tile.el.style.zIndex = '4'; }
    b.say('tok', ribs, ribs + 110, ribs + 220, ribs + 330);
    b.say('swish', cloth, cloth + 250);
    b.say('rotor', turns, turns + 900, turns + 1800, lifts + 500);
    b.say('rattle', runs);
    b.say('gust', lifts);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4c8e0, #ecf0e4 62%, #8cb4c4 62.200%, #a4c4cc 72%, #ecd8ac 72.200%)');
    const [off, first, second, third, lands] = [500, 2700, 4000, 5200, 8300];
    // The dunes go under, not fast. A man could run beside it, and one of them did.
    const duneW = w * 2.400;
    for (const [one, [tone, high, far]] of ([['#e4cc98', 0.280, 0.500], ['#f0dcb0', 0.170, 1]] as const).entries()) { const dune = p.prop(`<svg viewBox="0 0 800 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="${one ? 'M0 40 C80 10 160 60 260 30 C360 4 420 60 520 34 C620 10 700 54 800 26 V100 H0 Z' : 'M0 60 C100 4 180 40 280 50 C380 8 460 20 560 54 C660 10 740 30 800 44 V100 H0 Z'}" fill="${tone}" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, duneW / 2, duneW, h * high, p.floor + 3); dune.style.zIndex = one ? '6' : '1'; track(dune, [[off, { x: 0 }, 'linear'], [lands, { x: -w * 1.100 * far }, OUT], [lands + 700, { x: -w * 1.180 * far }]]); }
    for (const one of range(phone ? 9 : 14, (index) => index)) { const grass = p.prop(svg('0 0 60 50', `<path d="M10 48 C12 30 8 16 2 8 M24 48 C24 26 22 12 20 2 M36 48 C38 24 44 12 48 4 M46 48 C50 34 54 26 60 20" fill="none" stroke="#8ca054" stroke-width="5" stroke-linecap="round"/>`), one * w * (phone ? 0.280 : 0.160) + w * 0.060, h * 0.090, h * 0.075, p.floor - h * (0.020 + ((one * 0.570) % 1) * 0.070)); grass.style.zIndex = '7'; track(grass, [[off, { x: 0 }, 'linear'], [lands, { x: -w * 1.100 }, OUT], [lands + 700, { x: -w * 1.180 }]]); }
    const fw = phone ? w * 0.900 : h * 1.300;
    const fh = fw * 0.480;
    const base = p.floor - h * 0.090;
    const wingUp = 0.180;
    const flyer = p.prop('', mid, fw, fh, base);
    flyer.style.zIndex = '4';
    flyer.innerHTML = `<svg viewBox="0 0 300 144" overflow="visible" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><path d="M196 116 L272 88 M196 116 L268 116 M196 60 L272 72" stroke="${L}" stroke-width="3"/><path d="M256 70 C264 60 288 62 294 70 C284 74 266 76 256 70 Z M254 94 C262 84 288 86 294 94 C284 98 264 100 254 94 Z" fill="#fcf4dc" ${S}/><path d="M104 60 L20 74 M104 116 L20 102" stroke="${L}" stroke-width="3"/><path d="M10 58 H28 V112 H10 Z" fill="#fcf4dc" ${S}/><path d="M92 40 V112 M130 40 V112 M170 40 V112 M208 40 V112" stroke="${L}" stroke-width="6"/><path d="M92 40 V112 M130 40 V112 M170 40 V112 M208 40 V112" stroke="#c49460" stroke-width="2.500"/><path d="M92 42 L130 110 M130 42 L92 110 M170 42 L208 110 M208 42 L170 110" stroke="${L}" stroke-width="1.500"/><path d="M92 130 C140 142 220 142 268 126" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M92 130 C140 142 220 142 268 126" fill="none" stroke="#c49460" stroke-width="3" stroke-linecap="round"/><path d="M100 114 L104 131 M150 114 V138 M200 114 L204 137" stroke="${L}" stroke-width="3.500"/><path d="M68 44 C70 26 100 22 150 22 C210 22 234 30 236 42 C200 34 110 34 68 44 Z M68 118 C70 104 100 100 150 100 C210 100 234 106 236 116 C200 110 110 110 68 118 Z" fill="#fcf4dc" ${S}/><path d="M94 24 V34 M118 23 V33 M142 22 V32 M166 22 V32 M190 23 V33 M212 26 V35 M94 102 V112 M118 101 V111 M190 101 V111 M212 104 V113" stroke="#c49460" stroke-width="2.500"/></svg>`;
    const spot = (html: string, x: number, y: number, wide: number, high: number, z: number, parent: HTMLElement = flyer) => { const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${(x / 300) * fw - wide / 2}px;top:${(y / 144) * fh - high}px;width:${wide}px;height:${high}px;z-index:${z};transform-origin:50% 100%`; el.innerHTML = html.replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" '); parent.append(el); return el; };
    // Flat on the stomach, that was how it was done; goggles, and a scarf that arrives a little later.
    const coat = catCoat(MOWZER);
    spot(svg('0 0 120 60', `<path d="M8 40 C-6 34 -8 22 0 16" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M8 40 C-6 34 -8 22 0 16" fill="none" stroke="${coat.fur}" stroke-width="5" stroke-linecap="round"/><path d="M6 46 C4 30 30 26 60 30 C80 30 88 40 84 50 C60 56 20 56 6 46 Z" fill="#7c5c44" ${S}/><path d="M74 46 L100 52" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M74 46 L100 52" stroke="${coat.fur}" stroke-width="7" stroke-linecap="round"/>${catFace(88, 30, 17, coat, 'happy')}<path d="M72 26 H105" stroke="#54402c" stroke-width="4"/><circle cx="82" cy="28" r="6" fill="#cceef4" stroke="#b8862c" stroke-width="2.600"/><circle cx="96" cy="28" r="6" fill="#cceef4" stroke="#b8862c" stroke-width="2.600"/>`), 150, 104, fw * 0.310, fw * 0.155, 2);
    const scarf = spot(svg('0 0 80 30', `<path d="M78 14 C60 4 48 26 30 14 C20 8 10 14 3 10 L5 22 C14 26 22 20 32 25 C50 34 60 16 78 24 Z" fill="#d4444c" ${S}/>`), 130, 92, fw * 0.210, fw * 0.079, 3);
    scarf.style.transformOrigin = '100% 50%';
    track(scarf, range(30, (one): Key => [one * 330, { r: one % 2 ? 9 : -9, sy: one % 2 ? 1.150 : 0.850 }, SOFT]));
    for (const [one, x] of [112, 190].entries()) { const prop = spot(svg('0 0 100 100', PROP), x, 100, fw * 0.170, fw * 0.170, 1); prop.style.transformOrigin = '50% 50%'; prop.style.scale = '0.550 1'; track(prop, [[0, { r: 0 }, 'linear'], [lands, { r: (one ? -1 : 1) * 8 * 360 }, OUT], [lands + 1200, { r: (one ? -1 : 1) * 9 * 360 }]]); }
    track(flyer, [[0, { x: -mid - fw * 0.600, y: 0 }, OUT], [off + 1000, { x: -w * 0.080, y: -h * 0.050, r: -3 }, SOFT], ...range(5, (one): Key => [off + 2300 + one * 1100, { x: (one % 2 ? 0.020 : -0.020) * w, y: -h * (one % 2 ? wingUp : wingUp - 0.040), r: one % 2 ? 1.500 : -2 }, SOFT]), [lands - 200, { y: -h * 0.040, r: 2 }, IN], [lands, { x: w * 0.010, y: 0, r: 0 }, OUT], [lands + 150, { y: -h * 0.015 }, IN], [lands + 300, { y: 0 }, OUT], [lands + 700, { x: w * 0.030 }]]);
    // Gulls. The first is astonished, the second is tired, and the third has brought something to eat.
    const GULL = (extra: string) => `<path d="M34 54 V66 M46 54 V66" stroke="#f0943c" stroke-width="5" stroke-linecap="round"/><path d="M4 34 L18 32 C22 20 40 20 48 24 C50 8 74 6 74 22 C74 42 60 56 40 56 C24 56 14 46 4 34 Z" fill="#fff" ${S}/><path d="M12 36 C24 30 40 32 50 40 C36 50 22 46 12 36 Z" fill="#a4b0bc" ${S}/><path d="M73 18 L90 24 L73 27 Z" fill="#fcb43c" ${S}/><circle cx="64" cy="19" r="3" fill="${L}"/>${extra}`;
    const gs = fw * 0.120;
    for (const [one, [at, x, extra]] of ([[first, 100, ''], [second, 172, ''], [third, 136, `<path d="M84 24 C92 16 106 18 110 26 C104 34 92 34 84 27 L78 34 V18 Z" fill="#8cb4d4" ${S}/>`]] as const).entries()) {
      const gull = spot(svg('0 0 94 70', GULL(extra)), x, one === 1 ? 24 : 25, gs, gs * 0.745, 5);
      if (one === 1) gull.style.scale = '-1 1';
      track(gull, [[at - 900, { o: 1, x: (one % 2 ? 1 : -1) * w * 0.700, y: -h * 0.250, r: 0 }, OUT], [at - 200, { x: 0, y: -gs * 0.500, r: one % 2 ? 10 : -10 }, IN], [at, { x: 0, y: 0, r: 0 }, OUT], [at + 120, { sy: 0.880 }, SOFT], [at + 260, { sy: 1 }], ...range(Math.max(0, Math.floor((lands - at - 500) / 700)), (beat): Key => [at + 500 + beat * 700, { r: beat % 2 ? 0 : 7 }, SOFT]), [lands, { r: 0, y: 0 }, OUT], [lands + 130, { y: -gs * 0.300 }, IN], [lands + 280, { y: 0 }], ...range(4, (beat): Key => [lands + 700 + beat * 170, { sy: beat % 2 ? 1 : 1.120 }, SOFT])]);
      const wing = document.createElement('div');
      wing.style.cssText = `position:absolute;left:${gs * 0.320}px;top:${-gs * 0.220}px;width:${gs * 0.800}px;height:${gs * 0.520}px`;
      wing.innerHTML = svg('0 0 60 40', `<path d="M4 36 C6 14 26 2 56 4 C46 18 34 32 4 36 Z" fill="#a4b0bc" ${S}/>`).replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" ');
      gull.append(wing);
      wing.style.transformOrigin = '20% 100%';
      track(wing, [[at - 900, { o: 1 }, SOFT], [at - 720, { sy: -0.700 }, SOFT], [at - 540, { sy: 1 }, SOFT], [at - 360, { sy: -0.700 }, SOFT], [at - 180, { sy: 1 }, IN], [at, { sy: 0.300 }], [at + 60, { o: 0 }]]);
    }
    p.say('rotor', 200, 1100, 2000, 2900, 3800, 4700, 5600, 6500, 7400);
    p.say('gust', 900, 4400);
    p.say('tok', first, second, third);
    p.say('honk', first + 400, third + 500);
    p.say('snow', lands);
    p.say('cheep', lands + 800, lands + 1000);
    p.voice('trill1', lands + 700, 1, 0.500);
  }],
  show: { shapes: ['paper', 'star', 'dot'], colors: ['#fcf4dc', '#a4c8e0', '#d4444c', '#e4cc98'] },
};
export default day;
