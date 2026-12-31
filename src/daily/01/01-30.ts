/** Croissant Day: the board is folded over and over and rolled up from a corner; a croissant rises over a Paris cut from paper. */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** One roll of the dough: turned so far along the crescent, so high and so wide. */
const roll = (turn: number, t: number, w: number): string => {
  const along = (turn * Math.PI) / 180;
  const f = (value: number) => value.toFixed(1);
  const shape = `M${f(-w * 0.8)} ${f(t * 0.6)} C${f(-w * 1.25)} ${f(-t * 0.3)} ${f(-w * 0.85)} ${f(-t)} 0 ${f(-t)} C${f(w * 0.85)} ${f(-t)} ${f(w * 1.25)} ${f(-t * 0.3)} ${f(w * 0.8)} ${f(t * 0.6)} C${f(w * 0.45)} ${f(t)} ${f(-w * 0.45)} ${f(t)} ${f(-w * 0.8)} ${f(t * 0.6)} Z`;
  // The flakes run round the roll.
  const flake = (x: number, top: number, low: number) => `M${f(w * x * 0.8)} ${f(t * low)} C${f(w * x * 1.25)} ${f(t * 0.2)} ${f(w * x * 1.1)} ${f(-t * 0.4)} ${f(w * x * 0.7)} ${f(-t * top)}`;
  return `<g transform="translate(${f(60 + 41 * Math.sin(along))} ${f(54 - 29 * Math.cos(along))}) rotate(${turn})"><path d="${shape}" fill="#c47a30" stroke="#6b3812" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="${shape}" transform="translate(0 ${f(-t * 0.05)}) scale(0.8 0.84)" fill="#e2a04c"/><path d="${shape}" transform="translate(0 ${f(-t * 0.16)}) scale(0.5 0.6)" fill="#f2c274"/>` +
    `<path d="${flake(-0.62, 0.72, 0.6)} ${flake(0.62, 0.72, 0.6)} ${flake(-0.22, 0.8, 0.72)} ${flake(0.26, 0.78, 0.7)}" fill="none" stroke="#a45f20" stroke-width="1.3" stroke-linecap="round"/>` +
    `<path d="M${f(-w * 0.42)} ${f(-t * 0.72)} Q0 ${f(-t * 0.95)} ${f(w * 0.36)} ${f(-t * 0.74)}" fill="none" stroke="#ffe7b4" stroke-width="2.2" stroke-linecap="round"/></g>`;
};
/** Lying flat, its two tips down, 120 x 78: seven rolls that lie over each other, the fat one in the middle on top (owner, 2026-12-31: it looked like a sausage). */
const TIP = '<path d="M7 57 C5 70 12 77 25 76 C31 75 31 69 27 65 C24 62 24 59 25 56 Z" fill="#d08a3c" stroke="#6b3812" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 62 C13 68 17 72 23 72" fill="none" stroke="#f2c274" stroke-width="2.4" stroke-linecap="round"/>';
const CROISSANT = `${TIP}<g transform="matrix(-1 0 0 1 120 0)">${TIP}</g>${([[91, 13, 11.5], [62, 18, 14.5], [32, 22, 16.5]] as const).map(([turn, t, w]) => roll(-turn, t, w) + roll(turn, t, w)).join('')}${roll(0, 24.5, 18.5)}`;
/** Its height for its width. */
const FLAT = 0.65;

