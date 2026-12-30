/** World Tapir Day: a long nose sniffs along the board and curls round each tile like a leaf; a striped baby tapir hides in stripes of light, and only its mother knows which ones move. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** The head of a tapir from the side, 120 x 80, looking left; the nose is a group that turns about 34, 38. */
const HEAD = (skin: string, line: string) =>
  `<path d="M120 80 V14 C104 2 84 6 70 14 C56 18 44 26 36 34 L34 52 C44 60 58 60 70 62 C82 68 96 76 104 80 Z" fill="${skin}" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/><g class="nose"><path d="M40 30 C26 32 16 40 12 52 C8 60 2 62 4 68 C10 72 20 68 24 60 C28 54 34 54 40 54 Z" fill="${skin}" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/><path d="M42 32 V53" stroke="${skin}" stroke-width="7"/><path d="M6 64 l4 3" stroke="${line}" stroke-width="2.600" stroke-linecap="round"/><path d="M22 44 q5 2 6 6 M17 51 q5 1 6 5" fill="none" stroke="${line}" stroke-width="1.400" stroke-linecap="round" opacity="0.600"/></g><path d="M84 14 C78 0 90 -8 98 0 C102 8 96 16 90 17 Z" fill="${skin}" stroke="${line}" stroke-width="2.200" stroke-linejoin="round"/><path d="M86 2 C90 -4 95 -3 97 2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="63" cy="29" r="3" fill="#17120f"/><circle cx="62" cy="28" r="1" fill="#fff"/><path d="M42 56 C50 60 56 59 62 58" fill="none" stroke="${line}" stroke-width="1.800" stroke-linecap="round"/>`;
