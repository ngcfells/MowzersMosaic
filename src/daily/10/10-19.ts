/** New Friends Day: two tiles bump, say sorry, and go off together, and so do the next two; a cat alone on a seesaw, a snail gets on, and it takes all afternoon. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#3c3044';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width } = b.box;
    const [starts, ends] = [150, 5000];
    const tones = [['#f8a45c', '#5cb4d8'], ['#f87c94', '#8ccc5c'], ['#b48ce0', '#fcd05c'], ['#5cc4a4', '#f8b4c8']] as const;
    const pairs = new Map<string, (typeof b.tiles)[number][]>();
    for (const tile of b.tiles) { const key = `${tile.row} ${Math.floor(tile.col / 2)}`; pairs.set(key, [...(pairs.get(key) ?? []), tile]); }
    const list = [...pairs.values()].map((pair) => ({ pair, own: b.random() })).sort((one, two) => two.pair[0]!.row - one.pair[0]!.row + (two.own - one.own) * 3);
    const bumps: number[] = [];
    for (const [index, { pair }] of list.entries()) {
      const at = starts + (index / list.length) ** 0.750 * (ends - starts - 1700);
      if (index % Math.ceil(list.length / 10) === 0) bumps.push(at + 260);
      const tone = tones[index % 4]!;
      const way = (pair[0]!.dx + (pair[1]?.dx ?? 0)) / 2 < 0 ? -1 : 1;
      const run = b.view.width / 2 + b.size * 3 - way * pair[0]!.dx;
      for (const [one, tile] of pair.entries()) {
        const side = one ? 1 : -1;
        const face = (mood: 'oh' | 'glad') => `<svg class="${mood}" viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M5 3 H35 C38 3 38 37 35 37 H5 C2 37 2 3 5 3 Z" fill="${tone[one]!}" stroke="${L}" stroke-width="2.400"/>${mood === 'oh' ? `<circle cx="${20 - side * 2 - 7}" cy="17" r="3.600" fill="#fff" stroke="${L}" stroke-width="1.600"/><circle cx="${20 - side * 2 + 7}" cy="17" r="3.600" fill="#fff" stroke="${L}" stroke-width="1.600"/><circle cx="${20 - side * 3.400 - 7}" cy="17" r="1.500" fill="${L}"/><circle cx="${20 - side * 3.400 + 7}" cy="17" r="1.500" fill="${L}"/><circle cx="${20 - side * 2}" cy="28" r="2.600" fill="${L}"/>` : `<path d="M10 18 q3 -4 6 0 M24 18 q3 -4 6 0 M13 25 q7 7 14 0" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/><circle cx="8" cy="25" r="2.600" fill="#ff8ca4" opacity="0.700"/><circle cx="32" cy="25" r="2.600" fill="#ff8ca4" opacity="0.700"/>`}</svg>`;
        const mask = cover(tile, 'inset:0', `${face('oh')}${face('glad')}`);
        track(mask, [[at + 200, { o: 0 }], [at + 260, { o: 1 }]]);
        tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 240, duration: 40, fill: 'both' }));
        track(mask.querySelector('.oh')!, [[at + 760, { o: 1 }], [at + 761, { o: 0 }]]);
        track(mask.querySelector('.glad')!, [[at + 760, { o: 0 }], [at + 761, { o: 1 }]]);
        // Back a little, forward, bump. "Oh! Sorry." "No, me." And they have already begun.
        const steps = 8;
        track(tile.el, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 130, { x: side * b.size * 0.260 }, IN], [at + 250, { x: -side * b.size * 0.060, r: 0 }, OUT], [at + 400, { x: side * b.size * 0.180, r: side * 14 }, SOFT], [at + 580, { r: side * 6 }, SOFT], [at + 760, { x: 0, r: -side * 8 }, SOFT], [at + 900, { r: 0 }], ...range(steps, (beat): Key => { const part = (beat + 1) / steps; return [at + 900 + part * 800, { x: way * run * part ** 1.300, y: (beat + one) % 2 ? 0 : -b.size * 0.300, r: ((beat + one) % 2 ? -1 : 1) * 8 }, SOFT]; })]);
        tile.el.style.zIndex = String(3 + (index % 3));
      }
      if (index % Math.ceil(list.length / 9) === 0) { const heart = b.prop('<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C4 22 2 12 6 6 C11 0 18 3 20 9 C22 3 29 0 34 6 C38 12 36 22 20 33 Z" fill="#f0547c" stroke="#3c3044" stroke-width="2.400" stroke-linejoin="round"/></svg>', pair[0]!.x + b.size * 0.500, pair[0]!.y - b.size * 0.700, Math.min(width * 0.110, 36)); heart.style.zIndex = '7'; track(heart, [[at + 700, { s: 0, o: 1 }, OUT], [at + 860, { s: 1.200 }, SOFT], [at + 1300, { y: -b.size, s: 1, o: 0 }]]); }
    }
    b.say('tok', ...bumps);
    b.say('squeak', ...bumps.filter((_, one) => one % 3 === 0).map((at) => at + 180));
    b.say('hop', ...bumps.filter((_, one) => one % 3 === 1).map((at) => at + 750));
    b.voice('trill2', 1500, 1.200, 0.350);
    b.voice('trill1', 3000, 1.300, 0.350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4dcf4, #ecf8dc 75%)');
    const evening = p.sky('linear-gradient(#f0945c, #fcd49c 70%)');
    const night = p.sky('linear-gradient(#2c2c5c, #7c6ca4 80%)');
    const [comes, climbs, there, rocks] = [900, 2200, 7000, 7700];
    track(evening, [[3300, { o: 0 }], [5200, { o: 1 }]]);
    track(night, [[5700, { o: 0 }], [7300, { o: 1 }]]);
    // The sun has other appointments. It goes as slowly as it can.
    const sun = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="#fcdc5c"/></svg>', mid, h * 0.200, h * 0.200, p.floor - h * 0.030);
    sun.style.zIndex = '1';
    const arc = (part: number) => ({ x: (part * 2 - 1) * w * 0.440, y: -Math.sin(Math.max(0, part) * Math.PI) * h * 0.750 });
    track(sun, range(15, (one): Key => { const part = one / 14; return [200 + part * 6500, { ...arc(0.180 + part * 0.900) }]; }));
    for (const one of range(phone ? 10 : 22, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.500" fill="#fff4c4"/></svg>', ((one * 0.755) % 1) * w, h * 0.016, h * 0.016, p.floor - h * (0.520 + ((one * 0.570) % 1) * 0.450)); star.style.zIndex = '1'; track(star, [[6300 + one * 60, { o: 0 }], [6700 + one * 60, { o: 1 }]]); }
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34 C70 16 150 30 220 22 C300 12 350 28 400 20 V100 H0 Z" fill="#84bc64"/></svg>', mid, w * 1.020, h * 0.330).style.zIndex = '1';
    const half = Math.min(w * 0.400, h * 0.560);
    const pivot = { x: mid, y: p.floor - h * 0.230 };
    const base = p.prop(svg('0 0 100 90', `<path d="M50 6 L88 86 H12 Z" fill="#e8645c" ${S}/><circle cx="50" cy="20" r="8" fill="#fcd05c" ${S}/>`), mid, h * 0.220, h * 0.198, p.floor - h * 0.060);
    base.style.zIndex = '5';
    // Everything that sits on the board belongs to the board: it is one drawing that turns.
    const lean = 13;
    const u = half / 100;
    const deck = p.prop('<div class="ride" style="position:absolute;inset:0"></div>', mid, half * 2.200, h * 0.060, pivot.y + h * 0.020);
    deck.style.zIndex = '4';
    deck.style.transformOrigin = '50% 50%';
    deck.firstElementChild!.innerHTML = `<svg viewBox="-110 -8 220 16" preserveAspectRatio="none" overflow="visible" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M-108 -5 H108 V5 H-108 Z" fill="#5c9cd8" ${S}/></svg>`;
    const on = (html: string, at: number, wide: number, tall: number) => { const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${(50 + (at / 110) * 50).toFixed(2)}%;bottom:78%;width:${wide.toFixed(0)}px;height:${tall.toFixed(0)}px;margin-left:${(-wide / 2).toFixed(0)}px`; el.innerHTML = html.replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" '); deck.firstElementChild!.append(el); return el; };
    const tall = h * (phone ? 0.330 : 0.400);
    const seat = -78;
    const [waits, hopes, glad] = (['calm', 'scared', 'happy'] as const).map((mood) => on(catSitSvg(0, mood), seat, tall * 0.780, tall));
    const switches = [0, comes + 500, comes + 1300, there];
    track(waits!, [[switches[0]!, { o: 1 }], [switches[1]!, { o: 1 }], [switches[1]! + 1, { o: 0 }], [switches[2]!, { o: 0 }], [switches[2]! + 1, { o: 1 }], ...range(8, (one): Key => [switches[2]! + 300 + one * 550, { r: one % 2 ? 2.500 : -2.500 }, SOFT]), [there, { r: 0, o: 1 }], [there + 1, { o: 0 }]]);
    track(hopes!, [[switches[1]!, { o: 0 }], [switches[1]! + 1, { o: 1 }], [switches[2]!, { o: 1 }], [switches[2]! + 1, { o: 0 }]]);
    track(glad!, [[there, { o: 0 }], [there + 1, { o: 1 }], ...range(7, (one): Key => [there + 250 + one * 370, { y: one % 2 ? 0 : -h * 0.014 }, SOFT])]);
    const SNAIL = `<path d="M6 58 C10 50 30 52 44 50 C60 50 74 48 78 34 C80 26 92 26 92 36 C92 50 84 60 70 60 H8 Z" fill="#f4c49c" ${S}/><path d="M80 30 L77 14 M89 29 L93 14" ${S}/><circle cx="77" cy="12" r="4" fill="#fff" ${S}/><circle cx="94" cy="12" r="4" fill="#fff" ${S}/><path d="M80 44 q4 4 8 0" fill="none" ${S}/><circle cx="42" cy="34" r="24" fill="#b47cd0" ${S}/><path d="M42 34 m0 -4 a7 7 0 1 1 -8 7 a14 14 0 1 1 22 6" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
    const ss = h * (phone ? 0.170 : 0.200);
    const flipped = `<svg viewBox="0 0 100 64" overflow="visible" aria-hidden="true"><g transform="translate(100 0) scale(-1 1)">${SNAIL}</g></svg>`;
    // On the ground first, which already took a while. Then along the board, from the far end.
    const walker = p.prop(flipped, mid + half * 1.080, ss, ss * 0.640, p.floor - h * 0.060);
    walker.style.zIndex = '6';
    track(walker, [[comes - 700, { x: w * 0.500 }, SOFT], [comes + 300, { x: h * 0.120 }], ...range(4, (one): Key => [comes + 300 + (one + 1) * 200, { x: h * 0.120 * (1 - (one + 1) / 4), sx: one % 2 ? 1 : 1.120 }, SOFT]), [climbs, { o: 1, x: 0, sx: 1 }], [climbs + 1, { o: 0 }]]);
    const rider = on(flipped, 96, ss, ss * 0.640);
    const moves = 16;
    track(rider, [[climbs - 1, { o: 0, x: 0 }], [climbs, { o: 1 }], ...range(moves, (one): Key => { const part = (one + 1) / moves; return [climbs + part * (there - climbs), { x: -part * 16 * u, sx: one % 2 ? 1 : 1.140 }, SOFT]; })]);
    // It weighs as much as a letter. But it stays; and if one stays, it does something after all.
    const tilt = (time: number) => { const part = Math.max(0, Math.min(1, (time - climbs) / (there + 300 - climbs))); return -lean * (1 - part ** 2.600); };
    track(deck, [[0, { r: -lean }], [comes + 500, { r: -lean }], ...range(16, (one): Key => { const time = climbs + ((one + 1) / 16) * (there + 300 - climbs); return [time, { r: tilt(time) }]; }), [rocks, { r: 0 }, SOFT], [rocks + 450, { r: 9 }, SOFT], [rocks + 950, { r: -9 }, SOFT], [rocks + 1450, { r: 8 }, SOFT], [rocks + 1950, { r: -6 }, SOFT], [9950, { r: 0 }]]);
    const heart = p.prop('<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C4 22 2 12 6 6 C11 0 18 3 20 9 C22 3 29 0 34 6 C38 12 36 22 20 33 Z" fill="#f0547c" stroke="#3c3044" stroke-width="2.400" stroke-linejoin="round"/></svg>', mid, h * 0.120, h * 0.108, p.floor - h * 0.440);
    heart.style.zIndex = '6';
    track(heart, [[there + 200, { s: 0, o: 1 }, OUT], [there + 420, { s: 1.200 }, SOFT], [there + 600, { s: 1 }], ...range(4, (one): Key => [there + 1000 + one * 450, { s: one % 2 ? 1 : 1.120 }, SOFT])]);
    p.say('cheep', 500, 2000, 3400);
    p.say('fiddle', climbs + 500);
    p.say('squeak', rocks + 200, rocks + 700, rocks + 1200, rocks + 1700);
    p.say('spook', 6600);
    p.voice('meow3', 300, 0.900, 0.400);
    p.voice('meow4', comes + 550, 1.200, 0.450);
    p.voice('trill1', there + 150, 1.100, 0.500);
    p.voice('purr', there + 1100);
  }],
  show: { shapes: ['heart', 'star', 'flower'], colors: ['#f0547c', '#5c9cd8', '#fcd05c', '#b47cd0'] },
};
export default day;
