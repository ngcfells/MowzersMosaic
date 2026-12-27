/** American Eagle Day: a shadow with wide wings goes over, and the tiles duck and flatten and are gone; a nest is built stick on stick, year on year, till it is as big as a house, for one egg. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** The eagle from below, wings spread, going up the page: 200 x 100. */
const SPREAD = 'M100 8 C106 8 109 14 109 22 C124 22 146 14 168 18 C184 20 194 26 199 34 L190 34 L195 44 L184 41 L187 52 L175 47 L176 57 L164 50 C150 54 128 52 112 52 L110 66 L118 88 L106 84 L100 92 L94 84 L82 88 L90 66 L88 52 C72 52 50 54 36 50 L24 57 L25 47 L13 52 L16 41 L5 44 L10 34 L1 34 C6 26 16 20 32 18 C54 14 76 22 91 22 C91 14 94 8 100 8 Z';
/** Perched, looking left: 90 x 110. */
const PERCHED = svg('0 0 90 110', '<path d="M38 88 L30 108 L58 108 L60 86 Z" fill="#fffef8" stroke="#2c1c14" stroke-width="2.400" stroke-linejoin="round"/><path d="M30 34 C20 52 22 82 40 94 C62 98 74 74 70 46 C66 32 42 24 30 34 Z" fill="#5c3c28" stroke="#2c1c14" stroke-width="2.600" stroke-linejoin="round"/><path d="M52 40 C70 44 78 70 66 98 C52 88 44 62 52 40 Z" fill="#4c3020" stroke="#2c1c14" stroke-width="2.400" stroke-linejoin="round"/><path d="M58 56 C64 66 66 78 64 88 M30 60 l4 5 M36 70 l4 5 M30 76 l4 5" fill="none" stroke="#8c6444" stroke-width="2.200" stroke-linecap="round"/><path d="M26 40 L32 46 L36 40 L42 48 L48 40 L56 46 C64 30 56 8 38 8 C22 8 18 24 26 40 Z" fill="#fffef8" stroke="#2c1c14" stroke-width="2.400" stroke-linejoin="round"/><path d="M24 20 C12 18 4 24 4 36 C8 32 14 32 24 32 Z" fill="#ffc434" stroke="#6c4404" stroke-width="2.200" stroke-linejoin="round"/><circle cx="33" cy="21" r="4" fill="#ffd84c" stroke="#2c1c14" stroke-width="1.600"/><circle cx="32" cy="21" r="2" fill="#17120f"/><path d="M25 15 L38 16" stroke="#2c1c14" stroke-width="2.800" stroke-linecap="round"/><path d="M36 94 V104 M50 94 V104" stroke="#ffc434" stroke-width="5" stroke-linecap="round"/>');

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height } = b.box;
    const wide = Math.max(width * 1.500, height * 0.900);
    const tall = wide / 2;
    // Twice it comes. The first time they duck. The second time there is nobody.
    const passes = [[500, 2100, 1], [2900, 4300, -1]] as const;
    const from = b.view.height / 2 + tall;
    for (const [at, end, way] of passes) {
      const shadow = b.prop(svg('0 0 200 100', `<path d="${SPREAD}" fill="#140c14"/>`), b.mid.x, b.view.height / 2, wide, tall);
      shadow.style.zIndex = '6';
      shadow.style.filter = 'blur(3px)';
      track(shadow, [[at, { x: -width * 0.300 * way, y: from * way, r: way > 0 ? 8 : 172, o: 0.500 }], ...range(6, (one): Key => [at + ((one + 1) / 6) * (end - at), { x: -width * 0.300 * way + width * 0.600 * way * ((one + 1) / 6), y: from * way * (1 - ((one + 1) / 6) * 2), sx: one % 2 ? 1 : 0.900 }, SOFT])]);
    }
    for (const tile of b.tiles) {
      const meets = (index: number) => { const [at, end, way] = passes[index]!; const y = tile.y - b.view.height / 2; return at + ((from - way * y) / (from * 2)) * (end - at); };
      const first = meets(0) - 200 + b.random() * 60;
      const second = Math.max(first + 1400, meets(1) - 230 + b.random() * 60);
      const side = b.random() < 0.500 ? -1 : 1;
      track(tile.el, [[first, { y: 0, sy: 1, sx: 1 }, OUT], [first + 130, { y: b.size * 0.360, sy: 0.260, sx: 1.120 }], [first + 620, { x: 0 }, SOFT], [first + 700, { x: side * b.size * 0.060 }, SOFT], [first + 780, { x: 0 }, SOFT], [first + 1050, { y: b.size * 0.180, sy: 0.660, sx: 1.040, r: side * 5 }, SOFT], [first + 1250, { r: -side * 5 }, SOFT], [second, { r: 0 }, OUT], [second + 110, { y: b.size * 0.420, sy: 0.120, sx: 1.200 }, IN], [second + 230, { sy: 0.020, sx: 0.300 }], [second + 240, { o: 0 }]]);
    }
    b.say('gust', 500, 2900);
    b.say('squeak', 1000, 1300, 3400);
    b.say('scuttle', 3500, 3900);
    b.say('swish', 1200, 3500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8ccced, #e8f4e0 75%)');
    const years = 6;
    const [starts, each] = [900, 900];
    // Summer, fall, winter, spring; and it goes on.
    const looks = ['linear-gradient(#e8a45c, #fbe4b8 75%)', 'linear-gradient(#b0c4dc, #eef2f8 75%)', 'linear-gradient(#a4dcec, #f8e4ec 75%)', 'linear-gradient(#e8a45c, #fbe4b8 75%)', 'linear-gradient(#b0c4dc, #eef2f8 75%)', 'linear-gradient(#8ccced, #e8f4e0 75%)'];
    for (const [index, look] of looks.entries()) p.sky(look, starts + (index + 1) * each - 250, 450);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L0 60 L60 20 L110 56 L170 8 L240 60 L290 28 L350 62 L400 36 V100 Z" fill="#7c98b4"/><path d="M60 20 L72 28 L62 32 L52 28 Z M170 8 L186 20 L172 24 L156 20 Z M290 28 L302 37 L290 40 L279 36 Z" fill="#fff"/><path d="M0 100 V80 C90 64 180 82 260 74 C320 68 370 78 400 74 V100 Z" fill="#5c8c64"/></svg>', mid, w, h * 0.400);
    const span = Math.min(w, h * 1.600);
    const treeX = mid - (phone ? span * 0.060 : span * 0.080);
    const trunkTall = h * 0.400;
    p.prop(svg('0 0 200 120', '<path d="M84 120 C88 90 88 70 82 50 L50 26 M84 56 L66 14 M100 60 L104 8 M112 58 L136 16 M116 60 L154 32 M116 120 C112 94 112 76 118 56" fill="none" stroke="#3c2818" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 118 C88 90 88 70 84 54 H116 C112 76 112 94 116 118 Z" fill="#7c5838"/><path d="M84 120 C88 90 88 70 82 50 L50 26 M84 56 L66 14 M100 60 L104 8 M112 58 L136 16 M116 60 L154 32 M116 120 C112 94 112 76 118 56" fill="none" stroke="#7c5838" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 70 V114 M106 66 V110" stroke="#5c3c24" stroke-width="2.400" stroke-linecap="round"/>'), treeX, trunkTall * 1.667, trunkTall, p.floor);
    // A house stands by, as a measure. It is a proper house: it has a chimney.
    const house = h * 0.300;
    const houseX = treeX + (phone ? span * 0.370 : span * 0.400);
    p.prop(svg('0 0 100 100', '<path d="M70 12 H82 V34 H70 Z" fill="#a84c3c" stroke="#3c1c14" stroke-width="2.400"/><path d="M14 46 H86 V98 H14 Z" fill="#f4e4c4" stroke="#3c2c1c" stroke-width="2.600"/><path d="M4 50 L50 10 L96 50 Z" fill="#a84c3c" stroke="#3c1c14" stroke-width="2.800" stroke-linejoin="round"/><path d="M42 98 V68 H60 V98 Z" fill="#5c7c9c" stroke="#3c2c1c" stroke-width="2.400"/><path d="M20 58 H36 V74 H20 Z M66 58 H80 V74 H66 Z" fill="#bce4f4" stroke="#3c2c1c" stroke-width="2.200"/>'), houseX, house, house, p.floor - h * 0.010);
    // Stick on stick. Every year the pair brings some, and nobody ever takes one away.
    const base = p.floor - trunkTall * 0.760;
    const full = { wide: Math.min(span * 0.620, h * 0.660), tall: h * 0.270 };
    const nest = (seed: number) => `<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M6 10 C10 50 50 78 100 78 C150 78 190 50 194 10 C150 24 50 24 6 10 Z" fill="#7c5430" stroke="#3c2410" stroke-width="2.400" stroke-linejoin="round"/>${range(34, (one) => { const x = 14 + ((one * 47 + seed * 11) % 168); const deep = 1 - Math.abs(x - 100) / 100; const y = 20 + ((one * 29 + seed * 7) % 50) * (0.350 + deep * 0.650); const turn = ((one * 53 + seed * 31) % 70) - 35; return `<path d="M${x - 17} ${y} h34" transform="rotate(${turn} ${x} ${y})" stroke="${['#a87c48', '#5c3c20', '#c49c64', '#8c6438'][one % 4]!}" stroke-width="3.200" stroke-linecap="round"/>`; }).join('')}<path d="M2 12 C50 26 150 26 198 12" fill="none" stroke="#c49c64" stroke-width="4" stroke-linecap="round"/></svg>`;
    const heap = p.prop(nest(1), treeX, full.wide, full.tall, base);
    heap.style.zIndex = '3';
    const size = (year: number) => ({ sx: 0.240 + (year / years) * 0.760, sy: 0.200 + (year / years) * 0.800 });
    track(heap, [[starts - 300, { sx: 0.050, sy: 0.050 }, OUT], [starts, size(0)], ...range(years, (year): Key[] => [[starts + year * each + 350, {}, OUT], [starts + year * each + 620, { sx: size(year + 1).sx * 1.030, sy: size(year + 1).sy * 1.040 }, SOFT], [starts + year * each + 740, size(year + 1)]]).flat()]);
    const top = (year: number) => base - full.tall * size(year).sy * 0.860;
    // It comes in from the side with a stick, lets it fall, and goes for the next.
    const bird = h * 0.300;
    for (const year of range(years, (one) => one)) {
      const at = starts + year * each - 250;
      const way = year % 2 ? 1 : -1;
      const flier = p.prop(svg('0 0 140 90', '<g class="far" style="transform-origin:66px 42px"><path d="M58 42 C52 20 40 4 18 -4 C22 14 30 34 50 46 Z" fill="#3c2818" stroke="#2c1c14" stroke-width="2.400" stroke-linejoin="round"/></g><path d="M36 44 L10 38 L14 48 L8 56 L34 54 Z" fill="#fffef8" stroke="#2c1c14" stroke-width="2.400" stroke-linejoin="round"/><path d="M32 44 C44 32 80 30 100 40 C92 58 50 62 32 54 Z" fill="#5c3c28" stroke="#2c1c14" stroke-width="2.600" stroke-linejoin="round"/><path d="M90 38 C94 26 112 24 118 34 C122 44 110 52 98 48 Z" fill="#fffef8" stroke="#2c1c14" stroke-width="2.400" stroke-linejoin="round"/><path d="M118 34 C128 32 134 38 132 46 C128 42 122 42 118 42 Z" fill="#ffc434" stroke="#6c4404" stroke-width="2" stroke-linejoin="round"/><circle cx="110" cy="35" r="2.600" fill="#17120f"/><g class="near" style="transform-origin:70px 40px"><path d="M60 40 C56 14 70 -8 92 -22 C98 2 94 28 84 42 Z" fill="#5c3c28" stroke="#2c1c14" stroke-width="2.600" stroke-linejoin="round"/><path d="M70 30 C70 14 78 0 88 -10 M80 32 C82 18 86 6 91 -4" fill="none" stroke="#8c6444" stroke-width="2.200" stroke-linecap="round"/></g><g class="stick"><path d="M66 58 V66 M76 57 V66" stroke="#ffc434" stroke-width="4.500" stroke-linecap="round"/></g>'), treeX, bird, bird * 0.643, top(year) - h * 0.080);
      flier.style.zIndex = '4';
      const reach = w / 2 + bird;
      track(flier, [[at, { x: way * reach, y: -h * 0.160, sx: -way, r: way * -8 }, SOFT], [at + 480, { x: 0, y: 0, r: 0 }, SOFT], [at + 950, { x: -way * reach, y: -h * 0.260, r: way * 12 }]]);
      for (const name of ['.near', '.far']) flier.querySelector(name)!.animate([{ transform: 'rotate(-12deg) scaleY(1)' }, { transform: 'rotate(12deg) scaleY(-0.7)' }, { transform: 'rotate(-12deg) scaleY(1)' }], { duration: 380, iterations: Infinity, easing: 'ease-in-out' });
      const stick = p.prop('<svg viewBox="0 0 80 14" aria-hidden="true"><path d="M4 8 C24 2 50 12 76 6 M50 8 l8 -7" fill="none" stroke="#3c2410" stroke-width="6" stroke-linecap="round"/><path d="M4 8 C24 2 50 12 76 6 M50 8 l8 -7" fill="none" stroke="#a87c48" stroke-width="3" stroke-linecap="round"/></svg>', treeX, h * 0.200, h * 0.035, top(year));
      stick.style.zIndex = '4';
      track(stick, [[at, { x: way * reach, y: -h * 0.230 }, SOFT], [at + 480, { x: 0, y: -h * 0.070, r: 0 }, IN], [at + 680, { y: 0, r: way * 20 }], [at + 720, { o: 0 }]]);
      p.say('swish', at + 250);
      p.say('tok', at + 680);
    }
    // For this.
    const ready = starts + years * each + 250;
    const crown = top(years);
    const egg = p.prop(svg('0 0 40 50', '<path d="M20 2 C32 2 38 20 38 31 C38 42 30 48 20 48 C10 48 2 42 2 31 C2 20 8 2 20 2 Z" fill="#fffdf2" stroke="#8c7c5c" stroke-width="2.400"/><path d="M11 18 C13 12 16 9 20 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'), treeX - full.wide * 0.060, h * 0.070, h * 0.088, crown + h * 0.040);
    track(egg, [[ready, { s: 0 }, OUT], [ready + 300, { s: 1.200 }, SOFT], [ready + 450, { s: 1 }, SOFT], ...range(3, (one): Key => [ready + 1100 + one * 420, { r: one % 2 ? 8 : -8 }, SOFT])]);
    const parent = h * 0.300;
    for (const [index, side] of [-1, 1].entries()) {
      const one = p.prop(PERCHED, treeX + side * full.wide * 0.290, parent * 0.818, parent, crown + h * 0.045);
      const at = ready + 350 + index * 250;
      const look = side < 0 ? -1 : 1;
      track(one, [[at, { sx: look, x: side * w * 0.700, y: -h * 0.300, r: side * 20 }, OUT], [at + 650, { x: 0, y: 0, r: 0 }, SOFT], [at + 1100, { r: 0 }, SOFT], [at + 1500, { r: -side * 9 }, SOFT], [at + 2100, { r: -side * 6 }]]);
    }
    p.say('pop', ready + 100);
    p.say('gust', ready + 400);
    p.say('fife', ready + 1200);
  }],
  show: { shapes: ['star', 'egg', 'leaf'], colors: ['#5c3c28', '#fffef8', '#ffc434', '#8ccced'] },
};
export default day;
