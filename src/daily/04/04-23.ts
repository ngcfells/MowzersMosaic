/** Pallas's Cat Day: a flat gray stone among the tiles opens its eyes, and the others roll away in alarm; snow falls on a round cat until it is a drift with two cross eyes, and it does not care. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { tailOnBody } from '../../ui/tabby-marks';

const [FUR, LINE, PALE, MARK] = ['#b0a698', '#4a4238', '#e8e0d2', '#5c5246'];
/** The flat, wide, cross face, 100 x 70; its eyes are at 34, 34 and 66, 34. Ears low at the sides. */
const FACE = (eyes = true) =>
  `<path d="M14 26 C4 20 2 10 8 8 C16 6 24 12 27 18 Z M86 26 C96 20 98 10 92 8 C84 6 76 12 73 18 Z" fill="${FUR}" stroke="${LINE}" stroke-width="2.200" stroke-linejoin="round"/><path d="M50 8 C74 8 88 18 92 34 L99 40 L92 42 L97 50 L88 50 C82 62 68 68 50 68 C32 68 18 62 12 50 L3 50 L8 42 L1 40 L8 34 C12 18 26 8 50 8 Z" fill="${FUR}" stroke="${LINE}" stroke-width="2.200" stroke-linejoin="round"/><path d="M50 42 C66 40 78 46 76 54 C72 64 60 67 50 67 C40 67 28 64 24 54 C22 46 34 40 50 42 Z" fill="${PALE}"/><g fill="${MARK}"><circle cx="40" cy="15" r="2"/><circle cx="50" cy="13" r="2"/><circle cx="60" cy="15" r="2"/><circle cx="45" cy="19" r="1.800"/><circle cx="55" cy="19" r="1.800"/></g><path d="M22 40 L10 46 M23 45 L13 53 M78 40 L90 46 M77 45 L87 53" stroke="${MARK}" stroke-width="2.600" stroke-linecap="round"/>${eyes ? `<ellipse cx="34" cy="34" rx="8" ry="7" fill="#d8d86a" stroke="${LINE}" stroke-width="1.800"/><ellipse cx="66" cy="34" rx="8" ry="7" fill="#d8d86a" stroke="${LINE}" stroke-width="1.800"/><circle cx="35" cy="34.500" r="3" fill="#17120f"/><circle cx="65" cy="34.500" r="3" fill="#17120f"/><path d="M22 24 L44 32 L44 26 L24 19 Z M78 24 L56 32 L56 26 L76 19 Z" fill="${FUR}"/><path d="M23 25 L44 33 M77 25 L56 33" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>` : `<path d="M26 35 q8 4 16 0 M58 35 q8 4 16 0" fill="none" stroke="${LINE}" stroke-width="2.600" stroke-linecap="round"/>`}<path d="M45 43 H55 L50 48 Z" fill="#a8686a" stroke="${LINE}" stroke-width="1.300" stroke-linejoin="round"/><path d="M50 48 V51 M40 57 Q50 49 60 57" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/><path d="M34 50 L16 56 M34 53 L20 62 M66 50 L84 56 M66 53 L80 62" stroke="#fff" stroke-width="1" opacity="0.800"/>`;
