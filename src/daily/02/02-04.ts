/** Homemade Soup Day: the board is chopped, scooped up and stirred into a pot of its own size; the letters in a bowl spell what the day is. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const KNIFE = svg('0 0 200 60', '<path d="M4 8 H128 V44 C80 54 26 44 4 8 Z" fill="#dfe7ec" stroke="#4b555c" stroke-width="3" stroke-linejoin="round"/><path d="M14 14 H122" stroke="#ffffff" stroke-width="4"/><path d="M128 8 H192 C200 8 200 26 190 26 H128 Z" fill="#6b4522" stroke="#33200e" stroke-width="3"/><circle cx="146" cy="17" r="3" fill="#dfe7ec"/><circle cx="172" cy="17" r="3" fill="#dfe7ec"/>');
const VEG = ['#e8853a', '#7db04a', '#e2c45c', '#c8453d', '#f1e6c8'];

const day: DayScene = {
  reload: [5300, (b) => {
    const { left, width, height } = b.box;
    const cuts = Math.min(6, b.cols - 1);
    const cut = (index: number) => 700 + index * 260;
    const scoop = 700 + cuts * 260 + 150;
    const wide = Math.min(width * 1.1, 420);
    const potTop = b.mid.y - height * 0.1;
    // The pot comes up from below; its back rim is behind the tiles, its front over them.
    const [potW, potH] = [width * 1.1, height * 0.62];
    const from = b.view.height - potTop + height * 0.1;
    const soup = (box: string) => `<svg viewBox="${box}" preserveAspectRatio="none" style="overflow:hidden" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="19" fill="#d98a3a" stroke="#3d464c" stroke-width="3"/><ellipse cx="100" cy="22" rx="86" ry="14" fill="#e8a04a"/></svg>`;
    // Behind the tiles, from the front to the back: each goes under the one before.
    const spoonLong = width * 0.5;
    const ring = b.prop('', b.mid.x, potTop, spoonLong * 0.3, height * 0.026, true);
    ring.style.cssText += ';border-radius:50%;box-shadow:inset 0 0 0 2px #ffd29a';
    const near = b.prop(soup('0 20 200 20'), b.mid.x, potTop + height * 0.0325, potW, height * 0.065, true);
    const spoon = b.prop(svg('0 0 40 200', '<path d="M20 10 V190" stroke="#7a4f2c" stroke-width="16" stroke-linecap="round"/><path d="M20 10 V190" stroke="#c08a55" stroke-width="10" stroke-linecap="round"/>'), b.mid.x, potTop + height * 0.09 - spoonLong / 2, spoonLong * 0.2, spoonLong, true);
    const back = b.prop(soup('0 0 200 40'), b.mid.x, potTop, potW, height * 0.13, true);
    const front = b.prop(`<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0 C2 15 198 15 198 0 V96 C198 114 186 120 170 120 H30 C14 120 2 114 2 96 Z" fill="#8fa3ad" stroke="#3d464c" stroke-width="3"/><path d="M18 34 V96" stroke="#d3dee4" stroke-width="7" stroke-linecap="round"/></svg>`, b.mid.x, potTop + potH / 2, potW, potH);
    const rise: Key[] = [[scoop - 200, { y: from }, OUT], [scoop + 350, { y: 0 }], [4550, {}, IN], [5100, { y: from }]];
    track(back, rise);
    track(front, rise);
    for (const tile of b.tiles) {
      const color = VEG[(tile.row * 2 + tile.col * 3) % VEG.length]!;
      const slice = cover(tile, `background:${color};border-radius:30%`, '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="8" fill="#ffffff45"/><path d="M15 9 v4 M15 17 v4 M9 15 h4 M17 15 h4" stroke="#ffffff80" stroke-width="2" stroke-linecap="round"/></svg>');
      const group = Math.min(cuts, Math.floor((tile.col / b.cols) * (cuts + 1)));
      const at = cut(Math.min(cuts - 1, group));
      const spread = (group - cuts / 2) * b.size * 0.32;
      track(slice, [[at, { o: 0 }], [at + 160, { o: 1 }]]);
      // Up in an arc and down into the pot, the upper ones last.
      const go = scoop + 300 + (1 - tile.row / b.rows) * 650 + b.random() * 200;
      const toX = -tile.dx * 0.35 + (b.random() - 0.5) * width * 0.1;
      track(tile.el, [[at, {}, OUT], [at + 90, { x: spread, y: -b.size * 0.15, r: (b.random() - 0.5) * 24 }, IN], [at + 200, { y: 0 }], [go, {}, OUT], [go + 280, { x: toX * 0.6, y: potTop - tile.y - height * 0.28, r: 160, s: 0.8 }, IN], [go + 560, { x: toX, y: potTop - tile.y + b.size * 0.3, r: 300, s: 0.6 }], [go + 570, { o: 0 }]]);
    }
    const knife = b.prop(KNIFE, left, b.mid.y, wide * 0.8, wide * 0.24);
    knife.style.rotate = '-90deg';
    // Lying on its side, it goes along the board: its own x is up and down here.
    held(b, knife, 0, [0.86, 0.28], -90, [[300, { x: b.view.height * 0.8, y: 0 }, OUT], ...range(cuts, (index): Key[] => [[cut(index) - 110, { x: height * 0.16, y: ((index + 1) / (cuts + 1)) * width }, IN], [cut(index), { x: -height * 0.05 }, OUT]]).flat(), [cut(cuts - 1) + 400, { x: b.view.height, y: width }]]);
    // The spoon is in the paw, and goes into the soup: the near half of the soup lies over its end, with a ring where it goes in.
    const stirs = range(6, (turn): [number, number] => [scoop + 1450 + turn * 120, turn % 2 ? 1 : -1]);
    const above = -b.view.height;
    held(b, spoon, 0, [0.5, 0.2], 180, [[scoop + 1000, { y: above }, OUT], [scoop + 1330, { y: 0, x: 0 }, SOFT], ...stirs.map(([at, side]): Key => [at, { x: side * width * 0.24, r: side * -7 }, SOFT]), [scoop + 2130, { x: 0, r: 0 }, IN], [scoop + 2420, { y: above }]]);
    track(near, rise);
    track(ring, [[scoop + 1200, { o: 0, s: 0.4 }], [scoop + 1300, { o: 1, s: 1, x: 0 }, SOFT], ...stirs.map(([at, side]): Key => [at, { x: side * width * 0.255 }, SOFT]), [scoop + 2130, { x: 0, s: 1 }], [scoop + 2230, { o: 0, s: 1.8 }]]);
    b.say('tok', ...range(cuts, cut));
    b.say('splash', scoop + 800, scoop + 1100);
    b.say('bubble', scoop + 1500, scoop + 1800, scoop + 2100);
  }],
  win: [8500, (p) => {
    p.sky('repeating-linear-gradient(90deg, #7fa89a 0 34px, #8cb4a6 34px 68px)');
    const size = Math.min(p.width * 0.96, p.room * 1.02);
    const [cx, cy] = [p.width / 2, p.floor - p.room * 0.5];
    const bowl = p.prop(svg('0 0 200 200', '<circle cx="100" cy="104" r="97" fill="#00000025"/><circle cx="100" cy="100" r="97" fill="#fff8ec" stroke="#a5483a" stroke-width="3"/><circle cx="100" cy="100" r="90" fill="none" stroke="#d9584e" stroke-width="4" stroke-dasharray="9 7"/><circle cx="100" cy="100" r="80" fill="#e88a3a" stroke="#b8622a" stroke-width="3"/><circle cx="100" cy="100" r="70" fill="#f09a48"/><path d="M52 60 C66 42 90 36 106 38" fill="none" stroke="#ffd29a" stroke-width="7" stroke-linecap="round"/>'), cx, size, size, cy + size / 2);
    track(bowl, [[100, { y: p.room * 1.2 }, OUT], [700, { y: 0 }]]);
    // Peas, carrots, and all the letters there are.
    range(14, (index) => {
      const angle = index * 2.4;
      const far = size * (0.12 + (index % 5) * 0.055);
      const bit = p.prop(svg('0 0 20 20', index % 2 ? '<circle cx="10" cy="10" r="7" fill="#8fc04a" stroke="#4f7a2a" stroke-width="2"/>' : '<circle cx="10" cy="10" r="9" fill="#ffb347" stroke="#c9641c" stroke-width="2"/><path d="M10 4 V16 M4 10 H16" stroke="#ffd98a" stroke-width="2"/>'), cx, size * 0.055, size * 0.055, cy);
      track(bit, range(13, (step): Key => {
        const turn = angle + step * (0.9 - far / size);
        return [500 + step * 600, { x: Math.cos(turn) * far * 1.2, y: Math.sin(turn) * far * 1.2, r: step * 40, s: step ? 1 : 0 }];
      }));
    });
    const lines = ['HOMEMADE', 'SOUP DAY'];
    const step = size * 0.082;
    const letters = lines.flatMap((line, row) => [...line].map((letter, index) => ({ letter, x: (index - (line.length - 1) / 2) * step, y: (row - 0.5) * step * 1.6, order: row * 8 + index })));
    for (const { letter, x, y, order } of letters) {
      if (letter === ' ') continue;
      const one = p.prop(svg('0 0 40 44', `<text x="20" y="37" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="42" fill="#fff3c8" stroke="#9a5a20" stroke-width="5" paint-order="stroke">${letter}</text>`), cx, step, step * 1.1, cy + step * 0.55);
      one.style.transformOrigin = '50% 50%';
      const start = order * 2.4;
      const far = size * (0.13 + ((order * 7) % 5) * 0.042);
      const swim: Key[] = range(9, (beat): Key => {
        const turn = start + beat * 0.62;
        return [500 + beat * 420, { x: Math.cos(turn) * far, y: Math.sin(turn) * far, r: Math.sin(beat * 1.7 + order) * 50, s: beat ? 1 : 0 }];
      });
      const at = 4100 + order * 95;
      track(one, [...swim, [at, {}, SOFT], [at + 520, { x, y, r: 0, s: 1.25 }], [at + 660, { s: 1 }], [6500, {}, SOFT], [6620 + order * 20, { y: y - step * 0.3 }, SOFT], [6800 + order * 20, { y }]]);
    }
    p.say('clank', 600);
    p.say('bubble', 1200, 2100, 3000, 3900);
    p.say('pop', ...range(8, (index) => 4600 + index * 190));
    p.voice('smack', 6900);
    p.voice('purr', 7100);
  }],
  show: { shapes: ['leaf', 'heart', 'drop'], colors: ['#f09a48', '#8fc04a', '#fff3c8', '#d9584e'] },
};
export default day;
