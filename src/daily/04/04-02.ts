/** Children's Book Day: the board is a page that lifts, and its tiles walk off into the picture on the next one; an ugly gray kitten swims past its reflection, which has known all along. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { tailRoot } from '../../ui/tabby-marks';
import { catFace } from '../../ui/pets';

/** A cat that swims, only what is above the water, 100 x 60: the water is at 50. */
const swimmer = (fur: string, line: string, face: string, extra = '') =>
  `<path d="M14 50 C10 34 6 26 14 14" fill="none" stroke="${line}" stroke-width="9"/><circle cx="14" cy="14" r="4.5" fill="${line}"/><path d="M14 50 C10 34 6 26 14 14" fill="none" stroke="${fur}" stroke-width="6"/><circle cx="14" cy="14" r="3" fill="${fur}"/><path d="M10 50 C18 34 44 32 62 38 L78 50 Z" fill="${fur}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>${tailRoot('M14 50 C10 34 6 26 14 14', 6, fur, 22)}${extra}${face}`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    // The next page: a castle on a hill, and a road that comes up to its door.
    const page = b.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V100 H0 Z" fill="#fdf3d8"/><path d="M4 4 H96 V96 H4 Z" fill="#bfe3f0"/><circle cx="20" cy="20" r="8" fill="#ffd45c"/><path d="M4 62 C24 44 44 46 60 42 C76 38 88 46 96 50 V96 H4 Z" fill="#9ccc7a"/><path d="M4 78 C30 66 60 74 96 64 V96 H4 Z" fill="#79b45c"/><path d="M8 96 H34 C34 84 74 82 74 70 C74 60 62 58 69 46 L66 46 C56 58 62 62 60 69 C58 78 12 80 8 96 Z" fill="#f3dfa8" stroke="#b89a5c" stroke-width="0.8"/><g stroke="#5c3f6b" stroke-width="1" stroke-linejoin="round"><path d="M54 46 V26 H60 V30 H64 V26 H71 V30 H75 V26 H81 V46 Z" fill="#e6c8e8"/><path d="M50 46 V20 H57 V46 Z M78 46 V20 H85 V46 Z" fill="#d4aee0"/><path d="M48.500 20 L53.500 8 L58.500 20 Z M76.500 20 L81.500 8 L86.500 20 Z" fill="#e0607a"/><path d="M63.500 46 V39 C63.500 34 71.500 34 71.500 39 V46 Z" fill="#5c3420"/></g><path d="M12 60 l4 -12 4 12 Z M22 58 l4 -13 4 13 Z M88 62 l3 -10 3 10 Z" fill="#4d8a4a"/></svg>`, b.mid.x, b.mid.y, width * 1.03, height * 1.03, true);
    const spot = (x: number, y: number) => ({ x: b.mid.x + (x / 100 - 0.5) * width * 1.03, y: b.mid.y + (y / 100 - 0.5) * height * 1.03 });
    const road = [spot(20, 92), spot(44, 82), spot(66, 73), spot(64, 60), spot(67.5, 44)];
    const leave = { x: -b.view.width };
    track(page, [[450, { o: 0 }], [500, { o: 1 }], [4650, {}, IN], [5350, leave]]);
    // A corner is turned up, and then the whole page leans away from its spine.
    const [open, shut] = [500, 1350];
    const count = b.tiles.length;
    const order = [...b.tiles].sort((one, two) => two.row - one.row || one.col - two.col);
    for (const [index, tile] of order.entries()) {
      const holder = tile.el;
      holder.style.transformOrigin = `${left - (tile.x - tile.size / 2)}px ${b.mid.y - (tile.y - tile.size / 2)}px`;
      track(holder, [[open, { ry: 0 }, SOFT], [shut, { ry: -52 }, SOFT], [shut + 300, { ry: -46 }]]);
      // Its number steps down off the leaning page. It is the squares that walk; the holder keeps still.
      const go = shut + 250 + (index / count) * 1500;
      const legs: Key[] = road.map((at, one): Key => [go + 330 + one * 240, { x: at.x - tile.x, y: at.y - tile.y, s: [0.62, 0.5, 0.4, 0.3, 0.16][one]!, r: one % 2 ? 9 : -9 }, SOFT]);
      const walker = document.createElement('div');
      walker.style.cssText = `position:fixed;left:${tile.x - tile.size / 2}px;top:${tile.y - tile.size / 2}px;width:${tile.size}px;height:${tile.size}px;z-index:4;pointer-events:none`;
      for (const square of holder.querySelectorAll<HTMLElement>('.is-in-block')) {
        const twin = square.cloneNode(true) as HTMLElement;
        twin.style.position = 'absolute';
        walker.append(twin);
        track(square, [[go, { o: 1 }], [go + 10, { o: 0 }]]);
      }
      b.layer.append(walker);
      const lean = (tile.x - left) * (Math.cos((49 * Math.PI) / 180) - 1);
      track(walker, [[go, { x: lean, sx: 0.65, o: 0 }], [go + 10, { o: 1 }, OUT], [go + 330, { ...legs[0]![1], sx: 1 }, SOFT], ...legs.slice(1), [go + 1420, { o: 0 }]]);
    }
    b.say('swish', 550, 1000);
    b.say('scuttle', 1800, 2400, 3000);
    b.say('fiddle', 3700);
    b.say('whoosh', 4700);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#bfe3f0, #f6efd0 55%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const line = h * 0.42;
    const water = p.floor - line;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 C60 20 120 50 180 40 C260 24 320 56 400 30 V100 Z" fill="#8abf8a"/><path d="M0 100 V80 C90 60 180 84 260 72 C320 62 370 78 400 70 V100 Z" fill="#6aa86a"/></svg>`, mid, w, h * 0.22, water + 2);
    p.prop('', mid, w, line + 2).style.background = 'linear-gradient(#8fcbd8, #3f8aa8)';
    const size = Math.min(w * 0.36, h * 0.38);
    const cross = [900, 7000] as const;
    const from = -size * 0.7;
    const to = w * (phone ? 0.52 : 0.5);
    const gray = { fur: '#8f8b86', line: '#4a4642' };
    const steps = 14;
    const swim = (lift: number): Key[] => [[cross[0], { x: from, y: 0 }], ...range(steps, (one): Key => [cross[0] + ((one + 1) / steps) * (cross[1] - cross[0]), { x: from + ((one + 1) / steps) * (to - from), y: (one % 2 ? 0 : lift) }, SOFT])];
    const mood = (paint: 'calm' | 'happy') => catFace(76, 32, 16, { fur: gray.fur, line: gray.line }, paint, paint === 'happy' ? 'up' : 'flat');
    // Tufts that stand every way.
    const TUFTS = '<path d="M26 36 l-3 -7 7 4 1 -8 5 7 5 -6 2 7 6 -4 0 7" fill="#8f8b86" stroke="#4a4642" stroke-width="1.8" stroke-linejoin="round"/>';
    const scruff = '<path d="M70 19 l1 -8 4 6 4 -7 2 8" fill="#8f8b86" stroke="#4a4642" stroke-width="1.8" stroke-linejoin="round"/>';
    // What the water shows: long white fur, a proud neck, and a small crown of light.
    const snow = { fur: '#ffffff', line: '#7a8ab0' };
    const FAIR = `<path d="M14 50 C-6 40 -8 12 10 4 C24 0 22 16 16 22 C26 30 24 42 22 50 Z" fill="${snow.fur}" stroke="${snow.line}" stroke-width="2" stroke-linejoin="round"/><path d="M12 50 C20 26 48 24 62 32 C68 36 80 42 84 50 Z" fill="${snow.fur}" stroke="${snow.line}" stroke-width="2" stroke-linejoin="round"/><path d="M58 50 C54 36 60 26 72 26 C86 26 92 38 88 50 C82 45 78 52 73 46 C68 53 63 45 58 50 Z" fill="#f2f6ff" stroke="${snow.line}" stroke-width="1.8" stroke-linejoin="round"/>${catFace(75, 21, 14, snow, 'happy')}<path d="M66 7 L64 -3 L70 2 L75 -6 L80 2 L86 -3 L84 7 Z" fill="#ffd45c" stroke="#b08414" stroke-width="1.4" stroke-linejoin="round"/>`;
    const seen = p.prop(`<svg viewBox="0 0 100 60" aria-hidden="true" style="overflow:visible"><g transform="translate(0 50) scale(1 -1) translate(0 -50)" opacity="0.72">${FAIR}</g></svg>`, 0, size, size * 0.6, water + size * 0.1);
    seen.style.transformOrigin = '50% 83%';
    track(seen, [...swim(0).map(([at, pose], one): Key => [at, { ...pose, sx: one % 2 ? 1.03 : 0.98 }, SOFT]), [7300, { sx: 1 }]]);
    const kitten = p.prop(svg('0 0 100 60', swimmer(gray.fur, gray.line, scruff + mood('calm'), TUFTS)), 0, size, size * 0.6, water + size * 0.1);
    const found = 8000;
    track(kitten, [...swim(-h * 0.008), [7250, { r: 0 }, SOFT], [7600, { r: 7 }], [found, { o: 1 }], [found + 500, { o: 0 }]]);
    // It looks down at last, and is what it saw.
    const grown = p.prop(svg('0 0 100 60', FAIR), 0, size, size * 0.6, water + size * 0.1);
    track(grown, [[found, { x: to, o: 0, s: 0.94 }, OUT], [found + 500, { o: 1, s: 1.05 }, SOFT], [found + 800, { s: 1 }]]);
    // The surface goes over both.
    const surface = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V100 H0 Z" fill="#5fa8c0" opacity="0.24"/><g stroke="#e6fbff" stroke-width="1.6" stroke-linecap="round" opacity="0.8"><path d="M20 12 H60 M120 22 H170 M230 10 H262 M310 26 H360 M60 44 H100 M180 54 H236 M290 48 H330 M20 74 H70 M140 82 H190 M260 78 H320"/></g></svg>`, mid, w * 1.1, line);
    track(surface, range(8, (one): Key => [one * 1400, { x: one % 2 ? w * 0.02 : -w * 0.02 }, SOFT]));
    for (const index of range(3, (one) => one)) {
      const ring = p.prop('<svg viewBox="0 0 100 20" aria-hidden="true"><ellipse cx="50" cy="10" rx="48" ry="9" fill="none" stroke="#fff" stroke-width="1.6"/></svg>', to, size * 1.1, size * 0.22, water + size * 0.11);
      track(ring, [[found + index * 260, { s: 0.3, o: 0 }], [found + index * 260 + 20, { o: 0.9 }, OUT], [found + index * 260 + 900, { s: 1.5, o: 0 }]]);
    }
    // Two ducks think that it is no beauty, and turn their backs; then they turn round.
    const duck = (coat: string) => svg('0 0 60 44', `<path d="M4 26 C8 40 40 42 46 28 C48 22 44 18 45 14 C56 16 58 4 46 2 C36 1 32 8 34 16 C28 22 14 20 4 26 Z" fill="${coat}" stroke="#4a3a28" stroke-width="2" stroke-linejoin="round"/><path d="M52 8 L62 11 L52 14 Z" fill="#f0a030" stroke="#8a5410" stroke-width="1.4" stroke-linejoin="round"/><circle cx="46" cy="8" r="1.9" fill="#1c1410"/><path d="M14 27 C20 34 30 34 36 26" fill="none" stroke="#4a3a28" stroke-width="1.8" stroke-linecap="round"/>`);
    for (const [index, coat] of ['#f6e6b8', '#c9a06a'].entries()) {
      const bird = p.prop(duck(coat), w * (phone ? 0.74 : 0.7) + index * size * 0.36, size * 0.36, size * 0.27, water - h * 0.01 + index * h * 0.03);
      const at = 3200 + index * 220;
      track(bird, [[at, { sx: -1 }, SOFT], [at + 260, { sx: 1 }], [at + 1500, { x: 0 }, SOFT], [at + 3300, { x: w * 0.035 }], [found + 600 + index * 160, { sx: 1 }, SOFT], [found + 850 + index * 160, { sx: -1 }, OUT], [found + 1100 + index * 160, { r: 14 }, SOFT], [found + 1500 + index * 160, { r: 0 }]]);
      p.say('honk', at);
    }
    // Reeds in front.
    p.prop(svg('0 0 60 100', '<g fill="none" stroke="#3f7a3c" stroke-width="3.4" stroke-linecap="round"><path d="M10 100 C12 60 8 40 14 14 M24 100 C22 70 28 50 24 28 M40 100 C42 74 36 60 44 40"/></g><g fill="#7a4a24" stroke="#4a2a10" stroke-width="1.4"><path d="M11 2 h6 v18 h-6 Z M21 16 h6 v17 h-6 Z M41 28 h6 v16 h-6 Z"/></g>'), w * 0.08, h * 0.2, h * 0.34);
    p.say('oar', 1500, 2900, 4300, 5700);
    p.voice('kitten1', 2400);
    p.voice('kitten2', 7400);
    p.say('jingle', found);
    p.voice('trill1', found + 700);
  }],
  show: { shapes: ['paper', 'star', 'drop'], colors: ['#ffffff', '#ffd45c', '#8fcbd8', '#e0607a'] },
};
export default day;
