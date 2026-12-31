/** Italian Cat Day: cats nap on old columns, stretch, and the ruins come down drum by drum; one plate of spaghetti with anchovies in a piazza at noon, and a cat from every door. */
import { catCoat, catHold, catSitSvg } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';
import { IN, OUT, SOFT, cover, curledCat, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const DRUM = '<svg viewBox="0 0 30 30" preserveAspectRatio="none" aria-hidden="true"><rect width="30" height="30" fill="#e8dcc4"/><path d="M5 0 V30 M12 0 V30 M19 0 V30 M26 0 V30" stroke="#c4b18c" stroke-width="2.4"/><path d="M0 29 H30" stroke="#a5906a" stroke-width="2"/></svg>';

/** An anchovy, 30 long, its nose to the right. */
const anchovy = (x: number, y: number, turn: number): string =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-10 0 C-4 -5 8 -5 15 0 C8 4.4 -4 4.4 -10 0 L-16 -4 L-14.4 0 L-16 4 Z" fill="#c3d3de" stroke="#33485a" stroke-width="1.4" stroke-linejoin="round"/><path d="M-9 -0.6 C-3 -4 7 -4 13 -1 C6 -1.6 -2 -1.6 -9 -0.6 Z" fill="#54748c"/><circle cx="10.6" cy="-0.2" r="1.1" fill="#1d2a34"/></g>`;
/** A heap of spaghetti with anchovies on top, on a plate of 100 x 36; it stands out above that (owner, 2026-12-31). */
const HEAP = 'M15 20 C13 10 22 7 27 1 C31 -7 41 -13 51 -13 C62 -13 70 -6 74 2 C80 7 87 11 85 20 C78 28 22 28 15 20 Z';
const SPAGHETTI = svg('0 0 100 36', `<ellipse cx="50" cy="20" rx="48" ry="14" fill="#ffffff" stroke="#5a7a94" stroke-width="2.4"/><ellipse cx="50" cy="19" rx="39" ry="9.6" fill="#eef3f6" stroke="#a9c0d0" stroke-width="1.6"/><path d="${HEAP}" fill="#f6d274" stroke="#9a6a1c" stroke-width="2" stroke-linejoin="round"/><g fill="none" stroke="#c8922c" stroke-width="1.5" stroke-linecap="round"><path d="M19 19 C24 10 38 10 42 19 M23 21 C28 14 35 14 38 22 M44 23 C44 12 60 10 64 21 M49 23 C50 16 57 15 59 23 M66 20 C67 11 78 10 81 18 M71 21 C72 16 76 15 78 20 M28 7 C36 0 46 2 48 9 M33 9 C38 4 43 6 44 11 M52 7 C56 -1 68 0 72 8 M57 8 C60 3 65 4 67 9 M38 -5 C45 -10 57 -10 63 -4 M42 -2 C48 -6 55 -6 59 -1 M24 13 C32 8 44 14 52 11 C60 8 70 14 77 11"/></g><path d="M12 21 C8 23 10 27 16 26 C20 25 21 28 26 28 M88 20 C92 23 89 26 83 26" fill="none" stroke="#9a6a1c" stroke-width="3.6" stroke-linecap="round"/><path d="M12 21 C8 23 10 27 16 26 C20 25 21 28 26 28 M88 20 C92 23 89 26 83 26" fill="none" stroke="#f6d274" stroke-width="2" stroke-linecap="round"/>${anchovy(33, 8, -24)}${anchovy(67, 6, 200)}${anchovy(50, 14, 8)}${anchovy(51, -7, -10)}<g fill="#4f9a48"><circle cx="40" cy="1" r="1.5"/><circle cx="60" cy="0" r="1.4"/><circle cx="28" cy="16" r="1.5"/><circle cx="72" cy="15" r="1.5"/><circle cx="47" cy="5" r="1.3"/></g>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height, left, top, bottom } = b.box;
    const pillars = Math.max(2, Math.min(4, Math.floor(b.cols / 2)));
    const wide = width / pillars;
    // The columns end below the day's name, so that those who sleep on them are seen.
    const head = top + Math.min(134, height * 0.28);
    const falls = (index: number) => 2000 + index * 480;
    for (const tile of b.tiles) {
      const index = Math.min(pillars - 1, Math.floor((tile.x - left) / wide));
      const mid = left + (index + 0.5) * wide;
      const stone = cover(tile, 'inset:-1px', DRUM);
      const turn = 150 + tile.row * 30 + b.random() * 200;
      track(stone, [[turn, { o: 0 }], [turn + 260, { o: 1 }]]);
      if (tile.y < head) {
        track(tile.el, [[turn + 200, { o: 1 }, IN], [turn + 460, { y: b.size, r: 20, o: 0 }]]);
        continue;
      }
      const slim = (tile.x - mid) * -0.28;
      // It leans as one, and then comes apart on the way down, the top going farthest.
      const up = (bottom - tile.y) / height;
      const at = falls(index);
      const side = index % 2 ? -1 : 1;
      const lean = (deg: number) => ({ x: slim + side * Math.sin((deg * Math.PI) / 180) * up * height, y: (1 - Math.cos((deg * Math.PI) / 180)) * up * height, r: side * deg });
      const lies = b.size * 0.5 * b.random();
      track(tile.el, [[700, { x: 0 }, SOFT], [1100, { x: slim }], [at, {}, SOFT], [at + 180, lean(3), SOFT], [at + 320, lean(1.5), IN], [at + 620, lean(20 + up * 8), IN], [at + 900 + up * 60, { x: slim + side * up * height * 0.62, y: up * height - b.size * 0.5 - lies, r: side * (90 + b.random() * 120) }, OUT], [at + 1000 + up * 60, { y: up * height - b.size * 0.9 - lies }, IN], [at + 1100 + up * 60, { y: up * height - b.size * 0.5 - lies }], [4650, {}, IN], [5350, { y: up * height + b.view.height - bottom + b.size * 2 }]]);
    }
    range(pillars, (index) => {
      const mid = left + (index + 0.5) * wide;
      const at = falls(index);
      const cap = b.prop('<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H98 V10 H92 L84 22 H16 L8 10 H2 Z" fill="#f3e9d2" stroke="#a5906a" stroke-width="2.4" stroke-linejoin="round"/></svg>', mid, head + 4, wide * 0.94, wide * 0.2);
      const size = wide * 0.86;
      const nap = b.prop(curledCat([0, 1, 5, 3][index]!), mid, head - size * 0.24 + 2, size, size * 0.5);
      const awake = b.prop(sideSvg([0, 1, 5, 3][index]!), mid, head - size * 0.28 + 2, size, size * 0.6);
      const side = index % 2 ? -1 : 1;
      const drops = side * height * 0.6;
      track(cap, [[300, { o: 0, y: -20 }, OUT], [700, { o: 1, y: 0 }], [at, {}, SOFT], [at + 320, { x: side * height * 0.026 }, IN], [at + 620, { x: side * height * 0.44, y: height * 0.12, r: side * 26 }, IN], [at + 960, { x: drops, y: (bottom - head) * 0.96, r: side * 160 }], [4650, {}, IN], [5350, { y: b.view.height }]]);
      const wakes = at - 420;
      track(nap, [[500, { o: 0, s: 0.6 }, OUT], [850, { o: 1, s: 1 }], ...range(Math.max(1, Math.floor((wakes - 900) / 420)), (beat): Key => [920 + beat * 420, { sy: beat % 2 ? 1.06 : 0.97 }, SOFT]), [wakes, { sy: 1 }], [wakes + 1, { o: 0 }]]);
      // A good long stretch, a push with the hind legs, and it is somewhere else.
      track(awake, [[wakes, { o: 0, sx: 0.8 }], [wakes + 1, { o: 1 }, OUT], [wakes + 260, { sx: 1.2, sy: 0.8 }], [wakes + 420, { sx: 1, sy: 1 }, OUT], [wakes + 760, { x: -side * wide * 0.5, y: -b.view.height * 0.12, r: -side * 14 }, IN], [wakes + 1250, { x: -side * b.view.width, y: b.view.height * 0.1 }], [wakes + 1260, { o: 0 }]]);
      b.say('rumble', at + 500);
      b.say('thud', at + 950);
      b.voice((['meow', 'meow2', 'trill1', 'meow3'] as const)[index]!, wakes + 60);
    });
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#7cc0ea, #cfeaf6)');
    const [w, h] = [p.width, p.room];
    const ground = p.floor - h * 0.26;
    const count = Math.max(4, Math.min(9, Math.round(w / 95)));
    const each = w / count;
    const tall = h * 0.52;
    const paints = [4, 0, 1, 5, 3, 2, 6, 0, 4];
    const square = p.prop('', w / 2, w, h * 0.27);
    square.style.background = 'repeating-linear-gradient(90deg, #00000010 0 2px, transparent 2px 46px), linear-gradient(#e8cfa0, #d9b67c)';
    range(count, (index) => {
      const x = each * (index + 0.5);
      const wall = ['#e8a878', '#f3d08a', '#d98a6a', '#f0e0c0'][index % 4]!;
      const high = tall * (0.86 + ((index * 7) % 5) * 0.05);
      p.prop(`<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 V12 H100 V200 Z" fill="${wall}"/><path d="M-4 12 L6 0 H94 L104 12 Z" fill="#b5532f"/><path d="M34 200 V140 C34 122 66 122 66 140 V200 Z" fill="#33211a"/><g fill="#3f8a6a" stroke="#24503c" stroke-width="1.4"><path d="M18 44 h14 v40 h-14 Z M68 44 h14 v40 h-14 Z"/></g><path d="M32 44 h36 v40 h-36 Z" fill="#5c7f94"/><path d="M50 44 v40" stroke="#f6ead0" stroke-width="3"/><path d="M14 92 h72" stroke="#6b3a24" stroke-width="4"/></svg>`, x, each + 1, high, ground + 1);
    });
    // The fountain, in the middle of everything.
    const fount = Math.min(h * 0.36, w * 0.36);
    const middle = w * 0.5;
    p.prop(svg('0 0 120 110', '<path d="M54 90 V30 H66 V90 Z" fill="#d6dade" stroke="#6b747b" stroke-width="2.4"/><path d="M32 40 C40 56 80 56 88 40 Z" fill="#eceff1" stroke="#6b747b" stroke-width="2.4"/><path d="M4 84 H116 L108 106 H12 Z" fill="#eceff1" stroke="#6b747b" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="60" cy="84" rx="54" ry="6" fill="#7cc6e0" stroke="#6b747b" stroke-width="2"/>'), middle, fount, fount * 0.92, ground + h * 0.05);
    const water = p.prop(svg('0 0 120 110', '<g fill="none" stroke="#d6f2fb" stroke-width="4" stroke-linecap="round"><path d="M60 30 C58 4 40 4 38 38 M60 30 C62 4 80 4 82 38 M34 44 C22 50 20 66 20 82 M86 44 C98 50 100 66 100 82 M60 30 V10"/></g>'), middle, fount, fount * 0.92, ground + h * 0.05);
    track(water, range(20, (beat): Key => [beat * 400, { sy: beat % 2 ? 1.05 : 0.96, sx: beat % 2 ? 0.97 : 1.03 }, SOFT]));
    const dish = { x: middle, foot: p.floor - h * 0.06 };
    const plate = Math.min(w * 0.32, h * 0.36);
    const saucer = p.prop(SPAGHETTI, dish.x, plate, plate * 0.36, dish.foot + h * 0.02);
    // It is put down, and there is a small sound.
    track(saucer, [[2500, { y: -h * 0.24, o: 0 }], [2510, { o: 1 }, IN], [2900, { y: 0 }], [3000, { r: 4 }], [3100, { r: -3 }], [3200, { r: 0 }]]);
    const ride = Math.min(w * 0.3, h * 0.34);
    const scooter = p.prop(svg('0 0 120 100', '<circle cx="24" cy="84" r="14" fill="#2b2b30"/><circle cx="24" cy="84" r="6" fill="#c4ced4"/><circle cx="96" cy="84" r="14" fill="#2b2b30"/><circle cx="96" cy="84" r="6" fill="#c4ced4"/><path d="M6 76 C6 54 30 50 46 56 C52 72 60 76 72 76 L82 32 H92 L98 62 C104 66 108 74 104 80 H80 C74 84 50 84 40 80 C36 68 16 66 10 80 Z" fill="#e0453a" stroke="#5c140e" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 50 H50" stroke="#33211a" stroke-width="8" stroke-linecap="round"/><path d="M80 30 L96 24" stroke="#33211a" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="36" r="5" fill="#fff3b8" stroke="#5c140e" stroke-width="2"/>') + `<div style="position:absolute;left:22%;top:-24%;width:50%;height:76%">${dressedCat(1, catHold(catCoat(1), '', [[1, [49, 44]]]), 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`, 0, ride, ride * 0.84, p.floor - h * 0.12);
    track(scooter, [[600, { x: -ride }, 'linear'], ...range(12, (beat): Key => [700 + beat * 130, { x: -ride + ((beat + 1) / 13) * (w + ride * 2), y: beat % 2 ? -3 : 0 }]), [2290, { x: w + ride }]]);
    const small = Math.min(w * 0.19, h * 0.2);
    // From every door, at the same time, as if by chance.
    range(count, (index) => {
      const x = each * (index + 0.5);
      // Nobody comes out of the door behind the fountain.
      if (Math.abs(x - middle) < fount * 0.3) return;
      const side = x < middle ? 1 : -1;
      const spread = (index - (count - 1) / 2) / Math.max(1, (count - 1) / 2);
      const seat = { x: dish.x + spread * Math.max(plate * 1.05, count * small * 0.36) + side * -small * 0.1, y: dish.foot - Math.sqrt(Math.max(0, 1 - spread * spread)) * h * 0.02 + Math.abs(spread) * h * 0.03 - h * 0.05 - ground };
      const cat = p.prop(catSitSvg(paints[index]!, 'calm'), x, small * 1.35 * SITTING, small * 1.35, ground);
      const at = 3150 + ((index * 3) % 5) * 90;
      const hops = 7;
      track(cat, [[at, { s: 0.3, o: 0 }], [at + 30, { o: 1 }, OUT], [at + 350, { s: 0.6, y: -h * 0.01 }], [at + 750, { s: 0.6 }], ...range(hops, (step): Key => { const part = (step + 1) / hops; return [at + 850 + step * 150, { x: (seat.x - x) * part, y: seat.y * part - (step % 2 ? 0 : h * 0.02), s: 0.6 + part * 0.4, r: step % 2 ? 4 : -4 }, SOFT]; }), [at + 2000, { x: seat.x - x, y: seat.y, r: 0 }], ...range(12, (beat): Key => [at + 2150 + beat * 170, { y: seat.y + (beat % 2 ? small * 0.05 : 0), r: -spread * 10 }, SOFT])]);
    });
    // The plate is in front of them.
    saucer.parentElement!.append(saucer);
    p.say('rattle', 700, 1100, 1500, 1900);
    p.say('honk', 1300);
    p.say('splash', 200);
    p.say('coin', 2900);
    p.voice('meow', 3300);
    p.voice('meow4', 3700);
    p.voice('smack', 5500);
    p.voice('purr', 6000);
  }],
  show: { shapes: ['heart', 'drop', 'star'], colors: ['#5cae6a', '#ffffff', '#e0453a', '#f3d08a'] },
};
export default day;
