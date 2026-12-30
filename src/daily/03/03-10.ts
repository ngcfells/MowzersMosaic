/** Bagpipe Day: the board swells like a bag, is squeezed, and the tiles are blown out of the pipes; one piper on a misty hill, and hill after hill answers. */
import { beatOf } from '../../audio/tunes';
import { IN, OUT, SOFT, cover, range, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const plaid = (step: number): string => `repeating-linear-gradient(90deg, #17442c88 0 ${step * 0.3}px, transparent ${step * 0.3}px ${step}px, #f0c43a99 ${step}px ${step * 1.06}px), repeating-linear-gradient(#17442c88 0 ${step * 0.3}px, transparent ${step * 0.3}px ${step}px, #f0c43a99 ${step}px ${step * 1.06}px), #b5302c`;
const DRONE = '<svg viewBox="0 0 24 160" preserveAspectRatio="none" aria-hidden="true"><path d="M8 160 V20 H16 V160 Z" fill="#3a2418" stroke="#17100a" stroke-width="1.6"/><path d="M5 22 C3 10 2 4 1 1 H23 C22 4 21 10 19 22 Z" fill="#3a2418" stroke="#17100a" stroke-width="1.6"/><path d="M6 56 H18 V66 H6 Z M6 104 H18 V114 H6 Z M3 1 H21 V6 H3 Z" fill="#f3e6c4" stroke="#17100a" stroke-width="1.2"/></svg>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, top } = b.box;
    const [blow, squeeze] = [800, 2650];
    // Its size, moment by moment: three breaths in, and then an arm.
    const breaths: readonly [number, number, number][] = [[blow, 1, 1], [blow + 450, 0.88, 0.8], [blow + 650, 0.87, 0.79], [blow + 1050, 0.95, 0.88], [blow + 1250, 0.93, 0.86], [squeeze, 1.02, 0.96]];
    const mouth = top + height * 0.23;
    const pipes = [-0.26, 0, 0.26].map((x, index) => ({ x: b.mid.x + x * width, lean: (index - 1) * 11, tall: height * [0.3, 0.36, 0.3][index]! }));
    for (const [index, { x, lean, tall }] of pipes.entries()) {
      const wide = width * 0.11;
      const pipe = b.prop(DRONE, x, mouth - tall * 0.35, wide, tall, true);
      pipe.style.transformOrigin = '50% 100%';
      track(pipe, [[450 + index * 90, { sy: 0, r: lean }, OUT], [850 + index * 90, { sy: 1 }], ...range(12, (beat): Key => [squeeze + beat * 150, { sx: beat % 2 ? 1.3 : 1, sy: beat % 2 ? 0.95 : 1.04 }]), [4700, { sx: 1, sy: 1 }, IN], [5200, { sy: 0 }]]);
    }
    for (const tile of b.tiles) {
      const cloth = cover(tile, `inset:-1px;background:${plaid(b.size * 1.5)};background-position:${(-tile.col * b.size) % (b.size * 1.59)}px ${(-tile.row * b.size) % (b.size * 1.59)}px`);
      const at = 200 + (tile.row / b.rows) * 450;
      track(cloth, [[at, { o: 0 }], [at + 250, { o: 1 }]]);
      // A bag is round: the corners come in, and the middle goes out.
      const [u, v] = [tile.dx / (width / 2), tile.dy / (height / 2)];
      const round = { x: u * Math.sqrt(1 - (v * v) / 2) * (width / 2), y: v * Math.sqrt(1 - (u * u) / 2) * (height / 2) };
      const seat = (sx: number, sy: number) => ({ x: round.x * sx - tile.dx, y: round.y * sy - tile.dy + height * 0.08 });
      const fill = breaths.map(([time, sx, sy], index): Key => [time, index ? { ...seat(sx, sy), s: Math.max(sx, sy) } : { x: 0, y: 0 }, SOFT]);
      const pipe = pipes[(tile.col + tile.row * 2) % 3]!;
      const go = squeeze + 200 + ((tile.row / b.rows) * 0.7 + b.random() * 0.3) * 1500;
      const press = Math.max(0.3, 1 - (go - squeeze) / 2600);
      const a = (pipe.lean * Math.PI) / 180;
      const end = { x: pipe.x + Math.sin(a) * pipe.tall - tile.x, y: mouth + pipe.tall * 0.15 - Math.cos(a) * pipe.tall - tile.y };
      const far = { x: end.x + (b.random() - 0.5) * width * 1.2 + Math.sin(a) * height * 0.5, y: -b.view.height * 0.6 - tile.y };
      track(tile.el, [...fill, [go, { x: round.x * 0.9 - tile.dx, y: round.y * press - tile.dy + height * 0.08 }, IN], [go + 230, { x: pipe.x - tile.x, y: mouth + height * 0.06 - tile.y, s: 0.4 }], [go + 360, { ...end, s: 0.4 }, OUT], [go + 900, { ...far, s: 0.9, r: far.x > 0 ? 260 : -260 }], [go + 910, { o: 0 }]]);
    }
    // The elbow.
    const thick = height * 0.13;
    for (const side of [-1, 1]) {
      const arm = b.prop(`<div style="position:absolute;inset:0;background:#3f7a5c;border:2.5px solid #1c3a2c;box-sizing:border-box;border-radius:${thick / 2}px"></div>`, b.mid.x + side * (width * 0.44 + b.view.width / 2), b.mid.y + height * 0.1, b.view.width, thick);
      track(arm, [[squeeze - 500, { x: side * b.view.width * 0.6 }, OUT], [squeeze - 50, { x: side * width * 0.06, r: side * 6 }, SOFT], [squeeze + 300, { x: -side * width * 0.1, r: 0 }], [4300, { x: -side * width * 0.3 }, IN], [4800, { x: side * b.view.width * 0.6 }]]);
    }
    b.say('gust', blow, blow + 650, blow + 1250);
    b.say('hum', squeeze + 100);
    b.say('honk', squeeze + 200, squeeze + 1100);
    b.say('pew', ...range(8, (index) => squeeze + 500 + index * 190));
  }],
  win: [9800, (p) => {
    p.sky('linear-gradient(#b4c4d9, #f0d9c9)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const [begins, half] = [1210, beatOf('bagpipes') / 2];
    // From the farthest hill to the nearest: where its piper stands, how tall, and when the mist lets go of it.
    const hillsides = [
      { x: 0.62, y: 0.64, tall: 0.07, fill: '#a9b8cc', at: 5700, paint: 2 },
      { x: 0.24, y: 0.54, tall: 0.105, fill: '#8fa5b4', at: 4600, paint: 1 },
      { x: 0.8, y: 0.42, tall: 0.15, fill: '#7a9a94', at: 3500, paint: 5 },
      { x: 0.36, y: 0.23, tall: 0.33, fill: '#5c8a5c', at: 700, paint: 0 },
    ];
    const WEAR = '<path d="M10 46 H40 L43 62 H7 Z" fill="#b5302c" stroke="#3a1410" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 46 V62 M23 46 V62 M31 46 V62 M8 53 H42" stroke="#17442c" stroke-width="2"/><path d="M12 12 C10 2 38 -2 39 9 C32 13 20 14 12 12 Z" fill="#2c4a7a" stroke="#17203a" stroke-width="1.6"/><circle cx="26" cy="1" r="3" fill="#d9342c"/><path d="M30 34 L46 6 M34 36 L53 12 M27 33 L40 2" stroke="#17100a" stroke-width="3.6" stroke-linecap="round"/><path d="M45 8 l2 -4 M52 14 l3 -4 M39 4 l1.500 -4" stroke="#f3e6c4" stroke-width="4" stroke-linecap="round"/><path d="M14 36 C16 26 38 28 41 38 C42 48 18 50 14 36 Z" fill="#b5302c" stroke="#3a1410" stroke-width="1.8"/><path d="M22 31 L26 46 M32 31 L34 46" stroke="#17442c" stroke-width="2"/><path d="M18 34 L22 27" stroke="#17100a" stroke-width="2.4"/><path d="M17 42 L11 55" stroke="#17100a" stroke-width="3" stroke-linecap="round"/>';
    for (const [index, { x, y, tall, fill, at, paint }] of hillsides.entries()) {
      const top = p.floor - h * y;
      const px = w * x;
      const high = Math.min(h * tall, w * tall * 1.4);
      const peak = x * 400;
      const piper = p.prop(dressedCat(paint, WEAR + catHold(catCoat(paint), '', [[-1, [14, 49], [9, 42]], [1, [33, 45], [43, 43]]]), 'happy', 'up', { front: 'none' }), px, high * SITTING, high, top + h * 0.012);
      const first = index === 3;
      // Each joins in on a half beat of the pipe band, which begins with the first.
      const joins = begins + Math.max(0, Math.ceil((at + 510 - begins) / half)) * half;
      const beats = Math.floor((9800 - joins) / half);
      track(piper, [[at, { o: first ? 1 : 0 }], [at + (first ? 1 : 500), { o: 1 }], ...range(beats, (beat): Key => [joins + beat * half, { r: beat % 2 ? 4 : -4, sy: beat % 2 ? 1 : 1.04 }, SOFT])]);
      p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 V${(70 + index * 6).toFixed(0)} C${(peak * 0.5).toFixed(0)} ${(50 + index * 4).toFixed(0)} ${(peak - 60).toFixed(0)} 0 ${peak.toFixed(0)} 0 C${(peak + 60).toFixed(0)} 0 ${(peak + (400 - peak) * 0.5).toFixed(0)} ${(60 + index * 4).toFixed(0)} 400 ${(46 + index * 8).toFixed(0)} V200 Z" fill="${fill}"/></svg>`, mid, w, h * y + 2);
      // Mist over it, which goes off to the side when it is its turn.
      const mist = p.prop('', px, w * (phone ? 1.1 : 0.7), h * 0.26, top + h * 0.12);
      mist.style.cssText += `;background:radial-gradient(ellipse, #ffffffee, #ffffff88 45%, transparent 70%)`;
      track(mist, [[at - 300, { o: first ? 0.5 : 1, x: 0 }, SOFT], [at + 1200, { x: (index % 2 ? 1 : -1) * w * 0.35, o: 0.15 }], [9000, { x: (index % 2 ? 1 : -1) * w * 0.42 }]]);
      // Rings of sound: they are what the next hill hears.
      range(3, (ring) => {
        const wave = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="none" stroke="#fff8e0" stroke-width="1.6"/></svg>', px + high * 0.3, high * 1.8, high * 1.8, top + high * 0.05);
        wave.style.transformOrigin = '50% 50%';
        const from = at + 700 + ring * 380;
        track(wave, [[from, { s: 0.1, o: 0 }], [from + 40, { o: 0.9 }, OUT], [from + 1100, { s: 1.3, o: 0 }]]);
      });
    }
    const birds = p.prop('<svg viewBox="0 0 80 40" aria-hidden="true"><path d="M4 20 q6 -8 11 0 q6 -8 11 0 M34 10 q5 -7 9 0 q5 -7 9 0 M52 28 q5 -7 9 0 q5 -7 9 0" fill="none" stroke="#4a5a6b" stroke-width="2.2" stroke-linecap="round"/></svg>', w * 0.15, h * 0.18, h * 0.09, p.floor - h * 0.78);
    track(birds, [[6200, { x: -w * 0.3, o: 1 }], [9400, { x: w * 0.7, y: -h * 0.06 }]]);
    p.say('gust', 400);
    p.tune('bagpipes', begins);
  }],
  show: { shapes: ['flower', 'leaf', 'star'], colors: ['#b5302c', '#17442c', '#f0c43a', '#8f6bb0'] },
};
export default day;
