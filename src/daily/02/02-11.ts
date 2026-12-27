/** Women and Girls in Science Day: the tiles are elements and react two by two; a kitten joins up stars, and what it drew can fly. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';
import { animate } from '../../ui/scenes';

const ELEMENTS = ['H', 'He', 'C', 'N', 'O', 'Na', 'Mg', 'S', 'Cu', 'Fe', 'Au', 'Ra', 'Po'];
const COLORS = ['#e0567a', '#3f9ec9', '#e8a53a', '#5cae6a', '#8f6bd0', '#e07a3f'];
/** The machine, 200 x 120, line by line; at every corner is a star. */
const LINES = ['M34 72 L62 54 L132 52 L168 68 L134 88 L66 88 Z', 'M34 72 L14 42 L48 62', 'M84 53 L58 14 L118 12 L116 52', 'M80 88 L74 106 L122 106 L118 88', 'M168 68 L184 40 M168 68 L184 96'];
const STARS = [[34, 72], [62, 54], [132, 52], [168, 68], [134, 88], [66, 88], [14, 42], [48, 62], [84, 53], [58, 14], [118, 12], [116, 52], [80, 88], [74, 106], [122, 106], [118, 88], [184, 40], [184, 96]] as const;

const day: DayScene = {
  reload: [5200, (b) => {
    for (const tile of b.tiles) {
      const pair = Math.floor(tile.col / 2);
      const kind = (tile.row * 5 + tile.col * 3) % ELEMENTS.length;
      const color = COLORS[(tile.row + pair * 2) % COLORS.length]!;
      const card = cover(tile, `background:${color}`, `<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="27" fill="none" stroke="#ffffff90" stroke-width="1.4"/><text x="15" y="21" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="15" fill="#fff">${ELEMENTS[kind]}</text></svg>`);
      const turn = 150 + (tile.row + tile.col) * 28;
      track(card, [[turn, { sx: 0, o: 0 }], [turn + 10, { o: 1 }, OUT], [turn + 200, { sx: 1 }]]);
      const alone = tile.col === b.cols - 1 && tile.col % 2 === 0;
      const toward = alone ? 0 : tile.col % 2 ? -1 : 1;
      // The same moment for both of a pair.
      const at = 1350 + ((tile.row * 7919 + pair * 104729) % 97) * 27;
      const keys: Key[] = range(6, (beat): Key => [at - 420 + beat * 55, { x: beat % 2 ? 2 : -2, r: beat % 2 ? 3 : -3 }]);
      track(tile.el, [...keys, [at - 90, { x: -toward * b.size * 0.18, r: 0 }, IN], [at, { x: toward * b.size * 0.5 }], [at + 30, { s: 1.3 }], [at + 70, { s: 0.2, o: 0 }]]);
      if (tile.col % 2 && !alone) continue;
      const puff = b.prop('', tile.x + toward * b.size * 0.5, tile.y, b.size * 2.6);
      const other = COLORS[(tile.row + pair * 2 + 2) % COLORS.length]!;
      puff.style.cssText += `;border-radius:50%;background:radial-gradient(circle at 36% 58%, ${color} 0 24%, transparent 46%), radial-gradient(circle at 62% 38%, ${other} 0 24%, transparent 48%)`;
      track(puff, [[at, { s: 0, o: 0 }], [at + 20, { s: 0.3, o: 1 }, OUT], [at + 380, { s: 1, y: -b.size * 0.4, r: 20 }], [at + 1100, { s: 1.6, y: -b.size * 2, r: 60, o: 0 }]]);
    }
    b.say('pop', ...range(9, (index) => 1400 + index * 290));
    b.say('bubble', 700, 1900, 3100);
    b.say('crackle', 2300, 3600);
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#0f1838, #2b2f66 70%, #54498c)');
    range(Math.round(p.width / 22), (index) => {
      const star = p.prop('', p.random() * p.width, 3, 3, p.floor - p.room * (0.15 + p.random() * 0.85));
      star.style.cssText += ';border-radius:50%;background:#fff';
      star.style.opacity = String(0.3 + (index % 4) * 0.15);
    });
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V34 C100 8 260 4 400 30 V60 Z" fill="#1c2044"/></svg>', p.width / 2, p.width, p.room * 0.16);
    const wide = Math.min(p.width * 0.8, p.room * 0.86);
    const tall = wide * 0.6;
    const [mx, foot] = [p.width * 0.56, p.floor - p.room * 0.36];
    const high = Math.min(p.room * 0.32, p.width * 0.3);
    const kx = Math.max(high * 0.45, p.width / 2 - wide * 0.52);
    const coat = catCoat(0);
    const pencil = '<path d="M38 27 L55 4" stroke="#5c3a12" stroke-width="5.4" stroke-linecap="round"/><path d="M38 27 L55 4" stroke="#ffcf4a" stroke-width="3.4" stroke-linecap="round"/><path d="M53 7 L57 1" stroke="#fff6d0" stroke-width="3" stroke-linecap="round"/>';
    const labCoat = '<path d="M14 33 C8 42 6 54 8 61 H20 L25 46 L30 61 H42 C44 54 42 42 36 33 C32 37 29 40 25 46 C21 40 18 37 14 33 Z" fill="#ffffff" stroke="#8a94a8" stroke-width="1.5" stroke-linejoin="round"/><path d="M31 47 h6 v5 h-6 Z" fill="none" stroke="#8a94a8" stroke-width="1.2"/>';
    const kitten = p.prop(catSitSvg(0, 'happy', 'up', { front: 'left' }).replace(/<\/svg>$/, `${labCoat}${catHold(coat, pencil, [[1, [41, 23]]])}</svg>`), kx, high * (50 / 64), high, p.floor - p.room * 0.08);
    // One star after another, and lines between them.
    const machine = p.prop(svg('0 0 200 120', `<g class="paint"><path d="${LINES[2]} Z" fill="#7ad0c8"/><path d="${LINES[3]} Z" fill="#c98f52"/><path d="${LINES[1]} Z" fill="#7ad0c8"/><path d="${LINES[0]}" fill="#f0a24a"/><circle cx="76" cy="70" r="7" fill="#fff6d0"/><circle cx="98" cy="70" r="7" fill="#fff6d0"/><circle cx="120" cy="70" r="7" fill="#fff6d0"/></g>${LINES.map((d) => `<path class="line" pathLength="1" stroke-dasharray="1 2" d="${d}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}${STARS.map(([x, y]) => `<path class="star" d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z" transform="translate(${x} ${y})" fill="#ffe89a"/>`).join('')}`), mx, wide, tall, foot);
    machine.style.transformOrigin = '50% 50%';
    const start = 1300;
    for (const [index, line] of [...machine.querySelectorAll('.line')].entries()) animate(line, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], start + index * 560, 520, SOFT);
    for (const [index, star] of [...machine.querySelectorAll('.star')].entries()) animate(star, [{ opacity: 0 }, { opacity: 1 }], 500 + index * 45, 200);
    const lives = start + 5 * 560 + 250;
    animate(machine.querySelector('.paint')!, [{ opacity: 0 }, { opacity: 1 }], lives, 500, SOFT);
    const unit = wide / 200;
    const jump = lives + 750;
    // It sits in the nose, in front of the wing.
    const [seatX, seatY] = [mx + 45 * unit - kx, foot - 62 * unit - (p.floor - p.room * 0.08) + high * 0.3];
    const fly = jump + 900;
    const path: Key[] = [[fly, { x: 0, y: 0, r: 0 }, SOFT], [fly + 700, { x: p.width * 0.03, y: -p.room * 0.1, r: -10 }, SOFT], [fly + 1500, { x: -p.width * 0.04, y: p.room * 0.02, r: 6 }, SOFT], [fly + 2300, { x: 0, y: -p.room * 0.06, r: -5 }, SOFT]];
    track(machine, [[lives - 10, { s: 1 }], [lives + 200, { s: 1.05 }, SOFT], [lives + 400, { s: 1 }], ...path]);
    const spin = range(60, (step): Key => [lives + 200 + step * 70, { sy: step % 2 ? 0.2 : 1 }]);
    // The screw belongs to the machine: it is moved with it.
    const blade = document.createElement('div');
    blade.style.cssText = 'position:absolute;left:87%;top:29%;width:9%;height:56%';
    blade.innerHTML = svg('0 0 20 70', '<ellipse cx="10" cy="17" rx="6" ry="17" fill="#ffffffd0"/><ellipse cx="10" cy="53" rx="6" ry="17" fill="#ffffffd0"/><circle cx="10" cy="35" r="5" fill="#c9525c"/>');
    machine.append(blade);
    track(blade, [[lives, { sy: 0, o: 0 }], [lives + 20, { o: 1 }], ...spin]);
    track(kitten, [[200, { y: high * 1.4 }, OUT], [700, { y: 0 }], ...range(5, (index): Key[] => [[start + index * 560, {}, SOFT], [start + index * 560 + 280, { r: index % 2 ? 7 : -5 }]]).flat(), [jump - 150, { r: 0, sy: 0.88 }, OUT], [jump + 280, { x: seatX * 0.6, y: seatY - p.room * 0.12, sy: 1, r: 12 }, IN], [jump + 560, { x: seatX, y: seatY, r: 0, s: 0.7 }], ...path.map(([at, pose, easing]): Key => [at, { x: seatX + pose.x!, y: seatY + pose.y!, r: pose.r! }, easing])]);
    p.say('jingle', 600, 1000);
    p.say('beam', ...range(5, (index) => start + index * 560));
    p.say('pop', lives);
    p.say('hop', jump);
    p.say('rotor', fly - 300, fly + 700);
    p.voice('kitten1', jump + 600);
  }],
  show: { shapes: ['star', 'spark', 'bubble'], colors: ['#ffe89a', '#7ad0c8', '#f0a24a', '#ffffff'] },
};
export default day;