const TAIL = `${tailOnBody('M125.8 80 C125.8 108 122 114 100 113.5 C88 113 78 114 66 112', 19, 15, LINE, FUR)}<path d="M119 94 H133.4 M116.1 102.9 L127.4 111.9 M104 106 V121 M90 106 V121" stroke="${MARK}" stroke-width="3.600"/><circle cx="66" cy="112" r="7.500" fill="${MARK}"/>`;
/** All of it, 150 x 124: round, with a thick tail wrapped about its feet. */
const MANUL = `<path d="M75 20 C112 20 138 56 134 94 C132 112 112 116 75 116 C38 116 18 112 16 94 C12 56 38 20 75 20 Z" fill="${FUR}" stroke="${LINE}" stroke-width="2.600"/>${range(9, (one) => `<path d="M${28 + one * 12} ${74 + ((one * 5) % 4) * 6} l4 8" stroke="${MARK}" stroke-width="2" stroke-linecap="round" opacity="0.500"/>`).join('')}<path d="M52 100 V112 M98 100 V112" stroke="${LINE}" stroke-width="2"/>${TAIL}`;

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    // A stone, as wide as four tiles. One might have noticed.
    const wide = Math.min(width * 0.66, height * 0.7);
    const tall = wide * 0.7;
    const at = { x: b.mid.x, y: b.box.top + height * 0.6 };
    const ROCK = `<path d="M4 58 C2 36 14 14 38 10 C60 4 88 12 94 34 C100 52 96 66 84 68 H16 C8 68 4 66 4 58 Z" fill="#9a948c" stroke="#4a4640" stroke-width="2.400"/><path d="M22 24 L34 34 L30 48 M60 14 L68 26 L84 30 M50 60 L58 50" fill="none" stroke="#7a746c" stroke-width="2.200" stroke-linecap="round"/><path d="M14 40 C16 28 24 20 36 18" fill="none" stroke="#c0bab0" stroke-width="3" stroke-linecap="round"/>`;
    const rock = b.prop(svg('0 0 100 70', ROCK), at.x, at.y, wide, tall);
    rock.style.zIndex = '4';
    const opens = 2250;
    track(rock, [[450, { y: -height, o: 0 }], [460, { o: 1 }, IN], [850, { y: 0 }, OUT], [930, { sy: 0.92, sx: 1.03 }], [1060, { sy: 1, sx: 1 }], [1900, { r: 0 }], [1960, { r: 1.200 }], [2020, { r: -1.200 }], [2080, { r: 0 }], [opens - 1, { o: 1 }], [opens, { o: 0 }]]);
    // Not only a face: all of the cat was in it.
    const body = (wide * 124) / 150;
    const whole = (face: string) => `${MANUL}<g transform="translate(20 8) scale(1.100)">${face}</g>`;
    const face = b.prop(svg('0 0 150 124', whole(FACE())), at.x, at.y + tall / 2 - body / 2, wide, body);
    face.style.zIndex = '4';
    const blinks = b.prop(svg('0 0 150 124', whole(FACE(false))), at.x, at.y + tall / 2 - body / 2, wide, body);
    blinks.style.zIndex = '4';
    track(blinks, [[opens - 1, { o: 0 }], [opens, { o: 1 }], [opens + 260, { o: 1 }], [opens + 261, { o: 0 }], [3900, { o: 0 }], [3901, { o: 1 }], [4100, { o: 1 }], [4101, { o: 0 }]]);
    track(face, [[opens + 260, { o: 0 }], [opens + 261, { o: 1, s: 1.040 }, OUT], [opens + 420, { s: 1 }], [3900, {}], [4700, {}, IN], [5250, { y: b.view.height }]]);
    for (const tile of b.tiles) {
      const [dx, dy] = [tile.x - at.x, tile.y - at.y];
      const far = Math.max(b.size, Math.hypot(dx, dy));
      const land = 850 + far * 0.5;
      const hop = b.size * Math.max(0, 0.5 - far / (width * 2));
      // They are round with fright, and roll.
      const flee = opens + 330 + far * 0.7 + b.random() * 80;
      const [ux, uy] = [dx / far, dy / far];
      const run = b.view.width * 0.9 + b.view.height * 0.35;
      const turn = (ux < 0 ? -1 : 1) * 900;
      for (const square of tile.el.querySelectorAll<HTMLElement>('.is-in-block')) square.animate([{ borderRadius: '10%' }, { borderRadius: '50%' }], { delay: flee - 60, duration: 200, fill: 'both' });
      track(tile.el, [[land, { y: 0 }, OUT], [land + 90, { y: -hop }, IN], [land + 200, { y: 0 }], [flee - 200, {}, OUT], [flee - 120, { y: -b.size * 0.4, s: 1.080 }, IN], [flee, { y: 0, s: 1 }], [flee + 60, {}, IN], [flee + 1500, { x: ux * run, y: uy * run, r: turn }]]);
    }
    b.say('thud', 850);
    b.say('stomp', 1950);
    b.voice('meow5', opens + 300, 0.700);
    b.say('scuttle', 2700, 3100, 3500);
    b.say('swish', 4750);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#8a9ab0, #c8d0d8 60%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 L50 24 L90 56 L140 12 L200 62 L250 32 L310 66 L360 28 L400 54 V100 Z" fill="#98a4b4"/><path d="M140 12 L118 34 L132 30 L142 38 L152 30 L166 34 Z M50 24 L34 36 L46 35 L56 40 L66 37 Z M360 28 L346 40 L358 38 L366 44 L376 38 Z" fill="#fff"/></svg>', mid, w, h * 0.5, p.floor - h * 0.24);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V24 C60 10 130 26 200 18 C280 8 340 24 400 14 V100 Z" fill="#b8a888"/><path d="M0 100 V44 C80 32 180 50 260 40 C320 34 370 44 400 40 V100 Z" fill="#a49470"/></svg>', mid, w, h * 0.32);
    for (const index of range(9, (one) => one)) p.prop(svg('0 0 30 20', '<path d="M4 20 C6 10 4 6 2 2 M10 20 C10 10 12 4 14 0 M16 20 C18 10 22 6 26 3" fill="none" stroke="#7a6c44" stroke-width="2.200" stroke-linecap="round"/>'), w * (((index * 0.618) % 1) * 0.96 + 0.02), h * 0.05, h * 0.034, p.floor - h * (0.02 + (index % 3) * 0.07));
    // The ground goes white, bit by bit.
    const cover = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V24 C60 10 130 26 200 18 C280 8 340 24 400 14 V100 Z" fill="#f4f8fc"/><path d="M0 100 V52 C80 40 180 58 260 48 C320 42 370 52 400 48 V100 Z" fill="#dfe8f2"/></svg>', mid, w, h * 0.33);
    cover.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 1500, duration: 4200, fill: 'both' });
    const size = Math.min(w * 0.7, h * 0.74);
    const tall = size * 0.83;
    const foot = p.floor - h * 0.035;
    const body = p.prop(svg('0 0 150 124', `${MANUL}<g transform="translate(20 8) scale(1.100)">${FACE(false)}</g>`), mid, size, tall, foot);
    const breathe: Key[] = range(8, (one): Key => [one * 1300, { sy: one % 2 ? 1.018 : 1 }, SOFT]);
    track(body, breathe);
    const awake = p.prop(svg('0 0 150 124', `<g transform="translate(20 8) scale(1.100)">${FACE()}</g>`), mid, size, tall, foot);
    track(awake, breathe);
    const eyes = awake.firstElementChild as SVGElement;
    // Somebody who does not care shuts its eyes now and then, slowly.
    eyes.animate([{ opacity: 1 }, { opacity: 1, offset: 0.28 }, { opacity: 0, offset: 0.281 }, { opacity: 0, offset: 0.31 }, { opacity: 1, offset: 0.311 }, { opacity: 1, offset: 0.86 }, { opacity: 0, offset: 0.861 }, { opacity: 0, offset: 0.9 }, { opacity: 1, offset: 0.901 }, { opacity: 1 }], { duration: 9900, fill: 'both' });
    // On its head, on its back, round its feet, and at last only the eyes are left out.
    const heaps: readonly [html: string, at: number][] = [
      ['<path d="M36 26 C40 12 58 8 75 8 C92 8 110 12 114 26 C104 20 92 24 84 20 C76 26 66 18 58 23 C50 20 42 24 36 26 Z" fill="#fff" stroke="#b8c8d8" stroke-width="1.600"/>', 1900],
      ['<path d="M10 106 C8 60 26 34 40 24 C36 44 34 60 40 74 C30 84 34 98 26 108 Z M140 106 C142 60 124 34 110 24 C114 44 116 60 110 74 C120 84 116 98 124 108 Z" fill="#fff" stroke="#b8c8d8" stroke-width="1.600"/>', 3100],
      ['<path d="M-4 126 C6 96 30 92 44 96 C60 86 90 86 106 96 C122 92 146 98 154 126 Z" fill="#fff" stroke="#b8c8d8" stroke-width="1.600"/>', 4300],
      [`<path fill-rule="evenodd" d="M-10 126 C-4 70 20 6 75 -2 C130 6 154 70 160 126 Z M44 44 C48 36 66 36 69 46 C68 56 48 58 44 44 Z M106 44 C102 36 84 36 81 46 C82 56 102 58 106 44 Z" fill="#fff" stroke="#b8c8d8" stroke-width="1.800"/><path d="M20 90 C30 70 34 60 44 66 M108 78 C118 70 126 84 132 96 M60 98 C70 90 84 92 92 100" fill="none" stroke="#d3dfec" stroke-width="3" stroke-linecap="round"/>`, 5700],
    ];
    for (const [html, at] of heaps) {
      const heap = p.prop(svg('0 0 150 124', html), mid, size, tall, foot);
      heap.style.transformOrigin = '50% 100%';
      track(heap, [[at, { sy: 0.7, y: -h * 0.02, o: 0 }], [at + 900, { sy: 1, y: 0, o: 1 }]]);
      p.say('snow', at + 300);
    }
    // One flake lands just where the nose must be. A sneeze? No. Nothing.
    const flakes = Math.min(46, Math.round((w * h) / 9000) + 18);
    for (const index of range(flakes, (one) => one)) {
      const wide = h * (0.01 + (index % 4) * 0.004);
      const flake = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.600" fill="#fff"/></svg>', w * ((index * 0.618) % 1), wide, wide, p.floor - h);
      const at = 200 + ((index * 367) % 6400);
      const long = 2300 + (index % 5) * 260;
      track(flake, [[at, { y: 0, o: 0 }], [at + 60, { o: 1 }, SOFT], [at + long * 0.5, { x: w * 0.03, y: h * 0.48 }, SOFT], [at + long, { x: -w * 0.01, y: h * (0.86 + (index % 4) * 0.03) }], [at + long + 200, { o: 0 }]]);
    }
    // A small bird, too, thinks that this is a hill.
    const bird = p.prop(svg('0 0 40 34', '<path d="M14 30 v4 M20 30 v4" stroke="#6a4420" stroke-width="1.800"/><path d="M2 18 C8 10 12 12 14 12 C16 2 32 2 32 12 C34 26 24 31 16 30 C8 30 6 24 2 18 Z" fill="#e8704c" stroke="#6a2c14" stroke-width="1.800" stroke-linejoin="round"/><path d="M31 9 L39 12 L31 14 Z" fill="#f0b030"/><circle cx="26" cy="9" r="1.700" fill="#17120f"/>'), mid + size * 0.04, h * 0.085, h * 0.072, foot - tall * 0.985);
    track(bird, [[7300, { x: w * 0.7, y: -h * 0.24, o: 0 }], [7310, { o: 1 }, OUT], [8050, { x: 0, y: 0 }, OUT], [8130, { sy: 0.85 }], [8250, { sy: 1 }], [8700, { sx: 1 }], [8780, { sx: -1 }], [9200, {}], [9280, { sx: 1 }]]);
    p.say('gust', 500, 4900);
    p.say('cheep', 8100, 8800);
    p.voice('meow5', 9000, 0.650, 0.4);
  }],
  show: { shapes: ['flake', 'paw', 'dot'], colors: ['#ffffff', '#dfe8f2', '#b0a698', '#d8d86a'] },
};
export default day;
