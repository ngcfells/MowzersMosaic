/** What If Cats and Dogs Had Opposable Thumbs Day: a paw with a thumb unscrews the tiles like lids; a cat opens the fridge, a dog throws its own ball, and they text. */
import { IN, OUT, SOFT, cover, dogSide, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

/** An arm from below, its paw closed round something with a thumb: 60 wide and `long`. */
const thumb = (long: number): string => {
  const { fur, line } = catCoat(0);
  return svg(`0 0 60 ${long}`, `<path d="M17 ${long} V44 C8 34 8 10 18 8 C20 2 28 2 30 7 C34 2 42 4 42 11 C48 12 48 22 46 32 C45 38 44 42 43 46 V${long} Z" fill="${fur}" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 9 V20 M30 8 V20 M42 12 V22" stroke="${line}" stroke-width="2" stroke-linecap="round"/><path d="M17 40 C4 38 -2 26 2 18 C6 13 12 17 13 23 C14 28 18 30 22 30" fill="${fur}" stroke="${line}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`);
};
const bubble = (inner: string, right: boolean): string => svg('0 0 100 56', `<path d="M12 3 H88 Q97 3 97 12 V34 Q97 43 88 43 H${right ? 84 : 34} L${right ? 90 : 10} 54 L${right ? 66 : 16} 43 H12 Q3 43 3 34 V12 Q3 3 12 3 Z" fill="${right ? '#5c9af0' : '#ffffff'}" stroke="#24304a" stroke-width="2.6" stroke-linejoin="round"/>${inner}`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, bottom } = b.box;
    const lids = ['#e0553a', '#f0b03a', '#4c9ad4', '#5cae5c'];
    // Four rounds: whatever is due turns with the paw that turns.
    const turns = [900, 1750, 2500, 3150, 3700];
    const spots = [[0.3, 0.3], [0.7, 0.46], [0.32, 0.64], [0.72, 0.78], [0.5, 0.12]].map(([x, y]) => ({ x: b.box.left + x! * width, y: b.box.top + y! * b.box.height }));
    const quick = (index: number) => 1 - index * 0.1;
    for (const tile of b.tiles) {
      const spot = spots.reduce((one, two, index) => (Math.hypot(two.x - tile.x, two.y - tile.y) < Math.hypot(spots[one]!.x - tile.x, spots[one]!.y - tile.y) ? index : one), 0);
      const own = turns[spot]!;
      const far = Math.hypot(spots[spot]!.x - tile.x, spots[spot]!.y - tile.y) / width;
      const pop = 150 + b.random() * 450;
      const lid = cover(tile, `inset:3%;border-radius:50%;background:${lids[(tile.row + tile.col * 3) % 4]};box-shadow:inset 0 0 0 ${(b.size * 0.08).toFixed(1)}px #ffffff66, 0 0 0 1.5px #3a2a24`, '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M9 15 H21" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg>');
      track(lid, [[pop, { s: 0 }, OUT], [pop + 260, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[pop + 40, { o: 1 }], [pop + 240, { o: 0 }]]);
      const step = 190 * quick(spot);
      const late = far * 260;
      track(tile.el, [[own + late, { r: 0 }, SOFT], [own + late + step, { r: -110 }], [own + late + step * 1.3, {}, SOFT], [own + late + step * 2.3, { r: -220, s: 1.08 }], [own + late + step * 2.6, {}, IN], [own + late + step * 2.6 + 520, { x: spots[spot]!.x - tile.x, y: b.view.height - tile.y + 60, r: -420, s: 0.6 }]]);
    }
    const thick = Math.min(width * 0.26, 96);
    const long = b.view.height * 1.2;
    const arm = b.prop(thumb(Math.round((long / thick) * 60)), b.mid.x, bottom + long / 2, thick, long);
    arm.style.zIndex = '6';
    arm.style.transformOrigin = `50% ${thick * 0.35}px`;
    const place = ({ x, y }: { x: number; y: number }) => ({ x: x - b.mid.x, y: y - bottom - thick * 0.35 });
    track(arm, [[550, { y: 0, x: place(spots[0]!).x }, OUT], ...spots.flatMap((spot, index): Key[] => {
      const at = turns[index]!;
      const step = 190 * quick(index);
      return [[at - 60, { ...place(spot), r: 14, s: 1 }], [at, { s: 0.92 }, SOFT], [at + step, { r: -22 }], [at + step * 1.3, { r: 14 }, SOFT], [at + step * 2.3, { r: -22 }], [at + step * 2.6, { r: 0, s: 1 }, SOFT]];
    }), [4900, { x: 0, y: b.view.height * 0.3 }]]);
    for (const at of turns) {
      b.say('squeak', at + 60, at + 330);
      b.say('pop', at + 520);
    }
    b.say('rattle', 4300);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#cfe9e3, #f3f0d9)');
    const [w, h] = [p.width, p.room];
    p.prop('', w / 2, w, h * 0.15).style.background = 'repeating-linear-gradient(90deg, #d9b58a 0 40px, #cfa878 40px 80px)';
    const foot = p.floor - h * 0.08;
    const phone = w < h * 1.2;
    const tall = Math.min(h * (phone ? 0.4 : 0.56), w * 0.9);
    const fridgeW = tall * 0.5;
    // Left: a fridge, and somebody who can.
    const fx = phone ? w * 0.23 : w * 0.25;
    p.prop(svg('0 0 60 120', '<path d="M4 2 H56 V116 H4 Z" fill="#dfeaf0" stroke="#3a4a58" stroke-width="2.6"/><path d="M8 8 H52 V110 H8 Z" fill="#fffbe6"/><path d="M8 34 H52 M8 60 H52 M8 86 H52" stroke="#a9bcc8" stroke-width="2.4"/><path d="M12 33 l4 -12 h10 l4 12 Z" fill="#f0c04a" stroke="#8a6414" stroke-width="1.4"/><path d="M36 33 v-13 h4 v-5 h5 v5 h4 v13 Z" fill="#ffffff" stroke="#5c7080" stroke-width="1.4"/><path d="M12 54 C18 44 30 46 34 54 L42 48 V60 L34 55 C28 62 18 62 12 54 Z" fill="#7ab4d4" stroke="#24506b" stroke-width="1.4"/><path d="M14 85 v-14 h14 v14 Z M34 85 v-10 h14 v10 Z" fill="#e0705c" stroke="#7a2418" stroke-width="1.4"/><path d="M10 116 v3 M50 116 v3" stroke="#3a4a58" stroke-width="5"/>'), fx, fridgeW, tall, foot - (phone ? h * 0 : 0));
    const door = p.prop(svg('0 0 60 120', '<path d="M4 2 H56 V116 H4 Z" fill="#8fd0c4" stroke="#24504a" stroke-width="2.6"/><path d="M4 40 H56" stroke="#24504a" stroke-width="2.4"/><path d="M48 22 V34 M48 48 V66" stroke="#24504a" stroke-width="4.6" stroke-linecap="round"/><path d="M14 14 l6 6 M20 14 l-6 6" stroke="#fff" stroke-width="2.4"/>'), fx, fridgeW, tall, foot);
    door.style.transformOrigin = '7% 50%';
    track(door, [[1500, { ry: 0 }, SOFT], [2100, { ry: -105 }]]);
    const catTall = tall * 0.58;
    const catX = fx + fridgeW * (phone ? 0.68 : 0.95);
    const cat = p.cat(0, catX, catTall, foot + h * 0.03);
    track(cat, [[300, { x: -w * 0.6 }, OUT], [900, { x: 0 }], [1300, {}, SOFT], [1500, { r: -9 }], [2100, { r: 7 }, SOFT], [2400, { r: 0 }], [5000, {}, SOFT], [5200, { r: 4 }], ...range(12, (beat): Key => [5400 + beat * 160, { r: beat % 2 ? 3 : 4.5 }]), [7500, { r: 0 }, OUT], ...range(6, (beat): Key => [7700 + beat * 180, { y: beat % 2 ? 0 : -catTall * 0.06 }, SOFT])]);
    const paw = svg('0 0 60 44', '<path d="M2 30 C10 16 26 14 34 16 C40 10 50 12 50 18 C58 20 58 32 50 34 C44 40 30 42 22 40 C12 42 4 40 2 30 Z" fill="#e8964a" stroke="#6b3a16" stroke-width="2.6" stroke-linejoin="round"/><path d="M36 16 C32 8 36 1 41 3 C46 5 44 12 46 16" fill="#e8964a" stroke="#6b3a16" stroke-width="2.6" stroke-linejoin="round"/>');
    const hand = p.prop(paw.replace('<svg ', '<svg style="transform:scaleX(-1)" '), catX - catTall * 0.34, catTall * 0.34, catTall * 0.25, foot - catTall * 0.33);
    track(hand, [[1000, { s: 0, x: catTall * 0.2 }, OUT], [1300, { s: 1, x: 0 }], [1500, {}, SOFT], [2100, { x: catTall * 0.1, y: -catTall * 0.12 }], [2400, { y: 0, x: catTall * 0.14 }]]);
    const fish = p.prop(svg('0 0 60 30', '<path d="M4 15 C14 2 36 2 44 14 L57 4 V26 L44 16 C36 28 14 28 4 15 Z" fill="#7ab4d4" stroke="#24506b" stroke-width="2.4" stroke-linejoin="round"/><circle cx="14" cy="13" r="2" fill="#17120f"/>'), fx, fridgeW * 0.56, fridgeW * 0.28, foot - tall * 0.48);
    track(fish, [[2300, { o: 0 }], [2310, { o: 1 }, OUT], [2800, { x: (catX - fx) * 0.7, y: -tall * 0.3, r: -40 }, IN], [3150, { x: catX - fx, y: tall * 0.48 - catTall * 0.56, s: 0.6 }], [3200, { s: 0 }]]);
    // Right: a dog and a ball, and nobody else needed.
    const dogW = Math.min(w * 0.33, h * 0.42);
    const dogX = w * (phone ? 0.8 : 0.74);
    const dogFoot = foot + h * 0.03;
    const dog = p.prop(dogSide(1).replace('<svg ', '<svg style="transform:scaleX(-1)" '), dogX, dogW, dogW * 0.6, dogFoot);
    const wall = w - dogW * 0.12;
    const throws = [2600, 3700];
    track(dog, [[400, { x: w * 0.6 }, OUT], [1000, { x: 0 }], ...throws.flatMap((at): Key[] => [[at - 260, {}, SOFT], [at - 60, { r: 12 }, OUT], [at + 60, { r: -8 }], [at + 420, { r: 0, y: 0 }, OUT], [at + 620, { y: -h * 0.09 }, IN], [at + 820, { y: 0 }]]), [5000, {}, SOFT], ...range(12, (beat): Key => [5400 + beat * 160, { r: beat % 2 ? -2 : -3.5 }]), [7500, { r: 0 }], ...range(6, (beat): Key => [7750 + beat * 180, { y: beat % 2 ? 0 : -dogW * 0.05 }, SOFT])]);
    const ballSize = dogW * 0.15;
    const mouth = { x: dogX - dogW * 0.38, y: dogFoot - dogW * 0.33 };
    const ball = p.prop('<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="#d4e84a" stroke="#6b7a14" stroke-width="2"/><path d="M5 7 C12 12 12 20 6 25 M25 6 C18 12 18 19 25 24" fill="none" stroke="#ffffff" stroke-width="2.4"/></svg>', mouth.x, ballSize, ballSize, mouth.y + ballSize / 2);
    track(ball, [[1000, { o: 0 }], [1010, { o: 1 }], ...throws.flatMap((at): Key[] => [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 260, { x: (wall - mouth.x) * 0.6, y: -h * 0.3, r: 200 }, IN], [at + 480, { x: wall - mouth.x, y: -h * 0.22, r: 400 }], [at + 740, { x: 0, y: -h * 0.09, r: 0 }], [at + 820, { y: 0 }]])]);
    p.say('pop', ...throws);
    p.say('hop', ...throws.map((at) => at + 480));
    p.say('chomp', ...throws.map((at) => at + 740));
    // And both of them have a phone.
    const set = '<svg viewBox="0 0 30 50" aria-hidden="true"><rect x="2" y="2" width="26" height="46" rx="5" fill="#24304a" stroke="#101626" stroke-width="2"/><rect x="5" y="7" width="20" height="34" rx="1.5" fill="#9fe0ff"/></svg>';
    for (const [x, y, turn] of [[catX + catTall * 0.22, foot - catTall * 0.28, 12], [mouth.x - dogW * 0.02, mouth.y + dogW * 0.18, -12]] as const) {
      const one = p.prop(set, x, catTall * 0.17, catTall * 0.28, y);
      track(one, [[4850, { s: 0, r: turn * 6 }, OUT], [5200, { s: 1, r: turn }]]);
    }
    const talk: readonly [number, boolean, string][] = [
      [5500, false, '<path d="M22 24 C32 12 50 12 58 23 L70 14 V34 L58 25 C50 35 32 35 22 24 Z" fill="#7ab4d4" stroke="#24506b" stroke-width="2.4" stroke-linejoin="round"/><circle cx="33" cy="21" r="2" fill="#17120f"/><path d="M80 14 V25 M80 32 v1" stroke="#24304a" stroke-width="4" stroke-linecap="round"/>'],
      [6300, true, '<circle cx="36" cy="23" r="13" fill="#d4e84a" stroke="#6b7a14" stroke-width="2.4"/><path d="M27 14 C33 19 33 28 28 33 M46 14 C40 19 40 28 45 32" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M62 14 V25 M62 32 v1 M74 14 V25 M74 32 v1" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'],
      [7100, false, '<path d="M30 34 V20 H38 C38 14 40 9 44 9 C49 9 48 15 47 19 H58 C63 19 63 24 60 25 C63 27 61 31 58 31 C59 34 57 36 54 36 H38 Z M22 20 H29 V36 H22 Z" fill="#f0b03a" stroke="#7a5414" stroke-width="2.4" stroke-linejoin="round"/>'],
    ];
    const says = Math.min(w * 0.34, h * 0.36);
    for (const [index, [at, right, inner]] of talk.entries()) {
      const y = foot - tall * (phone ? 1.08 : 1.02) + index * says * 0.12;
      const one = p.prop(bubble(inner, right), right ? dogX : index ? catX + says * 0.2 : catX, says, says * 0.56, index === 2 ? y - says * 0.48 : right ? foot - dogW * 0.7 : phone ? foot - catTall * 1.12 : foot - catTall * 1.08);
      one.style.transformOrigin = right ? '80% 100%' : '15% 100%';
      track(one, [[at, { s: 0 }, OUT], [at + 200, { s: 1.08 }, SOFT], [at + 300, { s: 1 }], ...(index === 0 ? [[7000, {}, SOFT], [7150, { o: 0 }]] as Key[] : [])]);
      p.say('pop', at);
      p.say('rattle', at - 350);
    }
    p.say('servo', 1550);
    p.voice('meow3', 2200);
    p.say('chomp', 3150);
  }],
  show: { shapes: ['paw', 'fish', 'bone'], colors: ['#f0b03a', '#5c9af0', '#d4e84a', '#8fd0c4'] },
};
export default day;
