/** Lunar New Year: twelve animals race over a river, and the rat on the ox's head jumps ashore first; a great character is painted, and every door gets its own. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { animate } from '../../ui/scenes';

const EYES = (y: number, apart = 9): string => `<circle cx="${30 - apart}" cy="${y}" r="2.8" fill="#17120f"/><circle cx="${30 + apart}" cy="${y}" r="2.8" fill="#17120f"/>`;
const face = (fur: string, line: string, behind: string, before: string): string => svg('0 0 60 56', `<g stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${behind}<path d="M30 8 C46 8 54 19 53 31 C52 45 42 52 30 52 C18 52 8 45 7 31 C6 19 14 8 30 8 Z" fill="${fur}"/>${before}</g>`);
/** The twelve, in the order they came in. The first rides on the second. */
const RAT = face('#a8a8b0', '#3d3d46', '<circle cx="11" cy="13" r="10" fill="#e8b8c0"/><circle cx="49" cy="13" r="10" fill="#e8b8c0"/>', `${EYES(27)}<path d="M26 37 h8 l-4 5 Z" fill="#e8788a"/><path d="M27 43 h6 v5 h-6 Z" fill="#fff"/>`);
const SWIMMERS = [
  face('#8c5a3a', '#3a2010', '<path d="M12 16 C-2 14 -6 2 0 -6 C4 4 10 6 18 9 Z M48 16 C62 14 66 2 60 -6 C56 4 50 6 42 9 Z" fill="#f0e2c0"/>', `${EYES(26, 11)}<path d="M14 40 C14 30 46 30 46 40 C46 52 14 52 14 40 Z" fill="#d9b088"/><path d="M23 40 v3 M37 40 v3"/>`),
  face('#f0963a', '#4a2408', '<circle cx="13" cy="11" r="8" fill="#f0963a"/><circle cx="47" cy="11" r="8" fill="#f0963a"/>', `${EYES(26)}<path d="M23 10 V17 M30 9 V18 M37 10 V17 M8 30 h7 M52 30 h-7 M9 37 h7 M51 37 h-7" stroke-width="3.4"/><ellipse cx="30" cy="40" rx="11" ry="8" fill="#fff4dc" stroke="none"/><path d="M26 35 h8 l-4 5 Z" fill="#c9525c"/>`),
  face('#ffffff', '#6b6b78', '<path d="M18 14 C8 -4 10 -26 18 -26 C25 -26 26 -4 25 12 Z M42 14 C52 -4 50 -26 42 -26 C35 -26 34 -4 35 12 Z" fill="#ffffff"/>', `${EYES(28)}<path d="M27 36 h6 l-3 4 Z" fill="#ff9fb4"/><path d="M27 43 h6 v5 h-6 Z" fill="#fff"/>`),
  face('#4c9a5b', '#1c4426', '<path d="M18 12 C10 4 10 -6 4 -10 C16 -10 22 -4 25 8 Z M42 12 C50 4 50 -6 56 -10 C44 -10 38 -4 35 8 Z" fill="#ffd45c"/>', `${EYES(25)}<path d="M12 40 C14 32 46 32 48 40 C46 52 14 52 12 40 Z" fill="#8fcf8a"/><circle cx="24" cy="39" r="1.8" fill="#1c4426"/><circle cx="36" cy="39" r="1.8" fill="#1c4426"/><path d="M12 42 C0 44 -4 36 -10 40 M48 42 C60 44 64 36 70 40" fill="none" stroke="#ffd45c" stroke-width="3"/>`),
  svg('0 0 60 56', '<g stroke="#5c3a10" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M44 58 C56 50 52 38 40 38 C26 38 22 30 27 22" fill="none" stroke-width="17"/><path d="M44 58 C56 50 52 38 40 38 C26 38 22 30 27 22" fill="none" stroke="#e0b83c" stroke-width="13"/><path d="M46 52 l4 -4 M44 39 l-3 6 M33 35 l-3 6" stroke="#a5641c" stroke-width="4"/><path d="M12 14 L-1 20 M-1 20 l-6 -1 M-1 20 l-4 5" fill="none" stroke="#e0304a" stroke-width="2.4"/><path d="M8 13 C10 5 24 -2 34 2 C44 6 42 22 32 24 C24 26 10 22 8 13 Z" fill="#e0b83c"/><path d="M28 4 l6 5 l-6 6 l-5 -5 Z" fill="#a5641c"/><ellipse cx="20" cy="10" rx="3.4" ry="3.6" fill="#fff"/><path d="M20 7.4 V12.6" stroke="#17120f" stroke-width="2.2"/><path d="M9 16 C14 19 20 20 26 19" fill="none"/></g>'),
  face('#a5673a', '#3a1c0c', '<path d="M12 16 L10 -2 L24 9 Z M48 16 L50 -2 L36 9 Z" fill="#a5673a"/>', `<path d="M22 6 C24 -8 38 -8 38 6 C36 16 32 20 30 24 C28 20 24 16 22 6 Z" fill="#3a1c0c"/>${EYES(27, 12)}<path d="M17 42 C17 33 43 33 43 42 C43 54 17 54 17 42 Z" fill="#d9a878"/><path d="M24 42 v3 M36 42 v3"/>`),
  face('#f4eee2', '#6b5c48', '<path d="M18 11 C10 2 4 4 0 -8 C12 -8 22 -4 26 8 Z M42 11 C50 2 56 4 60 -8 C48 -8 38 -4 34 8 Z" fill="#b89a6b"/><path d="M8 24 C-4 22 -8 30 -6 34 C2 34 8 32 10 28 Z M52 24 C64 22 68 30 66 34 C58 34 52 32 50 28 Z" fill="#f4eee2"/>', `${EYES(26)}<path d="M26 38 h8 l-4 4 Z" fill="#c98a8a"/><path d="M25 50 C26 60 34 60 35 50 Z" fill="#d9cdb8"/>`),
  face('#8a5a34', '#38200c', '<circle cx="6" cy="28" r="8" fill="#e8bd94"/><circle cx="54" cy="28" r="8" fill="#e8bd94"/>', `<path d="M30 17 C40 10 50 20 46 32 C48 46 40 50 30 50 C20 50 12 46 14 32 C10 20 20 10 30 17 Z" fill="#e8bd94"/>${EYES(27, 8)}<path d="M28 36 h1 M32 36 h1 M22 42 C27 46 33 46 38 42" fill="none"/>`),
  face('#fff6e4', '#8a5a34', '<path d="M18 11 C14 -2 22 -6 24 2 C24 -10 34 -10 35 2 C40 -6 48 0 42 11 Z" fill="#e0304a"/>', `${EYES(24, 11)}<path d="M22 30 H38 L30 41 Z" fill="#ffb02e"/><path d="M27 41 C23 50 30 55 30 55 C30 55 37 50 33 41 Z" fill="#e0304a"/>`),
  face('#e8c08a', '#5c3a18', '', `${EYES(26)}<path d="M10 14 C-4 14 -4 38 6 42 C13 38 14 24 16 15 Z M50 14 C64 14 64 38 54 42 C47 38 46 24 44 15 Z" fill="#a5743c"/><ellipse cx="30" cy="40" rx="11" ry="8.5" fill="#fff4dc" stroke="none"/><path d="M25 34 h10 l-5 6 Z" fill="#17120f"/><path d="M27 45 h6 v6 c0 4 -6 4 -6 0 Z" fill="#ff8a94"/>`),
  face('#f5b0b8', '#8a3f4c', '<path d="M10 20 L6 2 L24 10 Z M50 20 L54 2 L36 10 Z" fill="#f5b0b8"/>', `${EYES(26, 11)}<ellipse cx="30" cy="38" rx="10" ry="7.5" fill="#e8909c"/><path d="M26 36 v4 M34 36 v4" stroke-width="2.6"/>`),
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const river = b.prop('', b.mid.x, b.mid.y, width, height, true);
    river.style.background = 'linear-gradient(#6fbfd6, #2f86a8)';
    track(river, [[200, { o: 0 }], [700, { o: 1 }], [4850, {}], [5400, { o: 0 }]]);
    // Two abreast, up the river from the bottom; the ox a length ahead.
    const size = Math.min(width * 0.27, 92);
    const lanes = [0.5, 0.22, 0.76, 0.44, 0.16, 0.8, 0.5, 0.24, 0.74, 0.46, 0.2];
    const leave = (index: number) => 700 + (index ? 260 + index * 190 : 0);
    const speed = (index: number) => (index ? 2100 + ((index * 5) % 4) * 90 : 2300);
    const swims = SWIMMERS.map((_, index) => ({ x: lanes[index]! * width, at: leave(index), ms: speed(index) }));
    for (const tile of b.tiles) {
      const [tx, ty] = [tile.x - b.box.left, (tile.y - b.box.top) / height];
      // Whoever comes by first in its lane pushes it aside, and the stream takes it.
      const reached = swims.map((swim) => ({ side: tx < swim.x ? -1 : 1, near: Math.abs(tx - swim.x), at: swim.at + ((1.1 - ty) / 1.3) * swim.ms })).filter((swim) => swim.near < width * 0.24).sort((one, two) => one.at - two.at)[0]!;
      const drift = 600 + b.random() * 300;
      track(tile.el, [...range(4, (beat): Key => [reached.at - 1000 + beat * 230, { y: beat % 2 ? -3 : 3, r: beat % 2 ? 3 : -3 }, SOFT]), [reached.at, { y: 0, r: 0 }, OUT], [reached.at + 260, { x: reached.side * b.size * 1.3, y: b.size * 0.5, r: reached.side * 40 }, SOFT], [reached.at + 260 + drift, { x: reached.side * b.size * 1.8, y: height * 0.3, r: reached.side * 120, s: 0.5, o: 0 }]]);
    }
    for (const [index, swimmer] of SWIMMERS.entries()) {
      const { x, at, ms } = swims[index]!;
      const box = b.prop('', b.box.left + x, b.box.bottom, size * 1.3, size * 1.25);
      box.innerHTML = `<div style="position:absolute;left:11%;top:0;width:78%;height:75%">${swimmer.replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div><svg viewBox="0 0 100 30" aria-hidden="true" style="position:absolute;left:0;bottom:0;width:100%;height:36%"><path d="M4 16 C16 2 28 14 38 8 C50 0 62 8 70 6 C82 4 90 8 96 16 C90 32 10 32 4 16 Z" fill="#4aa3c0"/><path d="M4 16 C16 2 28 14 38 8 C50 0 62 8 70 6 C82 4 90 8 96 16" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/></svg>`;
      const steps = 12;
      const goal = height * 1.25;
      track(box, [[at - 20, { y: height * 0.1 + size, o: 0 }], [at, { o: 1 }], ...range(steps, (step): Key => [at + ((step + 1) / steps) * ms, { y: height * 0.1 + size - ((step + 1) / steps) * (goal + size), x: (step % 2 ? 1 : -1) * size * 0.08, r: step % 2 ? 5 : -5 }, SOFT]), [at + ms + 200, { o: 0 }]]);
      if (index === 0) {
        const small = size * 0.62;
        const rat = b.prop(RAT, b.box.left + x, b.box.bottom - size * 0.62, small, small * 0.93);
        const jump = at + ms * 0.76;
        const there = (time: number) => height * 0.1 + size - ((time - at) / ms) * (goal + size);
        track(rat, [[at - 20, { y: there(at), o: 0 }], [at, { o: 1 }], [jump, { y: there(jump) }, OUT], [jump + 330, { y: there(jump) - height * 0.42, s: 1.5, r: 200 }, IN], [jump + 620, { y: -height * 1.05 - size, s: 1, r: 360 }]]);
        b.say('hop', jump);
        b.say('squeak', jump + 80);
      }
    }
    b.say('drum-low', 700, 1400, 2100, 2800);
    b.say('splash', 1000, 1700, 2400, 3100, 3800);
    b.say('trumpet', 3700);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#f6ead2, #ead5ae)');
    const size = Math.min(p.width * 0.62, p.room * 0.46);
    const mid = p.width / 2;
    const top = p.floor - p.room * 0.97 + size * 0.2;
    const paper = p.prop('', mid, size, size, top + size);
    paper.style.cssText += ';transform-origin:50% 50%;background:linear-gradient(135deg, #e0342c, #b81f22);box-shadow:0 6px 18px #5c101040, inset 0 0 0 5px #f0c04a';
    track(paper, [[100, { s: 0, r: 0 }, OUT], [650, { s: 1, r: 45 }]]);
    // Good luck, in six strokes: a long line, a post, a short line, and the mouth below.
    const strokes = ['M18 26 C40 23 62 23 84 25', 'M50 8 C51 22 50 34 50 46', 'M30 47 C44 45 58 45 71 46', 'M31 61 C32 70 32 80 34 90', 'M31 62 C44 59 58 59 70 60 C71 70 68 80 66 90', 'M34 85 C46 83 56 83 67 84'];
    const start = (index: number) => 900 + index * 430;
    const glyph = (color: string, thick: number, cls: string) => strokes.map((d) => `<path class="${cls}" pathLength="1" stroke-dasharray="1 2" d="${d}" fill="none" stroke="${color}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    const word = p.prop(svg('0 0 100 100', glyph('#1c1412', 10.5, 'ink') + glyph('#ffd45c', 10.5, 'gold')), mid, size * 0.74, size * 0.74, top + size * 0.87);
    for (const [index, line] of [...word.querySelectorAll('.ink')].entries()) animate(line, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], start(index), 340, SOFT);
    const gold = start(6) + 100;
    for (const [index, line] of [...word.querySelectorAll('.gold')].entries()) animate(line, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], gold + index * 130, 420, SOFT);
    const brush = p.prop(svg('0 0 40 160', '<path d="M12 6 H28 V112 H12 Z" fill="#c98f42" stroke="#5c3414" stroke-width="2.6"/><path d="M10 108 H30 L31 122 H9 Z" fill="#8a2020" stroke="#3a0c0c" stroke-width="2.4"/><path d="M9 122 C8 140 16 148 20 159 C24 148 32 140 31 122 Z" fill="#1c1412"/>'), mid, size * 0.17, size * 0.68, top + size * 0.5);
    brush.style.transformOrigin = '50% 100%';
    const unit = (size * 0.74) / 100;
    const [ox, oy] = [-50 * unit, -50 * unit];
    const spots = [[18, 26, 84, 25], [50, 8, 50, 46], [30, 47, 71, 46], [31, 61, 34, 90], [31, 62, 70, 60, 66, 90], [34, 85, 67, 84]];
    const moves: Key[] = [[600, { x: p.width * 0.6, y: 0, r: 20 }, OUT]];
    for (const [index, spot] of spots.entries()) {
      const at = start(index);
      const points = range(spot.length / 2, (step) => [spot[step * 2]!, spot[step * 2 + 1]!] as const);
      points.forEach(([x, y], step) => moves.push([at + (step / (points.length - 1)) * 340 - (step ? 0 : 20), { x: ox + x * unit, y: oy + y * unit, r: 14 }, SOFT]));
    }
    moves.push([start(6) + 250, { x: p.width * 0.7, y: -p.room * 0.2, r: 40 }]);
    track(brush, moves);
    // The town, a row of doors. Each gets one, a little crooked.
    const count = Math.max(3, Math.min(8, Math.round(p.width / 130)));
    const step = p.width / count;
    const tall = Math.min(p.room * 0.4, step * 1.25);
    range(count, (index) => {
      const x = step * (index + 0.5);
      const house = p.prop(svg('0 0 100 110', `<path d="M8 40 H92 V110 H8 Z" fill="${['#c9b08a', '#b89a78', '#d3bd98'][index % 3]}" stroke="#4a2c18" stroke-width="2.4"/><path d="M-6 42 C10 36 20 22 28 10 H72 C80 22 90 36 106 42 C90 46 10 46 -6 42 Z" fill="#4c5a62" stroke="#242c30" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 12 L14 38 M40 11 L36 41 M60 11 L64 41 M76 12 L86 38" stroke="#7a8a92" stroke-width="2"/><path d="M28 56 H72 V110 H28 Z" fill="#8c2f24" stroke="#4a140c" stroke-width="2.4"/><path d="M50 56 V110" stroke="#4a140c" stroke-width="2.4"/><circle cx="45" cy="86" r="2.4" fill="#f0c04a"/><circle cx="55" cy="86" r="2.4" fill="#f0c04a"/>`), x, tall * 0.91, tall);
      track(house, [[300 + index * 60, { y: tall * 1.1 }, OUT], [900 + index * 60, { y: 0 }]]);
      const at = gold + 1150 + ((index * 3) % count) * 170;
      const wide = tall * 0.3;
      const small = p.prop(`<div style="position:absolute;inset:0;rotate:45deg;background:#e0342c;box-shadow:inset 0 0 0 2px #f0c04a"></div><svg viewBox="0 0 100 100" aria-hidden="true" style="position:absolute;inset:14%;width:72%;height:72%">${strokes.map((d) => `<path d="${d}" fill="none" stroke="#ffd45c" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`, x, wide, wide, p.floor - tall * 0.24);
      small.style.transformOrigin = '50% 50%';
      const land = p.floor - tall * 0.24 - wide / 2;
      track(small, [[at, { x: mid - x, y: top + size / 2 - land, s: 1.6, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 620, { x: 0, y: 0, s: 1.2, r: 360 }, IN], [at + 720, { s: 1, r: 360 + ((index * 7) % 5) * 3 - 6 }]]);
      p.say('stamp', at + 700);
    });
    p.say('swish', ...range(6, start));
    p.say('beam', gold);
    p.say('drum-low', gold + 1100, gold + 1500, gold + 1900);
  }],
  show: { shapes: ['paper', 'coin', 'flower'], colors: ['#e0342c', '#ffd45c', '#f0c04a', '#ffffff'], sounds: ['drum-low'] },
};
export default day;
