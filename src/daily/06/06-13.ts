/** Sewing Machine Day: a needle runs along the lines, the edges are gathered, and the thread is drawn tight; a tailor cat sews a suit for a snake and then a second sleeve, for company. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const THREAD = '#e8405c';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, right, width, height } = b.box;
    const seams = Math.min(5, b.rows);
    const band = height / seams;
    const [start, end, tight] = [350, 3300, 3500];
    const each = (end - start) / seams;
    const big = Math.min(width * 0.260, band * 1.200, 110);
    // The foot of the machine, with its needle: it goes one way, turns the cloth, and comes back.
    const foot = b.prop(svg('0 0 60 80', '<path d="M18 -1200 H42 V24 H18 Z" fill="#2c3448" stroke="#10141f" stroke-width="2.400"/><path d="M22 -1200 V20" stroke="#e8c860" stroke-width="2"/><path d="M24 24 H36 V46 H24 Z" fill="#a8b0c0" stroke="#10141f" stroke-width="2"/><path d="M10 60 C10 54 16 52 22 50 L24 44 H36 L38 50 C44 52 50 54 50 60 L46 64 H34 L32 56 H28 L26 64 H14 Z" fill="#d4dae6" stroke="#10141f" stroke-width="2.200" stroke-linejoin="round"/><g class="needle"><path d="M30 26 V62 L30 72" stroke="#10141f" stroke-width="4" stroke-linecap="round"/><path d="M30 26 V66" stroke="#f4f6fa" stroke-width="2" stroke-linecap="round"/></g>'), 0, 0, big * 0.750, big);
    foot.style.zIndex = '7';
    foot.querySelector('.needle')!.animate([{ transform: 'translateY(-14px)' }, { transform: 'translateY(6px)' }, { transform: 'translateY(-14px)' }], { duration: 130, iterations: Infinity });
    const keys: Key[] = [];
    for (const seam of range(seams, (one) => one)) {
      const way = seam % 2 ? -1 : 1;
      const y = top + (seam + 0.500) * band;
      const at = start + seam * each;
      keys.push([at, { x: b.mid.x - way * (width / 2 + big * 0.400), y: y - big * 0.330 }], [at + each * 0.860, { x: b.mid.x + way * (width / 2 + big * 0.400) }, SOFT]);
      const line = b.prop(`<div class="run" style="position:absolute;inset:0;background:repeating-linear-gradient(90deg, ${THREAD} 0 9px, transparent 9px 15px)"></div>`, left + width / 2, y, width * 1.020, 4);
      line.style.zIndex = '5';
      line.querySelector('.run')!.animate([{ clipPath: way > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: at + 30, duration: each * 0.800, fill: 'both' });
      // Somebody has hold of the ends, off to the right.
      line.style.transformOrigin = '100% 50%';
      const wait = tight + seam * 60;
      track(line, [[wait, { sx: 1, x: 0 }, SOFT], [wait + 900, { sx: 0.200 }, SOFT], [4650, { x: 0 }, IN], [5450, { x: b.view.width * 0.900 }]]);
      const pull = b.prop('', right + b.view.width * 0.500, y, b.view.width, 3);
      pull.style.background = THREAD;
      pull.style.zIndex = '5';
      track(pull, [[tight - 250, { x: b.view.width }, OUT], [tight, { x: 0 }], [4650, { x: 0 }, IN], [5450, { x: b.view.width * 0.900 }]]);
      b.say('burner', at + 20);
      if (seam % 2 === 0) b.say('rattle', at + each * 0.300);
    }
    track(foot, [...keys, [end + 20, {}, IN], [end + 420, { y: -big * 2 }]]);
    for (const tile of b.tiles) {
      const seam = Math.min(seams - 1, Math.floor((tile.y - top) / band));
      const way = seam % 2 ? -1 : 1;
      const at = start + seam * each + ((way * tile.dx) / width + 0.500) * each * 0.800;
      const wait = tight + seam * 60;
      // Pleat on pleat: every second one stands up, every other lies down.
      const up = tile.col % 2 ? 1 : -1;
      const pushed = right - (right - tile.x) * 0.200;
      track(tile.el, [[at, { y: 0 }, OUT], [at + 60, { y: -b.size * 0.090 }, OUT], [at + 150, { y: 0 }], [wait, { x: 0, sx: 1, r: 0 }, SOFT], [wait + 450, { x: (pushed - tile.x) * 0.550, sx: 0.500, r: up * 5, sy: 1.040 }, SOFT], [wait + 900, { x: pushed - tile.x, sx: 0.230, r: up * 9, sy: 1.100 }, SOFT], [4650, { r: up * 7 }, IN], [5450, { x: pushed - tile.x + b.view.width * 0.900 }]]);
    }
    b.say('squeak', tight + 150, tight + 600);
    b.say('twang', 4650);
    b.say('whoosh', 4800);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#f0d8c0, #f8ecd8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.160).style.background = 'repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 60px), #b07c50';
    // On the wall what is needed: a shelf, and thread in every color there is.
    const span = Math.min(w, h * 1.700);
    const shelf = mid + (phone ? span * 0.180 : span * 0.260);
    p.prop(svg('0 0 160 44', `<path d="M2 36 H158 V43 H2 Z" fill="#8c5c34" stroke="#4c2c14" stroke-width="2"/>${['#e8405c', '#ffb03c', '#5cac4c', '#4a90d0', '#8c6cd8', '#ff8cb0'].map((color, one) => `<path d="M${10 + one * 25} 34 h16 v-3 h-3 v-20 h3 v-3 h-16 v3 h3 v20 h-3 Z" fill="#e8cc9c" stroke="#4c2c14" stroke-width="1.500"/><path d="M${12 + one * 25} 12 h12 v18 h-12 Z" fill="${color}" stroke="#4c2c14" stroke-width="1.500"/>`).join('')}`), shelf, span * 0.480, span * 0.132, p.floor - h * 0.660);
    const top = p.floor - h * 0.270;
    const table = Math.min(w * 1.100, h * 2.200);
    const size = h * (phone ? 0.350 : 0.420);
    const catX = phone ? size * 0.340 : mid - span * 0.300;
    const machine = h * (phone ? 0.230 : 0.320);
    const machineX = catX + size * (phone ? 0.620 : 0.700);
    // The tailor, behind the table, with a tape round its neck and both paws on the cloth.
    const tailor = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'none', under: '<path d="M14 33 C18 42 32 42 36 33 L39 52 H35 L33 41 C28 45 22 45 17 41 L15 52 H11 Z" fill="#ffd84c" stroke="#7a5414" stroke-width="1.200" stroke-linejoin="round"/>' }).replace(/<\/svg>$/, `${catHold(catCoat(MOWZER), '', [[-1, [30, 46]], [1, [42, 45]]])}<path d="M13 21 h9 M28 21 h9 M22 21 h6" stroke="#4c2c14" stroke-width="1"/><circle cx="18" cy="21" r="5" fill="none" stroke="#4c2c14" stroke-width="1.400"/><circle cx="32" cy="21" r="5" fill="none" stroke="#4c2c14" stroke-width="1.400"/></svg>`), catX, size * 0.780, size, top + size * 0.280);
    track(tailor, range(24, (one): Key => [500 + one * 390, { r: one % 2 ? 2 : -1, y: one % 2 ? 0 : -h * 0.006 }, SOFT]));
    const cloth = '#34487c';
    const stripe = (id: string, slant = 0) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(${slant})"><path d="M0 0 H10 V10 H0 Z" fill="${cloth}"/><path d="M5 0 V10" stroke="#c4d0f0" stroke-width="1.400"/></pattern>`;
    // The suit comes out of the machine, longer and longer. It has one leg, or one sleeve: with a snake it is all one.
    const lineY = top - h * 0.010;
    const thick = h * (phone ? 0.082 : 0.110);
    const begin = machineX + machine * 0.280;
    const lay = p.prop('', begin + w / 2, w, h, lineY + h * 0.200);
    lay.style.clipPath = 'inset(-200px -400px -200px 0)';
    lay.style.zIndex = '4';
    const long = phone ? Math.max(h * 0.120, w - begin - thick * 1.700) : h * 0.640;
    const waves = range(5, (one) => `q${(long / 10).toFixed(1)} ${(one % 2 ? 1 : -1) * h * 0.030} ${(long / 5).toFixed(1)} 0`).join(' ');
    const snake = (id: string, skin: string, dark: string, hat: string, tie: string) => {
      const box = document.createElement('div');
      box.style.cssText = `position:absolute;left:0;top:${(h * 0.800 - thick * 1.500).toFixed(1)}px;width:${long.toFixed(1)}px;height:${(thick * 3).toFixed(1)}px;transform-origin:0 50%`;
      const mid2 = thick * 1.500;
      // Suit, buttons, collar, and who is in it. The tail is not in yet.
      box.innerHTML = `<svg viewBox="0 0 ${long.toFixed(0)} ${(thick * 3).toFixed(0)}" aria-hidden="true" style="overflow:visible"><defs>${stripe(id)}</defs><g fill="none" stroke-linecap="butt"><path d="M-20 ${mid2.toFixed(1)} h20 ${waves}" stroke="#141c34" stroke-width="${(thick * 0.860).toFixed(1)}"/><path d="M-20 ${mid2.toFixed(1)} h20 ${waves}" stroke="url(#${id})" stroke-width="${(thick * 0.780).toFixed(1)}"/></g>${range(4, (one) => `<circle cx="${(long * (0.200 + one * 0.200)).toFixed(1)}" cy="${mid2.toFixed(1)}" r="${(thick * 0.070).toFixed(1)}" fill="#ffd84c" stroke="#141c34" stroke-width="1.500"/>`).join('')}<g transform="translate(${long.toFixed(1)} ${mid2.toFixed(1)}) scale(${(thick / 40).toFixed(3)})"><path d="M-6 0 C4 2 10 -2 12 -14 C13 -30 12 -34 14 -44" fill="none" stroke="${dark}" stroke-width="25" stroke-linecap="round"/><path d="M-6 0 C4 2 10 -2 12 -14 C13 -30 12 -34 14 -44" fill="none" stroke="${skin}" stroke-width="20" stroke-linecap="round"/><path d="M-10 -20 L6 -8 L-2 20 L-12 18 Z M22 8 L6 -4 L4 20 L16 18 Z" fill="#fff" stroke="#141c34" stroke-width="2" stroke-linejoin="round"/><path d="M4 2 L-3 -5 V9 Z M4 2 L12 -4 V10 Z" fill="${tie}" stroke="#141c34" stroke-width="1.800" stroke-linejoin="round"/><path d="M-6 -48 C-8 -66 10 -74 24 -68 C42 -64 48 -54 44 -46 C36 -36 0 -34 -6 -48 Z" fill="${skin}" stroke="${dark}" stroke-width="2.600" stroke-linejoin="round"/><circle cx="16" cy="-57" r="5" fill="#fff" stroke="${dark}" stroke-width="1.800"/><circle cx="18" cy="-57" r="2.600" fill="#17120f"/><path d="M24 -46 Q34 -44 42 -49" fill="none" stroke="${dark}" stroke-width="2.200" stroke-linecap="round"/><path class="lick" d="M45 -50 L56 -50 l6 -4 M56 -50 l6 4" fill="none" stroke="#e8405c" stroke-width="2.400" stroke-linecap="round" style="transform-origin:44px -50px"/>${hat}</g></svg>`;
      box.querySelector('.lick')!.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(0)', offset: 0.750 }, { transform: 'scaleX(1)', offset: 0.850 }, { transform: 'scaleX(0)' }], { duration: 900, iterations: Infinity });
      lay.append(box);
      return box;
    };
    const bowler = '<path d="M-8 -66 C-4 -90 28 -92 34 -68 Z" fill="#2c2c3c" stroke="#10101a" stroke-width="2.200"/><path d="M-16 -64 C4 -72 28 -74 46 -66" fill="none" stroke="#10101a" stroke-width="5" stroke-linecap="round"/>';
    const flowers = '<path d="M-12 -62 C4 -74 28 -76 46 -64" fill="none" stroke="#e8b04c" stroke-width="6" stroke-linecap="round"/><path d="M-4 -67 C2 -86 28 -86 34 -68 Z" fill="#ffd48c" stroke="#7a5414" stroke-width="2.200"/><circle cx="26" cy="-74" r="6" fill="#ff7cb4" stroke="#7a1c48" stroke-width="1.600"/><circle cx="26" cy="-74" r="2" fill="#fff4b0"/>';
    const [sews, first, more, second] = [900, 3700, 4900, 7300];
    const one = snake('suit-a', '#7cc45c', '#2c5c1c', bowler, '#e8405c');
    const two = snake('suit-b', '#ffb85c', '#8a4c0c', flowers, '#4a90d0');
    // It comes in small starts, as cloth does under a needle.
    const out = (from: number, to: number, begins: number, ends: number): Key[] => range(9, (each): Key => [begins + (each / 8) * (ends - begins), { x: from + (to - from) * (each / 8) }, SOFT]);
    const hidden = -long - thick * 2.200;
    track(one, [...out(hidden, 0, sews, first), [first + 200, { r: 0 }, SOFT], [first + 500, { r: -4 }, SOFT], [first + 900, { r: 0 }], [more, { y: 0, r: 0 }, SOFT], [more + 700, { y: -thick * 0.350, r: -17 }], [second + 100, {}, SOFT], [second + 600, { r: -13 }, SOFT], [second + 1200, { r: -16 }, SOFT], [9800, { r: -13 }]]);
    track(two, [[sews, { x: hidden, y: thick * 0.300, r: 3 }], ...out(hidden, -long * 0.060, more + 500, second), [second + 300, { r: 3 }, SOFT], [second + 700, { r: -3 }, SOFT], [second + 1300, { r: 1 }, SOFT], [9800, { r: -3 }]]);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V16 H0 Z" fill="#d89c64" stroke="#5c3414" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M40 16 V100 M360 16 V100 M70 16 L110 100 M330 16 L290 100" stroke="#8c5c34" stroke-width="7" vector-effect="non-scaling-stroke"/></svg>', mid, table, h * 0.270);
    const sewing = p.prop(svg('0 0 120 100', `<path d="M4 84 H116 V98 H4 Z" fill="#2c3448" stroke="#10141f" stroke-width="2.600" stroke-linejoin="round"/><path d="M16 84 V24 C16 12 24 8 34 8 H94 C104 8 108 14 108 24 V46 H88 V36 C88 32 86 30 82 30 H48 C44 30 42 32 42 38 V84 Z" fill="#3c4868" stroke="#10141f" stroke-width="2.600" stroke-linejoin="round"/><path d="M24 20 H78" stroke="#e8c860" stroke-width="3" stroke-linecap="round"/><path d="M52 15 q6 -6 12 0 t12 0" fill="none" stroke="#e8c860" stroke-width="2" stroke-linecap="round"/><g class="wheel" style="transform-origin:16px 30px"><circle cx="16" cy="30" r="13" fill="#e8c860" stroke="#10141f" stroke-width="2.400"/><path d="M16 19 V41 M5 30 H27" stroke="#10141f" stroke-width="2.200"/><circle cx="16" cy="21" r="2.600" fill="#10141f"/></g><path d="M34 8 V2 H44 V8 Z" fill="${THREAD}" stroke="#10141f" stroke-width="1.800"/><path d="M44 4 C70 -4 96 2 98 14 V60" fill="none" stroke="${THREAD}" stroke-width="1.500"/><g class="needle"><path d="M98 46 V74" stroke="#10141f" stroke-width="4.500" stroke-linecap="round"/><path d="M98 46 V72" stroke="#f4f6fa" stroke-width="2.200" stroke-linecap="round"/></g><path d="M88 80 L92 70 H104 L108 80 Z" fill="#d4dae6" stroke="#10141f" stroke-width="2"/>`), machineX, machine * 1.200, machine, top + h * 0.012);
    sewing.style.zIndex = '5';
    const busy = [[sews, first - sews], [more + 500, second - more - 500]] as const;
    for (const [at, ms] of busy) {
      sewing.querySelector('.needle')!.animate([{ transform: 'translateY(-10px)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(-10px)' }], { delay: at, duration: 160, iterations: Math.round(ms / 160) });
      sewing.querySelector('.wheel')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { delay: at, duration: 480, iterations: ms / 480 });
      p.say('burner', at, at + 900, at + 1800);
      p.say('rattle', at + 400, at + 1400);
    }
    const heart = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff6c88" stroke="#8a1c38" stroke-width="2"/>'), Math.min(w - h * 0.080, begin + long + thick * 0.400), h * 0.100, h * 0.094, lineY - h * 0.420);
    track(heart, [[second + 600, { s: 0 }, OUT], [second + 900, { s: 1.200 }, SOFT], [second + 1100, { s: 1 }, SOFT], [9900, { y: -h * 0.040 }]]);
    p.say('squeak', first + 150);
    p.say('spook', first + 300);
    p.say('spook', second + 200);
    p.say('pluck', second + 700);
    p.voice('trill2', first + 500);
    p.voice('purr', second + 900);
  }],
  show: { shapes: ['dot', 'spark', 'heart'], colors: [THREAD, '#34487c', '#7cc45c', '#ffb85c'] },
};
export default day;
