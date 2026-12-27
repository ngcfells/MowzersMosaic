/** Senior Citizens Day: old hands play dominoes with the tiles, slam the last, and sweep the table; a slow waltz of two gray cats, and round them the hall is as it was fifty years ago. */
import { IN, OUT, SOFT, cover, headSvg, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const PIPS: readonly (readonly number[])[] = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const half = (count: number, y: number) => PIPS[count]!.map((spot) => `<circle cx="${10 + (spot % 3) * 10}" cy="${y + 10 + Math.floor(spot / 3) * 10}" r="3.600" fill="#24201c"/>`).join('');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [turns, plays, slams, sweeps] = [150, 900, 3500, 4100];
    const table = b.prop('', b.mid.x, b.mid.y, width, height, true);
    table.style.cssText += ';background:#2c7c54;z-index:1;border-radius:6px';
    track(table, [[turns, { o: 0 }], [turns + 400, { o: 1 }], [4900, { o: 1 }], [5400, { o: 0 }]]);
    // A game goes round the table as a snake does: along, down, and back.
    const bone = Math.min(width / 7.200, height / 9);
    const [stepX, rowsOf] = [bone * 2.060, 4];
    const perRow = Math.max(2, Math.floor((width - bone * 0.600) / stepX));
    const gapY = (height * 0.780) / (rowsOf - 1);
    const values = [6, 4, 4, 2, 5, 5, 1, 3, 3, 6, 0, 2, 4, 1, 6, 5, 2, 3];
    const places = range(rowsOf, (row) => range(perRow, (col) => ({ x: left + width / 2 + ((row % 2 ? perRow - 1 - col : col) - (perRow - 1) / 2) * stepX, y: top + height * 0.110 + row * gapY, r: row % 2 ? 90 : -90 }))).flat();
    const count = places.length;
    const each = (slams - plays) / count;
    const own = b.tiles.map((tile) => ({ tile, luck: b.random() })).sort((one, two) => one.luck - two.luck);
    for (const [index, { tile, luck }] of own.entries()) {
      // Many squares make a bone. Those that nobody drew lie face down till they are wanted.
      const mine = index % count;
      const spot = places[mine]!;
      const at = plays + mine * each - 60;
      const black = cover(tile, 'inset:1px;background:#f8f0dc;border-radius:3px', '<div style="position:absolute;inset:18%;border:1px solid #d8c8a0;border-radius:3px"></div>');
      track(black, [[turns + luck * 300, { o: 0 }], [turns + luck * 300 + 200, { o: 1 }]]);
      track(tile.el, [[turns + 300, { x: 0, y: 0, r: 0 }, SOFT], [turns + 700, { x: Math.cos(index) * b.size * 0.700, y: Math.sin(index) * b.size * 0.700, r: luck * 60 - 30 }], [Math.max(at, turns + 701), {}, IN], [Math.max(at, turns + 701) + 190, { x: spot.x - tile.x, y: spot.y - tile.y, s: 0.500, r: luck * 200 }], [Math.max(at, turns + 701) + 200, { o: 0 }]]);
    }
    const paints = [1, 4];
    for (const [index, { x, y, r }] of places.entries()) {
      const last = index === count - 1;
      const at = last ? slams : plays + index * each + 60;
      const piece = b.prop(svg('0 0 40 80', `<path d="M4 1 H36 Q39 1 39 4 V76 Q39 79 36 79 H4 Q1 79 1 76 V4 Q1 1 4 1 Z" fill="#fff8e4" stroke="#24201c" stroke-width="2"/><path d="M6 40 H34" stroke="#24201c" stroke-width="2"/><circle cx="20" cy="40" r="2.400" fill="#c89c4c"/>${half(values[index % values.length]!, 0)}${half(values[(index + 1) % values.length]!, 40)}`), x, y, bone, bone * 2);
      piece.style.zIndex = '4';
      const [side, swept] = [index % 2 ? 1 : -1, sweeps + 180 + ((x - left) / width) * 420];
      track(piece, [[at - 120, { x: side * bone, y: -bone * 0.800, r: r + side * 30, s: last ? 2 : 1.300, o: 0 }], [at - 119, { o: 1 }, IN], [at, { x: 0, y: 0, r, s: 1 }, OUT], ...(at + 40 < slams ? [[slams, { y: 0, r }, OUT] as Key, [slams + 90, { y: -bone * 0.500, r: r + side * 9 }, IN] as Key, [slams + 200, { y: 0, r: r + side * 3 }] as Key] : []), [swept, {}, 'linear'], [5500, { x: ((5500 - swept) / 420) * width * 0.900 + b.view.width * 0.200, y: Math.sin(index * 2) * bone, r: r + 200 }]]);
      b.say('tok', at);
    }
    const thick = bone * 2.200;
    for (const side of [-1, 1] as const) {
      const { fur, line } = catCoat(paints[side < 0 ? 0 : 1]!);
      const long = b.view.width;
      const arm = b.prop(`<div style="position:absolute;left:50%;top:50%;width:${thick.toFixed(1)}px;height:${long.toFixed(1)}px;transform:translate(-50%,-50%) rotate(${side < 0 ? 90 : -90}deg)">${reach(fur, line, Math.round((long / thick) * 40))}<div style="position:absolute;left:15%;right:15%;top:${(thick * 1.250).toFixed(1)}px;bottom:0;box-sizing:border-box;border:2px solid ${line};border-radius:5px;background:${side < 0 ? '#7c4c5c' : '#54749c'}"></div><div style="position:absolute;left:12%;right:12%;top:${(thick * 1.200).toFixed(1)}px;height:${(thick * 0.340).toFixed(1)}px;box-sizing:border-box;border:2px solid ${line};border-radius:5px;background:repeating-linear-gradient(90deg, ${side < 0 ? '#a46c7c 0 4px, #7c4c5c 4px 8px' : '#7c9cc4 0 4px, #54749c 4px 8px'})"></div></div>`, side < 0 ? left - long / 2 : left + width + long / 2, b.mid.y, long, thick);
      arm.style.zIndex = '6';
      const mine = places.map((spot, index) => ({ ...spot, at: index === count - 1 ? slams : plays + index * each + 60, index })).filter(({ index }) => (index === count - 1 ? side > 0 : index % 2 === (side < 0 ? 0 : 1)));
      const at = (x: number) => (side < 0 ? x - left + bone * 0.700 : x - left - width - bone * 0.700);
      track(arm, [[plays - 400, { x: -side * -1 * -width * 0.200, o: 1 }], ...mine.flatMap(({ x, y, at: when, index }): Key[] => [[Math.max(plays - 390, when - each * 0.900), {}, SOFT], [when - 10, { x: at(x), y: y - b.mid.y }], [when + 40, {}, index === count - 1 ? OUT : SOFT]]), ...(side > 0 ? [[slams + 500, { x: at(places.at(-1)!.x) }, SOFT] as Key, [slams + 900, { x: width * 0.400 + thick }] as Key] : [[slams + 200, {}, SOFT] as Key, [sweeps, { x: -thick * 0.200, y: 0 }, SOFT] as Key, [sweeps + 700, { x: width + thick * 0.500 }] as Key, [sweeps + 1200, { x: -width * 0.600 }] as Key])]);
    }
    b.say('boom', slams);
    b.say('rattle', slams + 60, sweeps + 250);
    b.say('swish', sweeps + 100);
    b.voice('snicker', slams + 250, 0.800, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // The hall today: stacked chairs, strip light, notice board.
    p.sky('linear-gradient(#c8ccc4, #b4b8b0)');
    const then = p.sky('radial-gradient(circle at 50% 30%, #ffd88c, #a84c4c 85%)');
    then.style.isolation = 'isolate';
    const [starts, turns] = [500, 2300];
    track(then, [[turns, { o: 0 }, SOFT], [turns + 1700, { o: 1 }]]);
    const L = '#3c2028';
    const now = (html: string, x: number, wide: number, tall: number, foot: number) => { const one = p.prop(html, x, wide, tall, foot); track(one, [[turns, { o: 1 }, SOFT], [turns + 1300, { o: 0 }]]); return one; };
    const once = (html: string, x: number, wide: number, tall: number, foot: number, late = 0) => { const one = p.prop(html, x, wide, tall, foot); track(one, [[turns + 300 + late, { o: 0 }, SOFT], [turns + 1700 + late, { o: 1 }]]); return one; };
    const span = Math.min(w * 0.980, h * 1.500);
    p.prop('', mid, w, h * 0.240).style.background = '#8c8c84';
    once('', mid, w, h * 0.240, p.floor).style.background = 'repeating-linear-gradient(90deg, #c87c44 0 38px, #b86c38 38px 76px)';
    now(svg('0 0 160 20', '<path d="M4 4 H156 V14 H4 Z" fill="#f4fcf8" stroke="#6c706c" stroke-width="2.600"/>'), mid, h * 0.460, h * 0.058, p.floor - h * 0.800);
    now(svg('0 0 80 120', `${range(5, (one) => `<path d="M12 ${100 - one * 18} H60 V${106 - one * 18} H12 Z" fill="#dc7c3c" stroke="#54585c" stroke-width="2.600"/>`).join('')}<path d="M14 118 V30 M58 118 V30 M58 30 V6" fill="none" stroke="#54585c" stroke-width="3.600"/>`), mid - span * 0.390, h * 0.200, h * 0.300, p.floor - h * 0.170);
    now(svg('0 0 100 70', '<path d="M3 3 H97 V67 H3 Z" fill="#c8a878" stroke="#6c5438" stroke-width="4"/><path d="M12 12 h22 v26 h-22 Z M42 14 h18 v20 h-18 Z M68 10 h20 v30 h-20 Z M20 46 h30 v14 h-30 Z M62 48 h22 v12 h-22 Z" fill="#fff" stroke="#8c8c84" stroke-width="1.600"/>'), mid + span * 0.360, h * 0.280, h * 0.196, p.floor - h * 0.430);
    // And then: garlands, lights, a band that all of them know the names of.
    const ball = once(svg('0 0 80 110', `<path d="M40 0 V34" stroke="${L}" stroke-width="3"/><circle cx="40" cy="66" r="31" fill="#dce4f4" stroke="${L}" stroke-width="3"/><path d="M12 52 H68 M9 66 H71 M12 80 H68 M40 35 V97 M26 38 C16 56 16 76 26 94 M54 38 C64 56 64 76 54 94" fill="none" stroke="#8c94b4" stroke-width="2.600"/><path class="glint" d="M28 46 h9 v7 h-9 Z M46 60 h9 v7 h-9 Z M24 72 h9 v7 h-9 Z" fill="#fff"/>`), mid, h * 0.180, h * 0.248, p.floor - h * 0.720);
    ball.querySelector('.glint')!.animate([{ opacity: 1 }, { opacity: 0.200 }, { opacity: 1 }], { duration: 700, iterations: Infinity });
    once(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q50 50 100 10 Q150 50 200 6 Q250 50 300 10 Q350 50 400 6" fill="none" stroke="${L}" stroke-width="2.600" vector-effect="non-scaling-stroke"/>${range(16, (one) => { const x = 12 + one * 25; const y = 12 + Math.sin((((x % 100) / 100) * Math.PI)) * 19; return `<path d="M${x - 6} ${y} H${x + 6} L${x} ${y + 17} Z" fill="${['#ff6c7c', '#ffe05c', '#5cc4b4', '#fff'][one % 4]!}" stroke="${L}" stroke-width="1.400" vector-effect="non-scaling-stroke"/>`; }).join('')}</svg>`, mid, w, h * 0.150, p.floor - h * 0.720, 200);
    const stage = p.floor - h * 0.270;
    once('', mid, span * 0.960, h * 0.060, p.floor - h * 0.215).style.cssText += `;background:#7c2c3c;border:2px solid ${L};box-sizing:border-box`;
    const band = [
      { paint: 0, dx: -0.350, thing: '<path d="M27 40 L52 26 M50 20 C62 18 64 36 53 34 Z" fill="#ffc83c" stroke="#6c4404" stroke-width="3.600" stroke-linejoin="round"/><path d="M27 40 L52 26" stroke="#ffc83c" stroke-width="2.600"/>', arms: [[1, [38, 34]]] as const },
      { paint: 5, dx: phone ? 0.350 : -0.200, thing: '<path d="M6 62 C-4 52 4 40 11 42 C13 34 25 34 27 42 C34 40 42 52 32 62 C24 68 14 68 6 62 Z" fill="#b8682c" stroke="#3c1c08" stroke-width="2"/><path d="M19 44 V-6" stroke="#3c1c08" stroke-width="5"/><circle cx="19" cy="53" r="4" fill="#3c1c08"/>', arms: [[-1, [18, 22]]] as const },
      ...(phone ? [] : [{ paint: 3, dx: 0.200, thing: '<path d="M4 44 H46 V60 H4 Z" fill="#fff" stroke="#3c2028" stroke-width="2"/><path d="M12 44 V53 M20 44 V53 M28 44 V53 M36 44 V53" stroke="#3c2028" stroke-width="4"/>', arms: [[-1, [12, 44]], [1, [38, 44]]] as const }, { paint: 2, dx: 0.350, thing: '<ellipse cx="25" cy="56" rx="20" ry="7" fill="#fff" stroke="#3c2028" stroke-width="2"/><path d="M5 56 V68 C5 74 45 74 45 68 V56" fill="#e8504c" stroke="#3c2028" stroke-width="2"/>', arms: [[-1, [12, 50]], [1, [38, 50]]] as const }]),
    ];
    const bt = h * 0.230;
    for (const [index, { paint, dx, thing, arms }] of band.entries()) { const front = arms.length === 2 ? 'none' : arms[0]![0] === 1 ? 'left' : 'right'; const cat = once(catSitSvg(paint, 'happy', 'up', { front, tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(paint), thing, arms)}</svg>`), mid + span * dx, bt * 0.780, bt, stage + h * 0.010, 300 + index * 130); cat.firstElementChild!.animate([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }], { duration: 640, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); }
    // Two of them, cheek to cheek. The knees have been spoken to.
    const tall = h * (phone ? 0.370 : 0.460);
    const old = '<path d="M19 26 l-3 1 M31 26 l3 1" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>';
    const [one, two] = [catCoat(1), catCoat(4)];
    const partner = (paint: number, x: number, extra: string) => `<g transform="translate(${x} 0)">${catSitSvg(paint, 'happy', 'up', { front: 'none', tail: x < 20 }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}${old}${extra}</g>`;
    const tie = '<path d="M25 36 L17 32 V40 Z M25 36 L33 32 V40 Z" fill="#c8303c" stroke="#3c0c14" stroke-width="1.500" stroke-linejoin="round"/>';
    const pearls = `${range(7, (index) => `<circle cx="${14 + index * 3.700}" cy="${33 + Math.sin((index / 6) * Math.PI) * 5}" r="1.900" fill="#fff" stroke="#8c7c9c" stroke-width="0.700"/>`).join('')}<g transform="translate(37 9)"><circle r="4.600" fill="#ff6c8c" stroke="#5c1430" stroke-width="1.400"/><circle r="1.800" fill="#ffe05c"/></g>`;
    // Her arm on his shoulder, his round her back, and nothing between them that needs saying.
    const armOf = (coat: typeof one, d: string) => `<path d="${d}" fill="none" stroke="${coat.line}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${coat.fur}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const pair = `<svg viewBox="0 0 90 66" aria-hidden="true" overflow="visible">${partner(4, 34, pearls)}${partner(1, 2, tie)}${armOf(two, 'M51 37 C45 39 39 38 35 35')}${armOf(two, 'M68 38 C75 43 75 49 69 52')}${armOf(one, 'M36 43 C42 48 48 48 53 46')}${armOf(one, 'M18 38 C12 44 10 48 14 52')}</svg>`;
    const couple = p.prop(pair, mid, tall * (90 / 66), tall, p.floor - h * 0.030);
    couple.style.zIndex = '5';
    // One, two, three; one, two, three. A turn on every other bar.
    const beat = 420;
    const bars = Math.floor((9700 - starts) / (beat * 3));
    const far = span * (phone ? 0.090 : 0.150);
    track(couple, [[0, { x: 0, sx: 1 }], ...range(bars, (bar): Key[] => { const at = starts + bar * beat * 3; const side = bar % 2 ? 1 : -1; const face = Math.floor((bar + 1) / 2) % 2 ? -1 : 1; const before = Math.floor(bar / 2) % 2 ? -1 : 1; return [[at, { y: 0, r: 0 }, SOFT], [at + beat * 0.900, { x: side * far * 0.500, y: h * 0.010, r: side * 3, sx: before === face ? before : before * 0.100 }, SOFT], [at + beat * 1.900, { x: side * far, y: -h * 0.016, r: side * 4, sx: face }, SOFT], [at + beat * 2.700, { y: -h * 0.010, r: side * 2 }, SOFT]]; }).flat()]);
    // The same years on them as before; only the light is kinder. And friends, along the wall.
    const guests = phone ? 0 : 4;
    for (const index of range(guests, (each) => each)) { const side = index % 2 ? 1 : -1; const x = mid + side * (span * 0.470 + Math.floor(index / 2) * h * 0.190); if (x < h * 0.080 || x > w - h * 0.080) continue; const guest = once(headSvg([5, 0, 2, 6][index]!, 'happy'), x, h * 0.170, h * 0.148, p.floor + h * 0.010, 500 + index * 100); guest.style.zIndex = '6'; guest.firstElementChild!.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }], { duration: 1260, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); }
    for (const index of range(phone ? 9 : 18, (each) => each)) { const spot = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="10" rx="9" ry="7" fill="#fff8d8"/></svg>', w * ((index * 0.755) % 1), h * 0.050, h * 0.040, p.floor - h * (0.020 + ((index * 0.570) % 1) * 0.860)); spot.style.zIndex = '1'; const at = turns + 1200; track(spot, [[at, { o: 0, x: 0 }], [at + 700, { o: 0.550, x: h * 0.060 }], [9900, { x: h * 0.420 }]]); }
    p.say('fiddle', ...range(bars, (bar) => starts + bar * beat * 3));
    p.say('drum-low', ...range(bars, (bar) => starts + bar * beat * 3));
    p.say('drum-slap', ...range(bars, (bar) => [starts + bar * beat * 3 + beat, starts + bar * beat * 3 + beat * 2]).flat());
    p.voice('purr', 5000, 0.800);
    p.voice('purr', 8600, 0.800);
  }],
  show: { calm: true, shapes: ['heart', 'petal', 'star'], colors: ['#ff6c7c', '#ffe05c', '#5cc4b4', '#dce4f4'] },
};
export default day;
