/** Mechanical Pencil Day: click, and a column moves up one, click, until the leads fall out of the top; a blueprint is drawn of a cat, front, side and top, with measurements, and its tail slaps one of them off the sheet. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const pens = Math.max(3, Math.min(6, Math.floor(b.cols / 2)));
    const band = width / pens;
    const clicks = 6;
    const [shapes, first, beat] = [200, 1300, 520];
    const colors = ['#e8505c', '#3c8cd0', '#f0b03c', '#4ca878', '#8c64c0', '#e88c4c'];
    const rise = height / clicks;
    for (const tile of b.tiles) {
      const pen = Math.min(pens - 1, Math.floor((tile.x - left) / band));
      const middle = left + (pen + 0.500) * band;
      // A column of tiles is a lead, if one squeezes it a little.
      const lead = cover(tile, 'inset:-1px -1px;background:linear-gradient(90deg, #24242c, #6c6c7c 40%, #2c2c34)');
      const at = shapes + pen * 90 + ((tile.y - top) / height) * 250;
      track(lead, [[at, { o: 0 }], [at + 250, { o: 1 }]]);
      const narrow = 0.300;
      const x = middle + (tile.x - middle) * narrow - tile.x;
      const keys: Key[] = [[at + 150, { x: 0, sx: 1, y: 0 }, SOFT], [shapes + 750 + pen * 60, { x, sx: narrow }]];
      const own = pen * 70;
      for (const click of range(clicks, (one) => one)) {
        const when = first + click * beat + own;
        keys.push([when, { y: -click * rise }, OUT], [when + 110, { y: -(click + 1) * rise }]);
        // What is over the top has nothing more to hold on to.
        if (tile.y - (click + 1) * rise < top - rise * 0.300) { const side = (tile.row + pen) % 2 ? 1 : -1; const high = -(click + 1) * rise; keys.push([when + 180, { y: high }, OUT], [when + 420, { x: x + side * band * 0.500, y: high - b.size * 0.800, r: side * 70 }, IN], [when + 1050, { x: x + side * band * 0.900, y: b.view.height - tile.y + b.size, r: side * 240 }]); break; }
      }
      const end = keys.at(-1)!;
      if (end[0] > 5450) keys[keys.length - 1] = [5450, end[1]];
      track(tile.el, keys);
    }
    const long = b.view.height - top + 40;
    for (const pen of range(pens, (one) => one)) {
      const x = left + (pen + 0.500) * band;
      const wide = band * 0.620;
      const cone = wide * 0.900;
      const body = b.prop(`${svg('0 0 60 54', '<path d="M22 0 H38 L56 54 H4 Z" fill="#c4ccd8" stroke="#24283c" stroke-width="3" stroke-linejoin="round"/><path d="M14 26 H46 M10 38 H50" stroke="#8c94a8" stroke-width="3"/>')}<div style="position:absolute;left:4%;right:4%;top:${cone.toFixed(1)}px;bottom:0;background:linear-gradient(90deg, #00000030, transparent 25%, #ffffff50 40%, transparent 55%, #00000030), ${colors[pen % 6]!};border:2.500px solid #24283c;box-sizing:border-box"></div>`, x, top + height * 0.560 + long / 2, wide, long);
      Object.assign((body.firstElementChild as SVGElement).style, { position: 'absolute', left: '0', top: '0', width: '100%', height: `${cone.toFixed(1)}px` });
      body.style.zIndex = '5';
      const keys: Key[] = [[shapes + 350 + pen * 60, { y: long }, OUT], [shapes + 900 + pen * 60, { y: 0 }]];
      for (const click of range(clicks, (one) => one)) { const when = first + click * beat + pen * 70; keys.push([when - 90, { y: 0 }, OUT], [when, { y: -b.size * 0.280 }, SOFT], [when + 160, { y: 0 }]); }
      keys.push([4750, { y: 0 }, IN], [5400, { y: long }]);
      track(body, keys);
    }
    b.say('tok', ...range(clicks, (one) => first + one * beat), ...range(clicks, (one) => first + one * beat + 140));
    b.say('clank', first + beat * 2, first + beat * 4);
    b.say('rattle', 4300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('#2458a0');
    const grid = p.sky(`repeating-linear-gradient(#ffffff1c 0 1px, transparent 1px ${(h * 0.050).toFixed(1)}px), repeating-linear-gradient(90deg, #ffffff1c 0 1px, transparent 1px ${(h * 0.050).toFixed(1)}px)`);
    grid.style.isolation = 'isolate';
    const line = 'fill="none" stroke="#f0f8ff" stroke-linecap="round" stroke-linejoin="round"';
    const strokes = (parts: readonly string[], from: number, ms: number, wide = 1.300) => parts.map((d, index) => `<path class="ink" pathLength="100" data-at="${Math.round(from + (index / parts.length) * ms)}" data-ms="${Math.round((ms / parts.length) * 1.250)}" d="${d}" ${line} stroke-width="${wide}" stroke-dasharray="100 200" stroke-dashoffset="101"/>`).join('');
    const drawn = (art: HTMLElement) => { for (const path of art.querySelectorAll<SVGPathElement>('.ink')) { path.animate([{ strokeDashoffset: 101 }, { strokeDashoffset: 0 }], { delay: Number(path.dataset.at), duration: Number(path.dataset.ms), fill: 'both', easing: SOFT }); path.animate([{ opacity: 0 }, { opacity: 1 }], { delay: Number(path.dataset.at), duration: 1, fill: 'both' }); } };
    const tall = h * (phone ? 0.400 : 0.560);
    // Where the views stand: on a tall page two above and one below, on a wide one in a row.
    const spots = phone ? { front: [-w * 0.230, 0.440], side: [w * 0.240, 0.470], top: [-w * 0.130, 0.090] } : { front: [-h * 0.560, 0.180], side: [h * 0.040, 0.240], top: [h * 0.620, 0.240] };
    // Front: ears, head, eyes, whiskers, body, paws, tail.
    const body = ['M13 13 L11 2 L20 8 C23 7 27 7 30 8 L39 2 L37 13', 'M13 13 C10 24 16 33 25 33 C34 33 40 24 37 13', 'M17 32 C8 40 6 52 9 60 C14 63 36 63 41 60 C44 52 42 40 33 32', 'M19 44 V60 M31 44 V60 M20 60 q-3 2 -6 0 M36 60 q-3 2 -6 0'];
    const tail = 'M41 58 C52 56 50 44 46 42';
    const eyes = 'M19 18 v3 M31 18 v3';
    const face = ['M23.500 24 h3 l-1.500 1.800 Z M25 26 q-2.500 3 -4.500 1 M25 26 q2.500 3 4.500 1', 'M14 23 L4 21 M14 26 L4 28 M36 23 L46 21 M36 26 L46 28'];
    const measure = ['M-4 2 V62 M-7 2 h6 M-7 62 h6 M-6 5 l2 -3 l2 3 M-6 59 l2 3 l2 -3', 'M9 69 H41 M9 66 v6 M41 66 v6 M12 67 l-3 2 l3 2 M38 67 l3 2 l-3 2'];
    const label = (x: number, y: number, words: string, at: number, size = 5) => `<text class="say" data-at="${at}" x="${x}" y="${y}" font-family="ui-monospace, monospace" font-weight="700" font-size="${size}" text-anchor="middle" fill="#ffe88c">${words}</text>`;
    const front = p.prop(`<svg viewBox="-12 -4 74 84" aria-hidden="true" overflow="visible">${strokes([...body, ...face], 500, 1600)}<g class="eyes" style="transform-origin:25px 19.500px">${strokes([eyes], 2100, 150)}</g><g class="tail" style="transform-origin:41px 58px">${strokes([tail], 2250, 200)}</g>${strokes([measure[0]!], 5000, 250, 0.900)}${label(-9, 34, '64', 5400)}<g class="wide" style="transform-origin:9px 69px">${strokes([measure[1]!], 5250, 250, 0.900)}${label(25, 77, '32', 5500)}</g></svg>`, mid + spots.front[0]!, tall * 0.880, tall, p.floor - h * spots.front[1]!);
    // Side: walking to the right, which it had not agreed to.
    const flank = ['M70 22 L72 10 L79 16 C84 15 88 16 91 18 L96 12 L97 24 C100 32 94 38 86 38 C78 38 72 34 70 26', 'M72 32 C60 28 40 28 24 30 C14 32 14 42 18 48', 'M18 46 L16 64 h7 L27 50 C40 54 52 54 62 50 L64 64 h7 L72 48 C76 44 78 40 78 37', 'M16 36 C4 32 6 18 2 12', 'M88 25 v3 M96 30 l-3 1 M88 34 q3 1 5 -1'];
    const side = p.prop(`<svg viewBox="-4 0 108 84" aria-hidden="true" overflow="visible">${strokes(flank, 2300, 1300, 1.700)}${strokes(['M2 72 H97 M2 69 v6 M97 69 v6 M6 70 l-4 2 l4 2 M93 70 l4 2 l-4 2'], 5500, 350, 1.200)}${label(50, 82, '95 + tail', 5800, 7)}</svg>`, mid + spots.side[0]!, tall * (phone ? 0.780 : 0.860), tall * (phone ? 0.607 : 0.669), p.floor - h * spots.side[1]!);
    const above = ['M50 12 C62 12 66 24 62 34 C68 48 68 66 60 78 C54 84 46 84 40 78 C32 66 32 48 38 34 C34 24 38 12 50 12', 'M39 20 L36 10 L44 14 M61 20 L64 10 L56 14', 'M50 82 C52 92 40 94 44 100', 'M42 46 h16 M41 56 h18 M42 66 h16'];
    const plan = p.prop(`<svg viewBox="24 4 56 100" aria-hidden="true" overflow="visible">${strokes(above, 3600, 1100, 1.700)}${strokes(['M72 12 V80 M69 12 h6 M69 80 h6'], 5800, 250, 1.200)}${label(80, 48, '68', 6000, 7)}</svg>`, mid + spots.top[0]!, tall * 0.420, tall * 0.750, p.floor - h * spots.top[1]!);
    for (const art of [front, side, plan]) { drawn(art); for (const word of art.querySelectorAll<SVGTextElement>('.say')) word.animate([{ opacity: 0 }, { opacity: 1 }], { delay: Number(word.dataset.at), duration: 120, fill: 'both' }); }
    // The corner every such sheet has.
    const plate = p.prop(svg('0 0 110 44', `<path d="M1 1 H109 V43 H1 Z M1 16 H109 M1 30 H109 M62 16 V43" ${line} stroke-width="1.600"/><g font-family="ui-monospace, monospace" font-weight="700" font-size="8" fill="#f0f8ff"><text x="6" y="12">CAT, ORDINARY</text><text x="6" y="26">SCALE</text><text x="68" y="26">1 : 1</text><text x="6" y="40">LEGS</text><text x="68" y="40">4</text></g>`), phone ? mid + w * 0.260 : mid + h * 0.780, h * (phone ? 0.260 : 0.300), h * (phone ? 0.104 : 0.120), p.floor - h * 0.030);
    plate.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 6100, duration: 250, fill: 'both' });
    // The pencil goes from view to view. It is the same one that lost its leads.
    const size = h * 0.340;
    const pencil = p.prop(svg('0 0 40 130', '<path d="M20 128 V116" stroke="#e8f0ff" stroke-width="2.600" stroke-linecap="round"/><path d="M16 116 L10 98 H30 L24 116 Z" fill="#c4ccd8" stroke="#0c1c3c" stroke-width="2.400" stroke-linejoin="round"/><path d="M10 98 V26 H30 V98 Z" fill="#f0b03c" stroke="#0c1c3c" stroke-width="2.600"/><path d="M15 30 V94" stroke="#ffe0a0" stroke-width="3.400" stroke-linecap="round"/><path d="M11 26 H29 V14 H11 Z" fill="#c4ccd8" stroke="#0c1c3c" stroke-width="2.400"/><path d="M14 14 H26 V4 H14 Z" fill="#ff8c94" stroke="#0c1c3c" stroke-width="2.400"/><path d="M30 32 h5 v26" fill="none" stroke="#0c1c3c" stroke-width="3" stroke-linecap="round"/>'), 0, size * 0.308, size, 0);
    pencil.style.zIndex = '6';
    pencil.style.transformOrigin = '50% 98%';
    const near = (spot: readonly number[], dx: number, up: number) => ({ x: mid + spot[0]! + dx * tall, y: p.floor - h * spot[1]! - up * tall });
    const path: Key[] = [[100, { x: w + size, y: p.floor - h * 0.700, r: 30 }, OUT]];
    const wander = (spot: readonly number[], from: number, to: number, wide: number, high: number) => { const steps = Math.round((to - from) / 170); for (const one of range(steps, (each) => each)) path.push([from + ((to - from) * one) / steps, { ...near(spot, Math.sin(one * 1.900) * wide, high * (0.150 + 0.750 * Math.abs(Math.cos(one * 0.700)))), r: 24 + Math.sin(one * 1.300) * 9 }, SOFT]); };
    wander(spots.front, 480, 2450, 0.260, 0.900);
    wander(spots.side, 2550, 3650, 0.360, 0.560);
    wander(spots.top, 3750, 4800, 0.140, 0.700);
    path.push([5050, near(spots.front, -0.400, 0.850)], [5350, near(spots.front, -0.400, 0.200)], [5550, near(spots.side, -0.300, 0.080)], [5850, near(spots.side, 0.350, 0.080)], [6100, near(spots.top, 0.200, 0.500)], [6300, {}, IN], [6900, { x: w + size, y: p.floor + size }]);
    track(pencil, path);
    // Then its tail finds the measurement under it: one slap, one more, and that lies on the floor. Nobody saw a thing.
    const [wakes, slap, again] = [6900, 7350, 7850];
    const turns = (name: string, total: number, from: number, steps: readonly (readonly [number, string, string?])[]) =>
      front.querySelector(name)!.animate(steps.map(([at, transform, easing]) => ({ transform, offset: at / total, ...(easing ? { easing } : {}) })), { delay: from, duration: total, fill: 'both' });
    turns('.tail', 2200, wakes, [[0, 'rotate(0deg)', SOFT], [250, 'rotate(-14deg)', IN], [slap - wakes, 'rotate(124deg)', OUT], [slap - wakes + 220, 'rotate(40deg)', IN], [again - wakes, 'rotate(130deg)', OUT], [again - wakes + 450, 'rotate(20deg)', SOFT], [again - wakes + 800, 'rotate(-10deg)', SOFT], [2200, 'rotate(0deg)']]);
    turns('.wide', 1700, slap, [[0, 'none', OUT], [70, 'translateY(3px) rotate(5deg)', SOFT], [230, 'translateY(1px) rotate(2deg)'], [again - slap, 'translateY(1px) rotate(2deg)', IN], [again - slap + 300, 'translateY(12px) rotate(38deg)', IN], [1700, 'translateY(130px) rotate(96deg)']]);
    front.querySelector('.wide')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: again + 650, duration: 350, fill: 'forwards' });
    turns('.eyes', 1000, again + 550, [[0, 'none'], [80, 'scaleY(0.1)'], [160, 'none'], [420, 'none'], [500, 'scaleY(0.1)'], [580, 'none'], [1000, 'none']]);
    for (const thing of [side, plan]) track(thing, [[8500, { r: 0 }, SOFT], [8750, { r: -4 }, SOFT], [9000, { r: 3 }, SOFT], [9250, { r: 0 }]]);
    p.say('tok', 300, 420, 2480, 3680, 4950);
    p.say('squeak', 900, 1700, 2900, 4100);
    p.say('tok', slap, again);
    p.say('clank', again + 800);
    p.voice('meow3', wakes + 100);
    p.voice('purr', 9100);
  }],
  show: { shapes: ['paper', 'spark', 'paw'], colors: ['#f0f8ff', '#ffe88c', '#f0b03c', '#3c8cd0'] },
};
export default day;
