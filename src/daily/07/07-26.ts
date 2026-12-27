/** World Tofu Day: the blocks wobble, are cut again and again to smaller cubes, and slide off the knife; a plain white block sits between spices, and takes the color of each that says hello. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [sets, wobbles, chops, slides] = [150, 750, 1500, 4000];
    // Halves, quarters, eighths: every cut goes through all of it.
    const cuts = [
      { across: false, parts: 2 }, { across: true, parts: 2 }, { across: false, parts: 4 }, { across: true, parts: 4 }, { across: false, parts: 8 }, { across: true, parts: 8 },
    ];
    const beat = (slides - chops - 100) / cuts.length;
    const gap = Math.min(b.size * 0.220, 7);
    for (const tile of b.tiles) {
      const [px, py] = [(tile.x - left) / width, (tile.y - top) / height];
      const own = b.random();
      const curd = cover(tile, 'inset:-1px;background:linear-gradient(135deg, #fffef6, #ece4d0)', own < 0.400 ? `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="${(8 + own * 60).toFixed(0)}" cy="${(30 - own * 40).toFixed(0)}" r="2" fill="#d4c8a8"/><circle cx="28" cy="29" r="1.500" fill="#d4c8a8"/></svg>` : '');
      track(curd, [[sets + own * 300, { o: 0 }], [sets + 250 + own * 300, { o: 1 }]]);
      const keys: Key[] = [[wobbles, { x: 0, y: 0 }, SOFT]];
      for (const one of range(4, (index) => index)) keys.push([wobbles + 130 + one * 140, { x: (one % 2 ? 1 : -1) * (1 - py) * b.size * 0.500 * (1 - one / 5) }, SOFT]);
      let [x, y] = [0, 0];
      for (const [index, { across, parts }] of cuts.entries()) {
        const at = chops + index * beat;
        // The knife comes down, all of it shivers, and there is a little more air in it than there was.
        const before = across ? y : x;
        const next = (Math.floor((across ? py : px) * parts) - (parts - 1) / 2) * gap * (index < 2 ? 1.600 : index < 4 ? 1.300 : 1);
        if (across) y = next; else x = next;
        keys.push([at, { x: across ? x : before, y: across ? before : y }, OUT], [at + 90, { x: across ? x : next * 1.600, y: across ? next * 1.600 : y }, SOFT], [at + 200, { x, y }]);
      }
      // A hand under it all, a tilt, and it goes: the lowest corner first.
      const goes = slides + (1 - px) * 350 + own * 60 + (1 - py) * 160;
      keys.push([slides - 40, { x, y, r: 0 }], [goes, { x: x + 3, y: y + px * b.size * 0.400 }, IN], [goes + 760, { x: x + width * 0.550 + own * b.size, y: y + b.view.height - tile.y + b.size * 3, r: own * 160 }]);
      track(tile.el, keys);
    }
    const long = Math.max(width, height) * 1.250;
    const blade = b.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 8 H300 V36 C200 48 60 50 4 40 Z" fill="#d8e0e8" stroke="#34404c" stroke-width="3" stroke-linejoin="round"/><path d="M10 40 C90 46 210 44 298 34" fill="none" stroke="#fff" stroke-width="4"/><path d="M300 10 H392 C398 10 398 32 392 32 H300 Z" fill="#7c4c2c" stroke="#2c1808" stroke-width="3" stroke-linejoin="round"/></svg>`, 0, 0, long * 1.300, Math.max(26, width * 0.110));
    blade.style.zIndex = '7';
    const keys: Key[] = [];
    for (const [index, { across, parts }] of cuts.entries()) {
      const at = chops + index * beat;
      const stops = Math.min(3, parts - 1);
      const angle = across ? 0 : 90;
      for (const one of range(stops, (each) => each)) {
        const place = (one + 1) / (stops + 1);
        const spot = across ? { x: b.mid.x + long * 0.130, y: top + height * place } : { x: left + width * place, y: b.mid.y + long * 0.130 };
        const when = at - 120 + (one * (beat - 90)) / stops;
        const lift = across ? { x: spot.x + b.size * 1.500, y: spot.y } : { x: spot.x, y: spot.y + b.size * 1.500 };
        keys.push([when, { ...lift, r: angle, s: 1.080, o: 1 }, IN], [when + Math.min(90, beat / stops / 2 - 10), { ...spot, s: 1 }, OUT]);
      }
    }
    track(blade, [[chops - 500, { x: b.view.width + long, y: b.mid.y, r: 90 }, OUT], ...keys, [slides - 60, {}, SOFT], [slides + 300, { x: b.mid.x + long * 0.100, y: bottom + b.size * 0.300, r: 14 }], [slides + 900, {}, IN], [5450, { x: b.view.width + long }]]);
    b.say('tok', ...cuts.map((_, index) => chops + index * beat), ...cuts.map((_, index) => chops + (index + 0.500) * beat));
    b.say('squeak', wobbles + 100, wobbles + 380);
    b.say('swish', slides + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f0e0c4, #e0c49c)');
    p.prop('<svg viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1 H400 V13 H0 Z" fill="#a87444" stroke="#4c2c10" stroke-width="1.600"/></svg>', mid, w * 1.020, h * 0.040, p.floor - h * 0.720);
    p.prop('', mid, w, h * 0.260).style.background = 'repeating-linear-gradient(90deg, #00000012 0 2px, transparent 2px 60px), linear-gradient(#c08850, #a06c3c)';
    const span = Math.min(w, h * 1.500);
    const table = p.floor - h * 0.140;
    const L = '#3c2414';
    // Four jars. Each of them, it must be said, has a good deal of personality.
    const spices = [
      { name: 'chili', color: '#e8402c', dark: '#8c1408', art: '<path d="M30 14 C26 6 34 2 38 6 M34 14 C48 16 52 36 34 56 C44 38 24 30 26 18 Z" fill="#e8402c" stroke="#5c0c04" stroke-width="2.400" stroke-linejoin="round"/>' },
      { name: 'turmeric', color: '#ffb81c', dark: '#a86404', art: '<path d="M14 30 C14 18 26 20 28 12 C36 8 40 16 38 22 C50 20 56 32 46 38 C44 48 32 44 28 40 C18 46 12 40 14 30 Z" fill="#ffb81c" stroke="#7c4404" stroke-width="2.400" stroke-linejoin="round"/>' },
      { name: 'herb', color: '#5cb83c', dark: '#1c6414', art: '<path d="M32 54 V24 M32 30 C16 30 12 18 14 10 C26 10 32 18 32 28 C32 16 40 8 52 10 C52 24 44 30 32 30 M32 44 C22 44 18 38 18 32 C28 32 32 38 32 44 C32 36 38 32 46 32 C46 40 40 44 32 44" fill="#5cb83c" stroke="#144c0c" stroke-width="2.400" stroke-linejoin="round"/>' },
      { name: 'beet', color: '#c83c94', dark: '#6c1048', art: '<path d="M32 22 C26 12 20 8 16 4 M32 22 C32 12 34 6 38 2 M32 22 C40 12 46 10 50 8" fill="none" stroke="#3c8c34" stroke-width="4" stroke-linecap="round"/><path d="M32 20 C52 20 52 42 32 56 C12 42 12 20 32 20 Z" fill="#c83c94" stroke="#4c0830" stroke-width="2.400"/>' },
    ] as const;
    const jar = ({ color, dark, art }: (typeof spices)[number]) => svg('0 0 80 120', `<path d="M14 28 H66 C72 34 74 40 74 48 V106 C74 114 68 117 62 117 H18 C12 117 6 114 6 106 V48 C6 40 8 34 14 28 Z" fill="#f4fcff" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M9 50 H71 V106 C71 112 66 114 62 114 H18 C14 114 9 112 9 106 Z" fill="${color}"/><path d="M9 54 q8 -8 16 0 t16 0 t16 0 t14 0" fill="none" stroke="${dark}" stroke-width="2.600" opacity="0.500"/><path d="M12 8 H68 V28 H12 Z" fill="#c89458" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><circle cx="28" cy="72" r="4" fill="${L}"/><circle cx="52" cy="72" r="4" fill="${L}"/><path d="M32 82 Q40 90 48 82" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/><g transform="translate(27 88) scale(0.420)">${art}</g>`);
    const greet = 1650;
    const first = 1000;
    const size = h * (phone ? 0.260 : 0.300);
    const cubeWide = h * (phone ? 0.300 : 0.360);
    const places = phone ? [-0.350, 0.350, -0.330, 0.330] : [-0.400, 0.235, -0.235, 0.400];
    for (const [index, spice] of spices.entries()) {
      const at = first + index * greet;
      const back = phone && index > 1;
      const x = mid + span * places[index]!;
      const one = p.prop(jar(spice), x, size * 0.667, size, back ? p.floor - h * 0.715 : table + h * 0.030);
      one.style.zIndex = '3';
      const way = places[index]! < 0 ? 1 : -1;
      // Hello! says one; it hops, it bows, and a little of it goes over.
      track(one, [[at, { y: 0, r: 0 }, OUT], [at + 160, { y: -h * 0.050 }, IN], [at + 320, { y: 0 }, SOFT], [at + 560, { r: way * 24 }, SOFT], [at + 900, { r: way * 20 }, SOFT], [at + 1150, { r: 0 }], [7900, { y: 0 }, OUT], ...range(7, (step): Key => [8050 + step * 230 + index * 30, { y: step % 2 ? 0 : -h * 0.045 }, step % 2 ? OUT : IN])]);
      for (const bit of range(16, (each) => each)) {
        const speck = p.prop('', mid, h * (0.012 + (bit % 3) * 0.005), h * (0.012 + (bit % 3) * 0.005), table - cubeWide * 0.700);
        speck.style.cssText += `;background:${spice.color};border-radius:50%;z-index:6`;
        const from = { x: x - mid + way * size * 0.450, y: (back ? -h * 0.340 : -size * 0.350) };
        const when = at + 520 + bit * 24;
        track(speck, [[when - 1, { ...from, o: 0 }], [when, { o: 1 }, OUT], [when + 190, { x: from.x * 0.500, y: from.y - h * 0.080 }, IN], [when + 420, { x: (((bit * 0.755) % 1) - 0.500) * cubeWide * 0.800, y: ((bit * 0.570) % 1) * cubeWide * 0.300 }], [when + 520, { o: 0 }]]);
      }
      p.say('hop', at);
      p.say('swish', at + 560);
      p.voice((['meow1', 'trill1', 'meow2', 'trill2'] as const)[index]!, at + 60, 1.200, 0.400);
    }
    // The block itself. It has no opinions; it has excellent manners.
    const faces: readonly (readonly [string, string, string, number])[] = [['#fffdf2', '#f0e8d4', '#dcd0b4', 0], ...spices.map(({ color, dark }, index): readonly [string, string, string, number] => [color, color, dark, first + index * greet + 800]), ['#fffdf2', '#f0e8d4', '#dcd0b4', 7750]];
    const plate = p.prop('<svg viewBox="0 0 200 40" aria-hidden="true"><ellipse cx="100" cy="20" rx="97" ry="18" fill="#5c84a4" stroke="#1c3448" stroke-width="3"/><ellipse cx="100" cy="17" rx="82" ry="12" fill="#8cb4cc"/></svg>', mid, cubeWide * 1.450, cubeWide * 0.290, table + h * 0.050);
    plate.style.zIndex = '4';
    const block = (color: string, sideColor: string, lineColor: string, end: boolean) => svg('0 0 120 110', `${end
      ? `<defs><linearGradient id="d0726-all" x1="0" y1="0" x2="1" y2="0">${spices.map(({ color: paint }, one) => `<stop offset="${one / 4}" stop-color="${paint}"/><stop offset="${(one + 1) / 4}" stop-color="${paint}"/>`).join('')}</linearGradient></defs><path d="M6 30 L26 8 H114 V84 L96 106 H6 Z" fill="url(#d0726-all)" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M96 30 L114 8 V84 L96 106 Z" fill="#6c1048" opacity="0.350"/>`
      : `<path d="M6 30 H96 V106 H6 Z" fill="${color}"/><path d="M6 30 L26 8 H114 L96 30 Z" fill="${sideColor}"/><path d="M96 30 L114 8 V84 L96 106 Z" fill="${lineColor}"/>`}<path d="M6 30 L26 8 H114 V84 L96 106 H6 Z M6 30 H96 M96 30 L114 8 M96 30 V106" fill="none" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><circle cx="36" cy="62" r="5" fill="${L}"/><circle cx="68" cy="62" r="5" fill="${L}"/><circle cx="37.500" cy="60" r="1.700" fill="#fff"/><circle cx="69.500" cy="60" r="1.700" fill="#fff"/><path d="${end ? 'M40 74 Q52 94 64 74 Z' : 'M44 76 Q52 84 60 76'}" fill="${end ? '#7c1c34' : 'none'}" stroke="${L}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="25" cy="72" rx="7" ry="4" fill="#ff8c9c" opacity="0.600"/><ellipse cx="79" cy="72" rx="7" ry="4" fill="#ff8c9c" opacity="0.600"/>`);
    const jiggle: Key[] = spices.flatMap((_, index): Key[] => { const at = first + index * greet; const way = places[index]! < 0 ? -1 : 1; return [[at + 180, { r: 0, sx: 1, sy: 1 }, SOFT], [at + 420, { r: way * 7 }, SOFT], [at + 700, { r: way * 7 }, OUT], [at + 850, { r: 0, sx: 1.100, sy: 0.900 }, SOFT], [at + 1000, { sx: 0.930, sy: 1.080 }, SOFT], [at + 1150, { sx: 1.030, sy: 0.970 }, SOFT], [at + 1280, { sx: 1, sy: 1 }]]; });
    const last: Key[] = [[7760, { y: 0, sy: 1, sx: 1 }, OUT], [7900, { sy: 0.800, sx: 1.120 }, OUT], [8100, { y: -h * 0.120, sy: 1.080, sx: 0.960 }, IN], [8300, { y: 0, sy: 0.860, sx: 1.080 }, SOFT], [8480, { sy: 1, sx: 1 }], ...range(5, (one): Key => [8700 + one * 260, { r: one % 2 ? 4 : -4 }, SOFT])];
    for (const [index, [color, sideColor, dark, from]] of faces.entries()) {
      const cube = p.prop(block(color, sideColor, dark, index === faces.length - 1), mid, cubeWide, cubeWide * 0.917, table + h * 0.026);
      cube.style.zIndex = '5';
      track(cube, [...jiggle, ...last]);
      if (from) { const skin = cube.firstElementChild!; skin.animate([{ opacity: 0 }, { opacity: 1 }], { delay: from, duration: 420, fill: 'both' }); }
    }
    p.say('squeak', ...spices.map((_, index) => first + index * greet + 860), 7900);
    p.say('pop', 7780);
    p.voice('meow4', 8300);
  }],
  show: { shapes: ['dot', 'leaf', 'heart'], colors: ['#fffdf2', '#e8402c', '#ffb81c', '#5cb83c'] },
};
export default day;
