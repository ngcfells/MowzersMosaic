/** Open an Umbrella Indoors Day: umbrellas open inside the board until the tiles have no room; one opened in a tidy room starts a long chain of accidents. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, sitShoulder } from '../../ui/pets';
import { dressedCat, SITTING } from '../../ui/season-kit';

/** An umbrella from above: eight panels in two colors. */
const fromAbove = (one: string, two: string): string => {
  const point = (index: number, far = 48) => `${(50 + far * Math.cos((index * Math.PI) / 4)).toFixed(1)} ${(50 + far * Math.sin((index * Math.PI) / 4)).toFixed(1)}`;
  return svg('0 0 100 100', `${range(8, (index) => `<path d="M50 50 L${point(index)} Q${point(index + 0.5, 41)} ${point(index + 1)} Z" fill="${index % 2 ? one : two}" stroke="#2c2436" stroke-width="1.8" stroke-linejoin="round"/>`).join('')}<circle cx="50" cy="50" r="4" fill="#2c2436"/>`);
};
const PAIRS = [['#e0485c', '#ffffff'], ['#3f8fd0', '#ffe08a'], ['#5cae5a', '#f3f0c8'], ['#8a5cc0', '#f3b0d0'], ['#f09a3a', '#ffffff'], ['#2fa8a0', '#d9f3ee'], ['#d95ca0', '#ffe9a0']] as const;

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height } = b.box;
    const big = Math.min(width * 0.56, height * 0.5);
    const places = [[0.5, 0.5], [0.22, 0.2], [0.8, 0.78], [0.8, 0.22], [0.2, 0.8], [0.5, 0.06], [0.5, 0.96]].map(([x, y], index) => ({ x: left + width * x!, y: top + height * y!, at: 650 + index * 370 }));
    for (const tile of b.tiles) {
      // Each one that opens near it pushes it a bit farther, and the last push is out.
      let [x, y] = [0, 0];
      const keys: Key[] = [[600, { x, y, r: 0 }]];
      const out = Math.atan2(tile.dy + b.random() - 0.5, tile.dx + b.random() - 0.5);
      let turn = 0;
      for (const place of places) {
        const [dx, dy] = [tile.x + x - place.x, tile.y + y - place.y];
        const near = Math.hypot(dx, dy);
        if (near > big * 0.55) continue;
        const angle = near < 2 ? out : Math.atan2(dy, dx);
        const push = big * 0.55 - near;
        x += Math.cos(angle) * push;
        y += Math.sin(angle) * push;
        turn += (b.random() - 0.5) * 60;
        keys.push([place.at, {}, OUT], [place.at + 280, { x, y, r: turn }]);
      }
      const gone = 3550 + b.random() * 250;
      keys.push([gone, {}, IN], [gone + 700, { x: Math.cos(out) * b.view.width * 0.85, y: Math.sin(out) * b.view.height * 0.85, r: turn + 260 }]);
      track(tile.el, keys);
    }
    for (const [index, place] of places.entries()) {
      const one = b.prop(fromAbove(PAIRS[index]![0], PAIRS[index]![1]), place.x, place.y, big);
      const away = 4350 + index * 60;
      track(one, [[place.at - 40, { s: 0, r: -50 }, OUT], [place.at + 260, { s: 1.06, r: 0 }], [place.at + 380, { s: 1 }, SOFT], [away - 150, { r: 20 }, IN], [away + 450, { s: 0, r: 260 }]]);
      b.say('gust', place.at - 40);
      b.say('pop', place.at + 150);
    }
    b.say('whoosh', 3700, 4450);
  }],
  win: [9800, (p) => {
    p.sky('repeating-linear-gradient(90deg, #f3e3c8 0 34px, #ecd8b6 34px 68px)');
    const [w, h] = [p.width, p.room];
    p.prop('', w / 2, w, h * 0.13).style.cssText += ';background:linear-gradient(#a8744a, #8a5a36);border-top:5px solid #fffaf0';
    const foot = p.floor - h * 0.06;
    const up = (part: number) => p.floor - h * part;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.9);
    const X = (part: number) => w / 2 + (part - 0.5) * span;
    const tall = Math.min(h * 0.27, w * 0.24);
    // The chain: umbrella, vase, plank, ball, lamp, books, string, bucket.
    const opens = 1500;
    const vaseHits = opens + 900;
    const lampHit = vaseHits + 520;
    const bookHit = lampHit + 520;
    const pull = bookHit + 1150;
    const pour = pull + 450;
    const shelf = (x: number, y: number, wide: number) => { p.prop('', x, wide, h * 0.02, y).style.cssText += ';background:#8a5a36;border-radius:3px;box-shadow:0 0 0 2px #4a2e18'; };
    const catX = X(0.2);
    const shelfY = up(0.5);
    shelf(X(0.36), shelfY + h * 0.02, span * 0.15);
    const vaseTall = h * 0.12;
    const vase = p.prop(svg('0 0 40 60', '<g fill="#e0485c" stroke="#7a1c34" stroke-width="1.4"><circle cx="11" cy="7" r="6"/><circle cx="21" cy="2" r="6"/><circle cx="30" cy="8" r="6"/></g><path d="M12 14 L17 24 M21 8 V24 M29 14 L24 24" stroke="#3f8a3c" stroke-width="2.4"/><path d="M14 22 H26 C25 30 34 34 33 44 C32 56 27 59 20 59 C13 59 8 56 7 44 C6 34 15 30 14 22 Z" fill="#5c9ad9" stroke="#1f4a7a" stroke-width="2"/><path d="M8 42 q6 -5 12 0 t13 0" fill="none" stroke="#ffffff" stroke-width="2.4"/>'), X(0.35), vaseTall * 0.67, vaseTall, shelfY);
    const plankX = X(0.5);
    track(vase, [[opens + 150, { r: 0 }, SOFT], [opens + 330, { r: -13 }, SOFT], [opens + 520, { r: 15, x: span * 0.02 }, IN], [vaseHits, { x: plankX - span * 0.1 - X(0.35), y: foot - h * 0.05 - shelfY, r: 180 }], [vaseHits + 40, { o: 0 }]]);
    for (const index of range(6, (one) => one)) {
      const bit = p.prop(svg('0 0 20 20', '<path d="M3 4 L16 2 L18 14 L7 18 Z" fill="#5c9ad9" stroke="#1f4a7a" stroke-width="2"/>'), plankX - span * 0.1, h * 0.026, h * 0.026, foot - h * 0.04);
      track(bit, [[vaseHits, { o: 0, x: 0 }], [vaseHits + 10, { o: 1 }, OUT], [vaseHits + 220, { x: (index - 2.5) * span * 0.018, y: -h * (0.05 + (index % 3) * 0.03), r: 160 }, IN], [vaseHits + 480, { x: (index - 2.5) * span * 0.03, y: h * 0.04, r: 300 }]]);
    }
    p.prop(svg('0 0 30 20', '<path d="M15 1 L28 19 H2 Z" fill="#d95c3a" stroke="#6b2410" stroke-width="2" stroke-linejoin="round"/>'), plankX, h * 0.07, h * 0.045, foot);
    const plank = p.prop('', plankX, span * 0.26, h * 0.016, foot - h * 0.04);
    plank.style.cssText += ';background:#e0b070;border-radius:3px;box-shadow:0 0 0 2px #6b4a1c;transform-origin:50% 50%';
    track(plank, [[vaseHits, { r: 9 }], [vaseHits + 80, { r: -9 }, SOFT], [vaseHits + 200, { r: -7 }, SOFT], [vaseHits + 300, { r: -9 }]]);
    // The lamp hangs from the ceiling and swings into the books.
    const lampX = X(0.63);
    const cord = h * 0.3;
    const lamp = p.prop(`<svg viewBox="0 0 60 ${(60 * cord) / (h * 0.16)}" aria-hidden="true" preserveAspectRatio="none"><path d="M30 0 V${((60 * cord) / (h * 0.16) - 30).toFixed(1)}" stroke="#3a3040" stroke-width="3"/><g transform="translate(0 ${((60 * cord) / (h * 0.16) - 34).toFixed(1)})"><circle cx="30" cy="28" r="9" fill="#fff3a0" stroke="#c98a14" stroke-width="2"/><path d="M20 2 H40 L56 26 H4 Z" fill="#2fa07a" stroke="#124a38" stroke-width="2.4" stroke-linejoin="round"/></g></svg>`, lampX, h * 0.16, cord, up(0.99) + cord);
    lamp.style.transformOrigin = '50% 0';
    track(lamp, [[lampHit, { r: 0 }, OUT], [bookHit, { r: -34 }, SOFT], [bookHit + 600, { r: 26 }, SOFT], [bookHit + 1200, { r: -16 }, SOFT], [bookHit + 1800, { r: 10 }, SOFT], [bookHit + 2400, { r: -5 }, SOFT], [bookHit + 3000, { r: 0 }]]);
    const ball = p.prop(svg('0 0 40 40', '<circle cx="20" cy="20" r="18" fill="#f3903a" stroke="#7a3c0c" stroke-width="2.4"/><path d="M5 12 C16 14 26 8 28 4 M3 24 C16 26 32 20 36 11 M8 34 C20 34 34 30 38 22" fill="none" stroke="#7a3c0c" stroke-width="2"/>'), plankX + span * 0.105, h * 0.075, h * 0.075, foot - h * 0.045);
    ball.style.transformOrigin = '50% 50%';
    const lampY = up(0.99) + cord;
    track(ball, [[vaseHits, { y: h * 0.02 }], [vaseHits + 70, { y: 0 }, OUT], [lampHit, { x: lampX - plankX - span * 0.125, y: lampY - foot + h * 0.06, r: 300 }, IN], [lampHit + 600, { x: -span * 0.02, y: h * 0.045, r: 500 }, OUT], [lampHit + 850, { x: -span * 0.05, y: -h * 0.06, r: 600 }, IN], [lampHit + 1100, { x: -span * 0.08, y: h * 0.045, r: 700 }], [lampHit + 1500, { x: -span * 0.11, r: 800 }]]);
    // Seven books, and the last one is on a string.
    const booksY = up(0.55);
    const firstX = X(phone ? 0.73 : 0.72);
    const step = span * 0.034;
    shelf(firstX + step * 3, booksY + h * 0.02, step * 8.6);
    const tint = ['#d9483a', '#3f78c8', '#f0b43a', '#4a9a5a', '#8a5cc0', '#e07a3a', '#2fa8a0'];
    for (const index of range(7, (one) => one)) {
      const book = p.prop('', firstX + index * step, step * 0.5, h * (0.11 + (index % 3) * 0.012), booksY);
      book.style.cssText += `;background:linear-gradient(90deg, #00000030, transparent 30%), ${tint[index]};border-radius:2px;box-shadow:0 0 0 1.6px #2c2436;transform-origin:100% 100%`;
      const at = bookHit + index * 130;
      track(book, [[at, { r: 0 }, IN], [at + 260, { r: index === 6 ? 74 : 38 }]]);
      p.say('tok', at + 120);
    }
    // A rope from the last book, over the ceiling, to a bucket right above the cat.
    const bucketY = up(phone ? 0.72 : 0.78);
    const rope = p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M100 100 V2 H0 V40" fill="none" stroke="#8a6a3a" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg>`, (catX + firstX + step * 6.4) / 2, firstX + step * 6.4 - catX, booksY - h * 0.1 - up(0.98), booksY - h * 0.1);
    track(rope, [[pull - 200, { y: 0 }, IN], [pull, { y: h * 0.012 }, OUT], [pull + 150, { y: 0 }]]);
    // The water is behind the rim that it runs over.
    const dome = tall * 1.35;
    const fall = foot - tall * 1.15 - bucketY + h * 0.06;
    const water = p.prop('<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 H40 C44 30 42 60 46 100 H14 C18 60 16 30 20 0 Z" fill="#6cc0f0" opacity="0.85"/><path d="M26 4 C26 40 24 70 24 98 M35 4 C36 40 36 70 38 98" fill="none" stroke="#e6f8ff" stroke-width="2.4"/></svg>', catX, h * 0.1, fall, bucketY - h * 0.06 + fall);
    water.style.transformOrigin = '50% 0';
    track(water, [[pour - 80, { sy: 0, o: 1 }, IN], [pour + 180, { sy: 1 }], [pour + 1300, {}], [pour + 1550, { sx: 0.2, o: 0 }]]);
    const pail = p.prop(svg('0 0 60 60', '<path d="M8 14 C10 -8 50 -8 52 14" fill="none" stroke="#3a4450" stroke-width="2.6"/><path d="M6 14 H54 L47 56 H13 Z" fill="#b4c0cc" stroke="#3a4450" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 24 H52" stroke="#3a4450" stroke-width="2"/>'), catX, h * 0.11, h * 0.11, bucketY);
    pail.style.transformOrigin = '50% 30%';
    track(pail, [[pull, { r: 0 }, IN], [pour, { r: 150 }, SOFT], [pour + 200, { r: 135 }, SOFT], [pour + 400, { r: 145 }]]);
    // It runs off the umbrella on both sides, and not a drop comes in.
    const curtain = p.prop('<svg viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true"><path d="M86 0 C40 4 6 30 5 108 H17 C18 44 50 20 92 12 M114 0 C160 4 194 30 195 108 H183 C182 44 150 20 108 12" fill="#6cc0f0" opacity="0.8"/></svg>', catX, dome * 1.16, tall * 1.28, foot + h * 0.01);
    track(curtain, [[pour + 160, { o: 0 }], [pour + 260, { o: 1 }], [pour + 1300, {}], [pour + 1600, { o: 0 }]]);
    const moves: Key[] = [[opens - 500, { sy: 1 }, SOFT], [opens - 100, { sy: 0.94 }, OUT], [opens + 100, { sy: 1.04 }], [opens + 250, { sy: 1 }], [vaseHits, { r: 0 }, SOFT], [vaseHits + 300, { r: 7 }], [pull - 200, { r: 7 }, SOFT], [pour - 150, { r: 0 }], [pour + 1700, {}, SOFT], ...range(5, (beat): Key => [pour + 1950 + beat * 260, { r: beat % 2 ? 5 : -5 }, SOFT])];
    const brolly = p.prop(svg('0 0 100 100', '<path d="M50 14 L72.4 95 C75 103 85 100 83 92" fill="none" stroke="#4a2e18" stroke-width="4" stroke-linecap="round"/><g class="top"><path d="M2 46 C6 8 32 6 50 6 C68 6 94 8 98 46 C90 38 78 38 70 46 C62 38 40 38 32 46 C24 38 10 38 2 46 Z" fill="#e0485c" stroke="#6b1428" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 46 C34 24 42 10 50 6 C58 10 66 24 70 46 C62 38 40 38 32 46 Z" fill="#fffaf0" stroke="#6b1428" stroke-width="2.2" stroke-linejoin="round"/></g>'), catX, dome, dome, foot - tall * 0.2);
    // It stands in the paw, so it leans and ducks with the cat.
    brolly.style.transformOrigin = `50% calc(100% + ${(tall * 0.2).toFixed(1)}px)`;
    track(brolly, moves);
    const cat = p.prop(dressedCat(3, catArm(catCoat(3), sitShoulder(1), [43, 42]), 'calm', 'up', { front: 'left' }), catX, tall * SITTING, tall, foot);
    track(cat, moves);
    const top = brolly.querySelector<SVGElement>('.top')!;
    top.style.transformOrigin = '50px 6px';
    track(top, [[opens - 60, { sx: 0.12, sy: 1.25 }, OUT], [opens + 130, { sx: 1.14, sy: 0.92 }], [opens + 260, { sx: 1, sy: 1 }], [pour + 170, {}, OUT], [pour + 270, { sy: 0.9 }], [pour + 1300, {}, SOFT], [pour + 1500, { sy: 1 }]]);
    p.say('gust', opens - 60);
    p.say('pop', opens + 60);
    p.voice('meow3', opens + 500);
    p.say('shutter', vaseHits);
    p.say('boom', lampHit);
    p.say('servo', bookHit + 200);
    p.say('squeak', pull);
    p.say('splash', pour + 100, pour + 600);
    p.voice('trill1', pour + 2000);
  }],
  show: { shapes: ['drop', 'star', 'paper'], colors: ['#e0485c', '#fffaf0', '#6cc0f0', '#f0b43a'] },
};
export default day;
