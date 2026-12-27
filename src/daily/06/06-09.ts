/** Strawberry Rhubarb Pie Day: strips are laid over and under across the board, and the lattice closes the gaps; sour stalk meets sweet berry on a garden fence, and the fence is a pie by evening. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const RED = '#e03c50';
/** A strawberry with a face, 60 x 70. */
const BERRY = (glad: boolean) => svg('0 0 60 70', `<path d="M30 68 C12 60 2 40 6 24 C10 12 50 12 54 24 C58 40 48 60 30 68 Z" fill="${RED}" stroke="#6c0c1c" stroke-width="2.400" stroke-linejoin="round"/><g fill="#ffe07a">${[[14, 32], [22, 54], [30, 26], [40, 56], [47, 34], [31, 62]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.400" ry="2.200"/>`).join('')}</g><path d="M30 20 C22 28 12 24 8 18 C16 18 18 12 20 8 C24 12 28 10 30 4 C32 10 36 12 40 8 C42 12 44 18 52 18 C48 24 38 28 30 20 Z" fill="#5cb044" stroke="#1f5a24" stroke-width="2" stroke-linejoin="round"/>${glad ? '<path d="M18 40 q4 -5 8 0 M34 40 q4 -5 8 0" fill="none" stroke="#3c0410" stroke-width="2.200" stroke-linecap="round"/>' : '<circle cx="22" cy="39" r="2.800" fill="#3c0410"/><circle cx="38" cy="39" r="2.800" fill="#3c0410"/><circle cx="23" cy="38" r="1" fill="#fff"/><circle cx="39" cy="38" r="1" fill="#fff"/>'}<path d="M24 46 q6 6 12 0" fill="none" stroke="#3c0410" stroke-width="2.200" stroke-linecap="round"/><circle cx="15" cy="45" r="3" fill="#ff9ca8"/><circle cx="45" cy="45" r="3" fill="#ff9ca8"/>`);
/** A stalk of rhubarb with its leaf for a hat, 70 x 150: with its mouth drawn in, or, after all, not. */
const STALK = (glad: boolean) => svg('0 0 70 150', `<path d="M24 148 C26 110 24 80 28 50 H44 C46 80 46 110 48 148 Z" fill="#e8607c" stroke="#6c1c34" stroke-width="2.400" stroke-linejoin="round"/><path d="M31 146 C32 110 31 84 33 56 M40 146 C40 112 39 84 39 56" stroke="#b0d08c" stroke-width="2.600" stroke-linecap="round"/><path d="M36 54 C10 58 0 40 6 28 C0 14 16 2 26 8 C34 -4 50 0 52 10 C66 8 72 26 64 34 C68 50 52 58 36 54 Z" fill="#5ca848" stroke="#1f5a24" stroke-width="2.400" stroke-linejoin="round"/><path d="M36 54 C36 36 36 24 38 10 M36 40 C26 36 18 34 12 32 M36 34 C46 32 54 30 60 26" fill="none" stroke="#e8809c" stroke-width="2.600" stroke-linecap="round"/><path d="M25 70 C26 62 46 62 47 70 V92 C46 100 26 100 25 92 Z" fill="#f08ca0"/>${glad ? '<path d="M27 74 q3.500 -4 7 0 M38 74 q3.500 -4 7 0 M30 84 q6 6 12 0" fill="none" stroke="#4c0c20" stroke-width="2.200" stroke-linecap="round"/>' : '<path d="M27 72 L34 75 M45 72 L38 75" stroke="#4c0c20" stroke-width="2.200" stroke-linecap="round"/><circle cx="31" cy="77" r="2" fill="#4c0c20"/><circle cx="41" cy="77" r="2" fill="#4c0c20"/><path d="M32 88 q2 -3 4 0 q2 3 4 0" fill="none" stroke="#4c0c20" stroke-width="2.200" stroke-linecap="round"/>'}`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const goes = 4350;
    const leaves: Key[] = [[goes, { y: 0 }, SOFT], [goes + 220, { y: height * 0.025 }, IN], [goes + 1100, { y: -b.view.height * 1.200 }]];
    // Under it: fruit in every square.
    for (const tile of b.tiles) {
      const at = 200 + b.random() * 450;
      const sour = (tile.row * 3 + tile.col * 5) % 3 === 0;
      const fruit = cover(tile, 'inset:-1.500px;background:#c42c44', `<svg viewBox="0 0 30 30" style="position:absolute;inset:0;width:100%;height:100%">${sour ? '<path d="M5 18 L20 5 L27 12 L12 26 Z" fill="#f08ca0" stroke="#8a1c38" stroke-width="1.500" stroke-linejoin="round"/><path d="M9 20 L22 8 M12 23 L25 11" stroke="#c0dc9c" stroke-width="1.600"/>' : `<g transform="rotate(${(tile.col * 70 + tile.row * 40) % 360} 15 15)"><path d="M15 27 C6 23 3 14 6 7 C10 2 20 2 24 7 C27 14 24 23 15 27 Z" fill="#f0586c" stroke="#8a1c38" stroke-width="1.500"/><path d="M15 22 C10 18 9 13 11 9 C14 7 17 7 19 9 C21 13 20 18 15 22 Z" fill="#ffb0b8"/></g>`}</svg>`);
      track(fruit, [[at, { s: 0, r: -50 }, OUT], [at + 240, { s: 1.080, r: 0 }, SOFT], [at + 340, { s: 1 }]]);
      track(tile.el, leaves);
    }
    // Five up, seven down; over, under, over, under.
    const [ups, downs] = [5, Math.max(5, Math.min(8, Math.round((5 * height) / width)))];
    const [stepX, stepY] = [width / ups, height / downs];
    const [thickX, thickY] = [stepX * 0.640, stepY * 0.640];
    const dough = (turned: boolean) => `<div class="dough" style="position:absolute;inset:0;border-radius:3px;background:linear-gradient(${turned ? 90 : 180}deg, #e8c88c, #f8e4b8 30%, #f4d8a0 70%, #d8b070);box-shadow:0 0 0 1.500px #a87c3c"></div>`;
    const rest = (one: HTMLElement, at: number, from: Pose) => track(one, [[at, from, OUT], [at + 420, { x: 0, y: 0, r: 0 }], [3300, { sx: 1, sy: 1 }, SOFT], [3650, 'x' in from ? { sy: 1.530 } : { sx: 1.530 }], ...leaves]);
    type Pose = Key[1];
    for (const one of range(ups, (each) => each)) {
      const strip = b.prop(dough(true), left + (one + 0.500) * stepX, top + height / 2, thickX, height * 1.020);
      strip.style.zIndex = '5';
      rest(strip, 800 + one * 130, { y: (one % 2 ? 1 : -1) * b.view.height * 1.100, r: one % 2 ? 4 : -4 });
      b.say('swish', 820 + one * 130);
    }
    for (const row of range(downs, (each) => each)) {
      const at = 1600 + row * 150;
      const y = top + (row + 0.500) * stepY;
      const strip = b.prop(dough(false), left + width / 2, y, width * 1.020, thickY);
      strip.style.zIndex = '6';
      rest(strip, at, { x: (row % 2 ? 1 : -1) * b.view.width * 1.100, r: row % 2 ? 3 : -3 });
      for (const col of range(ups, (each) => each)) {
        if ((row + col) % 2) continue;
        const patch = b.prop(dough(true), left + (col + 0.500) * stepX, y, thickX, thickY * 1.250);
        patch.style.zIndex = '7';
        track(patch, [[at + 180, { o: 0 }], [at + 240, { o: 1 }], [3300, { sx: 1, sy: 1 }, SOFT], [3650, { sx: 1.530, sy: 1.200 }], ...leaves]);
      }
      if (row % 2) b.say('tok', at + 360);
    }
    // The oven does the rest, and it is quick.
    for (const one of b.layer.querySelectorAll('.dough')) one.animate([{ filter: 'none' }, { filter: 'saturate(1.7) brightness(0.86) hue-rotate(-8deg)' }], { delay: 3600, duration: 650, fill: 'both' });
    b.say('burner', 3500);
    b.say('jingle', 4200);
    b.say('whoosh', goes + 350);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#90d4f4, #e4f8e0 75%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const evening = p.sky('linear-gradient(#7c5ca8, #ff9c7c 55%, #ffd88c 80%)');
    const [meets, jumps, builds, done] = [3500, 5300, 6100, 7900];
    track(evening, [[4600, { o: 0 }, SOFT], [7600, { o: 1 }]]);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V40 C80 16 170 40 240 30 C310 20 360 30 400 24 V100 Z" fill="#8ccc78"/></svg>', mid, w, h * 0.400);
    p.prop(svg('0 0 60 60', '<circle cx="30" cy="30" r="20" fill="#ffe07a"/><circle cx="30" cy="30" r="28" fill="#ffe07a" opacity="0.300"/>'), mid - Math.min(w * 0.360, h * 0.700), h * 0.220, h * 0.220, p.floor - h * 0.620);
    const span = Math.min(w, h * 1.500);
    const ground = p.floor - h * 0.090;
    p.prop('', mid, w, h * 0.120).style.background = 'linear-gradient(#6cb458, #58984a)';
    // The dish waits behind the grass until it is wanted.
    const pie = Math.min(span * 0.760, h * 0.760);
    const middle = { x: mid, y: p.floor - h * 0.340 };
    const dish = p.prop(svg('0 0 200 110', '<path d="M8 40 C12 84 40 106 100 106 C160 106 188 84 192 40 Z" fill="#5c94c8" stroke="#1c3c64" stroke-width="3"/><path d="M22 66 C50 92 150 92 178 66" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><ellipse cx="100" cy="40" rx="94" ry="37" fill="#f4d8a0" stroke="#8a5c1c" stroke-width="3"/><ellipse cx="100" cy="40" rx="82" ry="30" fill="#c42c44" stroke="#7a1024" stroke-width="2"/><g fill="#f0586c" stroke="#8a1c38" stroke-width="1.500"><ellipse cx="60" cy="34" rx="9" ry="6"/><ellipse cx="96" cy="24" rx="9" ry="6"/><ellipse cx="140" cy="36" rx="9" ry="6"/><ellipse cx="110" cy="54" rx="10" ry="6"/><ellipse cx="70" cy="54" rx="8" ry="5"/></g>'), middle.x, pie, pie * 0.550, middle.y + pie * 0.550 - pie * 0.200);
    dish.style.zIndex = '3';
    track(dish, [[jumps - 500, { y: h * 0.900 }, OUT], [jumps + 200, { y: 0 }], [done, { s: 1 }, OUT], [done + 180, { sy: 0.940 }, SOFT], [done + 380, { sy: 1 }]]);
    // The fence: two rails and a row of slats, and it has always wanted to be something else.
    const slats = phone ? 10 : 16;
    const fence = phone ? w * 1.040 : Math.min(w, h * 2.300);
    const step = fence / slats;
    const tall = h * 0.300;
    const thick = Math.min(step * 0.640, h * 0.075);
    for (const one of [0.300, 0.720]) {
      const rail = p.prop('', mid, fence, h * 0.026, ground - tall * one);
      rail.style.background = '#f0e4d0';
      rail.style.boxShadow = '0 0 0 1.500px #a89474';
      track(rail, [[builds - 200, { o: 1, y: 0 }, IN], [builds + 300, { y: h * 0.300, o: 0 }]]);
    }
    const inner = { x: pie * 0.410, y: pie * 0.150 };
    for (const one of range(slats, (each) => each)) {
      const x = mid - fence / 2 + (one + 0.500) * step;
      const slat = p.prop(`<svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 14 L10 2 L18 14 V98 H2 Z" fill="#fffaf0" stroke="#a89474" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path class="gold" d="M2 14 L10 2 L18 14 V98 H2 Z" fill="#f0c070" stroke="#94601c" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`, x, thick, tall, ground);
      slat.style.transformOrigin = '50% 50%';
      const at = builds + one * (700 / slats);
      slat.querySelector('.gold')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: at + 300, duration: 900, fill: 'both' });
      // Half of them lie one way over the pie, half the other; how long each is, the rim says.
      const way = one % 2 ? 1 : -1;
      const place = ((Math.floor(one / 2) + 0.500) / (slats / 2)) * 2 - 1;
      const [bend, off] = [28 * way, place * 0.860];
      const reach = Math.sqrt(Math.max(0.100, 1 - off * off));
      slat.style.zIndex = one % 2 ? '5' : '4';
      track(slat, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 420, { x: (mid - x) * 0.400, y: -h * 0.340, r: way * 200 }, IN], [at + 900, { x: middle.x + off * inner.x * 0.930 - x, y: middle.y - pie * 0.054 - (ground - tall / 2), r: 360 * way + bend, sy: (reach * inner.y * 2.050) / tall, sx: Math.min(1, (pie * 0.055) / thick) }], [done, { y: middle.y - pie * 0.054 - (ground - tall / 2) }, OUT], [done + 180, { y: middle.y - pie * 0.054 - (ground - tall / 2) + h * 0.010 }, SOFT], [done + 380, { y: middle.y - pie * 0.054 - (ground - tall / 2) }]]);
    }
    // He grew there and looks it. She came along the rail, a slat at a time.
    const stalkTall = h * 0.700;
    const stalkX = mid - h * 0.110;
    const berry = h * 0.170;
    const berryX = mid + h * 0.080;
    const top = ground - tall;
    const sour = p.prop(STALK(false), stalkX, stalkTall * 0.467, stalkTall, ground + h * 0.010);
    const mellow = p.prop(STALK(true), stalkX, stalkTall * 0.467, stalkTall, ground + h * 0.010);
    const sweet = p.prop(BERRY(false), berryX, berry * 0.857, berry, top + h * 0.006);
    const glad = p.prop(BERRY(true), berryX, berry * 0.857, berry, top + h * 0.006);
    for (const one of [sour, mellow, sweet, glad]) one.style.zIndex = '2';
    const hops = 6;
    const from = w / 2 + berry - (berryX - mid);
    const comes = range(hops, (one): Key[] => { const at = 800 + one * 400; return [[at, { x: from * (1 - one / hops), y: 0, sy: 0.900 }, OUT], [at + 200, { x: from * (1 - (one + 0.500) / hops), y: -h * 0.090, sy: 1.060 }, IN]]; }).flat();
    const inPie: Key[] = [[jumps, { y: 0, r: 0, sy: 0.850 }, OUT], [jumps + 330, { y: -h * 0.200, r: 160, sy: 1 }, IN]];
    track(sweet, [...comes, [3200, { x: 0, y: 0, sy: 1 }], [meets + 700, { o: 1 }], [meets + 701, { o: 0 }]]);
    track(glad, [[meets + 700, { o: 0, r: 0 }], [meets + 701, { o: 1 }, SOFT], [meets + 1000, { r: -14, x: -berry * 0.150 }, SOFT], [meets + 1500, { r: -10 }, SOFT], [jumps - 100, { r: 0, x: 0 }], ...inPie, [jumps + 760, { x: middle.x + pie * 0.110 - berryX, y: middle.y - top + berry * 0.300, r: 300, s: 0.700 }], [jumps + 770, { o: 0 }]]);
    track(sour, [[600, { r: -2 }, SOFT], [1600, { r: 2 }, SOFT], [2600, { r: -2 }, SOFT], [meets, { r: 3 }, OUT], [meets + 160, { r: -7 }, SOFT], [meets + 500, { r: 0 }], [meets + 501, { o: 0 }]]);
    track(mellow, [[meets + 500, { o: 0, r: 0 }], [meets + 501, { o: 1 }, SOFT], [meets + 1000, { r: 12 }, SOFT], [meets + 1500, { r: 9 }, SOFT], [jumps - 100, { r: 0 }], ...inPie, [jumps + 760, { x: middle.x - pie * 0.120 - stalkX, y: middle.y - ground + stalkTall * 0.450, r: 280, s: 0.300 }], [jumps + 770, { o: 0 }]]);
    const heart = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff6c88" stroke="#8a1c38" stroke-width="2"/>'), berryX + h * 0.130, h * 0.090, h * 0.084, top - h * 0.190);
    heart.style.zIndex = '3';
    track(heart, [[meets + 900, { s: 0, o: 1 }, OUT], [meets + 1150, { s: 1.200 }, SOFT], [meets + 1300, { s: 1 }, SOFT], [jumps + 200, { y: -h * 0.060, o: 1 }], [jumps + 400, { o: 0 }]]);
    for (const one of range(3, (each) => each)) {
      const steam = p.prop('<svg viewBox="0 0 30 60" aria-hidden="true"><path d="M15 58 C2 46 28 36 15 24 C6 16 20 10 15 2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>', middle.x + (one - 1) * pie * 0.200, h * 0.070, h * 0.140, middle.y - pie * 0.140);
      steam.style.zIndex = '6';
      track(steam, [[done + 200 + one * 160, { o: 0, y: h * 0.030 }], [done + 600 + one * 160, { o: 0.850, y: 0 }, SOFT], [9900, { o: 0.500, y: -h * 0.060 }]]);
    }
    p.say('tok', ...range(hops, (one) => 1200 + one * 400));
    p.voice('meow3', meets + 100, 1.300, 0.300);
    p.say('pluck', meets + 900, meets + 1150);
    p.say('splash', jumps + 760);
    p.say('rattle', builds + 200, builds + 800);
    p.say('jingle', done + 200);
  }],
  show: { shapes: ['heart', 'leaf', 'dot'], colors: [RED, '#f08ca0', '#5cb044', '#f0c070'] },
};
export default day;