/** All of a tapir, 150 x 100, on its way to the left; `coat` is drawn on its body. */
const TAPIR = (skin: string, line: string, coat: string) =>
  svg('0 0 150 100', `<g stroke="${line}" stroke-width="2.200" stroke-linejoin="round" fill="${skin}"><path d="M66 66 L64 96 H76 L80 68 Z M120 62 L124 96 H136 L136 60 Z" style="filter:brightness(0.8)"/><path d="M50 40 C64 22 100 18 124 26 C142 32 146 52 140 68 C130 76 116 74 104 72 C86 76 66 74 54 66 Z"/>${coat}<path d="M54 60 L50 96 H63 L69 68 Z M108 66 L110 96 H123 L128 64 Z"/></g><path d="M142 44 l5 5" stroke="${line}" stroke-width="4" stroke-linecap="round"/><g transform="translate(0 8) scale(0.560)">${HEAD(skin, line)}</g><path d="M50 95 h12 M110 95 h12" stroke="#d8d0c4" stroke-width="2.600" stroke-dasharray="3 1.500"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    // The nose goes along one band and back along the next, and what it has sniffed at, it takes.
    const bands = Math.max(4, Math.min(6, Math.round(b.rows / 3)));
    const band = height / bands;
    const [start, end] = [900, 4500];
    const each = (end - start) / bands;
    const wide = Math.min(width * 0.62, band * 2.600);
    const tall = wide * 0.67;
    const nose = { x: -wide * 0.45, y: tall * 0.32 };
    const place = (index: number, part: number) => ({ x: index % 2 ? left + part * width : right - part * width, y: top + (index + 0.5) * band });
    for (const tile of b.tiles) {
      const index = Math.min(bands - 1, Math.floor((tile.y - top) / band));
      const part = index % 2 ? (tile.x - left) / width : (right - tile.x) / width;
      const at = start + index * each + part * each * 0.86;
      const tip = place(index, Math.min(1, part + 0.05));
      const [dx, dy] = [tip.x - tile.x, tip.y - tile.y];
      track(tile.el, [[at - 190, { r: 0 }], [at - 110, { r: 12 }, SOFT], [at - 20, { r: -8 }, IN], [at + 130, { x: dx * 0.7, y: dy * 0.8, r: 120, s: 0.6 }], [at + 230, { x: dx, y: dy, r: 260, s: 0.1 }], [at + 250, { o: 0 }]]);
    }
    // The box is that of its head; the rest of it comes after.
    const unit = wide / 120 / 0.560;
    const head = b.prop(`<div class="way" style="width:100%;height:100%">${TAPIR('#6a5648', '#2c201a', '').replace('<svg ', `<svg style="position:absolute;left:0;top:${(-8 * unit).toFixed(1)}px;width:${(150 * unit).toFixed(1)}px;height:${(100 * unit).toFixed(1)}px" `)}</div>`, 0, 0, wide, tall);
    head.style.zIndex = '4';
    const keys: Key[] = [[400, { x: b.view.width + wide, y: place(0, 0).y - nose.y }, OUT]];
    const turns: Keyframe[] = [];
    for (const index of range(bands, (one) => one)) {
      const side = index % 2 ? -1 : 1;
      const from = start + index * each;
      for (const step of range(6, (one) => one)) {
        const spot = place(index, step / 5);
        keys.push([from + (step / 5) * each * 0.86, { x: spot.x - side * nose.x, y: spot.y - nose.y + (step % 2 ? -band * 0.08 : band * 0.04), r: side * (step % 2 ? 4 : -4) }, SOFT]);
      }
      turns.push({ transform: `scaleX(${side})`, offset: index / bands }, { transform: `scaleX(${side})`, offset: (index + 0.97) / bands });
    }
    const lastSide = (bands - 1) % 2 ? 1 : -1;
    keys.push([5350, { x: lastSide > 0 ? b.view.width + wide * 3 : -wide * 3, r: 0 }]);
    track(head, keys);
    head.querySelector('.way')!.animate([...turns, { transform: `scaleX(${(bands - 1) % 2 ? -1 : 1})` }], { delay: start, duration: end - start, fill: 'both' });
    const snout = head.querySelector<SVGGElement>('.nose')!;
    snout.style.transformOrigin = '38px 40px';
    snout.animate([{ transform: 'rotate(10deg)' }, { transform: 'rotate(-26deg)' }, { transform: 'rotate(10deg)' }], { duration: 300, iterations: 17, easing: 'ease-in-out' });
    b.say('squeak', 1000);
    b.say('chomp', 1500, 2100, 2700, 3300, 3900, 4400);
    b.say('scuttle', 600, 4700);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#1c4a34, #2c6a44 55%, #1c4a30)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // Trunks far off, and the floor of the forest.
    for (const index of range(phone ? 6 : 11, (one) => one)) p.prop('', w * ((index + 0.5) / (phone ? 6 : 11)) + ((index * 37) % 30) - 15, h * (0.03 + (index % 3) * 0.018), h, p.floor - h * 0.14).style.background = index % 2 ? '#1a4030' : '#24523c';
    p.prop('', mid, w, h * 0.32).style.background = 'linear-gradient(#5c6a34, #3c4a24)';
    // Light through the leaves: bars and dots of it, over everything on the ground. And they move, a little.
    const size = Math.min(w * 0.36, h * 0.44);
    const babyFoot = p.floor - h * 0.08;
    const STRIPE = (x: number, y: number, long: number, turn: number) => `<path d="M${x} ${y} l${long} ${turn}" stroke="#f3e8b0" stroke-width="3.400" stroke-linecap="round" fill="none"/>`;
    const patch = svg('0 0 100 50', `${STRIPE(8, 12, 18, -2)}${STRIPE(36, 9, 6, 0)}${STRIPE(50, 10, 22, 2)}${STRIPE(80, 14, 7, 1)}${STRIPE(12, 23, 7, 0)}${STRIPE(28, 21, 20, 0)}${STRIPE(58, 22, 8, 0)}${STRIPE(74, 24, 16, 2)}${STRIPE(16, 34, 16, 1)}${STRIPE(42, 33, 7, 0)}${STRIPE(58, 34, 20, 0)}${STRIPE(26, 44, 6, 0)}${STRIPE(42, 44, 16, 1)}`);
    const spots = phone ? [0.16, 0.5, 0.84, 0.32, 0.68] : [0.1, 0.27, 0.46, 0.63, 0.82, 0.18, 0.37, 0.72, 0.92];
    const rows = spots.map((x, index) => ({ x: w * x, foot: p.floor - h * (index < (phone ? 3 : 5) ? 0.12 : 0.02) }));
    const bright: Key[] = range(9, (one): Key => [one * 1200, { o: one % 2 ? 0.95 : 0.6 }, SOFT]);
    for (const [index, { x, foot }] of rows.entries()) {
      const light = p.prop(patch, x, size * 0.86, size * 0.43, foot);
      track(light, bright.map(([at, pose, easing], one): Key => [at, { ...pose, x: (one + index) % 2 ? h * 0.006 : -h * 0.006 }, easing]));
      const ray = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M46 0 H70 L96 100 H4 Z" fill="#f8f0b0" opacity="0.090"/></svg>', x, size * 0.95, h, foot);
      track(ray, bright);
    }
    // One of these patches has feet. Its coat is brown as the ground, and striped as the light.
    const COAT = '<g stroke="#f3e8b0" stroke-width="3.400" stroke-linecap="round" fill="none"><path d="M60 36 l14 -5 M84 28 l5 0 M98 27 l16 2 M124 33 l7 5 M58 47 l6 -1 M74 43 l18 -2 M102 41 l6 0 M118 44 l14 2 M66 58 l15 -1 M92 55 l6 0 M108 56 l16 1 M132 58 l3 0"/></g>';
    const babyX = w * (phone ? 0.3 : 0.46);
    const baby = p.prop(TAPIR('#5a5a2e', '#3c4a24', COAT), babyX, size * 0.96, size * 0.64, babyFoot);
    // It shows its true color only when it is found.
    const known = p.prop(TAPIR('#7a5234', '#2c1a10', COAT), babyX, size * 0.96, size * 0.64, babyFoot);
    const found = 6500;
    const giggle: Key[] = [1500, 3100, 4500, 5400].flatMap((at): Key[] => [[at, { r: 0, y: 0 }], [at + 70, { r: 1.600, y: -h * 0.004 }], [at + 140, { r: -1.600 }], [at + 210, { r: 1.200 }], [at + 290, { r: 0, y: 0 }]]);
    track(baby, [...giggle, [found, {}], [found + 260, { o: 0 }]]);
    track(known, [[found - 10, { o: 0 }], [found + 250, { o: 1 }], [found + 500, {}, OUT], ...range(6, (one): Key => [found + 640 + one * 150, { y: one % 2 ? 0 : -h * 0.045, r: one % 2 ? 0 : 3 }, one % 2 ? OUT : IN])]);
    // The mother: black, with a white blanket; she comes along, looks at the first patch, and the next.
    const big = size * 1.500;
    const SADDLE = '<path d="M84 24 C100 18 116 22 126 27 C140 34 144 52 139 67 C128 75 114 73 104 71 C96 73 88 74 82 72 C90 56 90 38 84 24 Z" fill="#eee9e0"/>';
    const mother = p.prop(TAPIR('#2e2a30', '#121014', SADDLE), 0, big * 0.96, big * 0.64, p.floor - h * 0.035);
    const stops = phone ? [w * 1.05, babyX + size * 1.050] : [w * 0.98, babyX + size * 1.080];
    const pace = (from: number, to: number, start: number, end: number): Key[] => range(7, (one): Key => [start + ((one + 1) / 7) * (end - start), { x: from + ((to - from) * (one + 1)) / 7, y: one % 2 ? 0 : -h * 0.008, r: one % 2 ? 0.700 : -0.700 }, SOFT]);
    track(mother, [[1800, { x: w + big }], ...pace(w + big, stops[0]!, 1800, 3000), [3150, { r: 0 }, SOFT], [3500, { r: -3 }, SOFT], [4000, { r: 0 }], ...pace(stops[0]!, stops[1]!, 4000, 5500), [5700, { r: 0 }, SOFT], [found - 100, { r: -3.500 }, SOFT], [found + 500, { r: -2 }], [8600, {}, SOFT], [9200, { r: 0 }]]);
    for (const [who, turns, ms] of [[mother, 14, 700], [known, 20, 420]] as const) {
      const snout = who.querySelector<SVGGElement>('.nose')!;
      snout.style.transformOrigin = '38px 40px';
      snout.animate([{ transform: 'rotate(4deg)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(4deg)' }], { duration: ms, iterations: turns, easing: 'ease-in-out' });
    }
    const love = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff8aa0" stroke="#8a2c44" stroke-width="1.800"/>'), babyX + size * 0.1, h * 0.07, h * 0.065, babyFoot - size * 0.68);
    track(love, [[found + 700, { s: 0, o: 0 }], [found + 710, { o: 1 }, OUT], [found + 1000, { s: 1.200 }, SOFT], [found + 1200, { s: 1 }], [9300, { y: -h * 0.05 }]]);
    // Leaves in front, at both sides.
    const leaf = h * (phone ? 0.2 : 0.34);
    for (const side of [-1, 1]) p.prop(`<svg viewBox="0 0 80 100" aria-hidden="true" style="transform:scaleX(${side})"><g fill="#123824" stroke="#0a2416" stroke-width="1.600" stroke-linejoin="round"><path d="M80 100 C60 80 40 74 10 80 C30 60 60 64 80 84 Z M80 80 C70 50 50 34 24 28 C50 20 76 36 80 60 Z M80 54 C80 30 72 14 58 2 C78 4 92 26 80 54 Z"/></g></svg>`, side > 0 ? w - leaf * 0.36 : leaf * 0.36, leaf * 0.8, leaf);
    p.say('squeak', 1500, 4500);
    p.voice('kitten1', 3100, 1.500, 0.25);
    p.say('stomp', 2200, 2700, 4300, 4900);
    p.say('gust', 600);
    p.say('squeak', found);
    p.voice('trill1', found + 700, 0.900);
  }],
  show: { shapes: ['leaf', 'dot', 'heart'], colors: ['#f3e8b0', '#7ab05c', '#ff8aa0', '#eee9e0'] },
};
export default day;
