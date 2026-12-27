/** Eat a Red Apple Day: one bite, two, and the board is a core that is thrown over a shoulder; a kitten tells its teacher how the apple came to be a core, and with each telling there are fewer bites. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#442830';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** An apple, 100 x 110, with so many bites out of it; five leave the core. */
const APPLE = (bites: number) => bites >= 5
  ? `<path d="M50 22 C48 14 52 8 60 4" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M18 34 C22 18 40 18 50 26 C60 18 78 18 82 34 C70 40 62 52 62 66 C62 80 70 88 78 92 C70 106 58 104 50 100 C42 104 30 106 22 92 C30 88 38 80 38 66 C38 52 30 40 18 34 Z" fill="#fff4dc" ${S}/><path d="M18 34 C22 18 40 18 50 26 C60 18 78 18 82 34 C70 42 30 42 18 34 Z M22 92 C32 86 68 86 78 92 C70 106 58 104 50 100 C42 104 30 106 22 92 Z" fill="#e0343c" ${S}/><path d="M46 58 q-5 8 0 12 q5 -4 0 -12 M55 60 q-5 8 0 12 q5 -4 0 -12" fill="${L}"/>`
  : `<path d="M50 28 C48 16 52 8 60 4" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M60 16 C68 2 84 4 90 10 C84 22 70 26 60 16 Z" fill="#74b454" ${S}/><path d="M50 28 C34 12 8 22 8 54 C8 84 30 108 50 100 C70 108 92 84 92 54 C92 22 66 12 50 28 Z" fill="#e0343c" ${S}/><path d="M20 50 C20 40 25 34 32 32" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.800"/>${[[88, 46], [84, 78], [12, 74], [30, 98]].slice(0, bites).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff4dc" ${S}/><circle cx="${x! + (x! > 50 ? 8 : -8)}" cy="${y}" r="16" fill="var(--behind, #fff)"/>`).join('')}`;

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height } = b.box;
    const [reds, first, second, throws] = [80, 1500, 2500, 3700];
    const half = { x: width * 0.500, y: Math.min(height * 0.500, width * 0.620) };
    const skin = (tile: { dx: number; dy: number }) => { const [x, y] = [tile.dx / half.x, tile.dy / half.y]; return Math.abs(x) ** 2.300 + Math.abs(y + (y < 0 ? (1 - Math.min(1, Math.abs(x) * 2)) * 0.140 * -1 : 0)) ** 2.300 <= 1.080; };
    const core = (tile: { dx: number; dy: number }) => { const y = Math.abs(tile.dy / half.y); return Math.abs(tile.dx) / half.x <= Math.max(0.170 + 0.560 * y ** 2.400, (b.size * 0.550) / half.x); };
    const stalk = b.prop(svg('0 0 100 70', `<path d="M44 68 C40 40 46 20 58 6" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M50 38 C60 12 86 14 96 24 C88 46 64 50 50 38 Z" fill="#74b454" ${S}/>`), b.mid.x, b.mid.y - half.y * 0.980, half.x * 0.560, half.x * 0.392);
    stalk.style.zIndex = '6';
    const lob = (dx: number, dy: number): Key[] => {
      const out = b.view.width * 0.500 + half.x * 2;
      return [[throws, { x: 0, y: 0, r: 0 }, SOFT], ...range(10, (one): Key => { const part = (one + 1) / 10; const wind = part < 0.200 ? -part * 2 : 0; const go = Math.max(0, (part - 0.200) / 0.800); const angle = -0.350 * (part < 0.200 ? part * 5 : 1 - go) * (part < 0.200 ? 1 : 1) + go * 7; const c = { x: wind * half.x * 0.400 + go * out, y: -half.y * 2.200 * go + (half.y * 1.900 + b.view.height * 0.300) * go * go }; return [throws + part * 1500, { x: c.x + dx * Math.cos(angle) - dy * Math.sin(angle) - dx, y: c.y + dx * Math.sin(angle) + dy * Math.cos(angle) - dy, r: (angle * 180) / Math.PI }, 'linear']; })];
    };
    track(stalk, [[reds + 500, { o: 0, s: 0.300 }], [reds + 501, { o: 1 }, OUT], [reds + 800, { s: 1 }], ...lob(0, -half.y * 0.980)]);
    for (const tile of b.tiles) {
      const own = b.random();
      const red = skin(tile);
      const far = Math.hypot(tile.dx, tile.dy) / Math.hypot(width / 2, height / 2);
      const at = reds + far * 700;
      tile.el.style.zIndex = '4';
      if (!red) { track(tile.el, [[at, { o: 1, s: 1 }, IN], [at + 350, { s: 0.200, r: own * 90 }], [at + 351, { o: 0 }]]); continue; }
      const shine = tile.dx < -half.x * 0.450 && tile.dx > -half.x * 0.800 && tile.dy < -half.y * 0.150 && tile.dy > -half.y * 0.600;
      const paint = cover(tile, `inset:-0.500px;background:${shine ? '#f4848c' : ['#e0343c', '#d82c38', '#e43c40'][(tile.row + tile.col) % 3]!}`);
      track(paint, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
      const side = tile.dx < 0 ? -1 : 1;
      const mine = side < 0 ? first : second;
      if (core(tile)) {
        const ends = Math.abs(tile.dy) > half.y * 0.660;
        if (!ends) { const flesh = cover(tile, 'inset:-0.500px;background:#fff4dc', Math.abs(tile.dy) < half.y * 0.260 && (tile.row + tile.col) % 2 ? `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M30 14 C18 32 22 46 30 48 C38 46 42 32 30 14 Z" fill="${L}"/></svg>` : ''); track(flesh, [[mine, { o: 0 }], [mine + 60, { o: 1 }]]); }
        track(tile.el, lob(tile.dx, tile.dy));
      } else {
        const bite = mine + (tile.dy > 0 ? 330 : 0);
        track(tile.el, [[bite - 60, { x: 0, s: 1 }], [bite, { x: side * b.size * 0.500, r: (own - 0.500) * 50, s: 0.700 }, 'linear'], [bite + 240, { x: side * (half.x * 0.700 + own * b.size * 3), y: (own - 0.300) * b.size * 4, r: (own - 0.500) * 300, s: 0.250 }], [bite + 241, { o: 0 }]]);
      }
    }
    b.say('swish', reds + 100);
    b.say('chomp', first, first + 330, second, second + 330);
    b.say('whoosh', throws + 350);
    b.say('thud', throws + 1500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const wall = '#f4e8c8';
    p.sky(`linear-gradient(${wall}, ${wall} 78%, #c89c6c 78.200%, #b4845c)`);
    const [shows, asks, second, third, looks, gives] = [500, 1600, 3200, 4800, 6300, 7300];
    const blackboard = p.prop(svg('0 0 200 110', `<path d="M4 4 H196 V106 H4 Z" fill="#3c6454" stroke="#a4744c" stroke-width="7"/><path d="M28 34 h14 M35 27 v14 M58 34 a7 7 0 1 0 0.100 0 M84 30 h14 M84 38 h14" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M112 40 C106 32 118 26 122 32 C126 26 138 32 132 40 C128 48 116 48 112 40 Z" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 80 q10 -14 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.700"/>`), mid, phone ? w * 0.900 : h * 1.100, phone ? w * 0.495 : h * 0.605, p.floor - h * (phone ? 0.490 : 0.330));
    blackboard.style.zIndex = '1';
    const ground = p.floor - h * 0.030;
    const dx = phone ? w * 0.720 : mid + h * 0.440;
    const big = h * (phone ? 0.440 : 0.560);
    const dw = h * (phone ? 0.420 : 0.640);
    const top = ground - h * (phone ? 0.170 : 0.230);
    const GLASSES = `<g fill="none" stroke="${L}" stroke-width="1.700"><circle cx="19.500" cy="20" r="4.600"/><circle cx="30.500" cy="20" r="4.600"/><path d="M24 20 h2 M15 19 l-3 -1 M35 19 l3 -1"/></g><path d="M20 36 L25 39 L30 36 L30 43 L25 40 L20 43 Z" fill="#5c84b4" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/>`;
    const teacher = (['calm', 'happy'] as const).map((mood) => { const el = p.prop(catSitSvg(1, mood, 'up').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${GLASSES}</svg>`), dx, big * 0.780, big, top + big * 0.330); el.style.zIndex = '3'; return el; });
    const desk = p.prop(`<svg viewBox="0 0 200 80" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M12 14 H188 V80 H12 Z" fill="#b87c4c" ${S}/><path d="M3 3 H197 V16 H3 Z" fill="#d49c64" ${S}/><path d="M120 26 H176 V46 H120 Z M120 52 H176 V72 H120 Z" fill="#c88c58" ${S}/></svg>`, dx, dw, ground - top, ground);
    desk.style.zIndex = '4';
    track(teacher[0]!, [[0, { r: 0 }], [asks, { r: 0 }, SOFT], [asks + 400, { r: -5 }, SOFT], [second + 300, { r: 3 }, SOFT], [third + 300, { r: -5 }, SOFT], [looks, { r: 0, y: 0 }, SOFT], [looks + 300, { r: -8, y: h * 0.010 }], [gives + 500, { o: 1 }], [gives + 501, { o: 0 }]]);
    track(teacher[1]!, [[gives + 500, { o: 0 }], [gives + 501, { o: 1 }], ...range(7, (one): Key => [gives + 700 + one * 260, { y: one % 2 ? 0 : -h * 0.012 }, SOFT])]);
    const as = h * (phone ? 0.080 : 0.110);
    const cx = dx - dw * 0.330;
    const left = p.prop(svg('0 0 100 110', APPLE(5)), cx, as, as * 1.100, top + 2);
    left.style.zIndex = '5';
    track(left, [[0, { o: 1, r: 0 }], [shows, { r: 0 }, SOFT], [shows + 150, { r: 9 }, SOFT], [shows + 300, { r: -6 }, SOFT], [shows + 450, { r: 0 }]]);
    // The first telling has four bites in it, the next has two. Nobody knows who took the other ones.
    const small = h * (phone ? 0.290 : 0.350);
    const kx = phone ? w * 0.260 : mid - h * 0.360;
    const make = (mood: 'calm' | 'happy' | 'scared', arms: [number, [number, number]][], thing = '') => { const el = p.prop(catSitSvg(0, mood, mood === 'scared' ? 'flat' : 'up', arms.length === 2 ? { front: 'none' } : arms.length ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${arms.length ? catHold(catCoat(0), thing, arms as never) : ''}</svg>`), kx, small * 0.780, small, ground); el.style.zIndex = '6'; return el; };
    const RED = `<g transform="translate(38 14) scale(0.200)">${APPLE(0)}</g>`;
    const [talks, caught, hands] = [make('happy', [[-1, [5, 33]], [1, [45, 33]]]), make('scared', []), make('happy', [[1, [48, 33]]], RED)];
    track(talks, [[0, { o: 1 }], ...range(16, (one): Key => [asks + one * 290, { r: one % 2 ? 4 : -4, y: one % 2 ? 0 : -h * 0.010 }, SOFT]), [looks, { r: 0, y: 0, o: 1 }], [looks + 1, { o: 0 }]]);
    track(caught, [[looks, { o: 0 }], [looks + 1, { o: 1 }, OUT], [looks + 150, { sy: 0.900 }, SOFT], [looks + 350, { sy: 1 }], ...range(4, (one): Key => [looks + 450 + one * 70, { x: one % 2 ? 3 : -3 }]), [gives, { x: 0, o: 1 }], [gives + 1, { o: 0 }]]);
    track(hands, [[gives, { o: 0, y: 0 }], [gives + 1, { o: 1 }, OUT], [gives + 180, { y: -h * 0.035 }, IN], [gives + 360, { y: 0 }], ...range(6, (one): Key => [gives + 700 + one * 300, { r: one % 2 ? 3 : -3 }, SOFT])]);
    const bw = h * (phone ? 0.290 : 0.340);
    const told = [[asks, 4], [second, 2], [third, 0]] as const;
    for (const [one, [at, bites]] of told.entries()) {
      const until = told[one + 1]?.[0] ?? looks;
      const bubble = p.prop(svg('0 0 160 140', `<path d="M24 6 H136 C150 6 156 14 156 26 V88 C156 102 148 108 136 108 H66 L36 136 L42 108 H24 C10 108 4 100 4 88 V26 C4 14 10 6 24 6 Z" fill="#fff" ${S}/><g transform="translate(41 9) scale(0.820)">${APPLE(bites)}</g>`), kx + bw * 0.180, bw, bw * 0.875, ground - small * 1.030);
      bubble.style.zIndex = '7';
      bubble.style.transformOrigin = '24% 97%';
      track(bubble, [[at, { s: 0, o: 1 }, OUT], [at + 220, { s: 1.080 }, SOFT], [at + 350, { s: 1 }], [until - 160, { s: 1 }, IN], [until - 10, { s: 0 }]]);
    }
    p.say('tok', shows);
    p.voice('kitten1', asks + 200, 1, 0.500);
    p.voice('kitten2', second + 200, 1.050, 0.500);
    p.voice('kitten1', third + 200, 1.150, 0.500);
    p.say('pop', asks, second, third);
    p.voice('meow3', looks + 100, 0.800, 0.450);
    p.say('jingle', gives + 180);
    p.voice('purr', gives + 700, 0.900, 0.550);
  }],
  show: { shapes: ['heart', 'leaf', 'star'], colors: ['#e0343c', '#74b454', '#fff4dc', '#fcc43c'] },
};
export default day;
