/** Eid al-Fitr: doors open along a white street and the tiles go visiting; children in new clothes on a swing, and the sweets go up and down with them. */
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const GIFTS = ['#2f8a7a', '#e0a53a', '#b54a6b', '#4a7ab5'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const street = b.prop('', b.mid.x, b.mid.y, width, height, true);
    street.style.cssText += ';border-radius:6px;background:linear-gradient(90deg, #f3e3c4, #fbf1dc 50%, #f3e3c4)';
    track(street, [[200, { o: 0 }], [700, { o: 1 }], [4900, {}, SOFT], [5450, { o: 0 }]]);
    const rows = 3;
    const wide = width * 0.36;
    const tall = Math.min(height / rows * 0.82, wide * 1.5);
    const homes = range(rows * 2, (index) => {
      const right = index % 2 === 1;
      const row = Math.floor(index / 2);
      const foot = top + (height / rows) * (row + 0.94);
      return { x: right ? left + width - wide * 0.56 : left + wide * 0.56, foot, door: { x: right ? left + width - wide * 0.56 : left + wide * 0.56, y: foot - tall * 0.17 }, open: 1000 + index * 160 };
    });
    for (const [index, { x, foot, open }] of homes.entries()) {
      const house = b.prop(svg('0 0 80 110', `<path d="M4 110 V26 H76 V110 Z" fill="#ffffff" stroke="#c4a578" stroke-width="2.4"/><path d="M1 20 H79 V28 H1 Z" fill="#ffffff" stroke="#c4a578" stroke-width="2.4"/><path d="M26 20 C26 2 54 2 54 20 Z" fill="${GIFTS[index % 4]}" stroke="#8a6b3a" stroke-width="2"/><path d="M14 58 V46 C14 38 26 38 26 46 V58 Z M54 58 V46 C54 38 66 38 66 46 V58 Z" fill="#ffe08a" stroke="#c4a578" stroke-width="2"/><path d="M28 110 V80 C28 66 52 66 52 80 V110 Z" fill="#ffe9b0" stroke="#c4a578" stroke-width="2.4"/>`).replace('<svg ', '<svg preserveAspectRatio="none" '), x, foot - tall / 2, wide, tall);
      track(house, [[350 + index * 70, { o: 0, y: 14 }, OUT], [800 + index * 70, { o: 1, y: 0 }], [4700, {}, SOFT], [5250, { o: 0 }]]);
      for (const side of [-1, 1]) {
        const leaf = b.prop(`<div style="position:absolute;inset:0;background:${GIFTS[(index + 1) % 4]};border:1.5px solid #6b5230;box-sizing:border-box;border-radius:${side < 0 ? '90% 0 0 0' : '0 90% 0 0'}"></div>`, x + side * wide * 0.075, foot - tall * 0.18, wide * 0.15, tall * 0.36);
        leaf.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%';
        track(leaf, [[350 + index * 70, { o: 0, y: 14 }, OUT], [800 + index * 70, { o: 1, y: 0 }], [open + 200, { ry: 0 }, SOFT], [open + 650, { ry: side * 100 }], [4650, { o: 1 }], [4800, { o: 0 }]]);
      }
      b.say('tok', open + 220);
    }
    for (const [index, tile] of b.tiles.entries()) {
      const color = GIFTS[(tile.row + tile.col * 3) % 4]!;
      const parcel = cover(tile, `inset:9%;border-radius:12%;background:${color};box-shadow:0 0 0 1.2px #00000033`, '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 0 V30 M0 15 H30" stroke="#fff3c4" stroke-width="3.4"/><path d="M15 15 C8 5 4 12 15 15 C26 12 22 5 15 15" fill="none" stroke="#fff3c4" stroke-width="2.6"/></svg>');
      const turn = 250 + b.random() * 450;
      track(parcel, [[turn, { s: 0 }, OUT], [turn + 260, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[turn + 40, { o: 1 }], [turn + 240, { o: 0 }]]);
      tile.el.style.zIndex = '4';
      // In at the nearest door; out again after a while, over the street, and in at another.
      const near = homes.reduce((one, two, own) => (Math.hypot(two.door.x - tile.x, two.door.y - tile.y) < Math.hypot(homes[one]!.door.x - tile.x, homes[one]!.door.y - tile.y) ? own : one), 0);
      const place = (home: number) => ({ x: homes[home]!.door.x - tile.x, y: homes[home]!.door.y - tile.y });
      const go = homes[near]!.open + 600 + b.random() * 800;
      const keys: Key[] = [[go, { x: 0, y: 0 }, SOFT], [go + 480, { ...place(near), s: 0.42 }], [go + 560, { s: 0.25, o: 0 }]];
      if (index % 3 === 0) {
        const other = near % 2 ? near - 1 : near + 1;
        const next = index % 2 ? other : (near + 2) % homes.length;
        const back = Math.max(go + 700, 2900) + b.random() * 700;
        const half = { x: (place(near).x + place(next).x) / 2, y: (place(near).y + place(next).y) / 2 - b.size * 0.6 };
        keys.push([back, {}], [back + 60, { o: 1, s: 0.42 }, SOFT], [back + 420, { ...half, s: 0.56 }, SOFT], [back + 780, { ...place(next), s: 0.42 }], [back + 860, { o: 0 }]);
      }
      track(tile.el, keys);
    }
    b.say('swish', 1900, 2500, 3300, 3700);
    b.say('jingle', 3000);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#aee0ee, #fbeed0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V52 H40 V34 C40 18 72 18 72 34 V52 H120 V40 H168 V52 H250 V30 C250 8 296 8 296 30 V52 H340 V42 H400 V100 Z" fill="#ffffff"/><path d="M52 60 h8 v14 h-8 Z M134 56 h8 v12 h-8 Z M150 56 h8 v12 h-8 Z M268 58 h10 v16 h-10 Z M356 58 h8 v12 h-8 Z M376 58 h8 v12 h-8 Z" fill="#f3d9a0"/></svg>', mid, w, h * 0.42, p.floor - h * 0.06);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V30 C100 10 300 10 400 30 V100 Z" fill="#94c97a"/></svg>', mid, w, h * 0.26);
    const foot = p.floor - h * 0.12;
    // The tree with the bough that the swing hangs from.
    const tree = Math.min(w * 1.05, h * 1.15);
    const high = h * 0.9;
    p.prop('<svg viewBox="0 0 200 180" preserveAspectRatio="none" aria-hidden="true"><path d="M22 180 C28 130 24 90 26 52 C60 44 110 40 176 42 L176 34 C120 30 70 30 40 32 L36 10 H24 L20 40 C16 90 16 140 6 180 Z" fill="#9a6b44" stroke="#5c3a1c" stroke-width="1.6" stroke-linejoin="round"/><g fill="#5cae5c" stroke="#2f7a3a" stroke-width="1.2"><ellipse cx="24" cy="18" rx="34" ry="20"/><ellipse cx="76" cy="16" rx="36" ry="17"/><ellipse cx="134" cy="18" rx="36" ry="17"/><ellipse cx="178" cy="28" rx="24" ry="14"/></g></svg>', mid, tree, high, foot + h * 0.03);
    const hang = foot + h * 0.03 - high * (142 / 180);
    const size = Math.min(h * 0.25, w * 0.21);
    const rope = foot - h * 0.07 - hang;
    const seat = size * 2;
    const x = mid + tree * 0.08;
    // Everything on the seat is one piece that swings from the bough.
    const DRESS = '<path d="M14 34 C20 38 30 38 36 34 L42 60 H8 Z" fill="#b54a6b" stroke="#6b1c38" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 54 H40" stroke="#ffd98a" stroke-width="3" stroke-dasharray="2 2.6"/><path d="M20 37 L25 43 L30 37" fill="none" stroke="#ffd98a" stroke-width="2"/>';
    const SHIRT = '<path d="M14 34 C20 38 30 38 36 34 L41 60 H9 Z" fill="#fffaf0" stroke="#8a7a5c" stroke-width="1.6" stroke-linejoin="round"/><path d="M25 38 V56" stroke="#2f8a7a" stroke-width="2.6"/><path d="M12 10 C14 2 36 2 38 10 Z" fill="#2f8a7a" stroke="#17443c" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 9 H37" stroke="#ffd98a" stroke-width="2"/>';
    const sit = (paint: number, extra: string) => catSitSvg(paint, 'happy').replace(/<\/svg>$/, `${extra}</svg>`);
    const swing = p.prop('', x, seat, rope, hang + rope);
    swing.style.transformOrigin = '50% 0';
    swing.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M5 0 V98 M95 0 V98" stroke="#c98a3c" stroke-width="1.8"/><path d="M5 0 V98 M95 0 V98" stroke="#7a4a1c" stroke-width="1.8" stroke-dasharray="1 3"/></svg><div style="position:absolute;left:0;right:0;bottom:-6px;height:12px;border-radius:4px;background:#c98a3c;border:2px solid #7a4a1c;box-sizing:border-box"></div><div style="position:absolute;left:4%;bottom:5px;width:${size * 0.78}px;height:${size}px">${sit(4, DRESS)}</div><div style="position:absolute;right:4%;bottom:5px;width:${size * 0.78}px;height:${size}px">${sit(0, SHIRT)}</div><div style="position:absolute;left:50%;bottom:6px;width:${size * 0.5}px;height:${size * 0.36}px;margin-left:${-size * 0.25}px">${svg('0 0 60 42', '<path d="M4 24 H56 C52 38 44 40 30 40 C16 40 8 38 4 24 Z" fill="#4a7ab5" stroke="#1c3a5c" stroke-width="2.4" stroke-linejoin="round"/><g stroke="#7a4a1c" stroke-width="1.6"><circle cx="17" cy="19" r="7" fill="#f3d9a0"/><circle cx="43" cy="19" r="7" fill="#f3d9a0"/><circle cx="30" cy="18" r="7.5" fill="#fff3dc"/><circle cx="24" cy="9" r="6.5" fill="#e8b0c0"/><circle cx="37" cy="9" r="6.5" fill="#c4dca0"/></g>')}</div>`;
    const beat = 850;
    // Higher every time, and at the end it lets itself run out.
    const far = [0, 7, -9, 12, -14, 16, -16, 14, -11, 8, -5];
    track(swing, far.map((turn, index): Key => [500 + index * beat, { r: turn }, SOFT]));
    // Whoever is not on it has a hand for the sweets when they come by.
    const small = size * 0.9;
    const friend = p.cat(5, Math.max(small * 0.45, x - seat * 0.5 - small * 1.05), small, foot + h * 0.06, '<path d="M14 34 C20 38 30 38 36 34 L41 60 H9 Z" fill="#e0a53a" stroke="#7a5414" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 53 H39" stroke="#fffaf0" stroke-width="2.6"/>');
    track(friend, far.map((turn, index): Key => [500 + index * beat, { r: turn < 0 ? -6 : 3 }, SOFT]));
    const other = p.cat(2, Math.min(w - small * 0.45, x + seat * 0.5 + small * 1.05), small, foot + h * 0.06, '<path d="M14 34 C20 38 30 38 36 34 L41 60 H9 Z" fill="#4a7ab5" stroke="#1c3a5c" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 53 H39" stroke="#ffd98a" stroke-width="2.6"/>');
    track(other, far.map((turn, index): Key => [500 + index * beat, { r: turn > 0 ? 6 : -3 }, SOFT]));
    range(12, (index) => {
      const petal = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 C17 6 17 14 10 19 C3 14 3 6 10 1 Z" fill="#fff3f6" stroke="#f0b4c4" stroke-width="1"/></svg>', w * p.random(), 11, 11, hang + h * 0.05);
      const at = 1800 + index * 480;
      track(petal, [[at, { o: 0 }], [at + 150, { o: 1 }], [at + 2600, { y: h * 0.6, x: (p.random() - 0.5) * w * 0.3, r: 300 }], [at + 2700, { o: 0 }]]);
    });
    p.say('pluck', ...range(8, (index) => 1000 + index * beat));
    p.say('cheep', 1500, 3900, 6500);
    p.voice('kitten1', 3000, 1, 0.35);
    p.voice('purr', 7200);
  }],
  show: { calm: true, shapes: ['petal', 'spark', 'flower'], colors: ['#ffd98a', '#2f8a7a', '#b54a6b', '#ffffff'] },
};
export default day;
