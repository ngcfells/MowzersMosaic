/** International Tiger Day: a tiger looks through the grass, and as it breathes the board sways, parts, and is only grass; a kitten roars at its bowl, behind it a tiger does too, and the kitten is very proud. */
import { IN, OUT, SOFT, cover, range, svg, track, wildFace, type DayScene, type Key, type WildCoat } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const TIGER: WildCoat = { fur: '#f08c2c', line: '#2c1606', mark: '#2c1606', pale: '#fff4e0' };
const STRIPES = '<g fill="none" stroke="#2c1606" stroke-width="2.600" stroke-linecap="round"><path d="M30 6 V13 M25 7 L26.500 13 M35 7 L33.500 13 M11 24 L17 26 M10 30 L16 31 M49 24 L43 26 M50 30 L44 31"/></g>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [grows, looks, parts, leaves] = [150, 1100, 3500, 4300];
    const breath = 1050;
    // Behind the grass, the whole time, as wide as the board: somebody.
    const size = Math.min(width * 0.920, height * 1.050);
    const face = b.prop(svg('0 0 60 54', wildFace(TIGER, STRIPES)), b.mid.x, b.mid.y + height * 0.040, size, size * 0.900, true);
    face.style.zIndex = '1';
    track(face, [[grows + 300, { o: 0, s: 0.940 }], [grows + 600, { o: 1 }, SOFT], ...range(4, (one): Key => [looks + one * breath * 0.620, { s: one % 2 ? 0.950 : 1 }, SOFT]), [parts + 100, { s: 1.040, o: 1 }, SOFT], [parts + 620, { s: 0.960, o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const [px, py] = [(tile.x - left) / width, (tile.y - top) / height];
      const at = grows + (1 - py) * 420 + own * 120;
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 240, fill: 'both' }));
      const blades = range(6, (one) => { const x = 2 + one * 7.200 + ((one * 3 + tile.col) % 3); const bend = ((one * 5 + tile.row) % 7) - 3; return `<path d="M${x - 3.500} 44 C${x - 3} 24 ${x + bend - 1} 10 ${x + bend * 2} -10 C${x + bend + 2} 10 ${x + 3} 24 ${x + 3.500} 44 Z" fill="${['#5c9c3c', '#78b44c', '#4c8834', '#8cc05c'][(one + tile.col + tile.row) % 4]!}" stroke="#24501c" stroke-width="1"/>`; }).join('');
      const grass = cover(tile, 'inset:-2px;overflow:visible', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">${blades}</svg>`);
      grass.style.transformOrigin = '50% 100%';
      track(grass, [[at, { sy: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 300, { sy: 1 }]]);
      // In: all of it leans that way. Out: this way. Where the eyes are it is thinner, if one knows.
      const side = tile.x < b.mid.x ? -1 : 1;
      const near = Math.max(0, 1 - Math.abs(tile.x - b.mid.x) / (width * 0.500));
      const gap = Math.max(0, 1 - Math.hypot((px - 0.500) / 0.420, (py - 0.500) / 0.200));
      const open = gap > 0 ? side * b.size * (0.500 + gap * 1.600) : 0;
      const goes = leaves + own * 260 + py * 300;
      track(tile.el, [[looks - 200, { x: 0, r: 0 }, SOFT], [looks + 250, { x: open }, SOFT], ...range(4, (one): Key => [looks + 420 + one * breath * 0.500, { x: open + (one % 2 ? -1 : 1) * side * near * b.size * 0.220, r: (one % 2 ? -1 : 1) * side * 6 }, SOFT]), [parts, { x: open + side * b.size * 0.400, r: side * 8 }, SOFT], [parts + 600, { x: 0, r: 0 }, SOFT], [goes, { r: own * 8 - 4, sy: 1, y: 0 }, IN], [goes + 520, { y: b.view.height - tile.y + b.size, r: own * 40 - 20 }]]);
    }
    b.say('swish', grows + 200, looks, parts + 200);
    b.voice('purr', looks + 200, 0.500, 0.700);
    b.voice('purr', looks + 1500, 0.450, 0.700);
    b.say('gust', parts);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fce4b0, #f4c884)');
    const night = p.sky('radial-gradient(circle at 50% 45%, #ff9c3c, #8c2c14 75%)');
    night.style.isolation = 'isolate';
    const [tries, again, rises, roars, sinks, proud] = [700, 2200, 3500, 4900, 6900, 7700];
    p.prop('', mid, w, h * 0.180).style.background = 'repeating-linear-gradient(90deg, #00000010 0 2px, transparent 2px 64px), #b87c48';
    const small = h * 0.300;
    const foot = p.floor - h * 0.050;
    const catX = mid - h * (phone ? 0.040 : 0.060);
    const bowl = p.prop(svg('0 0 80 36', '<path d="M4 10 H76 L68 33 H12 Z" fill="#4c94d0" stroke="#142c50" stroke-width="3" stroke-linejoin="round"/><ellipse cx="40" cy="10" rx="36" ry="6" fill="#1c3c64" stroke="#142c50" stroke-width="3"/><path d="M30 24 l6 -4 h8 l6 4 l-6 4 h-8 Z M50 24 l5 -4 v8 Z" fill="#fff"/>'), catX + h * 0.230, h * 0.200, h * 0.090, foot + h * 0.018);
    bowl.style.zIndex = '7';
    // It is empty. This has to be said to somebody, and loudly.
    const maw = (open: number) => `<path d="M${25 - 5 * open} 25 C${25 - 6 * open} ${25 + 9 * open} ${25 + 6 * open} ${25 + 9 * open} ${25 + 5 * open} 25 Z" fill="#7c1c34" stroke="#2c1606" stroke-width="1.500" stroke-linejoin="round"/><path d="M${25 - 3 * open} ${25 + 5 * open} Q25 ${25 + 3 * open} ${25 + 3 * open} ${25 + 5 * open} Q25 ${25 + 7.500 * open} ${25 - 3 * open} ${25 + 5 * open} Z" fill="#ff8ca0"/>`;
    const pose = (art: string, from: number, to: number, keys: readonly Key[]) => { const cat = p.prop(art, catX, small * 0.780, small, foot); cat.style.zIndex = '6'; track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); };
    const shout = (open: number) => catSitSvg(0, 'happy', 'flat').replace(/<\/svg>$/, `${maw(open)}</svg>`);
    pose(catSitSvg(0, 'calm'), 0, tries, [[250, { r: 0 }, SOFT], [500, { r: 9 }]]);
    pose(shout(0.800), tries, tries + 600, [[tries + 2, { r: -6 }, OUT], [tries + 150, { r: 6, y: -h * 0.020 }, SOFT], [tries + 350, { y: 0 }]]);
    pose(catSitSvg(0, 'calm', 'flat'), tries + 600, again, [[again - 500, { r: 4 }, SOFT], [again - 100, { r: -8, sy: 0.920 }]]);
    pose(shout(1), again, again + 700, [[again + 2, { sy: 1, r: 8 }, OUT], [again + 150, { y: -h * 0.040, r: 8 }, IN], [again + 300, { y: 0 }]]);
    pose(catSitSvg(0, 'calm'), again + 700, roars - 500, [[rises + 400, { sy: 1 }, SOFT], [roars - 550, { sy: 0.900, sx: 1.050 }]]);
    pose(shout(1.300), roars - 500, sinks, [[roars - 498, { sy: 0.900, sx: 1.050 }, OUT], [roars - 300, { sy: 1.120, sx: 0.960, y: -h * 0.030 }, IN], [roars - 150, { sy: 1, sx: 1, y: 0 }], ...range(18, (one): Key => [roars + one * 80, { x: one % 2 ? h * 0.006 : -h * 0.006 }]), [sinks - 100, { x: 0 }]]);
    pose(catSitSvg(0, 'scared'), sinks, proud, [[sinks + 2, { y: 0 }, OUT], [sinks + 120, { y: -h * 0.030 }, IN], [sinks + 240, { y: 0 }]]);
    // It looks at its own paw. Then at the bowl. Then at us. Yes: that was it, just now.
    pose(catSitSvg(0, 'happy'), proud, 99999, [[proud + 2, { sy: 0.960 }, OUT], [proud + 260, { sy: 1.080, y: 0 }, SOFT], [proud + 600, { sy: 1.050, r: -4 }, SOFT], [proud + 1100, { r: 4 }, SOFT], [proud + 1600, { r: -4 }, SOFT], [9900, { r: 2 }]]);
    const big = Math.min(h * 0.720, w * 0.940);
    const tigerFoot = p.floor - h * 0.270;
    // The rest of it, for which there is hardly room.
    const chest = p.prop(svg('0 0 100 60', '<path d="M4 62 C0 24 22 2 50 2 C78 2 100 24 96 62 Z" fill="#f08c2c" stroke="#2c1606" stroke-width="2"/><path d="M32 62 C30 34 38 20 50 20 C62 20 70 34 68 62 Z" fill="#fff4e0"/><path d="M6 40 C14 38 20 40 25 45 M12 25 C19 25 24 28 28 33 M94 40 C86 38 80 40 75 45 M88 25 C81 25 76 28 72 33" fill="none" stroke="#2c1606" stroke-width="4" stroke-linecap="round"/>'), mid, big * 1.060, big * 0.636, p.floor + h * 0.020);
    chest.style.zIndex = '2';
    track(chest, [[rises, { y: h * 1.100, o: 1 }, SOFT], [rises + 1000, { y: h * 0.040 }, SOFT], [roars - 120, { y: 0 }], [sinks - 159, { y: 0 }, SOFT], [sinks + 700, { y: h * 1.100 }]]);
    const raw = wildFace(TIGER, STRIPES);
    const calm = p.prop(svg('0 0 60 54', raw), mid, big, big * 0.900, tigerFoot);
    calm.style.zIndex = '3';
    track(calm, [[rises, { y: h * 1.100, o: 1 }, SOFT], [rises + 1000, { y: h * 0.040 }, SOFT], [roars - 120, { y: 0, s: 1 }], [roars - 20, { s: 1.020, o: 1 }], [roars - 19, { o: 0 }], [sinks - 160, { o: 0, y: 0, s: 1 }], [sinks - 159, { o: 1 }, SOFT], [sinks + 700, { y: h * 1.100 }]]);
    // Not at us; not at the kitten. At the bowl, too, in a manner of speaking.
    const roar = p.prop(svg('0 0 60 54', `${raw}<path d="M15 34 C14 27 46 27 45 34 C46 50 39 53 30 53 C21 53 14 50 15 34 Z" fill="#7c1424" stroke="#2c1606" stroke-width="1.600" stroke-linejoin="round"/><path d="M20 47 C22 41 38 41 40 47 C38 52 22 52 20 47 Z" fill="#ff8c9c"/><path d="M18 31 L21 40 L24 30 Z M42 31 L39 40 L36 30 Z" fill="#fffdf0" stroke="#2c1606" stroke-width="1" stroke-linejoin="round"/><path d="M21 51 L23 46 L25.500 52 Z M39 51 L37 46 L34.500 52 Z" fill="#fffdf0" stroke="#2c1606" stroke-width="1" stroke-linejoin="round"/><path d="M26 27 H34 L30 31.500 Z" fill="#e87c84" stroke="#2c1606" stroke-width="1.300" stroke-linejoin="round"/>`), mid, big, big * 0.900, tigerFoot);
    roar.style.zIndex = '3';
    track(roar, [[roars - 20, { o: 0, s: 1 }], [roars - 19, { o: 1 }, OUT], [roars + 140, { s: 1.120 }], ...range(22, (one): Key => [roars + 200 + one * 70, { x: one % 2 ? h * 0.010 : -h * 0.010, s: 1.120 - one * 0.003 }]), [sinks - 170, { x: 0, s: 1, o: 1 }], [sinks - 160, { o: 0 }]]);
    track(night, [[rises, { o: 0 }, SOFT], [roars - 100, { o: 0.900 }], [sinks - 100, { o: 0.900 }, SOFT], [proud, { o: 0 }]]);
    for (const one of range(4, (index) => index)) { const ring = p.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="46" fill="none" stroke="#fff4d0" stroke-width="3"/>'), mid, h * 0.600, h * 0.600, p.floor - h * 0.020); ring.style.zIndex = '4'; ring.style.transformOrigin = '50% 50%'; const at = roars + one * 380; track(ring, [[at, { s: 0.300, o: 0 }], [at + 10, { o: 0.900 }, OUT], [at + 900, { s: 3, o: 0 }]]); }
    const shakes: Key[] = [[roars, { x: 0 }], ...range(14, (one): Key => [roars + 60 + one * 120, { x: one % 2 ? h * 0.012 : -h * 0.012, r: one % 2 ? 5 : -5 }]), [sinks, { x: 0, r: 0 }]];
    // Something falls into the bowl; from whom is never found out.
    track(bowl, [...shakes, [proud + 700, { y: 0 }, OUT], [proud + 790, { sy: 0.800 }, SOFT], [proud + 950, { sy: 1 }]]);
    const food = p.prop(svg('0 0 60 34', '<path d="M42 17 L58 5 V29 Z M3 17 C10 3 34 1 48 17 C34 33 10 31 3 17 Z" fill="#7cb4d8" stroke="#143c5c" stroke-width="2.600" stroke-linejoin="round"/><circle cx="14" cy="14" r="2.800" fill="#17120f"/>'), catX + h * 0.230, h * 0.150, h * 0.085, foot - h * 0.052);
    food.style.zIndex = '6';
    track(food, [[proud + 300, { y: -h, r: -120, o: 0 }], [proud + 301, { o: 1 }, IN], [proud + 700, { y: 0, r: -24 }]]);
    p.voice('kitten1', tries, 1, 0.800);
    p.voice('kitten2', again, 0.950, 0.900);
    p.voice('kitten1', roars - 480, 0.850, 1);
    p.say('rumble', rises + 300, roars, roars + 700);
    p.voice('meow5', roars, 0.400, 1);
    p.say('gust', roars + 200);
    p.say('tok', proud + 700);
    p.voice('purr', proud + 900, 1.200);
  }],
  show: { shapes: ['paw', 'leaf', 'star'], colors: ['#f08c2c', '#2c1606', '#fff4e0', '#78b44c'] },
};
export default day;
