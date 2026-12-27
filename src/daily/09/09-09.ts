/** Nine Lives Day: the board falls apart and lands on its feet, eight times, and the ninth time it bows out; nine candle-lit doors, a cat comes out of each, a little more careful, and the ninth just naps. */
import { IN, OUT, SOFT, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#2c2030';
const HEART = `<path d="M15 27 C-3 15 0 2 8 2 C12 2 15 5 15 8 C15 5 18 2 22 2 C30 2 33 15 15 27 Z" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const starts = 350;
    const each = 480;
    const ninth = starts + 8 * each;
    const reach = Math.hypot(width, height) / 2;
    // Eight ways to come to grief. After each it stands there as if that had been the plan.
    const falls: ((tile: { dx: number; dy: number; row: number; col: number }, own: number) => { x: number; y: number; r: number })[] = [
      ({ dx, dy }) => ({ x: dx * 0.250, y: dy * 0.250, r: 0 }),
      ({ row }) => ({ x: (row % 2 ? 1 : -1) * width * 0.160, y: 0, r: 0 }),
      ({ dy }, own) => ({ x: 0, y: (bottom - b.mid.y - dy) * 0.350 * own, r: own * 60 - 30 }),
      ({ dx, dy }) => ({ x: -dy * 0.300, y: dx * 0.300, r: 40 }),
      ({ col }) => ({ x: 0, y: (col % 2 ? 1 : -1) * height * 0.090, r: 0 }),
      (_, own) => ({ x: (own - 0.500) * width * 0.300, y: (((own * 37) % 1) - 0.500) * height * 0.240, r: own * 180 - 90 }),
      ({ dx, dy }) => ({ x: -dx * 0.450, y: -dy * 0.450, r: 90 }),
      ({ dx, dy }) => ({ x: dx * 0.400 + dy * 0.200, y: dy * 0.400 - dx * 0.200, r: 180 }),
    ];
    for (const tile of b.tiles) {
      const own = b.random();
      const late = own * 40;
      const wave = (Math.hypot(tile.dx, tile.dy) / reach) * 40;
      const last = ninth + 850 + (tile.row / b.rows) * 260 + own * 60;
      track(tile.el, [...falls.flatMap((fall, index): Key[] => { const at = starts + index * each + wave; const to = fall(tile, own); return [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 170 + late, { ...to }, IN], [at + 340, { x: 0, y: 0, r: 0 }, OUT], [at + 370, { y: b.size * 0.080 }, SOFT], [at + 395, { y: 0 }]]; }),
        // A bow has a hinge: the top half goes down, waits for the applause, and comes up.
        [ninth + 100, { y: 0, sy: 1 }, SOFT], [ninth + 450, { y: tile.dy < 0 ? -tile.dy * 0.600 : 0, sy: tile.dy < 0 ? 0.500 : 1 }], [ninth + 600, {}, SOFT], [ninth + 840, { y: 0, sy: 1 }], [last, {}, IN], [Math.min(5580, last + 520), { y: b.view.height * 0.600 + height * 0.500 }]]);
    }
    const size = Math.min(width / 11, 34);
    for (const one of range(9, (index) => index)) {
      const heart = b.prop(`<svg viewBox="0 0 30 30" aria-hidden="true">${HEART} fill="#4c4454"/></svg><svg class="full" viewBox="0 0 30 30" aria-hidden="true" style="position:absolute;inset:0">${HEART} fill="#f0506c"/></svg>`, left + width * ((one + 0.500) / 9), bottom - size * 0.900, size);
      heart.style.zIndex = '8';
      track(heart, [[50 + one * 25, { s: 0, o: 0 }], [51 + one * 25, { o: 1 }, OUT], [220 + one * 25, { s: 1 }], ...(one < 8 ? [[starts + one * each + 150, { s: 1 }, OUT] as Key, [starts + one * each + 230, { s: 1.500 }, SOFT] as Key, [starts + one * each + 380, { s: 1 }] as Key] : [[ninth, { s: 1 }, SOFT] as Key, [ninth + 300, { s: 1.600 }, SOFT] as Key, [ninth + 700, { s: 1.200 }] as Key]), [5150, {}, IN], [5450, { s: 0 }]]);
      if (one < 8) heart.querySelector('.full')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: starts + one * each + 200, duration: 120, fill: 'both' });
    }
    for (const one of range(8, (index) => index)) { b.say(one % 2 ? 'rattle' : 'swish', starts + one * each); b.say('thud', starts + one * each + 350); }
    b.voice('trill1', ninth + 200, 0.900);
    b.say('drum-low', ninth + 1200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#34243c, #54344c)');
    const cols = phone ? 3 : 5;
    const rowsOf = phone ? [3, 3, 3] : [5, 4];
    const cellW = Math.min(w / (cols + 0.100), h * (phone ? 0.420 : 0.440));
    const cellH = (h * 0.860) / rowsOf.length;
    const doorH = Math.min(cellH * 0.780, cellW * 1.250);
    const doorW = doorH * 0.620;
    const starts = 500;
    const each = 860;
    const place = range(9, (one) => { let [row, left] = [0, one]; while (left >= rowsOf[row]!) { left -= rowsOf[row]!; row += 1; } return { x: mid + (left - (rowsOf[row]! - 1) / 2) * cellW, foot: p.floor - h * 0.020 - (rowsOf.length - 1 - row) * cellH, left }; });
    for (const row of range(rowsOf.length, (index) => index)) p.prop('', mid, w, h * 0.022, p.floor - row * cellH).style.cssText += ';background:#7c5444;z-index:1';
    const S = `stroke="${L}" stroke-width="2.800" stroke-linejoin="round"`;
    for (const [index, { x, foot }] of place.entries()) {
      const at = starts + index * each;
      const ninth = index === 8;
      const frame = p.prop(`<svg viewBox="0 0 62 100" aria-hidden="true"><path d="M2 99 V30 C2 -8 60 -8 60 30 V99 Z" fill="#c89c5c" ${S}/><path d="M8 99 V32 C8 0 54 0 54 32 V99 Z" fill="#ffcc6c" ${S}/><path class="glow" d="M8 99 V32 C8 0 54 0 54 32 V99 Z" fill="#fff0b4"/></svg>`, x, doorW, doorH, foot);
      frame.style.zIndex = '2';
      frame.querySelector('.glow')!.animate([{ opacity: 0.200 }, { opacity: 0.800 }, { opacity: 0.300 }], { delay: index * 120, duration: 1100, iterations: 12, easing: 'ease-in-out' });
      const door = p.prop(`<svg viewBox="0 0 62 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 99 V32 C8 0 54 0 54 32 V99 Z" fill="${['#8c3c4c', '#3c6c8c', '#4c7c4c', '#8c6c2c', '#6c4c8c', '#a45c34', '#347c7c', '#7c3c74', '#4c5474'][index]!}" ${S}/><path d="M16 46 H46 V64 H16 Z M16 72 H46 V90 H16 Z" fill="none" stroke="#ffffff50" stroke-width="2.600"/><circle cx="47" cy="68" r="2.800" fill="#ffd84c" stroke="${L}" stroke-width="1.200"/><circle cx="31" cy="27" r="9" fill="#fff4dc" ${S}/></svg><div style="position:absolute;left:0;right:0;top:27%;transform:translateY(-50%);text-align:center;font-weight:800;line-height:1;font-size:${(doorH * 0.115).toFixed(1)}px;color:${L}">${index + 1}</div>`, x, doorW, doorH, foot);
      door.style.zIndex = '4';
      door.style.transformOrigin = '13% 50%';
      // The first throws it open. By the seventh one looks through the crack for a while.
      const care = index / 7;
      const crack = 100 + care * 420;
      if (ninth) track(door, [[at, { sx: 1 }, SOFT], [at + 700, { sx: 0.120 }]]);
      else track(door, [[at, { sx: 1 }, OUT], [at + 120, { sx: 1 - 0.250 * Math.min(1, care + 0.300) }], [at + Math.max(130, crack), {}, OUT], [at + Math.max(130, crack) + 220, { sx: 0.120 }]]);
      // A candle by each door. They burn down a little from one to the next.
      const wax = doorH * (0.340 - index * 0.022);
      const candle = p.prop(`<svg viewBox="0 0 20 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 4 H16 V58 H4 Z" fill="#fff4dc" ${S}/></svg><svg viewBox="0 0 20 30" aria-hidden="true" style="position:absolute;left:0;bottom:98%;width:100%;overflow:visible"><circle cx="10" cy="14" r="17" fill="#ffd84c" opacity="0.220"/><path class="fire" d="M10 2 C17 12 17 26 10 27 C3 26 3 12 10 2 Z" fill="#ffc83c" stroke="#e8742c" stroke-width="1.800" style="transform-origin:10px 27px"/></svg>`, x + (doorW * 0.500 + cellW * 0.500) / 2 + doorW * 0.030, doorW * 0.140, wax, foot);
      candle.style.zIndex = '3';
      candle.querySelector('.fire')!.animate([{ transform: 'scaleY(1) rotate(-3deg)' }, { transform: 'scaleY(1.140) rotate(3deg)' }], { delay: -index * 90, duration: 260, iterations: 40, direction: 'alternate', easing: 'ease-in-out' });
      p.say('squeak', at + (ninth ? 100 : crack - 60));
      if (ninth) continue;
      const tall = doorH * 0.700;
      const cat = p.prop(catSitSvg(index % 7, care < 0.300 ? 'happy' : care < 0.800 ? 'calm' : 'scared', care > 0.700 ? 'flat' : 'up'), x, tall * 0.780, tall, foot + h * 0.006);
      cat.style.zIndex = care > 0.900 ? '3' : '5';
      const out = at + crack + 80;
      if (care < 0.300) track(cat, [[out, { s: 0.500, o: 0 }], [out + 1, { o: 1 }, OUT], [out + 200, { s: 1, y: -doorH * 0.220 }, IN], [out + 380, { y: 0 }, OUT], [out + 450, { sy: 0.880 }, SOFT], [out + 580, { sy: 1 }], ...range(4, (one): Key => [out + 1200 + one * 500 + index * 90, { r: one % 2 ? 4 : -4 }, SOFT])]);
      else track(cat, [[out, { s: 0.800, x: -doorW * 0.300 * care, o: 0 }], [out + 200, { o: 1 }, SOFT], [out + 300 + care * 300, { x: 0, s: 0.900 }, SOFT], [out + 520 + care * 400, { s: 1 - care * 0.080, r: 0 }], ...range(3, (one): Key => [out + 1000 + care * 400 + one * 420, { r: one % 2 ? 6 * care : -6 * care }, SOFT])]);
      p.voice((['meow1', 'meow2', 'trill1', 'meow3', 'meow1', 'trill2', 'meow4', 'meow5'] as const)[index]!, out + 60, 1.150 - care * 0.300, 0.450 - care * 0.150);
    }
    // Number nine has seen what is out there.
    const { x, foot } = place[8]!;
    const wide = doorW * 0.940;
    const nap = p.prop(curledCat(1), x, wide, wide * 0.500, foot - doorH * 0.010);
    nap.style.zIndex = '3';
    const at = starts + 8 * each;
    track(nap, [[at, { sy: 1, o: 1 }], ...range(5, (one): Key => [at + 500 + one * 460, { sy: one % 2 ? 1 : 1.070 }, SOFT])]);
    for (const one of range(3, (index) => index)) { const z = p.prop(svg('0 0 30 30', '<path d="M7 6 H23 L7 24 H23" fill="none" stroke="#fff4dc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'), x + doorW * 0.150, doorH * 0.110, doorH * 0.110, foot - doorH * 0.420); z.style.zIndex = '6'; const from = at + 700 + one * 450; track(z, [[from, { s: 0.400, o: 0 }], [from + 120, { o: 1 }], [Math.min(9950, from + 1000), { x: doorW * 0.280, y: -doorH * 0.340, s: 1.300, o: 0 }]]); }
    p.voice('purr', at + 700, 0.900);
  }],
  show: { shapes: ['heart', 'paw', 'star'], colors: ['#f0506c', '#ffd84c', '#ffcc6c', '#c89c5c'] },
};
export default day;
