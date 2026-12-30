/** Waffle Day: an iron shuts on the board, hisses, and it comes out with pockets where the tiles were; syrup runs through a town of waffle squares like a flood in canals, with butter for boats. */
import { IN, OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#5c3410';
const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, top } = b.box;
    const [comes, shuts, opens, eaten] = [150, 1150, 2900, 3700];
    // Under the lid, squares of the board turn into squares of something better.
    const batter = b.prop('', b.mid.x, b.mid.y, width, height, true);
    batter.style.cssText += `;background:#e8a848;border-radius:${b.size * 0.400}px;box-shadow:inset 0 0 0 ${Math.max(2, b.size * 0.100)}px #b87424;z-index:1`;
    track(batter, [[shuts + 300, { o: 0 }], [shuts + 301, { o: 1 }], [eaten + 1200, { o: 1 }], [eaten + 1600, { o: 0 }]]);
    for (const tile of b.tiles) {
      const deep = cover(tile, 'inset:-1px;background:#e8a848', `<div style="position:absolute;inset:13%;border-radius:14%;background:#c07c28;box-shadow:inset ${(b.size * 0.080).toFixed(1)}px ${(b.size * 0.100).toFixed(1)}px 0 #8c5414"></div>`);
      track(deep, [[shuts + 300, { o: 0 }], [shuts + 301, { o: 1 }]]);
      // Bites go in from the two corners that are nearest to somebody.
      const [px, py] = [(tile.x - b.box.left) / width, (tile.y - top) / height];
      const bite = Math.min(Math.hypot(px - 1.050, (py - 0.080) * (height / width)), Math.hypot(px + 0.050, (py - 0.950) * (height / width)));
      const round = Math.floor(bite / 0.300);
      const at = eaten + Math.min(4, round) * 260;
      track(tile.el, [[shuts, { y: 0, s: 1 }, OUT], [shuts + 90, { y: 3 }], [at, { y: 3, s: 1 }, OUT], [at + 90, { s: 1.080 }, IN], [at + 220, { s: 0, r: 40, o: 1 }]]);
    }
    for (const round of range(5, (index) => index)) b.say('chomp', eaten + round * 260);
    // The lid: it hangs on the top edge and falls towards us.
    const [cols, rows] = [6, Math.max(6, Math.round((height / width) * 6))];
    const lid = b.prop(`<svg viewBox="0 0 ${cols * 20 + 12} ${rows * 20 + 12}" preserveAspectRatio="none" aria-hidden="true"><rect x="1.500" y="1.500" width="${cols * 20 + 9}" height="${rows * 20 + 9}" rx="9" fill="#6c7484" stroke="#2c3040" stroke-width="3"/><rect x="9" y="9" width="${cols * 20 - 6}" height="${rows * 20 - 6}" rx="5" fill="#8c94a4" stroke="#4c5464" stroke-width="2"/><path d="M${cols * 10 - 24} 20 H${cols * 10 + 36} " stroke="#2c3040" stroke-width="0"/></svg><div style="position:absolute;left:30%;right:30%;bottom:4%;height:${(b.size * 0.900).toFixed(1)}px;border-radius:${b.size}px;background:#34303c;border:3px solid #17141c;box-sizing:border-box"></div><div class="light" style="position:absolute;left:46%;width:8%;aspect-ratio:1;top:46%;border-radius:50%;background:#ff5c3c;border:3px solid #2c3040;box-sizing:border-box"></div>`, b.mid.x, b.mid.y, width * 1.080, height * 1.050);
    lid.style.zIndex = '7';
    lid.style.transformOrigin = '50% 0';
    track(lid, [[comes, { y: -b.view.height, sy: 0.300, o: 1 }, OUT], [comes + 450, { y: 0, sy: 0.250 }, IN], [shuts, { y: 0, sy: 1 }, OUT], [shuts + 80, { sy: 0.980 }], [shuts + 160, { sy: 1 }], ...range(8, (one): Key => [shuts + 350 + one * 140, { r: one % 2 ? 0.700 : -0.700 }]), [opens - 100, { r: 0 }], [opens, { sy: 1 }, SOFT], [opens + 350, { sy: 0.200 }, IN], [opens + 700, { sy: 0.200, y: -b.view.height }]]);
    lid.querySelector('.light')!.animate([{ background: '#ff5c3c' }, { background: '#ff5c3c', offset: 0.950 }, { background: '#8cf05c' }], { duration: opens - 150, fill: 'both' });
    for (const one of range(14, (index) => index)) {
      const side = one % 2 ? 1 : -1;
      const steam = b.prop(svg('0 0 50 40', '<path d="M8 34 C-2 32 2 20 12 22 C12 8 30 6 33 17 C46 14 50 32 38 34 Z" fill="#fff" stroke="#c4ccd8" stroke-width="1.600"/>'), b.mid.x + side * width * 0.500, top + (((one * 0.570) % 1) * 0.900 + 0.050) * height, b.size * 2);
      steam.style.zIndex = '6';
      const at = shuts + 60 + one * 115;
      track(steam, [[at, { s: 0.300, o: 0 }], [at + 60, { o: 1 }, OUT], [at + 800, { x: side * b.size * 2.500, y: -b.size * 2, s: 1.500, o: 0 }]]);
    }
    b.say('clank', shuts, opens + 100);
    b.say('burner', shuts + 200, shuts + 900);
    b.say('tok', opens - 150);
    b.voice('purr', eaten + 1300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4dcf4, #fff0cc 80%)');
    const [pours, floods, sails] = [1200, 1900, 3400];
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    // Baked this morning; every pocket a window, if somebody lives there.
    const pockets = (cols: number, rows: number, lit: readonly number[]) => range(cols * rows, (one) => { const [x, y] = [10 + (one % cols) * 24, 10 + Math.floor(one / cols) * 24]; return `<path d="M${x} ${y} h16 v16 h-16 Z" fill="${lit.includes(one) ? '#fff0a4' : '#b87424'}" stroke="#8c5414" stroke-width="2.400"/>`; }).join('');
    const house = (cols: number, rows: number, tone: string, lit: readonly number[]) => svg(`0 0 ${cols * 24 + 12} ${rows * 24 + 46}`, `<path d="M2 40 L${cols * 12 + 6} 4 L${cols * 24 + 10} 40 Z" fill="#f8ecd0" ${S}/><path d="M3 40 C${cols * 6} 54 ${cols * 9} 34 ${cols * 12 + 6} 46 C${cols * 17} 56 ${cols * 20} 36 ${cols * 24 + 9} 40" fill="#f8ecd0" ${S}/><g transform="translate(0 36)"><path d="M3 4 H${cols * 24 + 9} V${rows * 24 + 9} H3 Z" fill="${tone}" ${S}/>${pockets(cols, rows, lit)}</g><circle cx="${cols * 12 + 6}" cy="6" r="7" fill="#d8304c" ${S}/>`);
    const plan = phone
      ? [{ x: 0.140, c: 3, r: 7, z: 1, f: 0.160 }, { x: 0.500, c: 3, r: 8, z: 1, f: 0.170 }, { x: 0.870, c: 3, r: 6, z: 1, f: 0.160 }]
      : [{ x: 0.060, c: 3, r: 6, z: 1, f: 0.160 }, { x: 0.200, c: 4, r: 8, z: 1, f: 0.170 }, { x: 0.360, c: 3, r: 5, z: 1, f: 0.160 }, { x: 0.510, c: 4, r: 7, z: 1, f: 0.170 }, { x: 0.670, c: 3, r: 8, z: 1, f: 0.160 }, { x: 0.820, c: 4, r: 6, z: 1, f: 0.170 }, { x: 0.960, c: 3, r: 7, z: 1, f: 0.160 }];
    const unit = h * 0.062;
    for (const [index, { x, c, r, z, f }] of plan.entries()) {
      const lit = [(index * 5 + 1) % (c * 3), c * 3 + ((index * 7) % (c * 2))];
      const foot = p.floor - h * f;
      const wide = ((c * 24 + 12) / 24) * unit;
      const tall = ((r * 24 + 46) / 24) * unit;
      p.prop(house(c, r, ['#e8a848', '#f0b85c', '#dc9c3c'][index % 3]!, lit), w * x, wide, tall, foot).style.zIndex = String(z);
      // One who has seen the flood coming since breakfast.
      const spot = lit[1]!;
      const seen = p.prop(headSvg([0, 1, 5, 2, 4, 6, 3][index]!, 'happy'), w * x - wide / 2 + ((18 + (spot % c) * 24) / 24) * unit, unit * 1.050, unit * 0.910, foot - tall + ((46 + Math.floor(spot / c) * 24 + 27) / 24) * unit);
      seen.style.zIndex = '2';
      track(seen, [[pours + 200 + index * 150, { sy: 0, o: 0 }], [pours + 201 + index * 150, { o: 1 }, OUT], [pours + 450 + index * 150, { sy: 1.100 }], ...range(12, (one): Key => [pours + 700 + index * 150 + one * 420, { r: one % 2 ? 7 : -7, sy: 1 }, SOFT])]);
    }
    // The jug is somewhere above. It is a large jug.
    const spout = mid + (phone ? w * 0.290 : w * 0.200) * -1;
    const jug = p.prop(svg('0 0 140 100', `<path d="M112 30 C140 30 140 78 108 74" fill="none" stroke="${L}" stroke-width="12"/><path d="M112 30 C140 30 140 78 108 74" fill="none" stroke="#fff" stroke-width="6"/><path d="M4 18 L30 24 H114 C120 50 114 84 100 94 H46 C30 84 26 60 28 40 Z" fill="#fff" ${S}/><path d="M32 46 C60 38 90 54 115 44 L114 62 C90 70 60 56 34 64 Z" fill="#5c9cd8"/>`), spout + h * 0.170, h * 0.420, h * 0.300, p.floor - h * 0.690);
    jug.style.zIndex = '4';
    jug.style.transformOrigin = '6% 20%';
    track(jug, [[200, { x: h * 0.200, y: -h * 0.500, r: 10 }, OUT], [pours - 200, { x: 0, y: 0, r: 0 }, SOFT], [pours + 100, { r: -34 }], [5200, { r: -36 }, SOFT], [5500, { r: 0 }, IN], [6100, { y: -h * 0.600, r: 0 }]]);
    const stream = p.prop('<svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M5 0 C2 30 8 60 3 100 H17 C13 60 18 30 15 0 Z" fill="#b85c14"/><path d="M8 4 C6 30 10 60 7 98" fill="none" stroke="#e8984c" stroke-width="2.600"/></svg>', spout - h * 0.024, h * 0.060, h * 0.910, p.floor - h * 0.020);
    stream.style.zIndex = '3';
    stream.style.transformOrigin = '50% 0';
    track(stream, [[pours, { sy: 0, o: 1 }, IN], [pours + 500, { sy: 1 }], [5150, { sx: 1 }, SOFT], [5400, { sx: 0.200 }], [5500, { o: 0 }]]);
    const flood = (tone: string, light: string, z: string, up: number, late: number, drift: number) => {
      const sea = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 C30 2 60 2 100 14 C140 26 160 26 200 14 C240 2 260 2 300 14 C340 26 370 26 400 14 V100 H0 Z" fill="${tone}"/><path d="M20 24 C50 14 70 16 100 26 M220 24 C250 14 270 16 300 26 M130 48 H170 M330 52 H372 M40 62 H80" fill="none" stroke="${light}" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.300, h * 0.400, p.floor + h * 0.420);
      sea.style.zIndex = z;
      track(sea, [[floods + late, { y: 0, x: -drift }, SOFT], [floods + late + 2200, { y: -h * up, x: drift }, SOFT], ...range(4, (one): Key => [floods + late + 3400 + one * 1200, { y: -h * (up + (one % 2 ? 0.008 : -0.008)), x: one % 2 ? drift : -drift }, SOFT])]);
    };
    flood('#c86c1c', '#f0a45c', '3', 0.300, 0, w * 0.030);
    flood('#a84c0c', '#e08c3c', '6', 0.160, 250, -w * 0.040);
    // Butter floats. One stands at the back, with a fork.
    const boats = phone ? [{ paint: 0, at: sails, x: 0.060, tall: 0.300 }, { paint: 5, at: sails + 2100, x: -0.260, tall: 0.300 }] : [{ paint: 0, at: sails, x: 0.270, tall: 0.340 }, { paint: 5, at: sails + 1100, x: 0.010, tall: 0.340 }, { paint: 1, at: sails + 2200, x: -0.260, tall: 0.340 }];
    for (const { paint, at, x, tall } of boats) {
      const fork = '<g transform="translate(43 0)"><path d="M0 -14 V74" stroke="#4c5464" stroke-width="4.600" stroke-linecap="round"/><path d="M0 -14 V74" stroke="#d4dce8" stroke-width="2.400" stroke-linecap="round"/><path d="M-5 -30 V-20 C-5 -13 5 -13 5 -20 V-30 M0 -30 V-14" fill="none" stroke="#4c5464" stroke-width="3" stroke-linecap="round"/></g>';
      const cat = catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" style="position:absolute;left:17%;top:0;width:48%;height:74%" ').replace(/<\/svg>$/, `<path d="M10 12 C14 6 36 6 40 12 L48 13 C48 16 2 16 2 13 Z" fill="#f8ecd0" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/><path d="M11 12 C20 14 30 14 39 12" fill="none" stroke="#d8304c" stroke-width="2.600"/>${catHold(catCoat(paint), fork, [[1, [43, 30]], [-1, [41, 45]]])}</svg>`);
      const boat = p.prop(`${cat}<svg viewBox="0 0 150 40" aria-hidden="true" style="position:absolute;left:0;bottom:0;width:100%;height:32%"><path d="M4 12 L22 3 H146 L130 12 Z" fill="#fff4b4" ${S}/><path d="M4 12 H130 V37 H4 Z" fill="#ffe47c" ${S}/><path d="M130 12 L146 3 V28 L130 37 Z" fill="#f0c84c" ${S}/><path d="M36 12 V20 M68 12 V20 M100 12 V20" stroke="${L}" stroke-width="2.400"/></svg>`, mid + w * x, h * tall, h * tall * 0.860, p.floor - h * 0.100);
      boat.style.zIndex = '5';
      const from = -(w * (0.500 + x) + h * 0.300);
      track(boat, [[at, { x: from, y: 0, r: 0 }], ...range(6, (one): Key => { const part = (one + 1) / 6; return [at + (one + 1) * ((9600 - at) / 6), { x: from + (w * 0.260 - from) * (1 - (1 - part) ** 1.500), y: one % 2 ? 0 : -h * 0.014, r: one % 2 ? 2 : -2 }, SOFT]; })]);
      p.voice(paint === 0 ? 'trill1' : 'meow1', at + 900, 1, 0.500);
    }
    // And a berry or two, on their own business.
    for (const one of range(phone ? 4 : 8, (index) => index)) { const berry = p.prop(svg('0 0 24 24', `<circle cx="12" cy="13" r="10" fill="#4c5cb8" stroke="#1c2454" stroke-width="2.200"/><path d="M8 7 L12 9 L16 7 L15 11 L9 11 Z" fill="#1c2454"/><path d="M6 14 q1 5 5 6" fill="none" stroke="#a4b0f0" stroke-width="2" stroke-linecap="round"/>`), w * ((one * 0.755 + 0.150) % 1), h * 0.060, h * 0.060, p.floor - h * 0.075); berry.style.zIndex = '7'; const at = floods + 1300 + one * 190; track(berry, [[at, { y: -h * 0.900, o: 0 }], [at + 1, { o: 1 }, IN], [at + 500, { y: h * 0.040 }, OUT], [at + 800, { y: -h * 0.010 }, SOFT], ...range(5, (step): Key => [at + 1300 + step * 700, { y: step % 2 ? 0 : h * 0.014, x: (step + 1) * w * 0.010, r: step * 14 }, SOFT])]); }
    p.say('bubble', pours + 300, floods + 700, 4600);
    p.say('splash', floods + 1700, floods + 2200);
    p.voice('purr', 8400);
  }],
  show: { shapes: ['drop', 'heart', 'star'], colors: ['#c86c1c', '#ffe47c', '#e8a848', '#d8304c'] },
};
export default day;