const day: DayScene = {
  reload: [5300, (b) => {
    const [side, up, thin, roll] = [500, 1350, 2150, 2700];
    const { width, height } = b.box;
    // Folded, only the upper left quarter is left; it is rolled from its lower right corner.
    const corner = { x: b.box.left + width * 0.25, y: b.box.top + height * 0.25 };
    const reachOf = (tx: number, ty: number) => ((tx - b.box.left) / (width / 2) + (ty - b.box.top) / (height / 2)) / 2;
    for (const tile of b.tiles) {
      const [right, below] = [tile.dx > 0, tile.dy > 0];
      const [fx, fy] = [right ? -2 * tile.dx : 0, below ? -2 * tile.dy : 0];
      const butter = document.createElement('div');
      butter.style.cssText = 'position:absolute;inset:-1px;z-index:5;background:linear-gradient(135deg, #fdeec4, #f0cf8c)';
      tile.el.append(butter);
      const at = 150 + b.random() * 250;
      track(butter, [[at, { o: 0 }], [at + 280, { o: 0.86 }]]);
      const keys: Key[] = [];
      if (right) keys.push([side, {}, IN], [side + 330, { x: fx / 2, sx: 0 }, OUT], [side + 660, { x: fx, sx: -1 }]);
      if (below) keys.push([up, {}, IN], [up + 330, { y: fy / 2, sy: 0 }, OUT], [up + 660, { y: fy, sy: -1 }]);
      // Rolled thin again, and then up from the corner.
      const [tx, ty] = [tile.x + fx, tile.y + fy];
      const part = 1 - Math.min(1, reachOf(tx, ty));
      const wideX = (tx - corner.x) * 1.4 + (b.mid.x - corner.x);
      const wideY = (ty - corner.y) * 1.1 + (b.mid.y - corner.y);
      const start = roll + part * 1000;
      const along = (tx - b.box.left) / (width / 2) - (ty - b.box.top) / (height / 2);
      keys.push([thin, {}, SOFT], [thin + 420, { x: fx + tx - tile.x - fx + wideX - (tx - corner.x), y: fy + wideY - (ty - corner.y) }], [start, {}, IN], [start + 260, { x: b.mid.x - tile.x + along * width * 0.24, y: b.mid.y - tile.y, s: 0.3 }], [start + 270, { o: 0 }]);
      track(tile.el, keys);
    }
    const size = Math.min(width * 0.86, 300);
    const one = b.prop(svg('0 0 120 78', CROISSANT), b.mid.x, b.mid.y, size, size * FLAT);
    track(one, [[roll + 60, { s: 0.2, r: 45, o: 0 }], [roll + 200, { o: 1 }], [roll + 1250, { s: 1, r: 0 }], [roll + 1350, { s: 1.12 }], [roll + 1480, { s: 1 }], [roll + 1750, { sy: 0.8 }, OUT], [roll + 1980, { sy: 1.05, y: -height * 0.3 }, IN], [roll + 2450, { sy: 1, y: b.view.height, r: 50 }]]);
    b.say('swish', side + 100, up + 100);
    b.say('rumble', thin);
    b.say('tok', roll + 1350);
    b.say('hop', roll + 1800);
  }],
  win: [8300, (p) => {
    p.sky('linear-gradient(#1d2a4a, #3f4a72 55%, #a8627a 84%, #e8a06a)');
    const stars = range(22, (index) => `<circle cx="${(index * 89) % 400}" cy="${(index * 47) % 110}" r="${1 + (index % 3) * 0.5}" fill="#fff3d0"/>`).join('');
    p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${stars}</svg>`, p.width / 2, p.width, p.room * 1.1);
    // The moon goes up behind the roofs.
    const size = Math.min(p.width * 0.52, p.room * 0.66);
    const glow = p.prop('', p.width * 0.5, size * 2, size * 2, p.floor - p.room * 0.55 + size);
    glow.style.cssText += ';border-radius:50%;transform-origin:50% 50%;background:radial-gradient(circle, #ffd99980, transparent 62%)';
    const moon = p.prop(svg('0 0 120 78', CROISSANT), p.width * 0.5, size, size * FLAT, p.floor - p.room * 0.42);
    moon.style.transformOrigin = '50% 50%';
    const rise: Key[] = [[900, { y: p.room * 0.55, r: -62 }, OUT], [4300, { y: 0, r: -34 }, SOFT], [5300, { y: -6, r: -30 }, SOFT], [6300, { y: 0, r: -34 }, SOFT], [7300, { y: -6, r: -30 }]];
    track(glow, rise.map(([at, pose, easing]): Key => [at, { y: pose.y!, s: at < 1000 ? 0.5 : 1 }, easing]));
    track(moon, rise);
    /** Houses, with a lit window here and there. */
    const roofs = (color: string, seed: number, lit: boolean): string => `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(11, (index) => {
      const x = index * 38 - 8;
      const top = 30 + ((index * 23 + seed * 11) % 30);
      return `<path d="M${x} 100 V${top + 12} L${x + 7} ${top} H${x + 33} L${x + 40} ${top + 12} V100 Z M${x + 9} ${top} v-12 h6 v12 Z" fill="${color}"/>${lit ? `<path d="M${x + 9} ${top + 20} h7 v10 h-7 Z M${x + 24} ${top + 36} h7 v10 h-7 Z" fill="${(index + seed) % 3 ? '#ffd98a' : '#4a3a5c'}"/>` : ''}`;
    }).join('')}</svg>`;
    const tower = Math.min(p.room * 0.86, p.width * 0.9);
    const layers: [HTMLElement, number][] = [
      [p.prop(roofs('#5c4a78', 2, false), p.width / 2, p.width * 1.06, p.room * 0.44), 0],
      [p.prop(svg('0 0 60 120', '<path d="M30 0 V10 M26 12 H34 L36 40 C37 66 44 94 58 120 H44 C42 106 36 98 30 98 C24 98 18 106 16 120 H2 C16 94 23 66 24 40 Z" stroke="#3d3058" stroke-width="2" fill="#3d3058"/><path d="M20 44 H40 V50 H20 Z M12 78 H48 V85 H12 Z" fill="#54447a"/><path d="M27 16 L33 38 M33 16 L27 38 M25 54 L38 74 M35 54 L22 74" stroke="#7a68a0" stroke-width="1.6"/>'), p.width * (p.width > p.room * 1.3 ? 0.74 : 0.8), tower * 0.5, tower), 150],
      [p.prop(roofs('#33294c', 5, true), p.width / 2, p.width * 1.06, p.room * 0.32), 300],
    ];
    // Paper: each sheet folds up from the table.
    for (const [sheet, late] of layers) track(sheet, [[100 + late, { rx: 88, o: 0 }], [130 + late, { o: 1 }, OUT], [700 + late, { rx: -6 }], [900 + late, { rx: 0 }]]);
    // Seen through the window of an oven, by somebody who cannot wait.
    const frame = Math.max(12, Math.min(p.width, p.room) * 0.05);
    const oven = p.prop('', p.width / 2, p.width, p.room * 1.3, p.floor);
    oven.style.cssText += `;box-shadow:inset 0 0 0 ${frame}px #2b2e35, inset 0 0 0 ${frame + 3}px #8a8f98, inset 0 0 ${frame * 5}px ${frame}px #ff9a2e88`;
    track(oven, [[200, { o: 0 }], [900, { o: 1 }]]);
    const head = Math.min(p.width * 0.26, p.room * 0.34);
    const cat = p.prop(headSvg(5), p.width * 0.24, head, head * 0.87, p.floor);
    track(cat, [[2600, { y: head * 1.1 }, OUT], [3100, { y: head * 0.1 }], [3700, {}, SOFT], [4000, { r: 10 }], [5200, {}, SOFT], [5500, { r: -4 }], [6300, { r: 6 }, SOFT], [7000, { r: 0 }]]);
    p.say('shutter', 200, 350, 500);
    p.say('burner', 900);
    p.say('fiddle', 2000, 3800);
    p.say('jingle', 4300);
    p.voice('meow4', 4600);
  }],
  show: { shapes: ['star', 'spark', 'heart'], colors: ['#dc9a48', '#ffd999', '#5c4a78', '#ffffff'] },
};
export default day;
