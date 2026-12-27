/** Just Because Day: a cat looks you in the eye and tips the board off the table; a cat runs through the house at full speed, stops, looks at nothing, and walks out. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catSitSvg } from '../../ui/pets';

const L = '#34282c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [rises, tips] = [150, 3350];
    const pushes = [1300, 1950, 2600];
    const step = width * 0.045;
    // The board goes as one thing. A thing on a table; a thing near the edge.
    const pivot = { x: b.box.right, y: bottom };
    const at = (tile: { x: number; y: number }, turn: number, dx: number, dy: number) => { const [rx, ry] = [tile.x - pivot.x, tile.y - pivot.y]; const a = (turn * Math.PI) / 180; return { x: rx * Math.cos(a) - ry * Math.sin(a) - rx + dx, y: rx * Math.sin(a) + ry * Math.cos(a) - ry + dy, r: turn }; };
    for (const tile of b.tiles) track(tile.el, [
      [pushes[0]!, { x: 0, y: 0, r: 0 }, OUT], [pushes[0]! + 150, { x: step }], [pushes[1]!, { x: step }, OUT], [pushes[1]! + 150, { x: step * 2 }], [pushes[2]!, { x: step * 2 }, OUT], [pushes[2]! + 150, { x: step * 3 }],
      [tips, { ...at(tile, 0, step * 3, 0) }, IN], ...range(5, (one): Key => { const turn = (one + 1) * 9; return [tips + (one + 1) * 90, at(tile, turn, step * 3, 0)]; }),
      [tips + 750, at(tile, 70, step * 4, height * 0.350)], [tips + 1050, at(tile, 96, step * 5, b.view.height * 0.800 + height * 0.500)], [tips + 1300, at(tile, 110, step * 5, b.view.height * 1.500 + height)],
    ]);
    const coat = catCoat(3);
    const size = Math.min(b.view.width * 0.560, height * 0.460, 330);
    // Both eyes on you. Not on the board; on you.
    const headX = Math.max(size * 0.400, left - size * 0.200);
    const head = b.prop(svg('0 0 100 100', `<path d="M14 112 C10 84 24 70 50 70 C76 70 90 84 86 112 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3.600"/>${catFace(50, 48, 36, { ...coat, line: '#17120f' })}<g class="lids"><path d="M27 41 C32 32 44 34 47 42 L46 46 H28 Z M53 42 C56 34 68 32 73 41 L72 46 H54 Z" fill="${coat.fur}"/></g>`).replace('<svg ', '<svg overflow="visible" '), headX, bottom - size * 0.300, size);
    head.style.zIndex = '7';
    track(head, [[rises, { y: b.view.height * 0.500 + size * 0.500, r: 0 }, OUT], [rises + 600, { y: 0 }], [1000, { r: 0 }, SOFT], ...pushes.flatMap((push): Key[] => [[push - 60, { r: 0 }, OUT], [push + 140, { r: 3 }, SOFT], [push + 380, { r: 0 }]]), [tips + 600, { r: 0 }, SOFT], [tips + 850, { r: 7, x: size * 0.080 }], [4750, { r: 7 }, SOFT], [4950, { r: 0, x: 0 }], [5100, { y: 0 }, IN], [5560, { y: b.view.height * 0.500 + size * 0.500 }]]);
    // A slow blink, afterwards. It means love.
    head.querySelector('.lids')!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.840 }, { opacity: 1, offset: 0.860 }, { opacity: 1, offset: 0.890 }, { opacity: 0, offset: 0.910 }, { opacity: 0 }], { duration: 5600, fill: 'both' });
    // The arm is the cat's own: it turns in the shoulder, and a white mitten lies on the board.
    const long = size * 1.020;
    const paw = b.prop(svg('0 0 80 160', `<path d="M22 160 C22 120 25 90 27 50 H53 C55 90 58 120 58 160 Z" fill="${coat.fur}" stroke="#17120f" stroke-width="3.600" stroke-linejoin="round"/><path d="M22 60 C2 52 0 22 16 16 C18 4 34 2 40 8 C46 2 62 4 64 16 C80 22 78 52 58 60 C48 65 32 65 22 60 Z" fill="#fff8ee" stroke="#17120f" stroke-width="3.600" stroke-linejoin="round"/><path d="M22 18 V31 M40 12 V28 M58 18 V31" stroke="#17120f" stroke-width="3" stroke-linecap="round"/>`), headX + size * 0.200, bottom + size * 0.160 - long * 0.500, long * 0.500, long);
    paw.style.zIndex = '6';
    paw.style.transformOrigin = '50% 100%';
    const turn = 3.600;
    track(paw, [[700, { y: size * 1.200, r: 20, o: 0 }], [701, { o: 1 }, SOFT], [1150, { y: 0, r: 36 }], ...pushes.flatMap((push, one): Key[] => [[push - 20, { r: 36 + turn * one, s: 1 }, OUT], [push + 150, { r: 36 + turn * (one + 1), s: 1.040 }, SOFT], [push + 420, { r: 34 + turn * one, s: 0.980 }]]), [tips - 60, { r: 36 + turn * 3 }, OUT], [tips + 300, { r: 62 }, SOFT], [tips + 900, { r: 44, y: 0 }, IN], [tips + 1300, { y: size * 1.300, r: 24 }]]);
    b.say('tok', ...pushes);
    b.say('swish', tips + 400);
    b.say('boom', tips + 1250);
    b.say('rattle', tips + 1330);
    b.voice('meow4', 4850, 1, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('#f4dcb4');
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    // Three in the morning, two floors, one cat.
    const floors = [p.floor - h * 0.030, p.floor - h * 0.470];
    const wide = Math.min(w, h * 2.100);
    p.prop('', mid, w, h * 0.440, floors[0]! - 0).style.cssText += ';background:#a4c8c0;z-index:1';
    p.prop('', mid, w, h * 0.520, floors[1]!).style.cssText += ';background:repeating-linear-gradient(90deg, #f4c4a4 0 26px, #ecb898 26px 52px);z-index:1';
    for (const y of floors) p.prop('', mid, w, h * 0.034, y + h * 0.034).style.cssText += `;background:#8c5c3c;border-top:3px solid ${L};box-sizing:border-box;z-index:2`;
    const paint = 0;
    const size = h * (phone ? 0.260 : 0.290);
    // How often it passes, on which floor, and which way. The stairs are taken as read.
    const runs = [{ at: 500, floor: 0, way: 1 }, { at: 1500, floor: 1, way: -1 }, { at: 2500, floor: 0, way: 1 }, { at: 3400, floor: 1, way: 1 }, { at: 4300, floor: 0, way: -1 }];
    const ms = 620;
    const passes = (x: number, floor: number) => runs.filter((run) => run.floor === floor).map(({ at, way }) => ({ at: at + ms * ((way > 0 ? x + size : w - x + size) / (w + size * 2)), way }));
    const thing = (html: string, x: number, floor: number, tw: number, th: number, up = 0, z = '3', swing = 9, foot = true) => { const one = p.prop(html, x, tw, th, floors[floor]! - up); one.style.zIndex = z; if (!foot) one.style.transformOrigin = '50% 0'; track(one, [[0, { r: 0 }], ...passes(x, floor).sort((a, b) => a.at - b.at).flatMap(({ at, way }): Key[] => [[at, { r: 0 }, OUT], [at + 110, { r: way * swing }, SOFT], [at + 260, { r: -way * swing * 0.700 }, SOFT], [at + 400, { r: way * swing * 0.300 }, SOFT], [at + 520, { r: 0 }]])]); return one; };
    const X = (part: number) => mid + part * wide;
    const lampHtml = svg('0 0 60 130', `<path d="M30 40 V122" stroke="${L}" stroke-width="5"/><path d="M12 126 H48 L42 118 H18 Z" fill="#7c4c2c" ${S}/><path d="M16 4 H44 L56 44 H4 Z" fill="#fff0a4" ${S}/>`);
    const plantHtml = svg('0 0 70 110', `<path d="M35 76 C12 66 4 40 10 24 C26 34 32 50 34 66 C24 40 26 16 38 4 C48 20 46 46 37 68 C42 50 52 38 64 36 C66 54 54 70 35 76 Z" fill="#5cac5c" ${S}/><path d="M16 74 H54 L49 107 H21 Z" fill="#d8744c" ${S}/>`);
    const frame = (inner: string) => svg('0 0 70 60', `<path d="M3 3 H67 V57 H3 Z" fill="#fff8e4" stroke="#8c5c24" stroke-width="6"/>${inner}`);
    thing(lampHtml, X(phone ? -0.380 : -0.420), 0, h * 0.150, h * 0.325);
    const sofa = svg('0 0 160 84', `<path d="M20 50 V22 C20 2 140 2 140 22 V50 Z" fill="#c85c5c" ${S}/><path d="M4 38 C4 26 26 26 26 38 V74 H4 Z M134 38 C134 26 156 26 156 38 V74 H134 Z M24 46 H136 V74 H24 Z" fill="#dc7474" ${S}/><path d="M12 74 V83 M148 74 V83" stroke="${L}" stroke-width="6"/>`);
    thing(sofa, X(phone ? 0.050 : -0.140), 0, h * 0.400, h * 0.210, 0, '3', 2);
    if (!phone) { thing(plantHtml, X(0.140), 0, h * 0.160, h * 0.250); thing(svg('0 0 100 80', `<path d="M4 14 H96 M14 14 V78 M86 14 V78" stroke="${L}" stroke-width="8"/><path d="M4 14 H96" stroke="#b87c4c" stroke-width="5"/><path d="M40 12 C30 0 34 -14 50 -14 C66 -14 70 0 60 12 Z" fill="#5c8cd0" ${S}/>`).replace('<svg ', '<svg overflow="visible" '), X(0.330), 0, h * 0.250, h * 0.200, 0, '3', 4); }
    thing(frame('<path d="M10 48 L26 26 L38 40 L48 30 L60 48 Z" fill="#8cb87c"/><circle cx="50" cy="16" r="6" fill="#ffc83c"/>'), X(phone ? 0.080 : -0.280), 1, h * 0.170, h * 0.146, h * 0.260, '2', 12, false);
    const bed = svg('0 0 170 90', `<path d="M4 88 V12 C4 2 18 2 18 12 V88 M156 88 V44 C156 36 168 36 168 44 V88" fill="#a86c40" ${S}/><path d="M14 52 H160 V78 H14 Z" fill="#7c94d8" ${S}/><path d="M18 52 C18 36 50 36 52 52 Z" fill="#fff" ${S}/><path d="M50 52 C70 34 130 38 160 52 V70 H50 Z" fill="#94acec" ${S}/>`);
    thing(bed, X(phone ? -0.260 : -0.380), 1, h * 0.400, h * 0.212, 0, '3', 1.500);
    thing(svg('0 0 60 110', `<path d="M6 108 V10 H54 V108 Z" fill="#b87c4c" ${S}/><path d="M12 18 H48 V40 H12 Z M12 48 H48 V70 H12 Z M12 78 H48 V100 H12 Z" fill="#8c5c34" ${S}/><path d="M16 38 V22 h6 V38 M26 38 V20 h7 V38 M37 38 L42 22 M16 68 V52 h8 V68 M30 68 V54 h6 V68 M18 98 V82 h7 V98 M30 98 V84 h12 V98" fill="#ffe0a4" stroke="${L}" stroke-width="2"/>`), X(phone ? 0.340 : 0.040), 1, h * 0.170, h * 0.311);
    if (!phone) { thing(lampHtml, X(0.200), 1, h * 0.140, h * 0.303); thing(frame('<circle cx="35" cy="32" r="14" fill="#e8a4b4"/><path d="M24 24 L22 10 L33 19 M46 24 L48 10 L37 19" fill="#e8a4b4"/>'), X(0.340), 1, h * 0.170, h * 0.146, h * 0.240, '2', 12, false); }
    // Sound asleep, both of them, until 500 ms ago.
    for (const [index, { at, floor, way }] of runs.entries()) {
      const cat = p.prop(`${sideSvg(paint).replace('<svg ', `<svg style="display:block;width:100%;height:100%;transform:scaleX(${way})" `)}`, w / 2, size, size * 0.600, floors[floor]! + h * 0.004);
      cat.style.zIndex = '5';
      const far = w / 2 + size;
      track(cat, [[at, { x: -way * far, sx: 1.250, sy: 0.840 }], ...range(6, (step): Key => [at + ((step + 1) / 6) * ms, { x: way * far * (((step + 1) / 6) * 2 - 1), y: step % 2 ? 0 : -h * 0.050, r: way * (step % 2 ? 5 : -7) }])]);
      const dust = p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12 H150 M30 24 H190 M0 35 H120" stroke="#fff" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>', w / 2, size * 1.700, size * 0.400, floors[floor]! - h * 0.030);
      dust.style.zIndex = '4';
      track(dust, [[at + 60, { x: -way * (far + size), o: 0.900 }], [at + 60 + ms, { x: way * (far - size * 0.500), o: 0.900 }], [at + 200 + ms, { o: 0 }]]);
      p.say('scuttle', at, at + 260);
      if (index % 2 === 0) p.say('rattle', at + 350);
    }
    // And then, in the middle of the room.
    const [stops, turns, leaves] = [5300, 6200, 7900];
    const spot = mid + (phone ? 0 : wide * 0.020);
    const skid = p.prop(sideSvg(paint).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '), spot, size, size * 0.600, floors[0]! + h * 0.004);
    skid.style.zIndex = '5';
    track(skid, [[stops - 420, { x: -spot - size, sx: 1.250, sy: 0.850 }, OUT], [stops, { x: 0, sx: 0.860, sy: 1.080, r: 6 }, SOFT], [stops + 180, { sx: 1, sy: 1, r: 0 }], [stops + 300, { o: 1 }], [stops + 301, { o: 0 }]]);
    const tall = size * 0.950;
    const sat = p.prop(catSitSvg(paint, 'calm'), spot, tall * 0.780, tall, floors[0]! + h * 0.004);
    sat.style.zIndex = '5';
    // Up there. In the corner. There is nothing in the corner.
    track(sat, [[stops + 300, { o: 0, sy: 0.900 }], [stops + 301, { o: 1 }, OUT], [stops + 450, { sy: 1.030 }], [turns, { sy: 1, r: 0 }, SOFT], [turns + 250, { r: 9, sy: 1.050 }], [leaves - 300, { r: 9, sy: 1.050 }, SOFT], [leaves, { r: 0, sy: 1 }], [leaves + 1, { o: 0 }]]);
    for (const [index, dx] of [0.260, 0.310, 0.360].entries()) { const dot = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#fff" stroke="#34282c" stroke-width="1.400"/></svg>', spot + h * dx * (phone ? 0.700 : 1), h * 0.030, h * 0.030, floors[0]! - tall * 1.080); dot.style.zIndex = '5'; track(dot, [[turns + 350 + index * 300, { s: 0, o: 0 }], [turns + 351 + index * 300, { o: 1 }, OUT], [turns + 500 + index * 300, { s: 1 }], [leaves - 350, { o: 1 }], [leaves - 250, { o: 0 }]]); }
    const walk = p.prop(sideSvg(paint).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '), spot, size, size * 0.600, floors[0]! + h * 0.004);
    walk.style.zIndex = '5';
    const out = w - spot + size;
    track(walk, [[leaves, { o: 0 }], [leaves + 1, { o: 1 }], ...range(9, (step): Key => [leaves + (step + 1) * 215, { x: (out * (step + 1)) / 9, y: step % 2 ? 0 : -h * 0.006, r: step % 2 ? 1 : -1 }])]);
    p.say('squeak', stops - 60);
    p.voice('meow4', turns + 400, 0.900, 0.500);
    p.say('tok', turns + 400, turns + 700, turns + 1000);
    p.voice('trill1', leaves + 100, 0.900);
  }],
  show: { shapes: ['paw', 'star', 'dot'], colors: ['#e8964a', '#a4c8c0', '#dc7474', '#fff0a4'] },
};
export default day;
