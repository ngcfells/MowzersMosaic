/** World Pianist Day: the board is black and white keys, fast fingers go down them, and the lid is shut; four paws on one piano walk past, over and under one another, and the chord has a tail in it. */
import { IN, OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const L = '#28242c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** An arm from below with a paw at its top, 70 x 260; a sleeve with a white cuff. */
const PAW = (paint: number, sleeve: string) => { const coat = catCoat(paint); return svg('0 0 70 260', `<path d="M12 260 L18 92 H52 L58 260 Z" fill="${sleeve}" ${S}/><path d="M16 80 H54 V96 H16 Z" fill="#fff" ${S}/><path d="M20 82 C6 66 6 40 14 30 C16 14 28 12 31 22 C33 10 46 12 46 24 C52 16 62 24 58 38 C62 56 58 72 50 82 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3" stroke-linejoin="round"/><path d="M31 22 V36 M46 24 V36" stroke="${coat.line}" stroke-width="2.600" stroke-linecap="round"/>`); };

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [turns, plays, shuts, ends] = [80, 1000, 3900, 4700];
    // Each column is a key. The black ones are where they always are: two, three, two, three.
    const press = (col: number): number[] => range(4, (one) => plays + one * 700 + (one % 2 ? b.cols - 1 - col : col) * (520 / b.cols));
    for (const tile of b.tiles) {
      const own = b.random();
      const first = tile.row === 0;
      const last = tile.row === b.rows - 1;
      const key = cover(tile, `inset:${first ? 0 : -1}px 0 ${last ? 0 : -1}px 0;background:linear-gradient(90deg, #fffef8 80%, #e4dcd0);border-left:1.500px solid ${L};border-right:1.500px solid ${L};${last ? `border-bottom:2.500px solid ${L};border-radius:0 0 8px 8px;` : ''}box-sizing:border-box`);
      const at = turns + (tile.col / b.cols) * 400 + own * 60;
      track(key, [[at, { sx: 0, o: 1 }, OUT], [at + 260, { sx: 1 }]]);
      const keys: Key[] = press(tile.col).flatMap((time): Key[] => [[time, { y: 0 }, OUT], [time + 60, { y: b.size * 0.260 }], [time + 130, { y: b.size * 0.260 }, OUT], [time + 190, { y: 0 }]]);
      track(tile.el, [...keys, [ends, { y: 0 }, IN], [ends + 650, { y: b.view.height }]]);
      tile.el.style.zIndex = '3';
    }
    const pitch = width / b.cols;
    for (const col of range(b.cols - 1, (index) => index)) {
      if ([2, 6].includes(col % 7)) continue;
      const long = height * 0.580;
      const black = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(90deg, #4c4854, #28242c 30%);border:2px solid ${L};border-radius:0 0 6px 6px;box-sizing:border-box"></div>`, left + (col + 1) * pitch, top + long / 2, pitch * 0.560, long);
      black.style.zIndex = '5';
      black.style.transformOrigin = '50% 0';
      track(black, [[turns + 400 + col * 40, { sy: 0 }, OUT], [turns + 700 + col * 40, { sy: 1, y: 0 }], [ends, { y: 0 }, IN], [ends + 650, { y: b.view.height }]]);
    }
    const ps = Math.max(pitch * 2.100, 46);
    for (const side of [0, 1]) {
      const paw = b.prop(PAW(3, '#28242c'), b.mid.x, top + height * 0.660 + ps * 1.857, ps, ps * 3.714);
      paw.style.zIndex = '6';
      const keys: Key[] = [[plays - 350, { x: (side ? 1 : -1) * width * 0.350, y: b.view.height }, OUT]];
      for (const run of range(4, (index) => index)) for (const step of range(5, (index) => index)) { const part = (step + 0.500) / 5; const along = run % 2 ? 1 - part : part; const at = plays + run * 700 + part * 520; const mine = step % 2 === side; keys.push([at, { x: (along - 0.500) * width * 0.920 + (side ? 1 : -1) * ps * 0.280, y: mine ? 0 : -ps * 0.380, r: (side ? -1 : 1) * 5 }, SOFT]); }
      keys.push([shuts - 200, { y: b.view.height }]);
      track(paw, keys);
    }
    const lid = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(#544c5c, #28242c);border:4px solid ${L};border-radius:8px;box-sizing:border-box"></div><div style="position:absolute;left:6%;right:6%;top:6%;height:5%;background:#fff;opacity:0.180;border-radius:99px"></div><div style="position:absolute;left:32%;right:32%;bottom:7%;height:3%;background:#dcb45c;border-radius:99px"></div>`, b.mid.x, b.mid.y, width * 1.040, height * 1.030);
    lid.style.zIndex = '7';
    lid.style.transformOrigin = '50% 0';
    track(lid, [[shuts, { sy: 0, o: 0 }], [shuts + 1, { o: 1 }, IN], [shuts + 420, { sy: 1 }], [shuts + 470, { sy: 0.980 }], [shuts + 530, { sy: 1 }], [ends, { y: 0 }, IN], [ends + 650, { y: b.view.height * 1.050 }]]);
    b.say('pluck', ...range(20, (one) => plays + Math.floor(one / 5) * 700 + ((one % 5) + 0.500) * 104));
    b.say('swish', turns + 100);
    b.say('thud', shuts + 420);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c2c3c, #8c4c4c)');
    const span = Math.max(w * 1.020, h * 0.800);
    const deskFoot = p.floor - h * 0.400;
    // Polished every Friday. One can see in it who is playing, and that neither of them is looking at the notes.
    const front = p.prop(`<div style="position:absolute;inset:0;background:linear-gradient(#3c2c34, #1c181c);border-top:5px solid #6c5060;box-sizing:border-box"></div>`, mid, span, h * 0.560, deskFoot);
    front.style.zIndex = '1';
    const [starts, walks, crosses, chord, holds] = [400, 900, 3800, 7100, 8200];
    const heads = phone ? h * 0.210 : h * 0.260;
    for (const side of [0, 1]) { const x = mid + (side ? 1 : -1) * (phone ? w * 0.270 : h * 0.420); for (const mood of ['calm', 'happy'] as const) { const face = p.prop(headSvg(side ? 4 : 1, mood), x, heads, heads * 0.867, deskFoot - h * 0.100); face.style.zIndex = '2'; face.style.filter = 'opacity(0.450)'; track(face, [...(mood === 'calm' ? [[0, { o: 1 }] as Key] : [[0, { o: 0 }] as Key]), ...range(12, (one): Key => [starts + one * 540, { r: (one + side) % 2 ? 7 : -7, y: one % 2 ? 0 : h * 0.010 }, SOFT]), [chord, { o: mood === 'calm' ? 1 : 0, r: 0 }], [chord + 1, { o: mood === 'calm' ? 0 : 1 }], [holds, { r: side ? -9 : 9 }, SOFT], [holds + 900, { r: side ? -5 : 5 }]]); } }
    const sheet = p.prop(svg('0 0 160 110', `<path d="M4 8 C30 0 60 2 80 10 C100 2 130 0 156 8 V104 C130 96 100 98 80 106 C60 98 30 96 4 104 Z" fill="#fff8e8" ${S}/><path d="M80 10 V106" ${S}/>${[0, 1].map((page) => [28, 58].map((y) => `<g transform="translate(${page * 76 + 12} ${y})"><path d="M0 0 H56 M0 6 H56 M0 12 H56 M0 18 H56" stroke="#8c8088" stroke-width="1.200"/><g fill="${L}"><ellipse cx="10" cy="14" rx="4" ry="3"/><ellipse cx="26" cy="8" rx="4" ry="3"/><path d="M41 14 l1 -8 l4 3 h3 l4 -3 l1 8 c-1 5 -12 5 -13 0 Z"/></g><path d="M13.500 14 V-3 M29.500 8 V-8" stroke="${L}" stroke-width="1.800"/></g>`).join('')).join('')}`), mid, h * (phone ? 0.270 : 0.340), h * (phone ? 0.186 : 0.234), deskFoot - h * (phone ? 0.290 : 0.240));
    sheet.style.zIndex = '2';
    const count = phone ? 14 : 24;
    const pitch = span / count;
    const kh = h * 0.340;
    const keyTop = p.floor - h * 0.400;
    const base = p.prop('', mid, span, h * 0.420);
    base.style.cssText += `;background:#28242c;z-index:3`;
    const X = (key: number) => mid - span / 2 + (key + 0.500) * pitch;
    const beats: Map<number, number[]> = new Map();
    const hit = (key: number, at: number) => { const list = beats.get(key) ?? []; list.push(at); beats.set(key, list); };
    // Left goes up while right goes down: in the middle they have to come to some arrangement.
    const ps = h * (phone ? 0.150 : 0.170);
    const step = 250;
    const steps = Math.floor((chord - 300 - walks) / step);
    const lanes: readonly (readonly [paint: number, sleeve: string, at: (part: number) => number])[] = [
      [1, '#4c6ca4', (part) => 0.140 + 0.500 * (0.500 - 0.500 * Math.cos(part * Math.PI * 2))],
      [1, '#4c6ca4', (part) => 0.300 + 0.540 * (0.500 - 0.500 * Math.cos(part * Math.PI * 2))],
      [4, '#a44c5c', (part) => 0.700 - 0.540 * (0.500 - 0.500 * Math.cos(part * Math.PI * 2))],
      [4, '#a44c5c', (part) => 0.860 - 0.500 * (0.500 - 0.500 * Math.cos(part * Math.PI * 2))],
    ];
    const lands = p.floor - h * 0.150;
    for (const [one, [paint, sleeve, where]] of lanes.entries()) {
      const arm = p.prop(PAW(paint, sleeve), mid, ps, ps * 3.714, lands + ps * 3.714 - ps * 0.430);
      arm.style.zIndex = one % 2 ? '8' : '7';
      const keys: Key[] = [[starts, { x: (where(0) - 0.500) * span, y: h * 0.500 }, OUT]];
      for (const beat of range(steps, (index) => index)) {
        const at = walks + beat * step;
        const spot = Math.round(where(beat / (steps - 1)) * count - 0.500);
        const down = (beat + one) % 2 === 0;
        keys.push([at, { x: X(spot) - mid, y: down ? h * 0.012 : -h * (one % 2 ? 0.075 : 0.045), r: (where(beat / (steps - 1)) - 0.500) * -24 }, SOFT]);
        if (down) hit(spot, at);
      }
      const final = Math.round((0.180 + one * 0.200) * count);
      keys.push([chord - 150, { x: X(final) - mid, y: -h * 0.110, r: (one - 1.500) * 5 }, IN], [chord, { y: h * 0.014 }], [holds + 600, { y: h * 0.014 }, SOFT], [holds + 1100, { y: -h * 0.060 }]);
      hit(final, chord);
      track(arm, keys);
    }
    const tailKey = count - 2;
    for (const key of [tailKey - 1, tailKey]) hit(key, chord + 220);
    for (const key of range(count, (index) => index)) {
      const white = p.prop(`<div style="position:absolute;inset:0;background:linear-gradient(90deg, #fffef8 82%, #dcd4cc);border:2px solid ${L};border-radius:0 0 7px 7px;box-sizing:border-box"></div>`, X(key), pitch, kh, keyTop + kh);
      white.style.zIndex = '4';
      const mine = [...new Set(beats.get(key) ?? [])].sort((one, two) => one - two).filter((at, _, all) => at <= chord || !all.includes(chord));
      track(white, mine.length ? mine.flatMap((at): Key[] => [[at - 40, { y: 0 }], [at, { y: h * 0.016 }], [at >= chord ? holds + 500 : at + 120, { y: h * 0.016 }], [at >= chord ? holds + 600 : at + 200, { y: 0 }]]) : [[0, { y: 0 }]]);
      if ([2, 6].includes(key % 7) || key === count - 1) continue;
      const black = p.prop(`<div style="position:absolute;inset:0;background:linear-gradient(90deg, #54505c, #28242c 30%);border:2px solid ${L};border-radius:0 0 5px 5px;box-sizing:border-box"></div>`, X(key) + pitch / 2, pitch * 0.560, kh * 0.580, keyTop + kh * 0.580);
      black.style.zIndex = '5';
    }
    // It was not in the notes either. It is the best note in it.
    const coat = catCoat(1);
    const tail = p.prop(svg('0 0 160 120', `<path d="M164 14 C120 8 118 60 88 66 C62 72 40 62 26 92" fill="none" stroke="${coat.line}" stroke-width="26" stroke-linecap="round"/><path d="M164 14 C120 8 118 60 88 66 C62 72 40 62 26 92" fill="none" stroke="${coat.fur}" stroke-width="20" stroke-linecap="round"/><path d="M130 14 l-4 18 M112 42 l-14 -10 M84 56 l2 18 M56 60 l4 18" stroke="${coat.mark}" stroke-width="7" stroke-linecap="round"/>`), w - h * 0.140, h * 0.330, h * 0.248, lands + h * 0.010);
    tail.style.zIndex = '9';
    tail.style.transformOrigin = '100% 10%';
    track(tail, [[crosses, { r: 70, x: h * 0.450 }, OUT], [crosses + 600, { r: 50, x: h * 0.200 }, SOFT], [crosses + 1200, { r: 60, x: h * 0.450 }], [chord - 500, { r: 60, x: h * 0.450 }, OUT], [chord - 80, { r: 45, x: 0 }, IN], [chord + 220, { r: 0 }], [chord + 320, { r: 5 }, SOFT], [chord + 420, { r: 0 }], [holds, { r: 0 }, SOFT], [holds + 400, { r: 10 }, SOFT], [holds + 800, { r: 0 }, SOFT], [holds + 1200, { r: 10 }]]);
    for (const one of range(16, (index) => index)) { const note = p.prop(`<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M10 29 V6 L25 3 V25" fill="none" stroke="#fcd46c" stroke-width="3.600" stroke-linejoin="round"/><ellipse cx="6.500" cy="29.500" rx="5" ry="4" fill="#fcd46c"/><ellipse cx="21.500" cy="25.500" rx="5" ry="4" fill="#fcd46c"/></svg>`, mid + (((one * 0.755) % 1) - 0.500) * Math.min(w, h * 1.600), h * 0.054, h * 0.065, keyTop); note.style.zIndex = '6'; const at = one < 11 ? walks + one * 540 : chord + (one - 11) * 60; track(note, [[at, { o: 0, s: 0.400 }], [at + 180, { o: 1, s: 1 }, SOFT], [at + 800, { y: -h * 0.200, r: one % 2 ? 12 : -12, x: (one % 2 ? 1 : -1) * h * 0.030 }, SOFT], [at + 1500, { y: -h * 0.420, r: 0, x: 0, o: 0 }]]); }
    p.say('pluck', ...range(steps, (one) => walks + one * step));
    p.say('twang', chord, chord + 30);
    p.say('thud', chord + 220);
    p.voice('meow2', chord + 500, 1, 0.450);
    p.voice('purr', holds, 1, 0.500);
  }],
  show: { shapes: ['star', 'heart', 'paw'], colors: ['#fcd46c', '#4c6ca4', '#a44c5c', '#fff8e8'] },
};
export default day;
