/** Clouded Leopard Day: clouds gather in the squares, thicken, and drift off with whatever was behind; the cat comes down a tree head first, goes upside down along the branch, and waves with one paw. */
import { IN, OUT, SOFT, range, svg, track, wildSide, type DayScene, type Key, type WildCoat } from '../season-kit-daily';

const COAT: WildCoat = { fur: '#e4bc7c', line: '#3c2814', mark: '#4c3418', pale: '#fff8e8' };
/** Its spots are clouds: dark at the rim, and a little darker inside than out. */
const cloudSpot = (x: number, y: number, size: number) => `<path d="M${x - size} ${y + size * 0.500} C${x - size * 1.500} ${y - size * 0.400} ${x - size * 0.600} ${y - size} ${x - size * 0.200} ${y - size * 0.700} C${x + size * 0.300} ${y - size * 1.300} ${x + size * 1.300} ${y - size * 0.700} ${x + size} ${y} C${x + size * 1.300} ${y + size * 0.800} ${x} ${y + size} ${x - size} ${y + size * 0.500} Z" fill="#b88848" stroke="#4c3418" stroke-width="1.800" stroke-linejoin="round"/>`;
const SPOTS = `${cloudSpot(34, 33, 6)}${cloudSpot(51, 34, 7)}${cloudSpot(69, 34, 6)}${cloudSpot(29, 45, 3.500)}${cloudSpot(82, 46, 3.500)}<path d="M26 56 h4 M80 56 h4 M44 45 h4 M62 45 h3" stroke="#4c3418" stroke-width="2.600" stroke-linecap="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [gathers, thick, drifts] = [150, 2300, 3300];
    // One cloud to every few squares: thin at first.
    const across = Math.max(3, Math.min(6, Math.round(b.cols / 2.500)));
    const down = Math.max(4, Math.round((across * 1.350 * height) / width));
    const [wide, tall] = [width / across, height / down];
    const goes = (x: number, y: number) => drifts + ((x - b.box.left) / width) * 500 + ((y * 0.013) % 1) * 350;
    const cellOf = (x: number, y: number) => ({ col: Math.max(0, Math.min(across - 1, Math.floor((x - b.box.left) / wide))), row: Math.max(0, Math.min(down - 1, Math.floor((y - b.box.top) / tall))) });
    const centre = (col: number, row: number) => ({ x: b.box.left + (col + 0.500) * wide, y: b.box.top + (row + 0.500) * tall });
    for (const tile of b.tiles) {
      const cell = cellOf(tile.x, tile.y);
      const own = centre(cell.col, cell.row);
      const at = goes(own.x, own.y);
      // It goes along inside, and is not seen again.
      track(tile.el, [[thick, { s: 1, o: 1 }, SOFT], [at, { s: 0.550, x: (own.x - tile.x) * 0.500, y: (own.y - tile.y) * 0.500 }], [at + 60, { o: 0 }]]);
    }
    for (const row of range(down, (index) => index)) for (const col of range(across, (index) => index)) {
      const { x, y } = centre(col, row);
      const own = b.random();
      const cloud = b.prop(svg('0 0 120 80', `<path d="M20 70 C2 70 0 46 18 42 C16 22 40 14 52 26 C62 4 98 10 96 36 C118 36 120 70 98 70 Z" fill="${own < 0.330 ? '#dce8f4' : own < 0.660 ? '#fff' : '#ecf2fa'}" stroke="#7c94b0" stroke-width="3" stroke-linejoin="round"/><path d="M30 50 q8 -8 16 -2 M62 36 q9 -8 17 0 M66 58 q8 -5 14 0" fill="none" stroke="#a8bcd4" stroke-width="3" stroke-linecap="round"/>`), x, y, wide * 1.750, wide * 1.170);
      cloud.style.zIndex = '4';
      const from = gathers + own * 700;
      const at = goes(x, y);
      track(cloud, [[from, { s: 0.150, o: 0, x: -wide * 0.300 }], [from + 200, { o: 0.900 }, SOFT], [from + 1000, { s: 0.600, x: wide * 0.120 }, SOFT], [thick, { s: 1.080, o: 1, x: 0 }, SOFT], [at, { s: 1, x: -wide * 0.100 }, IN], [Math.min(5560, at + 1450), { x: b.view.width * 0.550 + width * 0.600, y: -height * 0.050 * (1 + own * 3) }]]);
    }
    b.say('gust', gathers + 300, 1500, drifts);
    b.say('hum', thick);
    b.voice('purr', 2700, 0.700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#bcdcd4, #e8f4dc)');
    // A forest with the morning still in it.
    for (const [one, x, tall, tint] of [[0, 0.060, 0.900, '#a4c8b8'], [1, 0.360, 0.860, '#98c0ac'], [2, 0.620, 0.920, '#a4c8b8'], [3, 0.900, 0.880, '#98c0ac']] as const) p.prop(`<svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M5 0 L2 100 H18 L15 0 Z" fill="${tint}"/></svg>`, w * x, h * (0.060 + (one % 2) * 0.030), h * 1.150, p.floor + h * (0.900 - tall));
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V30 C30 4 60 40 100 18 C140 0 170 34 210 20 C250 4 290 36 330 16 C360 4 380 20 400 14 V60 Z" fill="#6cac74"/></svg>', mid, w, h * 0.170);
    const span = Math.min(w, h * 1.250);
    const left = mid - span / 2;
    const L = '#3c2814';
    const trunk = h * 0.130;
    const trunkX = left + span * 0.120;
    const branchY = p.floor - h * 0.400;
    const tree = p.prop('<svg viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true"><path d="M8 0 C10 60 6 140 0 200 H40 C34 140 32 60 33 0 Z" fill="#8c6440" stroke="#3c2814" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M15 10 V50 M25 30 V80 M14 80 V130 M24 110 V170" stroke="#6c4828" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>', trunkX, trunk, h * 1.150);
    tree.style.zIndex = '2';
    const long = left + span * 0.980 - trunkX;
    const branch = p.prop(`<svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 C60 14 200 12 298 18 C300 22 298 25 294 25 C200 26 60 32 0 38 Z" fill="#8c6440" stroke="${L}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`, trunkX + long / 2 + trunk * 0.200, long, h * 0.075, branchY + h * 0.037);
    branch.style.zIndex = '3';
    for (const [x, y, size, spin] of [[0.960, -0.010, 0.170, 20], [0.780, 0.080, 0.140, 120], [0.560, -0.045, 0.110, -30], [0.080, -0.500, 0.300, 0], [0.300, -0.530, 0.260, 0], [0.700, -0.540, 0.300, 0], [0.960, -0.510, 0.260, 0]] as const) { const leaf = p.prop(svg('0 0 100 60', `<g transform="rotate(${spin} 50 30)"><path d="M6 30 C24 4 70 2 95 28 C70 56 24 56 6 30 Z" fill="${size > 0.200 ? '#4c9458' : '#6cbc5c'}" stroke="#1c4c24" stroke-width="2.600"/><path d="M8 30 H88" stroke="#1c4c24" stroke-width="2"/></g>`).replace('<svg ', '<svg overflow="visible" '), left + span * x, h * size, h * size * 0.600, branchY + h * y); leaf.style.zIndex = '4'; }
    const [comes, walks, rolls, waves] = [500, 3000, 5400, 6600];
    const tall = h * (phone ? 0.230 : 0.250);
    const wide = (tall * 130) / 70;
    const cat = wildSide(COAT, SPOTS);
    const wrap = (html: string) => html.replace('<svg ', '<svg overflow="visible" ');
    // Down the trunk: its nose goes first, which hardly anybody dares.
    const sideX = trunkX + trunk * 0.300;
    const climber = p.prop(`<div style="width:100%;height:100%;transform:rotate(90deg);transform-origin:50% 100%">${wrap(cat)}</div>`, sideX, wide, tall, branchY);
    climber.style.zIndex = '5';
    track(climber, [[comes, { y: -h * 0.900 }, SOFT], ...range(6, (one): Key => [comes + (one + 1) * 370, { y: -h * 0.900 + ((one + 1) / 6) * (h * 0.900 - wide * 0.560), r: one % 2 ? 2.500 : -2.500 }, SOFT]), [walks - 100, { r: 0, y: -wide * 0.560 }], [walks, { y: -wide * 0.560 }], [walks + 1, { o: 0 }]]);
    // Along the top as anybody would.
    const endX = left + span * (phone ? 0.560 : 0.560);
    const walker = p.prop(wrap(cat), endX, wide, tall, branchY + h * 0.012);
    walker.style.zIndex = '5';
    const start = sideX + wide * 0.420 - endX;
    track(walker, [[walks, { o: 0, x: start, r: 50, y: -h * 0.060 }], [walks + 1, { o: 1 }, OUT], [walks + 260, { r: 0, y: 0 }, SOFT], ...range(8, (one): Key => [walks + 260 + (one + 1) * 230, { x: start * (1 - (one + 1) / 8), y: one % 2 ? 0 : -h * 0.012, r: one % 2 ? 1.500 : -1.500 }, SOFT]), [rolls - 60, { x: 0, y: 0, r: 0 }], [rolls, { sy: 1 }, IN], [rolls + 220, { sy: 0.050, y: h * 0.020 }], [rolls + 221, { o: 0 }]]);
    // And round: now the branch is the floor, and we are what hangs down.
    const hung = wrap(cat);
    const under = p.prop(hung, endX, wide, tall, branchY + h * 0.012);
    under.style.zIndex = '2';
    track(under, [[rolls + 220, { o: 0, sy: -0.050, y: h * 0.045 }], [rolls + 221, { o: 1 }, OUT], [rolls + 460, { sy: -1.080 }, SOFT], [rolls + 640, { sy: -1 }, SOFT], ...range(6, (one): Key => [rolls + 1000 + one * 560, { r: one % 2 ? 2.500 : -2.500 }, SOFT])]);
    // The paw nearest to us lets go. That leaves three, and three will do.
    const front = [...under.querySelectorAll('svg > path')].find((path) => path.getAttribute('d')?.startsWith('M76 36'))!;
    front.setAttribute('style', 'transform-box:fill-box;transform-origin:50% 8%');
    front.animate([{ transform: 'rotate(0deg)', easing: 'ease-in-out' }, { transform: 'rotate(-120deg)', offset: 0.140, easing: 'ease-in-out' }, ...range(8, (one) => ({ transform: `rotate(${one % 2 ? -122 : -86}deg)`, offset: 0.240 + one * 0.095, easing: 'ease-in-out' })), { transform: 'rotate(-104deg)' }], { delay: waves, duration: 3000, fill: 'both' });
    // The clouds go by below, and have the same idea.
    for (const one of range(phone ? 3 : 5, (index) => index)) { const mist = p.prop(svg('0 0 120 60', '<path d="M18 54 C2 54 2 34 18 32 C18 14 42 8 52 22 C62 4 94 8 94 30 C116 30 118 54 98 54 Z" fill="#fff" opacity="0.800"/>'), w * ((one * 0.755 + 0.150) % 1), h * 0.300, h * 0.150, p.floor - h * (0.010 + (one % 2) * 0.060)); mist.style.zIndex = '1'; track(mist, [[0, { x: -h * 0.100 }], [10000, { x: h * 0.200 }]]); }
    p.say('scuttle', comes + 300, comes + 1100, comes + 1900);
    p.say('tok', ...range(8, (one) => walks + 380 + one * 230));
    p.say('swish', rolls + 100);
    p.say('cheep', 1200, 4600, 8200);
    p.voice('trill1', waves + 200, 0.800);
    p.voice('purr', 8000, 0.800);
  }],
  show: { shapes: ['paw', 'leaf', 'flake'], colors: ['#e4bc7c', '#b88848', '#dce8f4', '#6cbc5c'] },
};
export default day;
