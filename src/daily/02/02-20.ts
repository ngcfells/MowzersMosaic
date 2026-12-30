/** Love Your Pet Day: a brush takes the tiles off as fur, and it is a very big ball; a hand strokes somebody, and it is somebody else each time. */
import { IN, OUT, SOFT, cover, dogSide, held, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const BRUSH = svg('0 0 120 70', '<path d="M54 30 L50 -52 C50 -64 70 -64 70 -52 L66 30 Z" fill="#3f8fa8" stroke="#1c3f4c" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="-50" r="3" fill="#1c3f4c"/><path d="M8 28 H112 C116 28 116 46 112 46 H8 C4 46 4 28 8 28 Z" fill="#5cb4cc" stroke="#1c3f4c" stroke-width="3"/><path d="M14 34 H106" stroke="#b8e4f0" stroke-width="3" stroke-linecap="round"/><path d="M12 47 v20 M22 47 v21 M32 47 v20 M42 47 v21 M52 47 v20 M62 47 v21 M72 47 v20 M82 47 v21 M92 47 v20 M102 47 v21 M109 47 v18" stroke="#4a5560" stroke-width="2.6" stroke-linecap="round"/>');
const FLUFF = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 22 C-2 14 4 6 10 8 C10 0 22 0 22 7 C30 6 32 18 26 22 C26 30 14 30 13 26 C8 30 2 28 4 22 Z" fill="#a89c8c"/><path d="M8 18 C10 10 18 10 20 16 M12 22 C16 18 22 20 23 23" fill="none" stroke="#d6ccbd" stroke-width="2" stroke-linecap="round"/></svg>';
const BALL = svg('0 0 200 200', `<path d="${range(24, (index) => { const angle = (index / 24) * Math.PI * 2; const far = index % 2 ? 98 : 84; return `${index ? 'L' : 'M'}${(100 + Math.cos(angle) * far).toFixed(1)} ${(100 + Math.sin(angle) * far).toFixed(1)}`; }).join('')} Z" fill="#a89c8c" stroke="#7a6e60" stroke-width="4" stroke-linejoin="round"/><path d="M40 90 C60 40 130 40 150 90 M50 130 C80 80 140 100 150 140 M80 160 C100 130 130 140 140 160 M60 70 C90 60 100 90 80 110" fill="none" stroke="#d6ccbd" stroke-width="6" stroke-linecap="round"/><circle cx="82" cy="92" r="7" fill="#17120f"/><circle cx="118" cy="92" r="7" fill="#17120f"/><circle cx="84" cy="90" r="2.4" fill="#fff"/><circle cx="120" cy="90" r="2.4" fill="#fff"/>`);
const LIZARD = '<g stroke="#1f4a24" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M32 46 L24 57 H16 M60 47 L66 57 H74" fill="none" stroke-width="7"/><path d="M32 46 L24 57 H16 M60 47 L66 57 H74" fill="none" stroke="#6fb85c" stroke-width="3.6"/><path d="M2 56 C10 56 14 40 30 36 C46 32 60 36 68 38 C72 26 92 24 98 36 C100 44 90 50 76 49 C62 54 40 54 28 50 C20 50 14 60 2 56 Z" fill="#6fb85c"/><path d="M34 35 l4 -7 l5 6 l5 -7 l5 7 l5 -6 l4 8" fill="#e8b84a"/><circle cx="84" cy="34" r="3.4" fill="#fff"/></g><circle cx="85" cy="34" r="1.8" fill="#17120f"/><path d="M82 43 C88 45 94 43 96 40" fill="none" stroke="#1f4a24" stroke-width="1.8" stroke-linecap="round"/>';
const SNAIL = '<g stroke="#5c3a24" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M88 34 L84 18 M93 34 L98 19" fill="none" stroke-width="3"/><circle cx="84" cy="16" r="3.4" fill="#fff"/><circle cx="98" cy="17" r="3.4" fill="#fff"/><path d="M4 57 C20 48 40 52 64 50 C72 48 74 34 86 32 C98 32 100 44 94 51 C90 57 84 58 74 58 H8 C4 59 2 58 4 57 Z" fill="#f0cfa0"/><circle cx="46" cy="32" r="23" fill="#d9707a"/><path d="M46 32 C46 26 54 26 54 33 C54 42 38 42 38 31 C38 18 62 18 62 34 C62 44 52 49 44 48" fill="none" stroke="#fff0e0" stroke-width="3.6"/></g><path d="M86 42 C89 46 93 45 95 42 M80 15 q4 3 7 0 M95 16 q4 3 7 0" fill="none" stroke="#5c3a24" stroke-width="2" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height, left, top, bottom } = b.box;
    const strokes = Math.max(2, Math.min(4, Math.round(b.cols / 3)));
    const band = width / strokes;
    const [first, beat] = [700, 720];
    const down = 520;
    const count = b.tiles.length;
    let taken = 0;
    const grown: { at: number; share: number }[] = [];
    const wide = band * 1.12;
    const home = { x: b.mid.x, y: bottom - height * 0.18 };
    for (let stroke = 0; stroke < strokes; stroke += 1) {
      const own = b.tiles.filter((tile) => Math.min(strokes - 1, Math.floor((tile.x - left) / band)) === stroke);
      const at = first + stroke * beat;
      for (const tile of own) {
        const when = at + ((tile.y - top) / height) * down;
        const fluff = cover(tile, 'inset:-22%', FLUFF);
        track(fluff, [[when - 60, { s: 0.6, o: 0 }], [when + 40, { s: 1, o: 1 }]]);
        for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[when - 20, { o: 1 }], [when + 40, { o: 0 }]]);
        // It is pushed along in front of the brush, and then rolled into the rest.
        track(tile.el, [[when, {}, OUT], [at + down + 60, { y: (bottom - tile.y) - b.size * (0.4 + b.random()), x: (b.random() - 0.5) * band * 0.4, r: 90 }, IN], [at + down + 260, { x: home.x - tile.x, y: home.y - tile.y, s: 0.5, r: 260 }], [at + down + 270, { o: 0 }]]);
      }
      taken += own.length;
      grown.push({ at: at + down + 240, share: Math.sqrt(taken / count) });
      b.say('swish', at);
      b.say('pop', at + down + 240);
    }
    const size = Math.min(width * 0.72, height * 0.6);
    const ball = b.prop(BALL, home.x, home.y, size);
    const last = grown.at(-1)!.at;
    track(ball, [[grown[0]!.at - 10, { s: 0 }], ...grown.flatMap(({ at, share }, index): Key[] => [[at, { s: index ? grown[index - 1]!.share : 0 }, OUT], [at + 130, { s: share * 1.12, r: index % 2 ? 8 : -8 }, SOFT], [at + 260, { s: share }]]), [last + 500, {}, SOFT], [last + 640, { sy: 0.86 }, OUT], [last + 860, { sy: 1, y: -height * 0.12 }, IN], [last + 1060, { y: 0 }], [last + 1070, {}, IN], [last + 1700, { x: b.view.width, r: 420 }]]);
    const brush = b.prop(BRUSH, left, top, wide, wide * 0.58);
    held(b, brush, 5, [0.5, -0.5], 180, [[350, { x: band * 0.5, y: -b.view.height * 0.7 }, OUT], ...range(strokes, (stroke): Key[] => { const at = first + stroke * beat; const x = band * (stroke + 0.5); return [[at, { x, y: -wide * 0.3, r: 0 }], [at + down, { y: height - wide * 0.3 }, SOFT], [at + down + 90, { r: 12 }, SOFT]]; }).flat(), [last + 400, { y: -b.view.height, r: 0 }]]);
    b.say('hop', last + 640);
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#ffe0c4, #ffc9b0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.16).style.background = '#b5705c';
    const wide = Math.min(w * 0.72, h * 0.86);
    const foot = p.floor - h * 0.1;
    p.prop('', mid, wide * 1.24, h * 0.1, foot + h * 0.055).style.cssText += ';border-radius:50%;background:#7a9cc4;box-shadow:inset 0 0 0 5px #a9c4e0';
    const pets = [sideSvg(0), dogSide(0), svg('0 0 100 60', LIZARD), svg('0 0 100 60', SNAIL)];
    const each = 1650;
    const stroke = (index: number) => 1100 + index * each;
    const boxes = pets.map((pet) => p.prop(pet, mid, wide, wide * 0.6, foot));
    for (const [index, box] of boxes.entries()) {
      const from = index ? stroke(index) + 420 : 0;
      const to = stroke(index + 1) + 420;
      const last = index === pets.length - 1;
      const own = index ? 0 : 1;
      track(box, [[from - 1, { o: own }], [from, { o: 1, s: 1, sy: index ? 0.82 : 1 }, OUT], [from + 200, { sy: 1.06 }, SOFT], [from + 360, { sy: 1 }], ...range(last ? 9 : 3, (beat): Key => [from + 520 + beat * 200, { r: beat % 2 ? 2.4 : -2.4 }, SOFT]), ...(last ? [] : ([[Math.max(to - 200, from + 1000), { r: 0 }, SOFT], [to, { sy: 0.82 }], [to + 1, { o: 0 }]] as Key[]))]);
    }
    // The hand comes from above, always the same, and sees nothing odd in it.
    const long = h * 1.2;
    const thick = wide * 0.3;
    const hand = p.prop(`<svg viewBox="0 0 80 ${Math.round((long / thick) * 80)}" aria-hidden="true"><path d="M26 -20 V${Math.round((long / thick) * 80) - 74} H60 V-20 Z" fill="#5a8a7a" stroke="#28443a" stroke-width="3"/><g transform="translate(0 ${Math.round((long / thick) * 80) - 80})" fill="#d9a07a" stroke="#6b3f24" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M28 2 H58 C62 22 70 34 78 50 C82 60 72 66 66 58 L60 48 C64 60 68 68 64 74 C58 80 52 74 50 66 C50 74 48 80 41 79 C35 78 35 70 35 64 C32 72 26 76 21 72 C16 66 20 52 22 40 C24 26 26 14 28 2 Z"/><path d="M50 66 C49 58 48 54 46 50 M35 64 C35 58 35 54 36 50" fill="none"/></g></svg>`, mid, thick, long, foot - wide * 0.34);
    hand.style.transformOrigin = '50% 100%';
    track(hand, [[400, { x: -wide * 0.24, y: -h * 1.2 }, OUT], ...range(4, (index): Key[] => [[stroke(index), { x: wide * 0.26, y: -wide * 0.02, r: -10 }, SOFT], [stroke(index) + 420, { x: 0, y: wide * 0.05, r: 0 }, SOFT], [stroke(index) + 840, { x: -wide * 0.3, y: wide * 0.02, r: 10 }, OUT], [stroke(index) + 1200, { x: -wide * 0.02, y: -wide * 0.24, r: 0 }, IN]]).flat(), [stroke(4), { y: -h * 1.2 }]]);
    p.voice('purr', 1200);
    p.voice('meow', 900);
    p.say('swish', ...range(4, (index) => stroke(index) + 100));
    p.say('pop', ...range(3, (index) => stroke(index + 1) + 420));
    p.say('squeak', stroke(2) + 900);
    p.say('squeak', stroke(3) + 1000, stroke(3) + 1300);
  }],
  show: { shapes: ['heart', 'paw', 'star'], colors: ['#ff9f7a', '#6fb85c', '#d9707a', '#ffffff'] },
};
export default day;
