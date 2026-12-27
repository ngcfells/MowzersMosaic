/** Bring Flowers to Someone Day: a cart goes from door to door, and at each a tile is traded for a bloom; a sunflower is too wide for the door of a friend with a cold, and just tall enough for the window upstairs. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const TINTS = ['#e0506c', '#ffd45c', '#8a7ae0', '#ff9a4c', '#f4a8d0'];
const INK = '#4a2c3c';
/** Three kinds of bloom, each 40 x 40 with its middle at 20, 20. */
const BLOOMS = [
  (tint: string) => `<g fill="${tint}" stroke="#4a2c3c" stroke-width="1.600">${range(7, (one) => `<ellipse cx="20" cy="9" rx="5" ry="8.500" transform="rotate(${(one * 360) / 7} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="6.500" fill="#7a4a1c" stroke="#4a2c0c" stroke-width="1.500"/>`,
  (tint: string) => `<path d="M20 36 C4 32 4 16 8 6 L15 14 L20 4 L25 14 L32 6 C36 16 36 32 20 36 Z" fill="${tint}" stroke="#4a2c3c" stroke-width="1.800" stroke-linejoin="round"/><path d="M15 14 C14 22 16 28 20 34 M25 14 C26 22 24 28 20 34" fill="none" stroke="#4a2c3c" stroke-width="1.300" opacity="0.550"/>`,
  (tint: string) => `<circle cx="20" cy="20" r="16" fill="${tint}" stroke="#4a2c3c" stroke-width="1.800"/><path d="M20 20 C20 14 28 14 28 21 C28 30 14 30 13 21 C12 10 28 8 32 18" fill="none" stroke="#4a2c3c" stroke-width="2" stroke-linecap="round" opacity="0.650"/>`,
] as const;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    // Streets, not rows: the cart has four or five of them to do.
    const streets = Math.max(3, Math.min(4, Math.round(b.rows / 4)));
    const street = height / streets;
    const [start, end] = [500, 3700];
    const each = (end - start) / streets;
    const wide = Math.min(street * 1.300, width * 0.42);
    const tall = wide * 0.7;
    const cart = b.prop(`<div class="way" style="width:100%;height:100%">${svg('0 0 100 70', `${[[24, 14, 0, 0], [44, 8, 1, 1], [64, 13, 2, 2], [34, 22, 1, 3], [54, 21, 0, 4], [76, 22, 1, 0]].map(([x, y, kind, tint]) => `<g transform="translate(${x! - 11} ${y! - 11}) scale(0.560)">${BLOOMS[kind!]!(TINTS[tint!]!)}</g>`).join('')}<path d="M8 28 H92 L84 52 H16 Z" fill="#6ab0a0" stroke="#1c4840" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 38 H88" stroke="#fff3d8" stroke-width="3"/><path d="M8 28 L-6 20" stroke="#1c4840" stroke-width="4" stroke-linecap="round"/><g class="wheel"><circle cx="34" cy="56" r="11" fill="#fff3d8" stroke="#5c3818" stroke-width="3"/><path d="M34 45 V67 M23 56 H45" stroke="#5c3818" stroke-width="2"/></g><g class="wheel"><circle cx="68" cy="56" r="11" fill="#fff3d8" stroke="#5c3818" stroke-width="3"/><path d="M68 45 V67 M57 56 H79" stroke="#5c3818" stroke-width="2"/></g>`)}</div>`, 0, 0, wide, tall);
    cart.style.zIndex = '5';
    const ends = [left - wide, right + wide];
    const keys: Key[] = [];
    const turns: Keyframe[] = [];
    for (const index of range(streets, (one) => one)) {
      const y = top + (index + 0.62) * street;
      const way = index % 2 ? -1 : 1;
      const at = start + index * each;
      keys.push([at, { x: ends[index % 2], y }]);
      for (const step of range(8, (one) => one)) keys.push([at + ((step + 1) / 8) * each * 0.96, { x: ends[index % 2]! + way * (ends[1]! - ends[0]!) * ((step + 1) / 8), y: y - (step % 2 ? 0 : 5) }]);
      turns.push({ transform: `scaleX(${way})`, offset: index / streets }, { transform: `scaleX(${way})`, offset: (index + 0.980) / streets });
      b.say('rattle', at + 200);
    }
    track(cart, keys);
    cart.querySelector('.way')!.animate([...turns, { transform: `scaleX(${(streets - 1) % 2 ? -1 : 1})` }], { delay: start, duration: end - start, fill: 'both' });
    for (const [index, wheel] of [...cart.querySelectorAll<SVGGElement>('.wheel')].entries()) {
      wheel.style.transformOrigin = `${index ? 68 : 34}px 56px`;
      wheel.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { delay: start, duration: 500, iterations: Math.ceil((end - start) / 500) });
    }
    const tie = { x: b.mid.x, y: b.mid.y + height * 0.24 };
    const gather = end + 150;
    for (const tile of b.tiles) {
      const index = Math.min(streets - 1, Math.floor((tile.y - top) / street));
      const way = index % 2 ? -1 : 1;
      const part = (tile.x - ends[0]!) / (ends[1]! - ends[0]!);
      const at = start + index * each + (way > 0 ? part : 1 - part) * each * 0.96;
      const kind = (tile.row * 2 + tile.col) % 3;
      const tint = TINTS[(tile.row + tile.col * 3) % 5]!;
      const bloom = cover(tile, 'inset:-12%;z-index:6', `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block">${BLOOMS[kind]!(tint)}</svg>`);
      track(bloom, [[at + 60, { s: 0, r: -120 }, OUT], [at + 300, { s: 1.180, r: 8 }, SOFT], [at + 420, { s: 1, r: 0 }]]);
      // The tile is the price: it goes along with the cart.
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at, { o: 1 }, IN], [at + 150, { x: way * b.size * 0.6, y: -b.size * 0.4, s: 0.3 }], [at + 160, { o: 0 }]]);
      // All of it in one bunch, for whoever opens next.
      const angle = (tile.dx / (width / 2)) * 1.150;
      const far = height * (0.2 + 0.2 * ((tile.row * 7 + tile.col * 3) % 10) / 10);
      const goal = { x: tie.x + Math.sin(angle) * far * 0.9 - tile.x, y: tie.y - Math.cos(angle) * far - height * 0.1 - tile.y };
      const lag = b.random() * 200;
      track(tile.el, [[gather + lag, { x: 0, y: 0 }, SOFT], [gather + lag + 520, { ...goal, s: Math.min(1.300, (width * 0.13) / b.size), r: angle * 40 }], [4750, {}, IN], [5450, { y: goal.y - b.view.height }]]);
    }
    const wrap = b.prop(svg('0 0 100 100', '<path d="M6 8 C30 22 70 22 94 8 L58 78 L70 100 H30 L42 78 Z" fill="#fff3d8" stroke="#a8845c" stroke-width="2.600" stroke-linejoin="round"/><path d="M50 18 V74 M28 16 L46 76 M72 16 L54 76" stroke="#d8bc90" stroke-width="2"/><path d="M36 72 H64 V82 H36 Z" fill="#e0506c" stroke="#6a1428" stroke-width="2"/><path d="M50 77 C36 62 26 72 34 80 C28 90 42 92 50 77 C64 62 74 72 66 80 C72 90 58 92 50 77 Z" fill="#e0506c" stroke="#6a1428" stroke-width="2" stroke-linejoin="round"/>'), tie.x, tie.y + height * 0.060, width * 0.5, height * 0.34);
    wrap.style.zIndex = '5';
    track(wrap, [[gather + 200, { y: b.view.height * 0.5 }, OUT], [gather + 620, { y: 0 }], [4750, {}, IN], [5450, { y: -b.view.height }]]);
    b.say('pop', 900, 1400, 1900, 2400, 2900, 3400);
    b.say('swish', gather + 200);
    b.say('whoosh', 4800);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a8d8f0, #f4f4d8 78%)');
    const [comes, knocks, tilts, bumps, stands, walks, waits, sneezes, opens, smiles] = [200, 1850, 2350, 2900, 4250, 4650, 5500, 5950, 6550, 7250];
    const ground = p.floor - h * 0.070;
    const doorX = phone ? w * 0.700 : w / 2 + h * 0.300;
    p.prop('', w / 2, w * 1.020, h * 0.120).style.cssText += `;background:#d8c8ac;border-top:3px solid ${INK};box-sizing:border-box`;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V46 C80 20 170 50 250 34 C310 22 360 40 400 30 V100 Z" fill="#a8d890"/></svg>', w / 2, w * 1.020, h * 0.260, p.floor - h * 0.110);
    // A narrow house with a small door, and one window over it.
    const wide = Math.min(h * 0.640, (w - doorX) * 1.900);
    const line = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
    p.prop(`<svg viewBox="0 0 128 172" preserveAspectRatio="none" aria-hidden="true"><path d="M8 40 H120 V172 H8 Z" fill="#f4d4b4" ${line}/><path d="M0 46 L18 6 H110 L128 46 Z" fill="#c4604c" ${line}/><path d="M84 14 V-6 H100 V14" fill="#b48468" ${line}/></svg>`, doorX, wide, h * 0.860, ground);
    const [doorWide, doorTall] = [h * 0.170, h * 0.270];
    p.prop('', doorX, doorWide, doorTall, ground).style.cssText += `;background:#5c4038;border:3px solid ${INK};border-radius:8px 8px 0 0;box-sizing:border-box`;
    const door = p.prop(svg('0 0 60 95', `<path d="M2 94 V12 Q2 2 12 2 H48 Q58 2 58 12 V94 Z" fill="#4c9c94" ${line}/><path d="M12 14 H48 V40 H12 Z M12 50 H48 V84 H12 Z" fill="none" stroke="#2c6c68" stroke-width="3"/><circle cx="50" cy="48" r="3" fill="#fcd048"/>`), doorX, doorWide, doorTall, ground);
    door.style.transformOrigin = '0 50%';
    track(door, [[knocks + 200, { sx: 1 }, OUT], [knocks + 450, { sx: 0.120 }], [stands, { sx: 0.120 }, IN], [stands + 250, { sx: 1 }]]);
    // Upstairs somebody has a cold.
    const paneWide = wide * 0.700;
    const paneTall = h * 0.270;
    const sill = ground - h * 0.380;
    const pane = p.prop('', doorX, paneWide, paneTall, sill);
    pane.style.cssText += `;background:#6c5470;border:3px solid ${INK};box-sizing:border-box;overflow:hidden`;
    const SCARF = `<path d="M12 32 C20 39 30 39 38 32 L39 39 C30 46 20 46 11 39 Z" fill="#5c8cd8" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/><circle cx="25" cy="24" r="2.800" fill="#e8545c"/>`;
    const ill = (mood: 'calm' | 'scared' | 'happy') => { const el = document.createElement('div'); const size = paneTall * 1.250; el.style.cssText = `position:absolute;left:${(paneWide * 0.710 - size * 0.390).toFixed(1)}px;top:${(paneTall * 0.140).toFixed(1)}px;width:${(size * 0.780).toFixed(1)}px;height:${size.toFixed(1)}px`; el.innerHTML = catSitSvg(4, mood, mood === 'scared' ? 'flat' : 'up').replace(/<\/svg>$/, `${SCARF}</svg>`); pane.append(el); return el; };
    const [blinks, glad] = [ill('scared'), ill('happy')];
    track(blinks, [[opens, { o: 1, x: 0 }], [opens + 250, { x: paneWide * 0.050 }], [smiles, { o: 1 }], [smiles + 1, { o: 0 }]]);
    track(glad, [[smiles, { o: 0, x: paneWide * 0.050 }], [smiles + 1, { o: 1 }, SOFT], [smiles + 450, { x: -paneWide * 0.070, r: -9 }], ...range(5, (beat): Key => [smiles + 850 + beat * 380, { r: beat % 2 ? -5 : -10 }, SOFT])]);
    for (const side of [-1, 1] as const) {
      const half = p.prop(svg('0 0 60 100', `<path d="M2 2 H58 V98 H2 Z" fill="#6cac74" ${line}/><path d="M12 14 H48 M12 26 H48 M12 38 H48 M12 50 H48 M12 62 H48 M12 74 H48 M12 86 H48" stroke="#3c7848" stroke-width="4"/>`).replace('<svg ', '<svg preserveAspectRatio="none" style="display:block;width:100%;height:100%" '), doorX + side * paneWide * 0.250, paneWide * 0.500, paneTall, sill);
      half.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%';
      track(half, [[sneezes, { sx: 1 }], ...range(6, (beat): Key => [sneezes + 40 + beat * 50, { x: (beat % 2 ? 1 : -1) * h * 0.005 }]), [sneezes + 360, { x: 0 }], [opens - 150, { sx: 1 }, IN], [opens, { sx: 0.050 }, OUT], [opens + 90, { sx: -0.260 }]]);
    }
    p.prop('', doorX, paneWide * 1.080, h * 0.026, sill + h * 0.020).style.cssText += `;background:#fff;border:2.500px solid ${INK};border-radius:3px;box-sizing:border-box`;
    const choo = p.prop(svg('0 0 100 80', `<path d="M10 14 L30 18 L38 4 L54 14 L72 4 L78 17 L96 14 L90 32 L98 46 L86 52 L88 68 L70 62 L56 76 L46 62 L26 72 L26 56 L6 54 L18 38 Z" fill="#fff" ${line}/><path d="M36 38 q7 -9 14 0 t14 0" fill="none" stroke="#5c8cd8" stroke-width="5" stroke-linecap="round"/>`), doorX + paneWide * 0.260, h * 0.200, h * 0.160, sill - paneTall * 0.720);
    choo.style.zIndex = '7';
    track(choo, [[sneezes, { s: 0 }, OUT], [sneezes + 120, { s: 1.200 }, SOFT], [sneezes + 220, { s: 1 }], [sneezes + 520, { s: 1 }], [sneezes + 640, { s: 0 }]]);
    // The flower is a good deal taller than whoever is bringing it.
    const small = h * 0.270;
    const long = h * 0.640;
    const reach = long * 0.780;
    const first = doorX - reach - h * 0.060;
    const under = doorX - paneWide * 0.290;
    const start = -h * 0.350;
    const path: Key[] = [[comes, { x: start - first, y: 0, r: 0 }], ...range(8, (step): Key => [comes + (step + 1) * 190, { x: (start - first) * (1 - (step + 1) / 8), y: step % 2 ? 0 : -h * 0.022, r: step === 7 ? 0 : step % 2 ? 3 : -3 }, SOFT])];
    const onward: Key[] = range(5, (step): Key => [walks + (step + 1) * 165, { x: (under - first) * ((step + 1) / 5), y: step % 2 ? 0 : -h * 0.022, r: step === 4 ? 0 : step % 2 ? 3 : -3 }, SOFT]);
    const push = (one: number): Key[] => [[bumps + one * 420, { x: 0 }, IN], [bumps + one * 420 + 130, { x: h * 0.050 }, OUT], [bumps + one * 420 + 300, { x: 0 }]];
    const coat = catCoat(1);
    const bringer = (mood: 'calm' | 'happy') => { const el = p.prop(catSitSvg(1, mood, 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(coat, '', [[-1, [21, 43]], [1, [29, 38]]])}</svg>`), first, small * 0.780, small, ground + h * 0.020); el.style.zIndex = '5'; return el; };
    const [hopes, beams] = [bringer('calm'), bringer('happy')];
    track(hopes, [...path, ...push(0), ...push(1), ...push(2), [walks, { x: 0 }], ...onward, [waits, { sy: 1 }, SOFT], [waits + 300, { sy: 0.930 }], [opens, { sy: 0.930 }, OUT], [opens + 150, { sy: 1 }], [smiles, { o: 1 }], [smiles + 1, { o: 0 }]]);
    track(beams, [[smiles, { o: 0, x: under - first }], [smiles + 1, { o: 1 }], ...range(7, (beat): Key => [smiles + 200 + beat * 330, { y: beat % 2 ? 0 : -h * 0.020, r: beat % 2 ? 3 : -3 }, SOFT])]);
    const PETALS = range(16, (one) => `<path d="M50 48 C43 32 45 10 50 4 C55 10 57 32 50 48 Z" transform="rotate(${one * 22.500} 50 48)"/>`).join('');
    const flower = p.prop(svg('0 0 100 200', `<path d="M50 198 C47 150 53 110 50 52" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M50 198 C47 150 53 110 50 52" fill="none" stroke="#5c9c44" stroke-width="4.600" stroke-linecap="round"/><path d="M50 128 C62 112 82 112 90 120 C80 134 62 136 50 128 Z M50 146 C38 132 20 132 12 140 C22 152 38 154 50 146 Z" fill="#74b454" ${line}/><g fill="#fcc434" stroke="#a86c14" stroke-width="1.800" stroke-linejoin="round">${PETALS}</g><circle cx="50" cy="48" r="19" fill="#7c4c24" stroke="#4c2c10" stroke-width="2.400"/><path d="M40 40 L60 56 M37 48 L54 62 M46 34 L63 48 M60 40 L40 56 M63 48 L46 62 M54 34 L37 48" stroke="#a8743c" stroke-width="1.600"/>`), first, long * 0.500, long, ground - h * 0.040);
    flower.style.zIndex = '6';
    flower.style.transformOrigin = '50% 96%';
    // In at the door? It is wider than the door. Again? It is still wider.
    track(flower, [...path, [tilts, { r: 0, x: 0 }, SOFT], [tilts + 420, { r: 80 }], ...push(0), ...push(1), ...push(2), [stands, { r: 80 }, SOFT], [stands + 320, { r: 0 }], [walks, { x: 0 }], ...onward, [waits, { r: 0 }, SOFT], [waits + 350, { r: -5 }], [opens, { r: -5 }, OUT], [opens + 180, { r: 4 }, SOFT], [opens + 420, { r: 0 }], [smiles + 300, { r: 0 }, SOFT], ...range(6, (beat): Key => [smiles + 700 + beat * 360, { r: beat % 2 ? 0 : 5 }, SOFT])]);
    for (const one of range(6, (index) => index)) {
      const at = bumps + Math.floor(one / 2) * 420 + 130;
      const petal = p.prop('<svg viewBox="0 0 20 40" aria-hidden="true"><path d="M10 38 C2 26 4 8 10 2 C16 8 18 26 10 38 Z" fill="#fcc434" stroke="#a86c14" stroke-width="2"/></svg>', doorX - doorWide * 0.500 + (one % 2) * h * 0.030, h * 0.030, h * 0.060, ground - h * 0.200);
      petal.style.zIndex = '7';
      track(petal, [[at, { o: 0 }], [at + 10, { o: 1 }, OUT], [at + 200, { x: -h * 0.040 * (one % 3), y: -h * 0.070, r: 120 }, SOFT], [at + 900, { x: -h * 0.050 * (one % 4), y: h * 0.180, r: 260 + one * 40 }]]);
    }
    for (const one of range(4, (index) => index)) {
      const at = smiles + 350 + one * 420;
      const heart = p.prop('<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C4 22 2 12 6 6 C11 0 18 3 20 9 C22 3 29 0 34 6 C38 12 36 22 20 33 Z" fill="#f0547c" stroke="#4a2c3c" stroke-width="2.400" stroke-linejoin="round"/></svg>', doorX + paneWide * (0.040 + (one % 2) * 0.160), h * 0.060, h * 0.054, sill - paneTall * 0.900);
      heart.style.zIndex = '7';
      track(heart, [[at, { s: 0, o: 1 }, OUT], [at + 160, { s: 1 }, SOFT], [at + 900, { y: -h * 0.090, x: (one % 2 ? 1 : -1) * h * 0.030 }], [at + 1100, { y: -h * 0.110, o: 0 }]]);
    }
    p.say('hop', ...range(4, (step) => comes + 190 + step * 380), walks + 165, walks + 495);
    p.say('tok', knocks, knocks + 130);
    p.say('thud', ...range(3, (one) => bumps + one * 420 + 130));
    p.voice('meow3', waits + 100, 1, 0.400);
    p.voice('chitter', sneezes, 1.300, 0.500);
    p.say('clank', opens);
    p.voice('trill2', smiles, 1, 0.500);
    p.voice('purr', smiles + 500, 1, 0.500);
  }],
  show: { shapes: ['flower', 'petal', 'heart'], colors: TINTS },
};
export default day;
