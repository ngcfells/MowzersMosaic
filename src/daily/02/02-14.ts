/** Valentine's Day: the tiles are folded into letters, sealed with a paw and posted; two lines wander alone, meet, and are two cats. */
import { IN, OUT, SOFT, cover, svg, track, type DayScene } from '../season-kit-daily';
import { animate } from '../../ui/scenes';

const LETTER = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M1 5 H29 V26 H1 Z" fill="#fff6ea" stroke="#c98a94" stroke-width="1.4"/><path d="M1 26 L12 15 M29 26 L18 15" stroke="#e3b8bf" stroke-width="1.2"/></svg>';
const FLAP = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M1 5 H29 L15 18 Z" fill="#ffe3e0" stroke="#c98a94" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const SEAL = '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="17" r="6.4" fill="#d9304a" stroke="#8a1428" stroke-width="1"/><g fill="#ffd9de"><ellipse cx="15" cy="19" rx="2.8" ry="2.2"/><circle cx="11.6" cy="16.2" r="1.1"/><circle cx="13.8" cy="14.4" r="1.1"/><circle cx="16.2" cy="14.4" r="1.1"/><circle cx="18.4" cy="16.2" r="1.1"/></g></svg>';
/** One line for each: it comes in from its side, strays, and at the end is a cat, seen from behind, and half a heart. 400 x 240. */
const LINE = 'M-420 150 C-360 90 -300 210 -230 160 C-170 116 -140 60 -90 96 C-50 126 -110 170 -60 184 C-20 196 0 120 34 134 C64 148 30 206 70 222 C78 226 96 226 108 226 C84 214 84 166 104 142 C94 134 88 116 92 102 L86 70 L108 86 C116 83 126 83 134 86 L156 70 L150 102 C154 116 148 134 138 142 C158 166 158 214 134 226 L200 226 C176 206 160 186 164 168 C168 152 192 152 200 172';
const OTHER = LINE.replace(/(-?\d+) (-?\d+)/g, (_, x: string, y: string) => `${400 - Number(x)} ${y}`);
const BODY = 'M108 226 C84 214 84 166 104 142 C94 134 88 116 92 102 L86 70 L108 86 C116 83 126 83 134 86 L156 70 L150 102 C154 116 148 134 138 142 C158 166 158 214 134 226 Z';
const flip = (d: string): string => d.replace(/(-?\d+) (-?\d+)/g, (_, x: string, y: string) => `${400 - Number(x)} ${y}`);

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height, bottom } = b.box;
    const slot = { x: b.mid.x, y: bottom - height * 0.12 };
    const box = b.prop(`<svg viewBox="0 0 200 90" aria-hidden="true"><path d="M6 90 V34 C6 10 24 4 44 4 H156 C176 4 194 10 194 34 V90 Z" fill="#c9283c" stroke="#5c0c18" stroke-width="4"/><path d="M24 22 H176" stroke="#ee7a86" stroke-width="4" stroke-linecap="round"/><rect x="34" y="36" width="132" height="16" rx="8" fill="#33060e" stroke="#ffd9a0" stroke-width="4"/><path d="M100 82 C86 72 84 60 93 60 C97 60 99 63 100 66 C101 63 103 60 107 60 C116 60 114 72 100 82 Z" fill="#ffd9a0"/></svg>`, slot.x, slot.y + width * 0.02, width * 0.86, width * 0.387, true);
    track(box, [[1500, { y: b.view.height - slot.y + width * 0.4 }, OUT], [2000, { y: 0 }], [4700, {}, IN], [5250, { y: b.view.height - slot.y + width * 0.4 }]]);
    box.style.zIndex = '1';
    const far = Math.hypot(width, height);
    for (const tile of b.tiles) {
      const away = Math.hypot(tile.x - slot.x, tile.y - slot.y) / far;
      const fold = 200 + (tile.row * 0.6 + tile.col) * 40;
      const [letter, flap, seal] = [cover(tile, '', LETTER), cover(tile, '', FLAP), cover(tile, '', SEAL)];
      flap.style.transformOrigin = '50% 17%';
      track(letter, [[fold, { sy: 0, o: 0 }], [fold + 10, { o: 1 }, OUT], [fold + 220, { sy: 1 }]]);
      track(flap, [[fold + 200, { sy: -0.8, o: 0 }], [fold + 210, { o: 1 }, SOFT], [fold + 430, { sy: 1 }]]);
      track(seal, [[fold + 470, { s: 2.4, o: 0 }, IN], [fold + 600, { s: 1, o: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[fold + 100, { o: 1 }], [fold + 220, { o: 0 }]]);
      tile.el.style.zIndex = '2';
      const post = 2050 + away * 1900 + b.random() * 160;
      const [x, y] = [slot.x - tile.x + (b.random() - 0.5) * width * 0.4, slot.y - tile.y - width * 0.004];
      track(tile.el, [[fold + 470, {}, OUT], [fold + 600, { s: 0.92 }], [fold + 680, { s: 1 }], [post, {}, OUT], [post + 260, { x: x * 0.5, y: y - height * 0.16, r: (b.random() - 0.5) * 60 }, IN], [post + 480, { x, y, r: 0 }], [post + 580, { y: y + b.size * 0.2, sy: 0 }], [post + 590, { o: 0 }]]);
    }
    b.say('swish', 300, 600, 900);
    b.say('stamp', 800, 1000, 1200, 1400);
    b.say('hop', 2400, 2750, 3100, 3450, 3800);
    b.say('clank', 4450);
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#ffe9e4, #ffd0cf)');
    const wide = Math.min(p.width * 1.04, p.room * 1.36);
    const drawn = { from: 500, ms: 4300 };
    const thick = p.width < 600 ? 5 : 4;
    const art = p.prop(svg('0 0 400 240', `<g class="fill" stroke="none"><path d="${BODY}" fill="#f3a35c"/><path d="${flip(BODY)}" fill="#8d8b94"/><path d="M96 160 l14 4 M92 180 l16 3 M94 200 l15 1 M144 160 l-12 4 M149 180 l-15 3 M148 200 l-14 1" stroke="#c0661f" stroke-width="5" stroke-linecap="round"/></g><path class="heart" d="M200 226 C176 206 160 186 164 168 C168 152 192 152 200 172 C208 152 232 152 236 168 C240 186 224 206 200 226 Z" fill="#e0405c"/>${[LINE, OTHER].map((d) => `<path class="line" pathLength="1" stroke-dasharray="1 2" d="${d}" fill="none" stroke="#5c1c2c" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`), p.width / 2, wide, wide * 0.6, p.floor - p.room * 0.08);
    for (const line of art.querySelectorAll('.line')) animate(line, [{ strokeDashoffset: 1.01 }, { strokeDashoffset: 0 }], drawn.from, drawn.ms, 'cubic-bezier(0.3, 0.1, 0.5, 1)');
    const meet = drawn.from + drawn.ms;
    const heart = art.querySelector<SVGElement>('.heart')!;
    heart.style.transformOrigin = '200px 196px';
    animate(heart, [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.2, offset: 0.6 }, { opacity: 1, scale: 1 }], meet, 500, OUT);
    animate(heart, [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '0deg' }], meet + 700, 900, SOFT, 3);
    animate(art.querySelector('.fill')!, [{ opacity: 0 }, { opacity: 1 }], meet + 350, 900, SOFT);
    p.say('fiddle', 600, 2000, 3400);
    p.say('beam', meet);
    p.voice('purr', meet + 500);
    p.voice('trill1', meet + 1300);
  }],
  show: { shapes: ['heart', 'petal', 'spark'], colors: ['#e0405c', '#ff9fb4', '#ffffff', '#f3a35c'] },
};
export default day;
