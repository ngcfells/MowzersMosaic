/** Cat Lady Day: a visitor sits down, and out of the cushions, drawers and lampshade come cats with a tile each; a teapot is lifted in a quiet room, and from all the furniture tails go up. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const CHAIR = svg('0 0 100 110', '<path d="M18 74 V28 C18 4 82 4 82 28 V74 Z" fill="#7a9a6c" stroke="#33482c" stroke-width="2.600"/><path d="M30 24 h0.100 M50 20 h0.100 M70 24 h0.100 M40 38 h0.100 M60 38 h0.100" stroke="#33482c" stroke-width="5" stroke-linecap="round"/><path d="M20 60 H80 V84 H20 Z" fill="#8cae7c" stroke="#33482c" stroke-width="2.400"/><path d="M4 54 C4 42 24 42 24 54 V96 H4 Z M76 54 C76 42 96 42 96 54 V96 H76 Z" fill="#7a9a6c" stroke="#33482c" stroke-width="2.600"/><path d="M24 84 H76 V96 H24 Z" fill="#6c8a5e" stroke="#33482c" stroke-width="2.400"/><path d="M12 96 V108 M88 96 V108" stroke="#5c3820" stroke-width="6" stroke-linecap="round"/>');
const DRAWERS = svg('0 0 90 100', '<path d="M4 6 H86 V92 H4 Z" fill="#b87c4c" stroke="#4a2a14" stroke-width="2.600"/><path d="M0 2 H90 V10 H0 Z" fill="#d09a68" stroke="#4a2a14" stroke-width="2.200"/><path d="M10 18 H80 V38 H10 Z M10 43 H80 V63 H10 Z M10 68 H80 V88 H10 Z" fill="#c88c5a" stroke="#4a2a14" stroke-width="2"/><circle cx="45" cy="28" r="3" fill="#ffd45c"/><circle cx="45" cy="53" r="3" fill="#ffd45c"/><circle cx="45" cy="78" r="3" fill="#ffd45c"/><path d="M10 92 V99 M80 92 V99" stroke="#4a2a14" stroke-width="6" stroke-linecap="round"/>');
const LAMP = svg('0 0 60 130', '<path d="M30 40 V122 M14 126 H46" stroke="#5c4030" stroke-width="5" stroke-linecap="round"/><path d="M4 44 L16 4 H44 L56 44 Z" fill="#f6c878" stroke="#7a4c14" stroke-width="2.400" stroke-linejoin="round"/><path d="M4 44 q6 7 13 0 q6 7 13 0 q6 7 13 0 q6 7 13 0" fill="none" stroke="#7a4c14" stroke-width="2.200"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, width, height, bottom } = b.box;
    const tall = Math.min(height * 0.46, width * 0.5);
    const [chairX, chestX, lampX] = [left + width * 0.27, right - tall * 0.36, b.mid.x + width * 0.09];
    const rise = (el: HTMLElement, at: number) => { el.style.transformOrigin = '50% 100%'; track(el, [[at, { y: b.view.height * 0.7 }, OUT], [at + 420, { y: 0, sy: 1.03 }, SOFT], [at + 540, { sy: 1 }], [5050, {}, IN], [5450, { y: b.view.height * 0.7 }]]); };
    const chair = b.prop(CHAIR, chairX, bottom - tall * 0.5, tall * 0.91, tall);
    const lamp = b.prop(LAMP, lampX, bottom - tall * 0.66, tall * 0.6, tall * 1.32);
    const chest = b.prop(DRAWERS, chestX, bottom - tall * 0.44, tall * 0.79, tall * 0.88);
    rise(chair, 350);
    rise(lamp, 450);
    rise(chest, 550);
    // The visitor sits down, with a hat; and the cushion says something.
    const hat = b.prop(svg('0 0 60 100', '<path d="M12 100 C8 70 16 50 30 50 C44 50 52 70 48 100 Z" fill="#8a6cb0" stroke="#3a2454" stroke-width="2.400"/><ellipse cx="30" cy="34" rx="15" ry="17" fill="#f3cfa4" stroke="#8a5c38" stroke-width="2"/><path d="M4 26 C14 18 46 18 56 26 C48 32 12 32 4 26 Z" fill="#c0486c" stroke="#5c1a34" stroke-width="2"/><path d="M16 23 C16 4 44 4 44 23 Z" fill="#c0486c" stroke="#5c1a34" stroke-width="2"/><path d="M44 18 C54 10 58 14 52 22" fill="#ffd45c" stroke="#8a6414" stroke-width="1.600"/><circle cx="25" cy="36" r="1.900" fill="#2c180e"/><circle cx="35" cy="36" r="1.900" fill="#2c180e"/><ellipse class="oh" cx="30" cy="44" rx="2.400" ry="2.800" fill="#8a3c34"/>'), chairX, bottom - tall * 0.66, tall * 0.54, tall * 0.9);
    const sits = 1350;
    hat.style.transformOrigin = '50% 100%';
    track(hat, [[850, { x: -width * 0.8, y: -tall * 0.1, o: 0 }], [860, { o: 1 }, OUT], [1200, { x: 0, y: -tall * 0.14 }, IN], [sits, { y: 0, sy: 0.92 }, OUT], [sits + 110, { y: -tall * 0.2, sy: 1.08 }, SOFT], [sits + 420, { y: -tall * 0.05, sy: 1 }], ...range(10, (one): Key => [1900 + one * 300, { r: one % 2 ? 4 : -4 }, SOFT]), [5050, { r: 0 }, IN], [5450, { y: b.view.height * 0.7 }]]);
    // One cat for a handful of tiles, on its back or under its paws, and off.
    const doors = [{ x: chairX, y: bottom - tall * 0.3 }, { x: chestX, y: bottom - tall * 0.62 }, { x: lampX, y: bottom - tall * 1.02 }, { x: chestX, y: bottom - tall * 0.4 }, { x: chairX - tall * 0.2, y: bottom - tall * 0.4 }, { x: chestX, y: bottom - tall * 0.18 }];
    const count = Math.min(12, Math.max(6, Math.round(b.rows * 0.8)));
    const band = height / count;
    const cat = Math.min(tall * 0.5, band * 2.2, width * 0.3);
    const starts = range(count, (one) => 1500 + one * 215);
    for (const tile of b.tiles) {
      const group = Math.min(count - 1, Math.floor((tile.y - b.box.top) / band));
      const way = group % 2 ? 1 : -1;
      const taken = starts[group]! + 380 + (way > 0 ? (tile.x - left) / width : (right - tile.x) / width) * 520;
      const out = way > 0 ? b.view.width - tile.x + cat : -tile.x - cat;
      const hop = Math.abs(out) / 900;
      track(tile.el, [[taken, { x: 0, y: 0 }, OUT], [taken + 130, { y: -b.size * 0.4, r: way * 14 }], [taken + 130 + hop * 350, { x: out * 0.5, y: -b.size * 0.1, r: -way * 8 }], [taken + 130 + hop * 700, { x: out, y: -b.size * 0.4, r: way * 14 }]]);
    }
    for (const [group, at] of starts.entries()) {
      const way = group % 2 ? 1 : -1;
      const y = b.box.top + (group + 0.5) * band;
      const door = doors[group % doors.length]!;
      const x0 = way > 0 ? left : right;
      const one = b.prop(way > 0 ? sideSvg(group % 6) : `<div style="transform:scaleX(-1);width:100%;height:100%">${sideSvg(group % 6)}</div>`, door.x, door.y, cat, cat * 0.6);
      one.style.zIndex = '4';
      const span = (way > 0 ? b.view.width + cat : -cat) - door.x;
      track(one, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 170, { s: 0.8, y: -cat * 0.3 }, SOFT], [at + 380, { x: x0 - door.x, y: y - door.y, s: 1 }], ...range(6, (step): Key => { const part = (step + 1) / 6; return [at + 380 + part * 640, { x: x0 - door.x + part * (span - (x0 - door.x)), y: y - door.y - (step % 2 ? 0 : cat * 0.12) }]; })]);
      if (group < 6) b.say('pop', at + 20);
    }
    b.voice('meow3', sits, 1.200);
    b.voice('kitten1', 2300);
    b.voice('meow1', 3100);
    b.say('scuttle', 2200, 2900, 3600);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#e8d0c0, #d8b49c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(16, (one) => `<path d="M${one * 25} 0 h12 V100 h-12 Z" fill="#dcbfa8"/>`).join('')}</svg>`, mid, w, h * 0.84, p.floor - h * 0.16);
    p.prop('', mid, w, h * 0.17).style.background = 'repeating-linear-gradient(90deg, #0000000f 0 2px, transparent 2px 58px), linear-gradient(#9a6c4c, #7a5238)';
    const foot = p.floor - h * 0.09;
    const lead = 5000;
    // A tail that comes up from behind something, and the cat it hangs on, later.
    const TAIL = (paint: number, bend: number) => { const { fur, line, mark } = catCoat(paint); const path = `M20 100 C18 70 ${20 + bend} 52 20 30 C${20 - bend * 0.6} 18 ${20 + bend * 0.5} 8 ${20 + bend} 6`; return svg('0 0 40 100', `<path d="${path}" fill="none" stroke="${line}" stroke-width="12" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${fur}" stroke-width="8" stroke-linecap="round"/>${mark ? `<path d="M15 64 H25 M15 48 H26 M15 34 H25" stroke="${mark}" stroke-width="4"/>` : ''}`); };
    const tails: { x: number; foot: number; tall: number; paint: number; bend: number }[] = [];
    const unit = Math.min(h * 0.4, w * 0.4);
    const chairX = w * (phone ? 0.27 : 0.32);
    const chestX = w * (phone ? 0.83 : 0.8);
    const lampX = w * (phone ? 0.58 : 0.56);
    const shelfX = w * (phone ? 0.7 : 0.62);
    const shelfFoot = p.floor - h * 0.66;
    const put = (x: number, base: number, paint: number, tall: number, bend = 8) => tails.push({ x, foot: base, tall, paint, bend });
    put(shelfX - unit * 0.3, shelfFoot - h * 0.025, 1, unit * 0.34);
    put(shelfX + unit * 0.26, shelfFoot - h * 0.025, 4, unit * 0.3, -8);
    put(chairX - unit * 0.36, foot - unit * 0.86, 2, unit * 0.44, -9);
    put(chairX + unit * 0.32, foot - unit * 0.88, 0, unit * 0.46);
    put(chestX - unit * 0.24, foot - unit * 0.78, 3, unit * 0.42, -8);
    put(chestX + unit * 0.02, foot - unit * 0.78, 5, unit * 0.36);
    put(chestX + unit * 0.26, foot - unit * 0.78, 1, unit * 0.44, 10);
    put(lampX - unit * 0.05, foot - unit * 1.24, 0, unit * 0.34, 7);
    if (!phone) { put(w * 0.1, foot - unit * 0.42, 4, unit * 0.42, 8); put(w * 0.16, foot - unit * 0.42, 2, unit * 0.36, -8); }
    for (const [index, { x, foot: base, tall, paint, bend }] of tails.entries()) {
      const at = lead + 250 + ((index * 5) % tails.length) * 85;
      // Behind its piece of furniture, whose edge hides the rest.
      const holder = p.prop('', x, tall, tall * 1.2, base);
      holder.style.overflow = 'hidden';
      holder.innerHTML = `<div style="position:absolute;left:30%;top:16.7%;width:40%;height:83.3%">${TAIL(paint, bend)}</div>`;
      const tail = holder.firstElementChild as HTMLElement;
      tail.style.transformOrigin = '50% 100%';
      track(tail, [[at, { y: tall * 1.1 }, OUT], [at + 260, { y: -tall * 0.04 }, SOFT], [at + 380, { y: 0 }], ...range(8, (one): Key => [at + 600 + one * 380, { r: one % 2 ? 11 : -11 }, SOFT])]);
    }
    // The room, as tidy as can be.
    p.prop(svg('0 0 100 14', '<path d="M0 2 H100 V10 H0 Z" fill="#a8764c" stroke="#4a2a14" stroke-width="1.800"/>'), shelfX, unit * 1.05, unit * 0.147, shelfFoot);
    p.prop(svg('0 0 100 34', '<path d="M6 34 V8 H16 V34 Z" fill="#c0486c"/><path d="M17 34 V4 H28 V34 Z" fill="#4a7a9a"/><path d="M29 34 V12 H38 V34 Z" fill="#e0b050"/><path d="M52 34 C46 26 48 16 56 14 V10 H66 V14 C74 16 76 26 70 34 Z" fill="#8ab8c8" stroke="#2c5464" stroke-width="1.600"/><path d="M84 34 L80 18 H98 L94 34 Z" fill="#d07a4c" stroke="#5c2a10" stroke-width="1.600"/><path d="M89 18 C80 8 86 2 89 12 C92 2 98 8 89 18 Z" fill="#6aa05c"/>'), shelfX, unit * 0.96, unit * 0.33, shelfFoot - unit * 0.11);
    p.prop(LAMP, lampX, unit * 0.62, unit * 1.34, foot);
    p.prop(CHAIR, chairX, unit * 0.96, unit * 1.06, foot);
    p.prop(DRAWERS, chestX, unit * 0.8, unit * 0.88, foot);
    if (!phone) p.prop(svg('0 0 80 40', '<path d="M4 8 H76 V34 H4 Z" fill="#c0607c" stroke="#5c1a34" stroke-width="2.400"/><path d="M4 8 C20 0 60 0 76 8 V14 H4 Z" fill="#d87c98" stroke="#5c1a34" stroke-width="2"/><path d="M10 34 V40 M70 34 V40" stroke="#4a2a14" stroke-width="5" stroke-linecap="round"/>'), w * 0.13, unit * 0.86, unit * 0.46, foot);
    // She sits in the chair, hair in a bun, spectacles, and nobody but her in the room; so it seems.
    const LADY = '<path d="M20 100 C14 70 24 52 40 50 C56 52 66 70 60 100 Z" fill="#6c7cb8" stroke="#2c3460" stroke-width="2.400"/><path d="M28 56 L40 66 L52 56" fill="none" stroke="#fff3e0" stroke-width="3.400" stroke-linecap="round"/><circle cx="40" cy="8" r="8" fill="#d8d4dc" stroke="#6a6470" stroke-width="2"/><path d="M23 32 C20 10 60 10 57 32 C56 20 24 20 23 32 Z" fill="#d8d4dc" stroke="#6a6470" stroke-width="2"/><ellipse cx="40" cy="32" rx="16" ry="17" fill="#f3cfa4" stroke="#8a5c38" stroke-width="2"/><path d="M24 28 C26 14 54 14 56 28 C48 22 32 22 24 28 Z" fill="#d8d4dc" stroke="#6a6470" stroke-width="1.600"/><circle cx="33.500" cy="32" r="5" fill="#fff" fill-opacity="0.400" stroke="#4a3a30" stroke-width="1.500"/><circle cx="46.500" cy="32" r="5" fill="#fff" fill-opacity="0.400" stroke="#4a3a30" stroke-width="1.500"/><path d="M38.500 32 h3" stroke="#4a3a30" stroke-width="1.500"/><circle cx="33.500" cy="32.500" r="1.600" fill="#2c180e"/><circle cx="46.500" cy="32.500" r="1.600" fill="#2c180e"/><path d="M34 41 Q40 46 46 41" fill="none" stroke="#a84a44" stroke-width="1.800" stroke-linecap="round"/>';
    const lady = p.prop(svg('0 0 80 100', LADY), chairX, unit * 0.72, unit * 0.9, foot - unit * 0.24);
    track(lady, [[1500, { r: 0 }, SOFT], [2000, { r: 3 }], [3000, {}, SOFT], [3400, { r: 0 }], [7000, {}, SOFT], [7300, { r: -4 }, SOFT], [7900, { r: 4 }, SOFT], [8500, { r: 0 }]]);
    p.prop(svg('0 0 60 30', '<path d="M4 30 V8 C4 0 18 0 18 8 V30 Z M42 30 V8 C42 0 56 0 56 8 V30 Z" fill="#7a9a6c" stroke="#33482c" stroke-width="2"/>'), chairX, unit * 0.96, unit * 0.36, foot - unit * 0.13);
    // The pot, on a small table in front of her.
    const tableX = chairX + unit * (phone ? 0.62 : 0.86);
    const table = unit * 0.42;
    p.prop(svg('0 0 80 60', '<path d="M40 8 V50 M22 58 L40 48 L58 58" stroke="#4a2a14" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse cx="40" cy="7" rx="38" ry="6" fill="#d09a68" stroke="#4a2a14" stroke-width="2.200"/>'), tableX, unit * 0.56, table, foot + h * 0.03);
    const tableTop = foot + h * 0.03 - table * 0.9;
    const cup = p.prop(svg('0 0 40 26', '<path d="M31 6 C40 4 40 18 29 16" fill="none" stroke="#5c7a9a" stroke-width="3"/><path d="M6 3 H32 C32 16 28 21 19 21 C10 21 6 16 6 3 Z" fill="#fff" stroke="#5c7a9a" stroke-width="2"/><path d="M4 23 H34" stroke="#5c7a9a" stroke-width="3" stroke-linecap="round"/>'), tableX + unit * 0.14, unit * 0.18, unit * 0.12, tableTop);
    const pot = p.prop(svg('0 0 70 50', '<path d="M52 18 C68 12 68 38 50 36" fill="none" stroke="#5c7a9a" stroke-width="4.600"/><path d="M14 30 C4 28 4 16 -2 12 L4 8 C12 12 12 20 18 20 Z" fill="#fff" stroke="#5c7a9a" stroke-width="2.200" stroke-linejoin="round"/><path d="M14 26 C14 10 56 10 56 26 C58 40 50 47 35 47 C20 47 12 40 14 26 Z" fill="#fff" stroke="#5c7a9a" stroke-width="2.400"/><path d="M22 14 C26 6 44 6 48 14 Z" fill="#fff" stroke="#5c7a9a" stroke-width="2"/><circle cx="35" cy="5" r="3.400" fill="#c0486c" stroke="#5c1a34" stroke-width="1.400"/><g fill="#c0486c"><circle cx="30" cy="28" r="3"/><circle cx="38" cy="26" r="3"/><circle cx="35" cy="33" r="3"/></g>'), tableX - unit * 0.1, unit * 0.34, unit * 0.243, tableTop);
    track(pot, [[lead - 600, { y: 0, r: 0 }, SOFT], [lead, { y: -unit * 0.13 }, SOFT], [lead + 260, { r: 0 }], [6300, {}, SOFT], [6700, { x: unit * 0.44, sx: 1, r: -26 }], [7600, {}, SOFT], [8100, { x: 0, y: 0, r: 0 }]]);
    const tea = p.prop('<svg viewBox="0 0 10 60" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0 H7 L6 60 H4 Z" fill="#b8743c"/></svg>', tableX + unit * 0.13, unit * 0.03, unit * 0.13, tableTop - unit * 0.05);
    tea.style.transformOrigin = '50% 0';
    track(tea, [[6720, { sy: 0, o: 0 }], [6730, { o: 1 }, IN], [6880, { sy: 1 }], [7560, {}, IN], [7700, { sy: 0, y: unit * 0.1 }]]);
    track(cup, [[lead - 150, { r: 0 }], [lead - 90, { r: 4 }], [lead - 30, { r: -4 }], [lead + 40, { r: 0 }]]);
    // A clock ticks. That is the only sound.
    const clock = p.prop(svg('0 0 50 50', '<circle cx="25" cy="25" r="23" fill="#fff8e8" stroke="#7a4c14" stroke-width="3.400"/><path class="tick" d="M25 25 V8" stroke="#2c180e" stroke-width="2.400" stroke-linecap="round"/><path d="M25 25 L36 30" stroke="#2c180e" stroke-width="3" stroke-linecap="round"/>'), w * (phone ? 0.2 : 0.3), unit * 0.3, unit * 0.3, p.floor - h * 0.68);
    const tick = clock.querySelector<SVGPathElement>('.tick')!;
    tick.style.transformOrigin = '25px 25px';
    tick.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(60deg)' }], { duration: 9600, easing: 'steps(12)', fill: 'both' });
    p.say('tok', 900, 1800, 2700, 3600);
    p.say('clank', lead - 60);
    p.voice('meow1', lead + 500);
    p.voice('kitten1', lead + 800);
    p.voice('meow4', lead + 1050);
    p.say('stamp', 6800);
    // And the smallest was in the sugar bowl, or as good as.
    const small = unit * 0.36;
    const last = p.prop(catSitSvg(0, 'happy'), tableX + unit * (phone ? 0.3 : 0.44), small * 0.78, small, foot + h * 0.055);
    track(last, [[7900, { x: w, o: 0 }], [7910, { o: 1 }], ...range(7, (one): Key => [7910 + (one + 1) * 110, { x: w * 0.6 * (1 - (one + 1) / 7), y: one % 2 ? 0 : -h * 0.02 }]), [9000, { r: 0 }, SOFT], [9300, { r: -8 }]]);
    p.voice('purr', 8700);
  }],
  show: { shapes: ['paw', 'heart', 'fish'], colors: ['#c0486c', '#8cae7c', '#f6c878', '#6c7cb8'] },
};
export default day;
